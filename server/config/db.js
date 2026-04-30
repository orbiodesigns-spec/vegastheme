require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            // Mongoose 8 uses these defaults, but being explicit for clarity
            serverSelectionTimeoutMS: 5000,
            heartbeatFrequencyMS: 10000,
        });
        console.log('✓ MongoDB Atlas connected successfully');
    } catch (err) {
        console.error(`❌ MongoDB connection failed: ${err.message}`);
        console.error('Check your .env file and ensure MONGO_URI is correct');
        process.exit(1);
    }
};

// Connection event listeners
mongoose.connection.on('disconnected', () => {
    console.warn('⚠ MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
    console.error(`MongoDB connection error: ${err.message}`);
});

module.exports = { connectDB, mongoose };
