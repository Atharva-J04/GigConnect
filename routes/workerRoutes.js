const express = require('express');
const router = express.Router();

const {
    createWorkerProfile,
    getAllWorkers,
    getWorkerById,
    getMyProfile,
    updateWorkerProfile,
    getNearbyWorkers
} = require('../backend/controllers/workerController');

const {
    authenticateUser,
    authorizeRole
} = require('../backend/middleware/authMiddleware');

router.get('/nearby', getNearbyWorkers);

// Public worker listing
router.get('/', getAllWorkers);

// Only logged-in workers
router.post(
    '/profile',
    authenticateUser,
    authorizeRole('worker'),
    createWorkerProfile
);

router.get(
    '/my-profile',
    authenticateUser,
    authorizeRole('worker'),
    getMyProfile
);

router.patch(
    '/my-profile',
    authenticateUser,
    authorizeRole('worker'),
    updateWorkerProfile
);

// Public individual worker details
// Keep this route after specific routes such as /nearby and /my-profile.
router.get('/:id', getWorkerById);

module.exports = router;
