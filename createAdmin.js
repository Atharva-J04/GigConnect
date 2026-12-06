
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const connectdb = require('./db/db');
const User = require('./backend/models/user');

const createAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        // Validate environment variables
        if (!adminEmail || !adminPassword) {
            throw new Error(
                'ADMIN_EMAIL and ADMIN_PASSWORD must be defined in .env'
            );
        }

        if (adminPassword.length < 12) {
            throw new Error(
                'Admin password must be at least 12 characters long'
            );
        }

        await connectdb();

        const existingAdmin = await User.findOne({
            role: 'admin'
        });

        if (existingAdmin) {
            console.log('Admin account already exists');
            return;
        }

        const hashedPassword = await bcrypt.hash(
            adminPassword,
            10
        );

        const admin = await User.create({
            name: 'Platform Admin',
            email: adminEmail.trim().toLowerCase(),
            password: hashedPassword,
            role: 'admin'
        });

        console.log('Admin created successfully');
        console.log('Admin email:', admin.email);

    } catch (error) {
        console.error('Error creating admin:', error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
};

createAdmin();
