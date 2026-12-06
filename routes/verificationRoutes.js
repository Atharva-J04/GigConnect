const express = require('express');
const router = express.Router();

const {
    authenticateUser,
    authorizeRole
} = require('../backend/middleware/authMiddleware');

const uploadVerificationDocument = require('../backend/middleware/uploadVerification');

const {
    submitVerificationDocuments,
    getMyVerificationStatus,
    getAdminDocumentUrl
} = require('../backend/controllers/verificationController');

// Worker uploads a document using multipart/form-data.
router.post(
    '/submit',
    authenticateUser,
    authorizeRole('worker'),
    uploadVerificationDocument,
    submitVerificationDocuments
);

// Worker checks their own verification status.
router.get(
    '/my-status',
    authenticateUser,
    authorizeRole('worker'),
    getMyVerificationStatus
);

// Admin obtains a short-lived signed URL for a private document.
router.get(
    '/admin-document/:workerId/:documentId',
    authenticateUser,
    authorizeRole('admin'),
    getAdminDocumentUrl
);

module.exports = router;
