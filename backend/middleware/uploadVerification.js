const multer = require('multer');

const allowedMimeTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png'
];

const allowedExtensions = ['.pdf', '.jpg', '.jpeg', '.png'];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },
    fileFilter: (req, file, callback) => {
        const extension = require('path')
            .extname(file.originalname)
            .toLowerCase();

        if (
            !allowedMimeTypes.includes(file.mimetype) ||
            !allowedExtensions.includes(extension)
        ) {
            return callback(
                new Error('Only PDF, JPG, JPEG and PNG files are allowed.')
            );
        }

        callback(null, true);
    }
});

const uploadVerificationDocument = (req, res, next) => {
    upload.single('document')(req, res, (error) => {
        if (error) {
            return res.status(400).json({
                message: error.code === 'LIMIT_FILE_SIZE'
                    ? 'File size must be 5 MB or less.'
                    : error.message
            });
        }

        next();
    });
};

module.exports = uploadVerificationDocument;
