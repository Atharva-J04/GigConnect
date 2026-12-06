const express = require('express');
const router = express.Router();

const {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
} = require('../backend/controllers/categoryController');

const {
    authenticateUser,
    authorizeRole
} = require('../backend/middleware/authMiddleware');

// Public: categories are needed by worker/customer pages
router.get('/', getCategories);

// Admin-only category management
router.post(
    '/',
    authenticateUser,
    authorizeRole('admin'),
    createCategory
);

router.patch(
    '/:id',
    authenticateUser,
    authorizeRole('admin'),
    updateCategory
);

router.delete(
    '/:id',
    authenticateUser,
    authorizeRole('admin'),
    deleteCategory
);

module.exports = router;
