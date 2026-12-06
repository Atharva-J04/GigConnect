const Worker = require('../models/worker');

// Create worker profile
const createWorkerProfile = async (req, res) => {
    try {
        const {
            skills,
            category,
            experience,
            description,
            location,
            geoLocation
        } = req.body;

        const existingWorker = await Worker.findOne({
            user: req.user.userId
        });

        if (existingWorker) {
            return res.status(409).json({
                message: 'Worker profile already exists'
            });
        }

        const worker = await Worker.create({
            user: req.user.userId,
            skills,
            category,
            experience,
            description,
            location,
            geoLocation
        });

        res.status(201).json({
            message: 'Worker profile created',
            worker
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get available workers with optional category and city filters
const getAllWorkers = async (req, res) => {
    try {
        const { category, city } = req.query;
        const filters = {
            availability: true
        };

        if (category) {
            if (!/^[0-9a-fA-F]{24}$/.test(category)) {
                return res.status(400).json({
                    message: 'Invalid category selected'
                });
            }
            filters.category = category;
        }

        if (city && city.trim()) {
            const escapedCity = city.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            filters['location.city'] = {
                $regex: escapedCity,
                $options: 'i'
            };
        }

        const workers = await Worker.find(filters)
            .select('user skills category experience description location availability averageRating totalReviews verificationStatus')
            .populate('user', 'name')
            .populate('category', 'name')
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: workers.length,
            workers
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get one worker's public profile by ID
const getWorkerById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                message: 'Invalid worker ID'
            });
        }

        const worker = await Worker.findById(id)
            .select('user skills category experience description location availability averageRating totalReviews verificationStatus createdAt')
            .populate('user', 'name')
            .populate('category', 'name');

        if (!worker) {
            return res.status(404).json({
                message: 'Worker not found'
            });
        }

        res.status(200).json({
            message: 'Worker profile fetched successfully',
            worker
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get logged-in worker profile
const getMyProfile = async (req, res) => {
    try {
        const worker = await Worker.findOne({
            user: req.user.userId
        })
            .populate('user', 'name email')
            .populate('category', 'name');

        if (!worker) {
            return res.status(404).json({
                message: 'Worker profile not found'
            });
        }

        res.status(200).json({ worker });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update worker profile
const updateWorkerProfile = async (req, res) => {
    try {
        const allowedFields = [
            'skills',
            'category',
            'experience',
            'description',
            'location',
            'availability',
            'geoLocation'
        ];

        const updates = {};
        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (updates.geoLocation !== undefined) {
            const geo = updates.geoLocation;
            const coordinates = geo.coordinates;

            if (
                geo.type !== 'Point' ||
                !Array.isArray(coordinates) ||
                coordinates.length !== 2
            ) {
                return res.status(400).json({
                    message: 'Invalid GeoJSON location format'
                });
            }

            const [longitude, latitude] = coordinates;

            if (
                typeof longitude !== 'number' ||
                typeof latitude !== 'number' ||
                !Number.isFinite(longitude) ||
                !Number.isFinite(latitude) ||
                longitude < -180 ||
                longitude > 180 ||
                latitude < -90 ||
                latitude > 90
            ) {
                return res.status(400).json({
                    message: 'Invalid longitude or latitude'
                });
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: 'No valid fields provided for update'
            });
        }

        const worker = await Worker.findOneAndUpdate(
            { user: req.user.userId },
            { $set: updates },
            { returnDocument: 'after', runValidators: true }
        )
            .populate('user', 'name email')
            .populate('category', 'name');

        if (!worker) {
            return res.status(404).json({
                message: 'Worker profile not found'
            });
        }

        res.status(200).json({
            message: 'Profile updated successfully',
            worker
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get nearby workers with distance
const getNearbyWorkers = async (req, res) => {
    try {
        const { longitude, latitude, maxDistance, category } = req.query;

        if (longitude === undefined || latitude === undefined) {
            return res.status(400).json({
                message: 'Longitude and latitude are required'
            });
        }

        const lng = Number(longitude);
        const lat = Number(latitude);
        const distance = maxDistance === undefined ? 5000 : Number(maxDistance);

        if (
            !Number.isFinite(lng) ||
            !Number.isFinite(lat) ||
            lng < -180 || lng > 180 ||
            lat < -90 || lat > 90 ||
            !Number.isFinite(distance) ||
            distance <= 0
        ) {
            return res.status(400).json({
                message: 'Invalid coordinates or distance'
            });
        }

        if (category && !/^[0-9a-fA-F]{24}$/.test(category)) {
            return res.status(400).json({
                message: 'Invalid category selected'
            });
        }

        const geoNearQuery = { availability: true };
        if (category) geoNearQuery.category = category;

        const workers = await Worker.aggregate([
            {
                $geoNear: {
                    near: {
                        type: 'Point',
                        coordinates: [lng, lat]
                    },
                    distanceField: 'distance',
                    maxDistance: distance,
                    spherical: true,
                    query: geoNearQuery
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: 'user',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: '_id',
                    as: 'category'
                }
            },
            { $unwind: '$category' },
            {
                $project: {
                    name: '$user.name',
                    email: '$user.email',
                    skills: 1,
                    category: '$category.name',
                    experience: 1,
                    description: 1,
                    location: 1,
                    availability: 1,
                    distance: {
                        $round: [
                            { $divide: ['$distance', 1000] },
                            2
                        ]
                    }
                }
            }
        ]);

        res.status(200).json({
            count: workers.length,
            workers
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Admin gets all workers
const getAllWorkersForAdmin = async (req, res) => {
    try {
        const workers = await Worker.find()
            .populate('user', 'name email')
            .populate('category', 'name')
            .select(
                'skills category experience description location availability verificationStatus verificationDocuments rejectionReason verifiedAt createdAt'
            )
            .sort({ createdAt: -1 });

        res.status(200).json({
            message: 'All workers fetched successfully',
            count: workers.length,
            workers
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createWorkerProfile,
    getAllWorkers,
    getWorkerById,
    getAllWorkersForAdmin,
    getMyProfile,
    updateWorkerProfile,
    getNearbyWorkers
};
