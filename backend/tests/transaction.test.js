
import request from "supertest";
import mongoose from "mongoose";

import jwt from "jsonwebtoken";
import app from "../app.js";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

let adminToken;
let adminId;

const transactionData = {
    customerName: "Test Customer",
    amount: 2000,
    location: "Chennai",
    transactionType: "debit",
    status: "Safe"
};

beforeAll(async () => {
    process.env.JWT_SECRET = "testsecret";

    await mongoose.connect(
        "mongodb://127.0.0.1:27017/fraudshield_test"
    );

    await Transaction.deleteMany({});
    await User.deleteMany({});

    const admin = await User.create({
        name: "Test Admin",
        email: "admin@test.com",
        password: "Test@12345",
        role: "admin"
    });

    adminToken = jwt.sign(
        { id: admin._id.toString() },
        process.env.JWT_SECRET,
        { expiresIn: "1h" }
    );
});

beforeEach(async () => {
    await Transaction.deleteMany({});
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe("Transaction CRUD API Tests", () => {

    // GET ALL TRANSACTIONS
    test("GET /api/transactions - Get all transactions", async () => {
        const response = await request(app)
            .get("/api/transactions")
            .set("Cookie", `token=${adminToken}`);

        expect(response.status).toBe(200);
    });

    // CREATE TRANSACTION
    test("POST /api/transactions - Create transaction", async () => {
        const response = await request(app)
            .post("/api/transactions")
            .set("Cookie", `token=${adminToken}`)
            .send(transactionData);

        expect([200, 201]).toContain(response.status);
    });

    // UPDATE TRANSACTION
    test("PUT /api/transactions/:id - Update transaction", async () => {
        const transaction = await Transaction.create(transactionData);

        const response = await request(app)
            .put(`/api/transactions/${transaction._id}`)
            .set("Cookie", `token=${adminToken}`)
            .send({
                ...transactionData,
                customerName: "Updated Customer",
                amount: 3000
            });

        expect(response.status).toBe(200);
    });

    // DELETE TRANSACTION
    test("DELETE /api/transactions/:id - Delete transaction", async () => {
        const transaction = await Transaction.create(transactionData);

        const response = await request(app)
            .delete(`/api/transactions/${transaction._id}`)
            .set("Cookie", `token=${adminToken}`);

        expect(response.status).toBe(200);
    });

    // INVALID TRANSACTION ID
    test("PUT /api/transactions/:id - Invalid transaction ID", async () => {
        const response = await request(app)
            .put("/api/transactions/invalidid")
            .set("Cookie", `token=${adminToken}`)
            .send(transactionData);

        expect([400, 404]).toContain(response.status);
    });

    // UNAUTHORIZED ACCESS
    test("GET /api/transactions - Without token", async () => {
        const response = await request(app)
            .get("/api/transactions");

        expect(response.status).toBe(401);
    });

    // NON-ADMIN CANNOT CREATE TRANSACTION
    test("POST /api/transactions - Member cannot create transaction", async () => {
        const member = await User.create({
            name: "Test Member",
            email: "member@test.com",
            password: "Test@12345",
            role: "member"
        });

        const memberToken = jwt.sign(
            { id: member._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        const response = await request(app)
            .post("/api/transactions")
            .set("Cookie", `token=${memberToken}`)
            .send(transactionData);

        expect(response.status).toBe(403);
    });

});
