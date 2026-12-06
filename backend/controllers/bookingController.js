
const Booking = require('../models/booking');
const Worker = require('../models/worker');
const mongoose = require('mongoose');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// Create booking

const createBooking = async (req, res) => {
    try {
        const {
            workerId,
            serviceDescription,
            scheduledAt,
            serviceAddress
        } = req.body || {};

        // Check required fields
        if (
            !workerId ||
            typeof serviceDescription !== 'string' ||
            !serviceDescription.trim() ||
            !scheduledAt ||
            !serviceAddress
        ) {
            return res.status(400).json({
                message: 'All fields are required'
            });
        }

        // Validate worker ID
        if (!isValidObjectId(workerId)) {
            return res.status(400).json({
                message: 'Invalid worker ID'
            });
        }

        // Validate address fields
        const requiredAddressFields = [
            'city',
            'state',
            'pincode',
            'fullAddress'
        ];

        for (const field of requiredAddressFields) {
            if (
                typeof serviceAddress[field] !== 'string' ||
                !serviceAddress[field].trim()
            ) {
                return res.status(400).json({
                    message: `${field} is required`
                });
            }
        }

        // Validate 6-digit pincode
        if (!/^\d{6}$/.test(serviceAddress.pincode.trim())) {
            return res.status(400).json({
                message: 'Please provide a valid 6-digit pincode'
            });
        }

        // Validate full address length
        if (serviceAddress.fullAddress.trim().length < 5) {
            return res.status(400).json({
                message: 'Full address must be at least 5 characters long'
            });
        }

        // Validate booking date
        const bookingDate = new Date(scheduledAt);

        if (
            isNaN(bookingDate.getTime()) ||
            bookingDate <= new Date()
        ) {
            return res.status(400).json({
                message: 'Please provide a valid future booking date'
            });
        }

        // Booking duration: 60 minutes
        const bookingEnd = new Date(
            bookingDate.getTime() + 60 * 60 * 1000
        );

        // Check worker existence
        const worker = await Worker.findById(workerId);

        if (!worker) {
            return res.status(404).json({
                message: 'Worker not found'
            });
        }

        // Check worker availability
        if (!worker.availability) {
            return res.status(400).json({
                message: 'Worker is currently unavailable'
            });
        }

        // Check booking time conflict
        const conflictingBooking = await Booking.findOne({
            worker: workerId,
            status: { $in: ['pending', 'accepted'] },
            scheduledAt: { $lt: bookingEnd },
            scheduledEndAt: { $gt: bookingDate }
        });

        if (conflictingBooking) {
            return res.status(409).json({
                message: 'Worker already has a booking during this time'
            });
        }

        // Create booking
        const booking = await Booking.create({
            customer: req.user.userId,
            worker: workerId,
            serviceDescription: serviceDescription.trim(),
            scheduledAt: bookingDate,
            scheduledEndAt: bookingEnd,
            serviceAddress: {
                city: serviceAddress.city.trim(),
                state: serviceAddress.state.trim(),
                pincode: serviceAddress.pincode.trim(),
                fullAddress: serviceAddress.fullAddress.trim()
            }
        });

        return res.status(201).json({
            message: 'Booking request created successfully',
            booking
        });

    } catch (error) {

        // Handle Mongoose validation errors
        if (error.name === 'ValidationError') {
            const firstError = Object.values(error.errors)[0];

            return res.status(400).json({
                message: firstError.message
            });
        }

        // Handle invalid MongoDB values
        if (error.name === 'CastError') {
            return res.status(400).json({
                message: 'Invalid input value'
            });
        }

        console.error('Create booking error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};



// Get bookings for logged-in worker
const getWorkerBookings = async (req, res) => {
    try {
        const worker = await Worker.findOne({
            user: req.user.userId
        });

        if (!worker) {
            return res.status(404).json({
                message: 'Worker profile not found'
            });
        }

        const bookings = await Booking.find({
            worker: worker._id
        })
            .populate('customer', 'name email')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: 'Worker bookings fetched successfully',
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error('Get worker bookings error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};


// Worker accepts or rejects booking
const updateBookingStatus = async (req, res) => {
    try {
        const { bookingId } = req.params;
        const status = req.body?.status;

        if (!isValidObjectId(bookingId)) {
            return res.status(400).json({
                message: 'Invalid booking ID'
            });
        }

        if (!['accepted', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be accepted or rejected'
            });
        }

        const worker = await Worker.findOne({
            user: req.user.userId
        });

        if (!worker) {
            return res.status(404).json({
                message: 'Worker profile not found'
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            worker: worker._id
        });

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        if (booking.status !== 'pending') {
            return res.status(400).json({
                message: 'Only pending bookings can be updated'
            });
        }

        if (status === 'accepted') {
            const conflictingBooking = await Booking.findOne({
                _id: { $ne: booking._id },
                worker: worker._id,
                status: 'accepted',
                scheduledAt: { $lt: booking.scheduledEndAt },
                scheduledEndAt: { $gt: booking.scheduledAt }
            });

            if (conflictingBooking) {
                return res.status(409).json({
                    message: 'You already have an accepted booking during this time'
                });
            }
        }

        booking.status = status;
        await booking.save();

        return res.status(200).json({
            message: `Booking ${status} successfully`,
            booking
        });

    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error('Update booking status error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};


// Get bookings for logged-in customer
const getCustomerBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            customer: req.user.userId
        })
            .populate('worker')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: 'Customer bookings fetched successfully',
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error('Get customer bookings error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};


// Customer cancels booking
const cancelBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;

        if (!isValidObjectId(bookingId)) {
            return res.status(400).json({
                message: 'Invalid booking ID'
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            customer: req.user.userId
        });

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        if (!['pending', 'accepted'].includes(booking.status)) {
            return res.status(400).json({
                message: 'This booking cannot be cancelled'
            });
        }

        booking.status = 'cancelled';
        await booking.save();

        return res.status(200).json({
            message: 'Booking cancelled successfully',
            booking
        });

    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error('Cancel booking error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};


// Worker completes booking
const completeBooking = async (req, res) => {
    try {
        const { bookingId } = req.params;

        if (!isValidObjectId(bookingId)) {
            return res.status(400).json({
                message: 'Invalid booking ID'
            });
        }

        const worker = await Worker.findOne({
            user: req.user.userId
        });

        if (!worker) {
            return res.status(404).json({
                message: 'Worker profile not found'
            });
        }

        const booking = await Booking.findOne({
            _id: bookingId,
            worker: worker._id
        });

        if (!booking) {
            return res.status(404).json({
                message: 'Booking not found'
            });
        }

        if (booking.status !== 'accepted') {
            return res.status(400).json({
                message: 'Only accepted bookings can be completed'
            });
        }

        booking.status = 'completed';
        await booking.save();

        return res.status(200).json({
            message: 'Booking completed successfully',
            booking
        });

    } catch (error) {
        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                message: error.message
            });
        }

        console.error('Complete booking error:', error);

        return res.status(500).json({
            message: 'Internal server error'
        });
    }
};


module.exports = {
    createBooking,
    getWorkerBookings,
    updateBookingStatus,
    getCustomerBookings,
    cancelBooking,
    completeBooking
};
