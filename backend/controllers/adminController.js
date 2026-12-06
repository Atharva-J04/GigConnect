
const User = require('../models/user');
const Worker = require('../models/worker');
const Booking = require('../models/booking');
const Review = require('../models/review');

// Admin dashboard statistics
const getAdminDashboardStats = async (req, res) => {
    try {
        const [
            totalUsers,
            totalCustomers,
            totalWorkers,
            verifiedWorkers,
            pendingWorkers,
            rejectedWorkers,
            totalBookings,
            completedBookings,
            pendingBookings,
            totalReviews
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: 'customer' }),
            Worker.countDocuments(),
            Worker.countDocuments({ verificationStatus: 'verified' }),
            Worker.countDocuments({ verificationStatus: 'pending' }),
            Worker.countDocuments({ verificationStatus: 'rejected' }),
            Booking.countDocuments(),
            Booking.countDocuments({ status: 'completed' }),
            Booking.countDocuments({ status: 'pending' }),
            Review.countDocuments()
        ]);

        res.status(200).json({
            message: "Admin dashboard statistics fetched successfully",

            users: {
                total: totalUsers,
                customers: totalCustomers,
                workers: totalWorkers
            },

            workerVerification: {
                verified: verifiedWorkers,
                pending: pendingWorkers,
                rejected: rejectedWorkers
            },

            bookings: {
                total: totalBookings,
                completed: completedBookings,
                pending: pendingBookings
            },

            totalReviews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getAllBookingsForAdmin = async (req, res) => {
    try {
        const { status } = req.query;

        const filter = {};

        // Optional booking status filter
        if (status) {
            const allowedStatuses = [
                'pending',
                'accepted',
                'rejected',
                'cancelled',
                'completed'
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    message: "Invalid booking status"
                });
            }

            filter.status = status;
        }

        const bookings = await Booking.find(filter)
            .populate('customer', 'name email')
            .populate({
                path: 'worker',
                populate: {
                    path: 'user',
                    select: 'name email'
                }
            })
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "All bookings fetched successfully",
            count: bookings.length,
            bookings
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

const getAllReviewsForAdmin = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate('customer', 'name email')
            .populate({
                path: 'worker',
                populate: {
                    path: 'user',
                    select: 'name email'
                }
            })
            .populate('booking', 'serviceDescription status scheduledAt')
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: "All reviews fetched successfully",
            count: reviews.length,
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    getAdminDashboardStats,
    getAllBookingsForAdmin,
    getAllReviewsForAdmin
};
