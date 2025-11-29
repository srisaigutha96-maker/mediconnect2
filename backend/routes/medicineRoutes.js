const express = require('express');
const router = express.Router();
const Medicine = require('../models/Medicine');

// GET /api/medicines - Load all medicines
router.get('/', async (req, res) => {
    try {
        const medicines = await Medicine.find().sort({ createdAt: -1 });
        res.json(medicines);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching medicines', error: error.message });
    }
});

// GET /api/medicines/search?q= - Search by name
router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ message: 'Search query is required' });
        }
        const medicines = await Medicine.find({
            name: { $regex: q, $options: 'i' }
        });
        res.json(medicines);
    } catch (error) {
        res.status(500).json({ message: 'Error searching medicines', error: error.message });
    }
});

// GET /api/medicines/category/:category - Filter by category
router.get('/category/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const medicines = await Medicine.find({ category });
        res.json(medicines);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching medicines by category', error: error.message });
    }
});

// POST /api/medicines - Add new medicine (Temporary Seeder)
router.post('/', async (req, res) => {
    try {
        const { name, description, category, price, stock, imageUrl } = req.body;

        const newMedicine = new Medicine({
            name,
            description,
            category,
            price,
            stock,
            imageUrl
        });

        await newMedicine.save();
        res.status(201).json({ message: 'Medicine added successfully', medicine: newMedicine });
    } catch (error) {
        res.status(500).json({ message: 'Error adding medicine', error: error.message });
    }
});

module.exports = router;
