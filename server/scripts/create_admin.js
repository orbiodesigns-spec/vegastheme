const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { connectDB } = require('../config/db');
const Admin = require('../models/Admin');

async function createAdmin() {
    await connectDB();
    try {
        const username = 'admin';
        const password = 'adminpassword123'; // Change this heavily in production
        const hash = await bcrypt.hash(password, 10);

        console.log(`Creating Admin: ${username}`);

        await Admin.findOneAndUpdate(
            { username },
            { passwordHash: hash },
            { upsert: true, new: true }
        );

        console.log('✅ Admin user created successfully.');
        console.log(`Username: ${username}`);
        console.log(`Password: ${password}`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Failed to create admin:', err);
        process.exit(1);
    }
}

createAdmin();
