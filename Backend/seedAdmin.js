import mongoose from 'mongoose';
import Admin from './models/Admin.js';
import config from './config/config.js';

const seedAdmin = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(config.mongoUri);
        console.log('Connected to MongoDB');

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email: 'vinay@gmail.com' });
        
        if (existingAdmin) {
            console.log('Admin already exists with email: vinay@gmail.com');
            await mongoose.connection.close();
            return;
        }

        // Create new admin
        const newAdmin = new Admin({
            email: 'vinay@gmail.com',
            password: 'password'
        });

        await newAdmin.save();
        console.log('Admin created successfully with email: vinay@gmail.com');
        console.log('Password: password');

        await mongoose.connection.close();
    } catch (error) {
        console.error('Error seeding admin:', error.message);
        process.exit(1);
    }
};

seedAdmin();
