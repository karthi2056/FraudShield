import request from 'supertest';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import app from '../app.js';
import User from '../models/User.js';
import BankAccount from '../models/BankAccount.js';
import seedDemoCustomers from '../scripts/seedDemoCustomers.js';

const createUser = async ({ email, role, isActive = true }) => {
    const password = 'Password123';
    const user = await User.create({
        name: `${role} user`,
        email,
        password: await bcrypt.hash(password, 10),
        role,
        isActive
    });
    const token = jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET);
    return { user, password, token };
};

beforeAll(async () => {
    process.env.JWT_SECRET = 'testsecret';
    await mongoose.connect('mongodb://127.0.0.1:27017/fraudshield_auth_test');
});

beforeEach(async () => {
    await BankAccount.deleteMany({});
    await User.deleteMany({});
});

afterAll(async () => {
    await mongoose.connection.close();
});

describe('Authentication and role access', () => {
    test.each(['employee', 'manager'])(
        'public registration always creates a customer when role=%s',
        async (role) => {
            const response = await request(app).post('/api/auth/register').send({
                name: 'Customer One',
                email: 'customer@example.com',
                mobile: '9876543210',
                password: 'Password123',
                confirmPassword: 'Password123',
                role
            });

            expect(response.status).toBe(201);
            expect(response.body.user.role).toBe('customer');
            expect(response.body.user.password).toBeUndefined();
            const user = await User.findOne({ email: 'customer@example.com' });
            expect(user.role).toBe('customer');
            expect(await bcrypt.compare('Password123', user.password)).toBe(true);
        }
    );

    test('registration requires every field', async () => {
        const response = await request(app).post('/api/auth/register').send({});

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('All fields are required');
        expect(await User.countDocuments()).toBe(0);
    });

    test('registration rejects invalid email and mobile values', async () => {
        const invalidEmail = await request(app).post('/api/auth/register').send({
            name: 'Customer',
            email: 'not-an-email',
            mobile: '9876543210',
            password: 'Password123',
            confirmPassword: 'Password123'
        });
        const invalidMobile = await request(app).post('/api/auth/register').send({
            name: 'Customer',
            email: 'customer@example.com',
            mobile: '12345',
            password: 'Password123',
            confirmPassword: 'Password123'
        });

        expect(invalidEmail.status).toBe(400);
        expect(invalidEmail.body.message).toBe('Please enter a valid email address');
        expect(invalidMobile.status).toBe(400);
        expect(invalidMobile.body.message).toBe('Please enter a valid mobile number');
        expect(await User.countDocuments()).toBe(0);
    });

    test('registration rejects password mismatch', async () => {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Customer',
            email: 'customer@example.com',
            mobile: '9876543210',
            password: 'Password123',
            confirmPassword: 'DifferentPassword'
        });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Passwords do not match');
        expect(await User.countDocuments()).toBe(0);
    });

    test('registration enforces the existing minimum password length', async () => {
        const response = await request(app).post('/api/auth/register').send({
            name: 'Customer',
            email: 'customer@example.com',
            mobile: '9876543210',
            password: 'short',
            confirmPassword: 'short'
        });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe('Password must contain at least 6 characters');
        expect(await User.countDocuments()).toBe(0);
    });

    test('duplicate email and mobile numbers are rejected', async () => {
        await request(app).post('/api/auth/register').send({
            name: 'First Customer',
            email: 'customer@example.com',
            mobile: '9876543210',
            password: 'Password123',
            confirmPassword: 'Password123'
        });

        const duplicateEmail = await request(app).post('/api/auth/register').send({
            name: 'Second Customer',
            email: 'CUSTOMER@example.com',
            mobile: '9876543211',
            password: 'Password123',
            confirmPassword: 'Password123'
        });
        const duplicateMobile = await request(app).post('/api/auth/register').send({
            name: 'Second Customer',
            email: 'second@example.com',
            mobile: '9876543210',
            password: 'Password123',
            confirmPassword: 'Password123'
        });

        expect(duplicateEmail.status).toBe(409);
        expect(duplicateMobile.status).toBe(409);
        expect(await User.countDocuments()).toBe(1);
    });

    test('demo customer seeding is repeatable and preserves existing passwords and balances', async () => {
        const previousOnePassword = process.env.DEMO_CUSTOMER_ONE_PASSWORD;
        const previousTwoPassword = process.env.DEMO_CUSTOMER_TWO_PASSWORD;
        process.env.DEMO_CUSTOMER_ONE_PASSWORD = 'OneDemoPassword123';
        process.env.DEMO_CUSTOMER_TWO_PASSWORD = 'TwoDemoPassword123';

        try {
            await seedDemoCustomers();
            const firstUser = await User.findOne({ email: 'user1@fraudshield.demo' });
            const secondUser = await User.findOne({ email: 'user2@fraudshield.demo' });
            const firstAccount = await BankAccount.findOne({ user: firstUser._id });
            const secondAccount = await BankAccount.findOne({ user: secondUser._id });

            expect(firstUser.role).toBe('customer');
            expect(secondUser.role).toBe('customer');
            expect(await bcrypt.compare('OneDemoPassword123', firstUser.password)).toBe(true);
            expect(await bcrypt.compare('TwoDemoPassword123', secondUser.password)).toBe(true);
            expect(firstAccount.upiId).toBe('user1@fraudshield');
            expect(firstAccount.balancePaise).toBe(1000000);
            expect(secondAccount.upiId).toBe('user2@fraudshield');
            expect(secondAccount.balancePaise).toBe(500000);

            const preservedPassword = await bcrypt.hash('ChangedExistingPassword123', 10);
            firstUser.password = preservedPassword;
            await firstUser.save();
            firstAccount.balancePaise = 1250000;
            await firstAccount.save();

            await seedDemoCustomers();

            expect(await User.countDocuments()).toBe(2);
            expect(await BankAccount.countDocuments()).toBe(2);
            expect((await User.findOne({ email: firstUser.email })).password).toBe(preservedPassword);
            expect((await BankAccount.findOne({ user: firstUser._id })).balancePaise).toBe(1250000);
        } finally {
            if (previousOnePassword === undefined) {
                delete process.env.DEMO_CUSTOMER_ONE_PASSWORD;
            } else {
                process.env.DEMO_CUSTOMER_ONE_PASSWORD = previousOnePassword;
            }
            if (previousTwoPassword === undefined) {
                delete process.env.DEMO_CUSTOMER_TWO_PASSWORD;
            } else {
                process.env.DEMO_CUSTOMER_TWO_PASSWORD = previousTwoPassword;
            }
        }
    });

    test('demo customer seeding refuses production environments', async () => {
        const previousNodeEnvironment = process.env.NODE_ENV;
        process.env.NODE_ENV = 'production';

        try {
            await expect(seedDemoCustomers()).rejects.toThrow(
                'Demo customer seeding is disabled in production'
            );
            expect(await User.countDocuments()).toBe(0);
        } finally {
            if (previousNodeEnvironment === undefined) {
                delete process.env.NODE_ENV;
            } else {
                process.env.NODE_ENV = previousNodeEnvironment;
            }
        }
    });

    test('customer login succeeds but customer credentials cannot use staff login', async () => {
        const { password } = await createUser({
            email: 'customer@example.com',
            role: 'customer'
        });

        const login = await request(app).post('/api/auth/login').send({
            email: 'CUSTOMER@example.com',
            password
        });
        expect(login.status).toBe(200);
        expect(login.body.user.role).toBe('customer');
        expect(login.headers['set-cookie'].join(';')).toMatch(/HttpOnly/i);

        const staffLogin = await request(app).post('/api/auth/staff/login').send({
            email: 'customer@example.com',
            password
        });
        expect(staffLogin.status).toBe(401);
        expect(staffLogin.body.message).toBe('Invalid email or password');
    });

    test('administrator login remains separate from customer and staff login', async () => {
        const { password } = await createUser({
            email: 'admin@example.com',
            role: 'admin'
        });

        const customerLogin = await request(app).post('/api/auth/login').send({
            email: 'admin@example.com',
            password
        });
        const staffLogin = await request(app).post('/api/auth/staff/login').send({
            email: 'admin@example.com',
            password
        });
        const adminLogin = await request(app).post('/api/auth/admin/login').send({
            email: 'admin@example.com',
            password
        });

        expect(customerLogin.status).toBe(401);
        expect(staffLogin.status).toBe(401);
        expect(adminLogin.status).toBe(200);
        expect(adminLogin.body.user.role).toBe('admin');
    });

    test('only an administrator can assign staff roles and account activation', async () => {
        const { token } = await createUser({
            email: 'admin@example.com',
            role: 'admin'
        });

        const response = await request(app)
            .post('/api/users')
            .set('Cookie', `token=${token}`)
            .send({
                name: 'New Employee',
                email: 'new.employee@example.com',
                password: 'Password123',
                role: 'employee',
                isActive: false
            });

        expect(response.status).toBe(201);
        const employee = await User.findOne({ email: 'new.employee@example.com' });
        expect(employee.role).toBe('employee');
        expect(employee.isActive).toBe(false);
    });

    test.each(['employee', 'manager'])('%s can use staff login and its own dashboard API', async (role) => {
        const { password } = await createUser({
            email: `${role}@example.com`,
            role
        });

        const login = await request(app).post('/api/auth/staff/login').send({
            email: `${role}@example.com`,
            password
        });
        expect(login.status).toBe(200);
        expect(login.body.user.role).toBe(role);

        const dashboardPath = `/api/staff/${role}/dashboard`;
        const dashboard = await request(app)
            .get(dashboardPath)
            .set('Cookie', login.headers['set-cookie']);
        expect(dashboard.status).toBe(200);
        expect(dashboard.body.user.role).toBe(role);
    });

    test('customers and employees cannot access other role dashboard APIs', async () => {
        const customer = await createUser({
            email: 'customer@example.com',
            role: 'customer'
        });
        const employee = await createUser({
            email: 'employee@example.com',
            role: 'employee'
        });

        const customerToEmployee = await request(app)
            .get('/api/staff/employee/dashboard')
            .set('Cookie', `token=${customer.token}`);
        const employeeToManager = await request(app)
            .get('/api/staff/manager/dashboard')
            .set('Cookie', `token=${employee.token}`);

        expect(customerToEmployee.status).toBe(403);
        expect(employeeToManager.status).toBe(403);
    });

    test('invalid credentials and inactive staff accounts are rejected', async () => {
        const { password } = await createUser({
            email: 'employee@example.com',
            role: 'employee'
        });
        await createUser({
            email: 'inactive@example.com',
            role: 'manager',
            isActive: false
        });

        const invalidPassword = await request(app).post('/api/auth/staff/login').send({
            email: 'employee@example.com',
            password: 'wrong'
        });
        const inactive = await request(app).post('/api/auth/staff/login').send({
            email: 'inactive@example.com',
            password
        });

        expect(invalidPassword.status).toBe(401);
        expect(inactive.status).toBe(401);
        expect(inactive.body.message).toBe('Invalid email or password');
    });

    test('profile survives refresh and logout clears the session cookie', async () => {
        const { password } = await createUser({
            email: 'customer@example.com',
            role: 'customer'
        });
        const login = await request(app).post('/api/auth/login').send({
            email: 'customer@example.com',
            password
        });
        const cookie = login.headers['set-cookie'];

        const profile = await request(app)
            .get('/api/auth/me')
            .set('Cookie', cookie);
        expect(profile.status).toBe(200);
        expect(profile.body.user.role).toBe('customer');
        expect(profile.body.user.password).toBeUndefined();

        const logout = await request(app)
            .post('/api/auth/logout')
            .set('Cookie', cookie);
        expect(logout.status).toBe(200);
        expect(logout.headers['set-cookie'].join(';')).toMatch(/Expires=/i);

        const afterLogout = await request(app).get('/api/auth/me');
        expect(afterLogout.status).toBe(401);
    });
});
