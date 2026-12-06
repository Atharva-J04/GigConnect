const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },

    skills: [{
        type: String,
        required: true
    }],

    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },

    experience: {
        type: Number,
        required: true,
        min: 0
    },

    description: {
        type: String,
        required: true
    },

    location: {
        city: String,
        state: String,
        pincode: String
    },

    geoLocation: {
        type: {
            type: String,
            enum: ['Point'],
            default: 'Point'
        },
        coordinates: {
            type: [Number]
        }
    },

    availability: {
        type: Boolean,
        default: true
    },

    averageRating: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },

    totalReviews: {
        type: Number,
        default: 0,
        min: 0
    },

    verificationStatus: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending'
    },

    verificationDocuments: [{
        documentType: {
            type: String,
            required: true
        },
        documentUrl: {
            type: String,
            required: true
        },
        fileId: {
            type: String,
            default: null
        },
        filePath: {
            type: String,
            default: null
        },
        uploadedAt: {
            type: Date,
            default: Date.now
        }
    }],

    rejectionReason: {
        type: String,
        default: null
    },

    verifiedAt: {
        type: Date,
        default: null
    }

}, { timestamps: true });

workerSchema.index({ geoLocation: '2dsphere' });

module.exports = mongoose.model('Worker', workerSchema);
