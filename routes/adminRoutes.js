
const express = require('express');
const router = express.Router();

const {
    authenticateUser,
    authorizeRole
} = require('../backend/middleware/authMiddleware');

const {
    getAllWorkersForAdmin
} = require('../backend/controllers/workerController');

const {
    reviewWorkerVerification
} = require('../backend/controllers/verificationController');

const {
    getAllUsersForAdmin
} = require('../backend/controllers/userController');

const {
    getAdminDashboardStats,
    getAllBookingsForAdmin,
    getAllReviewsForAdmin
} = require('../backend/controllers/adminController');

// Admin dashboard
router.get(
    '/dashboard',
    authenticateUser,
    authorizeRole('admin'),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Admin Dashboard",
            admin: req.user
        });
    }
);

// Admin dashboard statistics
router.get(
    '/dashboard/stats',
    authenticateUser,
    authorizeRole('admin'),
    getAdminDashboardStats
);

// Admin gets all workers
router.get(
    '/workers',
    authenticateUser,
    authorizeRole('admin'),
    getAllWorkersForAdmin
);

// Admin approves or rejects worker verification
router.patch(
    '/workers/:workerId/verification',
    authenticateUser,
    authorizeRole('admin'),
    reviewWorkerVerification
);

// Admin gets all registered users
router.get(
    '/users',
    authenticateUser,
    authorizeRole('admin'),
    getAllUsersForAdmin
);

// Admin gets all bookings
router.get(
    '/bookings',
    authenticateUser,
    authorizeRole('admin'),
    getAllBookingsForAdmin
);

// Admin gets all reviews
router.get(
    '/reviews',
    authenticateUser,
    authorizeRole('admin'),
    getAllReviewsForAdmin
);

module.exports = router;
