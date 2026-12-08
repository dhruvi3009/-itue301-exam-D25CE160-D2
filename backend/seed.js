require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const SEED_DOCTORS = [
  {
    name: 'Dr. Ananya Mehta',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Desai',
    specialization: 'General Medicine',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Siddharth Rao',
    specialization: 'Orthopedics',
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: 'Dr. Kavita Nair',
    specialization: 'Dermatology',
    consultationFee: 650,
    isAvailable: false,
  },
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    for (const doc of SEED_DOCTORS) {
      await Doctor.updateOne(
        { name: doc.name, specialization: doc.specialization },
        { $setOnInsert: doc },
        { upsert: true }
      );
    }

    // Seed third-entity Clinic Coordinator account (role: 'admin') to manage the Doctor Panel
    const clinicAdminEmail = 'clinic@medislot.in';
    const existingClinicAdmin = await User.findOne({ email: clinicAdminEmail });
    if (!existingClinicAdmin) {
      const hashedAdminPassword = await bcrypt.hash('Clinic@123', 10);
      await User.create({
        name: 'MediSlot Clinic Desk',
        email: clinicAdminEmail,
        password: hashedAdminPassword,
        phone: '9876500000',
        role: 'admin',
      });
    }

    // Also keep a doctor role account in MongoDB for Task 3/4 role tests
    const doctorEmail = 'doctor@medislot.in';
    const existingDoctorUser = await User.findOne({ email: doctorEmail });
    if (!existingDoctorUser) {
      const hashedPassword = await bcrypt.hash('Doctor@123', 10);
      await User.create({
        name: 'Dr. Ananya Mehta',
        email: doctorEmail,
        password: hashedPassword,
        phone: '9876500001',
        role: 'doctor',
      });
    }

    const count = await Doctor.countDocuments();
    console.log(`Seeding complete. Total doctors in collection: ${count}`);
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
}

seedDatabase();
