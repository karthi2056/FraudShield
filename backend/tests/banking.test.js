import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import User from '../models/User.js';
import BankAccount from '../models/BankAccount.js';
import Beneficiary from '../models/Beneficiary.js';
import LedgerEntry from '../models/LedgerEntry.js';
import IdempotencyRecord from '../models/IdempotencyRecord.js';
import Transaction from '../models/Transaction.js';
import FraudAlert from '../models/FraudAlert.js';
import AuditLog from '../models/AuditLog.js';

beforeAll(async () => {
    process.env.JWT_SECRET = 'testsecret';
    await mongoose.connect('mongodb://127.0.0.1:27017/fraudshield_banking_test');
});

beforeEach(async () => {
    await Beneficiary.deleteMany({});
    await LedgerEntry.deleteMany({});
    await IdempotencyRecord.deleteMany({});
    await Transaction.deleteMany({});
    await FraudAlert.deleteMany({});
    await AuditLog.deleteMany({});
    await BankAccount.deleteMany({});
    await User.deleteMany({});
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Banking APIs', () => {
    test('registration creates one demo account and UPI ID', async () => {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Rahul Kumar',
            email: 'rahul@example.com',
            mobile: '9876543210',
            password: 'Password123',
            confirmPassword: 'Password123'
        });

        expect(response.status).toBe(201);
        expect(response.body.account.upiId).toMatch(/@fraudshield$/);
        expect(await BankAccount.countDocuments({ user: response.body.user.id })).toBe(1);
    });

    test('customer cannot add or verify their own account', async () => {
        const user = await User.create({
            name: 'Priya',
            email: 'priya@example.com',
            mobile: '9876543211',
            password: 'hashed',
            role: 'member'
        });
        const account = await BankAccount.create({
            user: user._id,
            accountNumber: '911234567890',
            accountType: 'Savings',
            ifsc: 'FSDB0000001',
            balancePaise: 1000000,
            status: 'Active',
            upiId: 'priya1234@fraudshield'
        });
        const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET);

        const verify = await request(app)
            .get(`/api/banking/recipients/verify/${account.upiId}`)
            .set('Cookie', `token=${token}`);
        expect(verify.status).toBe(400);

        const beneficiary = await request(app)
            .post('/api/banking/beneficiaries')
            .set('Cookie', `token=${token}`)
            .send({ upiId: account.upiId });
        expect(beneficiary.status).toBe(400);
    });

    test('duplicate beneficiary is rejected', async () => {
        const owner = await User.create({
            name: 'Owner',
            email: 'owner@example.com',
            password: 'hashed',
            role: 'member'
        });
        const recipient = await User.create({
            name: 'Recipient',
            email: 'recipient@example.com',
            password: 'hashed',
            role: 'member'
        });
        const recipientAccount = await BankAccount.create({
            user: recipient._id,
            accountNumber: '919876543210',
            accountType: 'Savings',
            ifsc: 'FSDB0000001',
            balancePaise: 1000000,
            status: 'Active',
            upiId: 'recipient1234@fraudshield'
        });
        await Beneficiary.create({ owner: owner._id, account: recipientAccount._id });
        const token = jwt.sign({ id: owner._id.toString() }, process.env.JWT_SECRET);

        const response = await request(app)
            .post('/api/banking/beneficiaries')
            .set('Cookie', `token=${token}`)
            .send({ upiId: recipientAccount.upiId });

        expect(response.status).toBe(409);
    });

    test('successful transfer debits sender, credits recipient, and creates ledger entries', async () => {
        const sender = await User.create({
            name: 'Sender',
            email: 'sender@example.com',
            password: 'hashed',
            role: 'member'
        });
        const recipient = await User.create({
            name: 'Recipient',
            email: 'recipient2@example.com',
            password: 'hashed',
            role: 'member'
        });
        const senderAccount = await BankAccount.create({
            user: sender._id,
            accountNumber: '919111111111',
            ifsc: 'FSDB0000001',
            balancePaise: 100000,
            status: 'Active',
            upiId: 'sender1@fraudshield'
        });
        const recipientAccount = await BankAccount.create({
            user: recipient._id,
            accountNumber: '919222222222',
            ifsc: 'FSDB0000001',
            balancePaise: 50000,
            status: 'Active',
            upiId: 'recipient1@fraudshield'
        });
        const token = jwt.sign({ id: sender._id.toString() }, process.env.JWT_SECRET);

        const response = await request(app)
            .post('/api/payments/send')
            .set('Cookie', `token=${token}`)
            .set('Idempotency-Key', 'payment-test-001')
            .send({
                recipientUpiId: recipientAccount.upiId,
                amountPaise: 20000,
                description: 'Test transfer'
            });

        expect(response.status).toBe(201);
        expect(response.body.transaction.status).toBe('Completed');

        const senderAfter = await BankAccount.findById(senderAccount._id);
        const recipientAfter = await BankAccount.findById(recipientAccount._id);
        expect(senderAfter.balancePaise).toBe(80000);
        expect(recipientAfter.balancePaise).toBe(70000);
        expect(await LedgerEntry.countDocuments({ referenceId: response.body.transaction.referenceId })).toBe(2);
    });

    test('duplicate payment key returns the original transaction', async () => {
        const sender = await User.create({
            name: 'Sender Two',
            email: 'sender2@example.com',
            password: 'hashed',
            role: 'member'
        });
        const recipient = await User.create({
            name: 'Recipient Two',
            email: 'recipient3@example.com',
            password: 'hashed',
            role: 'member'
        });
        await BankAccount.create({
            user: sender._id,
            accountNumber: '919333333333',
            ifsc: 'FSDB0000001',
            balancePaise: 100000,
            status: 'Active',
            upiId: 'sender2@fraudshield'
        });
        await BankAccount.create({
            user: recipient._id,
            accountNumber: '919444444444',
            ifsc: 'FSDB0000001',
            balancePaise: 50000,
            status: 'Active',
            upiId: 'recipient2@fraudshield'
        });
        const token = jwt.sign({ id: sender._id.toString() }, process.env.JWT_SECRET);
        const payload = {
            recipientUpiId: 'recipient2@fraudshield',
            amount: '100.00'
        };

        const first = await request(app)
            .post('/api/payments/send')
            .set('Cookie', `token=${token}`)
            .set('Idempotency-Key', 'payment-test-002')
            .send(payload);
        const second = await request(app)
            .post('/api/payments/send')
            .set('Cookie', `token=${token}`)
            .set('Idempotency-Key', 'payment-test-002')
            .send(payload);

        expect(first.status).toBe(201);
        expect(second.status).toBe(200);
        expect(second.body.duplicate).toBe(true);
        expect(second.body.transaction.referenceId).toBe(first.body.transaction.referenceId);
    });

    test('insufficient balance does not change balances or create ledger entries', async () => {
        const sender = await User.create({
            name: 'Poor Sender',
            email: 'poor@example.com',
            password: 'hashed',
            role: 'member'
        });
        const recipient = await User.create({
            name: 'Rich Recipient',
            email: 'rich@example.com',
            password: 'hashed',
            role: 'member'
        });
        await BankAccount.create({
            user: sender._id,
            accountNumber: '919555555555',
            ifsc: 'FSDB0000001',
            balancePaise: 1000,
            status: 'Active',
            upiId: 'poor@fraudshield'
        });
        await BankAccount.create({
            user: recipient._id,
            accountNumber: '919666666666',
            ifsc: 'FSDB0000001',
            balancePaise: 50000,
            status: 'Active',
            upiId: 'rich@fraudshield'
        });
        const token = jwt.sign({ id: sender._id.toString() }, process.env.JWT_SECRET);

        const response = await request(app)
            .post('/api/payments/send')
            .set('Cookie', `token=${token}`)
            .set('Idempotency-Key', 'payment-test-003')
            .send({
                recipientUpiId: 'rich@fraudshield',
                amountPaise: 20000
            });

        expect(response.status).toBe(400);
        expect(await LedgerEntry.countDocuments({})).toBe(0);
    });

    test('high-risk payment is held and creates a fraud alert without moving money', async () => {
        const sender = await User.create({
            name: 'Risk Sender',
            email: 'risk@example.com',
            password: 'hashed',
            role: 'member'
        });
        const recipient = await User.create({
            name: 'Risk Recipient',
            email: 'riskrecipient@example.com',
            password: 'hashed',
            role: 'member'
        });
        const senderAccount = await BankAccount.create({
            user: sender._id,
            accountNumber: '919777777777',
            ifsc: 'FSDB0000001',
            balancePaise: 1000000,
            status: 'Active',
            upiId: 'risk@fraudshield'
        });
        const recipientAccount = await BankAccount.create({
            user: recipient._id,
            accountNumber: '919888888888',
            ifsc: 'FSDB0000001',
            balancePaise: 50000,
            status: 'Active',
            upiId: 'riskrecipient@fraudshield'
        });

        await Transaction.insertMany([1, 2, 3].map((value) => ({
            referenceId: `TEST-RISK-${value}`,
            senderAccount: senderAccount._id,
            recipientAccount: recipientAccount._id,
            senderUser: sender._id,
            recipientUser: recipient._id,
            amountPaise: 1000,
            amount: 10,
            status: 'Completed'
        })));

        const token = jwt.sign({ id: sender._id.toString() }, process.env.JWT_SECRET);
        const response = await request(app)
            .post('/api/payments/send')
            .set('Cookie', `token=${token}`)
            .set('Idempotency-Key', 'payment-test-high-risk')
            .send({
                recipientUpiId: recipientAccount.upiId,
                amountPaise: 500000,
                description: 'High-risk test payment'
            });

        expect(response.status).toBe(201);
        expect(response.body.transaction.status).toBe('On Hold');
        expect(response.body.transaction.riskScore).toBeGreaterThanOrEqual(60);
        expect(await LedgerEntry.countDocuments({})).toBe(0);

        const senderAfter = await BankAccount.findById(senderAccount._id);
        const recipientAfter = await BankAccount.findById(recipientAccount._id);
        expect(senderAfter.balancePaise).toBe(1000000);
        expect(recipientAfter.balancePaise).toBe(50000);
        expect(await FraudAlert.countDocuments({ customer: sender._id })).toBe(1);
    });

    test('admin can approve a held payment after revalidation', async () => {
        const admin = await User.create({
            name: 'Fraud Analyst',
            email: 'analyst@example.com',
            password: 'hashed',
            role: 'admin'
        });
        const sender = await User.create({
            name: 'Held Sender',
            email: 'heldsender@example.com',
            password: 'hashed',
            role: 'member'
        });
        const recipient = await User.create({
            name: 'Held Recipient',
            email: 'heldrecipient@example.com',
            password: 'hashed',
            role: 'member'
        });
        const senderAccount = await BankAccount.create({
            user: sender._id,
            accountNumber: '919999111111',
            ifsc: 'FSDB0000001',
            balancePaise: 100000,
            status: 'Active',
            upiId: 'heldsender@fraudshield'
        });
        const recipientAccount = await BankAccount.create({
            user: recipient._id,
            accountNumber: '919999222222',
            ifsc: 'FSDB0000001',
            balancePaise: 50000,
            status: 'Active',
            upiId: 'heldrecipient@fraudshield'
        });
        const heldTransaction = await Transaction.create({
            referenceId: 'FS-HELD-APPROVAL-TEST',
            senderAccount: senderAccount._id,
            recipientAccount: recipientAccount._id,
            senderUser: sender._id,
            recipientUser: recipient._id,
            amountPaise: 20000,
            amount: 200,
            status: 'On Hold',
            riskScore: 65,
            riskDecision: 'Hold',
            idempotencyKey: 'held-approval-test'
        });
        await IdempotencyRecord.create({
            user: sender._id,
            key: heldTransaction.idempotencyKey,
            transaction: heldTransaction._id,
            status: 'On Hold'
        });
        const alert = await FraudAlert.create({
            alertId: 'FAL-HELD-APPROVAL-TEST',
            transaction: heldTransaction._id,
            customer: sender._id,
            riskScore: 65,
            riskLevel: 'High',
            triggeredRules: ['New beneficiary'],
            explanation: 'Test held payment',
            status: 'New'
        });

        const adminToken = jwt.sign({ id: admin._id.toString() }, process.env.JWT_SECRET);
        const response = await request(app)
            .patch(`/api/fraud/alerts/${alert._id}/review`)
            .set('Cookie', `token=${adminToken}`)
            .send({ action: 'approve', remarks: 'Verified in test' });

        expect(response.status).toBe(200);
        expect((await BankAccount.findById(senderAccount._id)).balancePaise).toBe(80000);
        expect((await BankAccount.findById(recipientAccount._id)).balancePaise).toBe(70000);
        expect((await Transaction.findById(heldTransaction._id)).status).toBe('Completed');
        expect(await LedgerEntry.countDocuments({ transaction: heldTransaction._id })).toBe(2);
        expect(await AuditLog.countDocuments({ actor: admin._id })).toBe(1);
    });

    test('member cannot access admin dashboard or review a fraud alert', async () => {
        const member = await User.create({
            name: 'Member',
            email: 'memberauth@example.com',
            password: 'hashed',
            role: 'member'
        });
        const token = jwt.sign({ id: member._id.toString() }, process.env.JWT_SECRET);

        const dashboard = await request(app)
            .get('/api/admin/dashboard')
            .set('Cookie', `token=${token}`);
        expect(dashboard.status).toBe(403);

        const review = await request(app)
            .patch('/api/fraud/alerts/507f1f77bcf86cd799439011/review')
            .set('Cookie', `token=${token}`)
            .send({ action: 'reject' });
        expect(review.status).toBe(403);
    });
});
