const path = require('path');
const Worker = require('../models/worker');
const {
    uploadPrivateDocument,
    generateSignedDocumentUrl
} = require('../services/imagekitService');

// Worker uploads one verification document per request.
const submitVerificationDocuments = async (req, res) => {
    try {
        const { documentType } = req.body;

        if (!documentType || !documentType.trim()) {
            return res.status(400).json({
                message: 'Please select a document type.'
            });
        }

        if (!req.file) {
            return res.status(400).json({
                message: 'Please select a document to upload.'
            });
        }

        const worker = await Worker.findOne({
            user: req.user.userId
        });

        if (!worker) {
            return res.status(404).json({
                message: 'Worker profile not found.'
            });
        }

        if (worker.verificationStatus === 'verified') {
            return res.status(400).json({
                message: 'Your profile is already verified.'
            });
        }

        const safeOriginalName = path
            .basename(req.file.originalname)
            .replace(/[^a-zA-Z0-9._-]/g, '_');

        const fileName = `worker-${worker._id}-${Date.now()}-${safeOriginalName}`;

        const uploadedFile = await uploadPrivateDocument(
            req.file,
            fileName
        );

        if (!uploadedFile.url || !uploadedFile.fileId || !uploadedFile.filePath) {
            return res.status(502).json({
                message: 'File upload did not return the expected file details.'
            });
        }

        // Replace an earlier upload of the same document type.
        worker.verificationDocuments = worker.verificationDocuments.filter(
            document => document.documentType !== documentType.trim()
        );

        worker.verificationDocuments.push({
            documentType: documentType.trim(),
            documentUrl: uploadedFile.url,
            fileId: uploadedFile.fileId,
            filePath: uploadedFile.filePath,
            uploadedAt: new Date()
        });

        worker.verificationStatus = 'pending';
        worker.rejectionReason = null;
        worker.verifiedAt = null;

        await worker.save();

        return res.status(200).json({
            message: 'Verification document uploaded successfully. Your documents are pending admin review.',
            verificationStatus: worker.verificationStatus,
            verificationDocuments: worker.verificationDocuments.map(document => ({
                _id: document._id,
                documentType: document.documentType,
                uploadedAt: document.uploadedAt
            }))
        });
    } catch (error) {
        console.error('Verification document upload error:', error);

        return res.status(500).json({
            message: error.message || 'Could not upload verification document.'
        });
    }
};

// Admin approves or rejects worker verification.
const reviewWorkerVerification = async (req, res) => {
    try {
        const { workerId } = req.params;
        const { status, rejectionReason } = req.body;

        if (!['verified', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be verified or rejected.'
            });
        }

        if (status === 'rejected' && !rejectionReason?.trim()) {
            return res.status(400).json({
                message: 'Rejection reason is required.'
            });
        }

        const worker = await Worker.findById(workerId);

        if (!worker) {
            return res.status(404).json({
                message: 'Worker not found.'
            });
        }

        if (!worker.verificationDocuments?.length) {
            return res.status(400).json({
                message: 'Worker has not submitted verification documents.'
            });
        }

        worker.verificationStatus = status;

        if (status === 'verified') {
            worker.verifiedAt = new Date();
            worker.rejectionReason = null;
        } else {
            worker.verifiedAt = null;
            worker.rejectionReason = rejectionReason.trim();
        }

        await worker.save();

        return res.status(200).json({
            message: `Worker verification ${status} successfully.`,
            verificationStatus: worker.verificationStatus,
            rejectionReason: worker.rejectionReason,
            verifiedAt: worker.verifiedAt
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Worker checks their own verification status.
const getMyVerificationStatus = async (req, res) => {
    try {
        const worker = await Worker.findOne({
            user: req.user.userId
        }).select(
            'verificationStatus verificationDocuments.documentType verificationDocuments.uploadedAt rejectionReason verifiedAt'
        );

        if (!worker) {
            return res.status(404).json({
                message: 'Worker profile not found.'
            });
        }

        return res.status(200).json({
            verificationStatus: worker.verificationStatus,
            verificationDocuments: worker.verificationDocuments,
            rejectionReason: worker.rejectionReason,
            verifiedAt: worker.verifiedAt
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Only an authenticated admin can request a short-lived signed document URL.
const getAdminDocumentUrl = async (req, res) => {
    try {
        const { workerId, documentId } = req.params;

        const worker = await Worker.findById(workerId)
            .select('verificationDocuments');

        if (!worker) {
            return res.status(404).json({
                message: 'Worker not found.'
            });
        }

        const document = worker.verificationDocuments.id(documentId);

        if (!document) {
            return res.status(404).json({
                message: 'Verification document not found.'
            });
        }

        // Older test records may contain an external URL but no ImageKit file path.
        if (!document.filePath) {
            if (document.documentUrl) {
                return res.status(200).json({
                    url: document.documentUrl
                });
            }

            return res.status(404).json({
                message: 'Document file is not available.'
            });
        }

        const signedUrl = await generateSignedDocumentUrl(document.filePath);

        return res.status(200).json({
            url: signedUrl,
            expiresIn: 300
        });
    } catch (error) {
        console.error('Admin document URL error:', error);

        return res.status(500).json({
            message: error.message || 'Could not generate document access URL.'
        });
    }
};

module.exports = {
    submitVerificationDocuments,
    reviewWorkerVerification,
    getMyVerificationStatus,
    getAdminDocumentUrl
};
