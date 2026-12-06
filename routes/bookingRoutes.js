
const express = require('express');
const router = express.Router();

const {
    authenticateUser,
    authorizeRole
} = require('../backend/middleware/authMiddleware');

const {
    createBooking,
    getWorkerBookings,
    updateBookingStatus,
    getCustomerBookings,
    cancelBooking,
    completeBooking
} = require('../backend/controllers/bookingController');

// Customer creates booking
router.post(
    '/',
    authenticateUser,
    authorizeRole('customer'),
    createBooking
);

// Worker views bookings
router.get(
    '/worker',
    authenticateUser,
    authorizeRole('worker'),
    getWorkerBookings
);

// Worker accepts/rejects booking
router.patch(
    '/:bookingId/status',
    authenticateUser,
    authorizeRole('worker'),
    updateBookingStatus
);

// Worker completes booking
router.patch(
    '/:bookingId/complete',
    authenticateUser,
    authorizeRole('worker'),
    completeBooking
);

// Customer views bookings
router.get(
    '/my-bookings',
    authenticateUser,
    authorizeRole('customer'),
    getCustomerBookings
);

// Customer cancels booking
router.patch(
    '/:bookingId/cancel',
    authenticateUser,
    authorizeRole('customer'),
    cancelBooking
);

module.exports = router;
