import crypto from "crypto";
import BankAccount from "../models/BankAccount.js";




const randomDigits = (length) => {
    let value = '';
    while (value.length < length) {
        value += crypto.randomInt(0, 10).toString();
    }
    return value;
};

const makeUpiBase = (name, email) => {
    const source = name || email.split('@')[0];
    return source
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 20) || 'customer';
};

const createAccountForUser = async (user) => {
    const existing = await BankAccount.findOne({ user: user._id });
    if (existing) return existing;

    for (let attempt = 0; attempt < 5; attempt += 1) {
        const accountNumber = `91${randomDigits(10)}`;
        const upiId = `${makeUpiBase(user.name, user.email)}${randomDigits(4)}@fraudshield`;

        try {
            return await BankAccount.create({
                user: user._id,
                accountNumber,
                accountType: 'Savings',
                ifsc: 'FSDB0000001',
                balancePaise: Number(process.env.DEMO_ONBOARDING_BALANCE_PAISE || 1000000),
                status: 'Active',
                upiId
            });
        } catch (error) {
            if (error?.code !== 11000) throw error;
        }
    }

    throw new Error('Unable to generate a unique demo bank account');
};

export { createAccountForUser };
export default { createAccountForUser };
