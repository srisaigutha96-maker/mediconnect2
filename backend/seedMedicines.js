const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Medicine = require('./models/Medicine');

dotenv.config();

const sampleMedicines = [
    // Basic Needs
    {
        name: 'Paracetamol 650mg Tablet',
        description: 'Effective for fever and mild pain relief.',
        category: 'Basic Needs',
        price: 30,
        mrp: 40,
        discount: 25,
        stock: 100,
        imageUrl: 'https://example.com/paracetamol.jpg'
    },
    {
        name: 'Hand Sanitizer 250ml',
        description: 'Kills 99.9% of germs instantly without water.',
        category: 'Basic Needs',
        price: 150,
        mrp: 200,
        discount: 25,
        stock: 50,
        imageUrl: 'https://example.com/sanitizer.jpg'
    },
    {
        name: 'Cotton Bandage Roll',
        description: 'Sterile cotton bandage for wound dressing.',
        category: 'Basic Needs',
        price: 50,
        mrp: 60,
        discount: 16,
        stock: 200,
        imageUrl: 'https://example.com/bandage.jpg'
    },
    // Medicines & Treatments
    {
        name: 'Dolo 650',
        description: 'Pain reliever and fever reducer.',
        category: 'Medicines & Treatments',
        price: 35,
        mrp: 45,
        discount: 22,
        stock: 150,
        imageUrl: 'https://example.com/dolo.jpg'
    },
    {
        name: 'Crocin Pain Relief',
        description: 'Fast relief from headache and body pain.',
        category: 'Medicines & Treatments',
        price: 40,
        mrp: 50,
        discount: 20,
        stock: 120,
        imageUrl: 'https://example.com/crocin.jpg'
    },
    {
        name: 'ORS Hydration Powder',
        description: 'Restores body fluids and electrolytes.',
        category: 'Medicines & Treatments',
        price: 20,
        mrp: 25,
        discount: 20,
        stock: 300,
        imageUrl: 'https://example.com/ors.jpg'
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/mediconnect', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ MongoDB connected');

        // Clear existing sample data to avoid duplicates
        await Medicine.deleteMany({ category: { $in: ['Basic Needs', 'Medicines & Treatments'] } });
        console.log('🗑️  Cleared existing sample data');

        await Medicine.insertMany(sampleMedicines);
        console.log('✅ Sample medicines seeded successfully');

        mongoose.connection.close();
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
};

seedDB();
