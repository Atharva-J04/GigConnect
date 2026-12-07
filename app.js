
require('dotenv').config();

const express = require('express');
const cors = require('cors');

const app = express();

const userRoutes = require('./routes/userRoutes');
const workerRoutes = require('./routes/workerRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const verificationRoutes = require('./routes/verificationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const reviewRoutes = require('./routes/reviewRoutes');

// Allowed frontend origins
const allowedOrigins = [
    'http://localhost:5173',
    process.env.FRONTEND_URL
].filter(Boolean).map(origin => origin.replace(/\/$/, ''));

// CORS configuration
app.use(cors({
    origin: (origin, callback) => {
        const isAllowedVercelOrigin = origin &&
            /^https:\/\/gig-connect(?:-[a-z0-9-]+)?\.vercel\.app$/i.test(origin);

        if (
            !origin ||
            allowedOrigins.includes(origin) ||
            isAllowedVercelOrigin
        ) {
            callback(null, true);
        } else {
            callback(new Error(`Not allowed by CORS: ${origin}`));
        }
    }
}));

app.use(express.json());

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);

module.exports = app;
