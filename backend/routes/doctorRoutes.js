const express = require('express');
const router = express.Router();
const Doctor = require('../models/Doctor');
const { authMiddleware } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// GET /api/doctors - Return all doctors
router.get('/', async (req, res) => {
    try {
        const { search } = req.query;
        
        let query = {};
        
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { specialization: { $regex: search, $options: 'i' } },
                { symptomsHandled: { $regex: search, $options: 'i' } }
            ];
        }
        
        const doctors = await Doctor.find(query).select('-passwordHash');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctors', error: error.message });
    }
});

// GET /api/doctors/available - Return available doctors
router.get('/available', async (req, res) => {
    try {
        const doctors = await Doctor.find({ isAvailable: true }).select('-passwordHash');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching available doctors', error: error.message });
    }
});

// GET /api/doctors/specialization/:specialization
router.get('/specialization/:specialization', async (req, res) => {
    try {
        const { specialization } = req.params;
        const doctors = await Doctor.find({
            specialization: { $regex: specialization, $options: 'i' }
        }).select('-passwordHash');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctors by specialization', error: error.message });
    }
});

// GET /api/doctors/symptom/:symptom
router.get('/symptom/:symptom', async (req, res) => {
    try {
        const { symptom } = req.params;
        const doctors = await Doctor.find({
            symptomsHandled: { $regex: symptom, $options: 'i' }
        }).select('-passwordHash');
        res.json(doctors);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctors by symptom', error: error.message });
    }
});

// GET /api/doctors/:id - Return single doctor
router.get('/:id', async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).select('-passwordHash');
        if (!doctor) {
            return res.status(404).json({ message: 'Doctor not found' });
        }
        res.json(doctor);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching doctor', error: error.message });
    }
});

// POST /api/doctors - Create new doctor
router.post('/', async (req, res) => {
    try {
        const { name, email, specialization, consultationFee, password } = req.body;

        // Basic validation
        if (!name || !email || !specialization || !consultationFee || !password) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const existingDoctor = await Doctor.findOne({ email });
        if (existingDoctor) {
            return res.status(400).json({ message: 'Doctor already exists' });
        }

        const doctor = new Doctor({
            ...req.body,
            passwordHash: password // Will be hashed by pre-save hook
        });

        await doctor.save();

        const doctorResponse = doctor.toObject();
        delete doctorResponse.passwordHash;

        res.status(201).json({ message: 'Doctor created successfully', doctor: doctorResponse });
    } catch (error) {
        res.status(500).json({ message: 'Error creating doctor', error: error.message });
    }
});

// POST /api/doctors/login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const doctor = await Doctor.findOne({ email });
        if (!doctor) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const isMatch = await doctor.comparePassword(password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { userId: doctor._id, role: 'doctor' },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: doctor._id,
                name: doctor.name,
                email: doctor.email,
                role: 'doctor'
            }
        });
    } catch (error) {
        res.status(500).json({ message: 'Login error', error: error.message });
    }
});

module.exports = router;
