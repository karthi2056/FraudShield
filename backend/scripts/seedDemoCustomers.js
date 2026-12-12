import 'dotenv/config';
import crypto from "crypto";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { fileURLToPath } from 'node:url';
import User from "../models/User.js";
import BankAccount from "../models/BankAccount.js";









const demoCustomers = [
    {
        name: 'Customer One',
        email: 'user1@fraudshield.demo',
        passwordVariable: 'DEMO_CUSTOMER_ONE_PASSWORD',
        upiId: 'user1@fraudshield',
        balancePaise: 1000000
    },
    {
        name: 'Customer Two',
        email: 'user2@fraudshield.demo',
        passwordVariable: 'DEMO_CUSTOMER_TWO_PASSWORD',
        upiId: 'user2@fraudshield',
        balancePaise: 500000
    }
];

const assertNotProduction = () => {
    if (process.env.NODE_ENV === 'production') {
        throw new Error('Demo customer seeding is disabled in production');
    }
};

const randomAccountNumber = () => {
    let digits = '';
    while (digits.length < 10) {
        digits += crypto.randomInt(0, 10).toString();
    }
    return `91${digits}`;
};

const getOrCreateUser = async (customer, password) => {
    let user = await User.findOne({ email: customer.email });
    if (user) {
        if (user.role !== 'customer') {
            throw new Error(`${customer.email} exists but is not a customer account`);
        }
        return user;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    try {
        return await User.create({
            name: customer.name,
            email: customer.email,
            password: hashedPassword,
            role: 'customer'
        });
    } catch (error) {
        if (error.code !== 11000) throw error;

        user = await User.findOne({ email: customer.email });
        if (!user || user.role !== 'customer') throw error;
        return user;
    }
};

const ensureDemoBankAccount = async (user, customer) => {
    const existing = await BankAccount.findOne({ user: user._id });
    if (existing) return existing;

    const conflictingUpi = await BankAccount.findOne({ upiId: customer.upiId });
    if (conflictingUpi) {
        throw new Error(`${customer.upiId} is already assigned to another account`);
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
        try {
            return await BankAccount.create({
                user: user._id,
                accountNumber: randomAccountNumber(),
                accountType: 'Savings',
                ifsc: 'FSDB0000001',
                balancePaise: customer.balancePaise,
                status: 'Active',
                upiId: customer.upiId
            });
        } catch (error) {
            if (error.code !== 11000) throw error;

            const existingAccount = await BankAccount.findOne({ user: user._id });
            if (existingAccount) return existingAccount;
            if (error.keyPattern && error.keyPattern.accountNumber) continue;
            throw error;
        }
    }

    throw new Error(`Unable to generate a unique account number for ${customer.email}`);
};

const seedDemoCustomers = async () => {
    assertNotProduction();

    for (const customer of demoCustomers) {
        const password = process.env[customer.passwordVariable];
        if (!password) {
            throw new Error(`${customer.passwordVariable} must be set to seed demo customers`);
        }

        const user = await getOrCreateUser(customer, password);
        await ensureDemoBankAccount(user, customer);
    }
};

const run = async () => {
    assertNotProduction();
    const mongoUri = process.env.MONGO_URI || process.env.MONGO_URL;
    if (!mongoUri) {
        throw new Error('MONGO_URI or MONGO_URL must be set to seed demo customers');
    }

    await mongoose.connect(mongoUri);
    try {
        await seedDemoCustomers();
        console.log('Demo customer accounts are ready.');
    } finally {
        await mongoose.disconnect();
    }
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    run().catch((error) => {
        console.error(`Demo customer seeding failed: ${error.message}`);
        process.exitCode = 1;
    });
}

export default seedDemoCustomers;
