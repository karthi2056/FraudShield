import mongoose from "mongoose";
import BankAccount from "../models/BankAccount.js";
import Beneficiary from "../models/Beneficiary.js";





const getOwnAccount = async (req, res, next) => {
    try {
        const account = await BankAccount.findOne({ user: req.user.id }).lean();

        if (!account) {
            return res.status(404).json({
                success: false,
                message: 'Demo bank account not found'
            });
        }

        return res.status(200).json({
            success: true,
            account: {
                id: account._id,
                accountNumber: account.accountNumber,
                accountType: account.accountType,
                ifsc: account.ifsc,
                balancePaise: account.balancePaise,
                status: account.status,
                upiId: account.upiId,
                createdAt: account.createdAt
            }
        });
    } catch (error) {
        return next(error);
    }
};

const getBalance = async (req, res, next) => {
    try {
        const account = await BankAccount.findOne({ user: req.user.id }).lean();
        if (!account) {
            return res.status(404).json({ success: false, message: 'Demo bank account not found' });
        }

        return res.status(200).json({
            success: true,
            balancePaise: account.balancePaise,
            status: account.status
        });
    } catch (error) {
        return next(error);
    }
};

const getOwnUpi = async (req, res, next) => {
    try {
        const account = await BankAccount.findOne({ user: req.user.id }).select('upiId status').lean();
        if (!account) {
            return res.status(404).json({ success: false, message: 'Demo bank account not found' });
        }

        return res.status(200).json({
            success: true,
            upiId: account.upiId,
            status: account.status
        });
    } catch (error) {
        return next(error);
    }
};

const verifyRecipient = async (req, res, next) => {
    try {
        const upiId = String(req.params.upiId || '').trim().toLowerCase();
        if (!upiId) {
            return res.status(400).json({ success: false, message: 'UPI ID is required' });
        }

        const account = await BankAccount.findOne({ upiId }).populate('user', 'name').lean();
        if (!account) {
            return res.status(404).json({ success: false, message: 'Invalid UPI ID' });
        }

        if (account.status !== 'Active') {
            return res.status(400).json({ success: false, message: 'Recipient account is not active' });
        }

        if (account.user._id.toString() === req.user.id) {
            return res.status(400).json({ success: false, message: 'Cannot use your own account as a recipient' });
        }

        return res.status(200).json({
            success: true,
            recipient: {
                displayName: account.user.name,
                upiId: account.upiId
            }
        });
    } catch (error) {
        return next(error);
    }
};

const addBeneficiary = async (req, res, next) => {
    try {
        const upiId = String(req.body.upiId || '').trim().toLowerCase();
        const nickname = typeof req.body.nickname === 'string' ? req.body.nickname.trim() : '';

        if (!upiId) {
            return res.status(400).json({ success: false, message: 'UPI ID is required' });
        }

        const account = await BankAccount.findOne({ upiId }).populate('user', 'name').lean();
        if (!account) {
            return res.status(404).json({ success: false, message: 'Invalid UPI ID' });
        }
        if (account.status !== 'Active') {
            return res.status(400).json({ success: false, message: 'Recipient account is not active' });
        }
        if (account.user._id.toString() === req.user.id) {
            return res.status(400).json({ success: false, message: 'Cannot add your own account as a beneficiary' });
        }

        const existing = await Beneficiary.findOne({ owner: req.user.id, account: account._id }).lean();
        if (existing) {
            return res.status(409).json({ success: false, message: 'Beneficiary already exists' });
        }

        const beneficiary = await Beneficiary.findOneAndUpdate(
            { owner: req.user.id, account: account._id },
            { $setOnInsert: { owner: req.user.id, account: account._id }, nickname: nickname || undefined },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        ).populate({ path: 'account', populate: { path: 'user', select: 'name' } });

        return res.status(200).json({
            success: true,
            beneficiary: {
                id: beneficiary._id,
                nickname: beneficiary.nickname || '',
                displayName: beneficiary.account.user.name,
                upiId: beneficiary.account.upiId
            }
        });
    } catch (error) {
        if (error?.code === 11000) {
            return res.status(409).json({ success: false, message: 'Beneficiary already exists' });
        }
        return next(error);
    }
};

const getBeneficiaries = async (req, res, next) => {
    try {
        const beneficiaries = await Beneficiary.find({ owner: req.user.id })
            .populate({ path: 'account', populate: { path: 'user', select: 'name' } })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            beneficiaries: beneficiaries
                .filter((item) => item.account)
                .map((item) => ({
                    id: item._id,
                    nickname: item.nickname || '',
                    displayName: item.account.user.name,
                    upiId: item.account.upiId,
                    accountStatus: item.account.status
                }))
        });
    } catch (error) {
        return next(error);
    }
};

const removeBeneficiary = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: 'Invalid beneficiary ID' });
        }

        const beneficiary = await Beneficiary.findOneAndDelete({
            _id: req.params.id,
            owner: req.user.id
        });

        if (!beneficiary) {
            return res.status(404).json({ success: false, message: 'Beneficiary not found' });
        }

        return res.status(200).json({ success: true, message: 'Beneficiary removed' });
    } catch (error) {
        return next(error);
    }
};

export { getOwnAccount, getBalance, getOwnUpi, verifyRecipient, addBeneficiary, getBeneficiaries, removeBeneficiary };
export default {
    getOwnAccount,
    getBalance,
    getOwnUpi,
    verifyRecipient,
    addBeneficiary,
    getBeneficiaries,
    removeBeneficiary
};
