
require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const connectdb = require('./db/db');
const User = require('./backend/models/user');

const createAdmin = async () => {
    try {
        const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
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

        // Connect to MongoDB
        await connectdb();

        // Find Admin using configured email
        const existingUser = await User.findOne({
            email: adminEmail
        });

        // Prevent changing a non-admin account
        if (existingUser && existingUser.role !== 'admin') {
            throw new Error(
                'This email already belongs to a non-admin account'
            );
        }

        // Hash the configured password
        const hashedPassword = await bcrypt.hash(
            adminPassword,
            10
        );

        if (existingUser) {
            // Update existing Admin password
            existingUser.password = hashedPassword;
            await existingUser.save();

            console.log('Admin password updated successfully');
            console.log('Admin email:', existingUser.email);

        } else {
            // Prevent duplicate Admin accounts
            const anotherAdmin = await User.findOne({
                role: 'admin'
            });

            if (anotherAdmin) {
                throw new Error(
                    'Another Admin already exists with a different email'
                );
            }

            // Create new Admin
            const admin = await User.create({
                name: 'Platform Admin',
                email: adminEmail,
                password: hashedPassword,
                role: 'admin'
            });

            console.log('Admin created successfully');
            console.log('Admin email:', admin.email);
        }

    } catch (error) {
        console.error('Admin setup failed:', error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.disconnect();
        }
    }
};

createAdmin();
