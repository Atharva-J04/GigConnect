const mongoose = require('mongoose');
const Category = require('../models/category');
const Worker = require('../models/worker');

// Get all categories
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });

        return res.status(200).json({ categories });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// Admin: create a category
const createCategory = async (req, res) => {
    try {
        const { name, description = '' } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Category name is required'
            });
        }

        const cleanName = name.trim();

        const existingCategory = await Category.findOne({
            name: { $regex: `^${cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' }
        });

        if (existingCategory) {
            return res.status(409).json({
                message: 'A category with this name already exists'
            });
        }

        const category = await Category.create({
            name: cleanName,
            description: description.trim()
        });

        return res.status(201).json({
            message: 'Category created successfully',
            category
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'A category with this name already exists'
            });
        }

        return res.status(500).json({ message: error.message });
    }
};

// Admin: update a category
const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description = '' } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid category ID' });
        }

        if (!name || !name.trim()) {
            return res.status(400).json({
                message: 'Category name is required'
            });
        }

        const cleanName = name.trim();
        const duplicate = await Category.findOne({
            _id: { $ne: id },
            name: {
                $regex: `^${cleanName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
                $options: 'i'
            }
        });

        if (duplicate) {
            return res.status(409).json({
                message: 'Another category with this name already exists'
            });
        }

        const category = await Category.findByIdAndUpdate(
            id,
            {
                name: cleanName,
                description: description.trim()
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        return res.status(200).json({
            message: 'Category updated successfully',
            category
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'A category with this name already exists'
            });
        }

        return res.status(500).json({ message: error.message });
    }
};

// Admin: delete a category only when no worker uses it
const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid category ID' });
        }

        const category = await Category.findById(id);

        if (!category) {
            return res.status(404).json({ message: 'Category not found' });
        }

        const linkedWorker = await Worker.exists({ category: id });

        if (linkedWorker) {
            return res.status(409).json({
                message: 'This category is assigned to one or more workers. Reassign those workers before deleting it.'
            });
        }

        await Category.findByIdAndDelete(id);

        return res.status(200).json({
            message: 'Category deleted successfully'
        });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory
};
