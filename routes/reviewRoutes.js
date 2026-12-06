
const express = require('express');
const router = express.Router();

const {
    authenticateUser,
    authorizeRole
} = require('../backend/middleware/authMiddleware');

const {
    createReview,
    getWorkerReviews
} = require('../backend/controllers/reviewController');

// Customer submits a review
router.post(
    '/',
    authenticateUser,
    authorizeRole('customer'),
    createReview
);

// Anyone can view a worker's reviews
router.get(
    '/worker/:workerId',
    getWorkerReviews
);

module.exports = router;
