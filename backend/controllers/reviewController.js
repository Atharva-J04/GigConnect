
const Review = require('../models/review');
const Booking = require('../models/booking');
const Worker = require('../models/worker');
const mongoose = require('mongoose');

// Customer submits a review
const createReview = async (req, res) => {
    try {
        const { bookingId, rating, comment } = req.body;

        if (!bookingId || rating === undefined) {
            return res.status(400).json({
                message: "Booking ID and rating are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(bookingId)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return res.status(400).json({
                message: "Rating must be an integer between 1 and 5"
            });
        }

        const booking = await Booking.findById(bookingId);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        if (booking.customer.toString() !== req.user.userId) {
            return res.status(403).json({
                message: "You can only review your own bookings"
            });
        }

        if (booking.status !== 'completed') {
            return res.status(400).json({
                message: "You can only review completed bookings"
            });
        }

        const existingReview = await Review.findOne({
            booking: bookingId
        });

        if (existingReview) {
            return res.status(409).json({
                message: "You have already reviewed this booking"
            });
        }

        const worker = await Worker.findById(booking.worker);

        if (!worker) {
            return res.status(404).json({
                message: "Worker profile not found"
            });
        }

        const review = await Review.create({
            booking: bookingId,
            customer: req.user.userId,
            worker: worker._id,
            rating,
            comment: comment || ''
        });

        // Calculate updated rating summary
        const ratingSummary = await Review.aggregate([
            {
                $match: {
                    worker: worker._id
                }
            },
            {
                $group: {
                    _id: '$worker',
                    averageRating: { $avg: '$rating' },
                    totalReviews: { $sum: 1 }
                }
            }
        ]);

        // Update worker's rating
        await Worker.findByIdAndUpdate(worker._id, {
            averageRating: Number(
                ratingSummary[0].averageRating.toFixed(1)
            ),
            totalReviews: ratingSummary[0].totalReviews
        });

        res.status(201).json({
            message: "Review submitted successfully",
            review,
            averageRating: Number(
                ratingSummary[0].averageRating.toFixed(1)
            ),
            totalReviews: ratingSummary[0].totalReviews
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this booking"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};

// Get reviews for a worker
const getWorkerReviews = async (req, res) => {
    try {
        const { workerId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(workerId)) {
            return res.status(400).json({
                message: "Invalid worker ID"
            });
        }

        const reviews = await Review.find({
            worker: workerId
        })
            .populate('customer', 'name')
            .sort({ createdAt: -1 });

        const totalReviews = reviews.length;

        const averageRating = totalReviews > 0
            ? Number((
                reviews.reduce((sum, review) => sum + review.rating, 0) /
                totalReviews
            ).toFixed(1))
            : 0;

        res.status(200).json({
            message: "Worker reviews fetched successfully",
            totalReviews,
            averageRating,
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createReview,
    getWorkerReviews
};
