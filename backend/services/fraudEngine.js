import crypto from "crypto";
import Transaction from "../models/Transaction.js";
import FraudAlert from "../models/FraudAlert.js";
import Beneficiary from "../models/Beneficiary.js";
import getAiProviderConfig from "../config/ai.js";







const numberEnv = (name, fallback) => {
    const value = Number(process.env[name]);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
};

const getRiskLevel = (score) => {
    if (score >= 80) return 'Critical';
    if (score >= 60) return 'High';
    if (score >= 30) return 'Medium';
    return 'Low';
};

const generateDeterministicExplanation = (rules, amountPaise) => {
    if (rules.length === 0) {
        return `Payment of ${(amountPaise / 100).toFixed(2)} INR shows no unusual rule-based indicators.`;
    }
    return `Payment of ${(amountPaise / 100).toFixed(2)} INR was flagged for: ${rules.join(', ')}.`;
};

const generateAiExplanation = async ({ rules, riskScore, riskLevel, amountPaise }) => {
    const provider = getAiProviderConfig();
    if (!provider) return null;

    try {
        const response = await fetch(provider.url, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${provider.apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: provider.model,
                messages: [
                    {
                        role: 'system',
                        content: 'You explain deterministic simulated-payment fraud scores concisely. Do not authorize, reject, or provide financial advice. Never request or include passwords, PINs, OTPs, JWTs, or account numbers.'
                    },
                    {
                        role: 'user',
                        content: `Summarize this non-authoritative fraud result: amount=${amountPaise} paise, score=${riskScore}, level=${riskLevel}, triggered=${rules.join(', ') || 'none'}`
                    }
                ],
                max_completion_tokens: 180
            }),
            signal: AbortSignal.timeout(10000)
        });
        if (!response.ok) return null;
        const result = await response.json();
        return result.choices?.[0]?.message?.content?.trim() || null;
    } catch (error) {
        return null;
    }
};

const evaluateFraud = async ({ sender, recipient, senderUserId, amountPaise }) => {
    const weights = {
        unusuallyHigh: numberEnv('FRAUD_SCORE_UNUSUAL_AMOUNT', 20),
        newBeneficiary: numberEnv('FRAUD_SCORE_NEW_BENEFICIARY', 10),
        rapidTransactions: numberEnv('FRAUD_SCORE_RAPID_TRANSACTIONS', 20),
        unusualTiming: numberEnv('FRAUD_SCORE_UNUSUAL_TIMING', 10),
        repeatedFailures: numberEnv('FRAUD_SCORE_REPEATED_FAILURES', 15),
        suspiciousHistory: numberEnv('FRAUD_SCORE_SUSPICIOUS_HISTORY', 25),
        newAccount: numberEnv('FRAUD_SCORE_NEW_ACCOUNT', 10)
    };

    let score = 0;
    const rules = [];

    const completed = await Transaction.find({
        senderAccount: sender._id,
        status: 'Completed'
    }).sort({ createdAt: -1 }).limit(100).lean();

    const average = completed.length
        ? completed.reduce((sum, item) => sum + (item.amountPaise || 0), 0) / completed.length
        : 0;
    const unusualMultiplier = numberEnv('FRAUD_UNUSUAL_AMOUNT_MULTIPLIER', 3);
    if (average > 0 && amountPaise > average * unusualMultiplier) {
        score += weights.unusuallyHigh;
        rules.push('Unusually high amount');
    }

    const beneficiary = await Beneficiary.findOne({ owner: senderUserId, account: recipient._id }).lean();
    if (!beneficiary) {
        score += weights.newBeneficiary;
        rules.push('New beneficiary');
    }

    const rapidWindowMinutes = numberEnv('FRAUD_RAPID_WINDOW_MINUTES', 10);
    const rapidSince = new Date(Date.now() - rapidWindowMinutes * 60 * 1000);
    const rapidCount = await Transaction.countDocuments({
        senderAccount: sender._id,
        createdAt: { $gte: rapidSince },
        status: { $in: ['Completed', 'Processing', 'On Hold', 'Rejected'] }
    });
    if (rapidCount >= 3) {
        score += weights.rapidTransactions;
        rules.push('Multiple rapid transactions');
    }

    const hour = new Date().getHours();
    if (hour >= 23 || hour < 5) {
        score += weights.unusualTiming;
        rules.push('Unusual transaction timing');
    }

    const failedCount = await Transaction.countDocuments({
        senderAccount: sender._id,
        status: { $in: ['Failed', 'Rejected'] },
        createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });
    if (failedCount >= 3) {
        score += weights.repeatedFailures;
        rules.push('Repeated failed transactions');
    }

    const previousAlerts = await FraudAlert.countDocuments({
        customer: senderUserId,
        status: { $in: ['New', 'Under Review'] }
    });
    if (previousAlerts > 0) {
        score += weights.suspiciousHistory;
        rules.push('Previous unresolved fraud alerts');
    }

    if (sender.createdAt && sender.createdAt > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)) {
        score += weights.newAccount;
        rules.push('Recently created account');
    }

    score = Math.min(100, Math.max(0, score));
    const riskLevel = getRiskLevel(score);
    let riskDecision = 'Approve';
    if (score >= 80) riskDecision = 'Block';
    else if (score >= 60) riskDecision = 'Hold';
    else if (score >= 30) riskDecision = 'AdditionalReview';

    const deterministicExplanation = generateDeterministicExplanation(rules, amountPaise);
    const aiExplanation = await generateAiExplanation({
        rules,
        riskScore: score,
        riskLevel,
        amountPaise
    });

    return {
        score,
        riskLevel,
        riskDecision,
        triggeredRules: rules,
        explanation: aiExplanation || deterministicExplanation
    };
};

const createFraudAlert = async ({ transaction, customer, result }) => {
    return FraudAlert.create({
        alertId: `FAL${Date.now()}${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
        transaction: transaction._id,
        customer,
        riskScore: result.score,
        riskLevel: result.riskLevel,
        triggeredRules: result.triggeredRules,
        explanation: result.explanation,
        status: 'New'
    });
};

export { evaluateFraud, createFraudAlert, getRiskLevel };
export default {
    evaluateFraud,
    createFraudAlert,
    getRiskLevel
};
