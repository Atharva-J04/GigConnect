
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({

    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },

    worker: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Worker',
        required: true
    },

    serviceDescription: {
        type: String,
        required: true,
        trim: true,
        minlength: 3
    },

    scheduledAt: {
        type: Date,
        required: true
    },

    scheduledEndAt: {
        type: Date,
        required: true
    },

    serviceAddress: {
        city: {
            type: String,
            required: true,
            trim: true
        },

        state: {
            type: String,
            required: true,
            trim: true
        },

        pincode: {
            type: String,
            required: true,
            match: [/^\d{6}$/, 'Please provide a valid 6-digit pincode']
        },

        fullAddress: {
            type: String,
            required: true,
            trim: true,
            minlength: [5, 'Full address must be at least 5 characters long']
        }
    },

    status: {
        type: String,
        enum: [
            'pending',
            'accepted',
            'rejected',
            'cancelled',
            'completed'
        ],
        default: 'pending'
    }

}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
