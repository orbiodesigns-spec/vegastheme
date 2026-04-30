const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { connectDB } = require('../config/db');
const Admin = require('../models/Admin');

async function resetAdmin() {
    await connectDB();
    try {
        const username = 'admin';
        const password = 'Himanshu@k9311995415';
        const hash = await bcrypt.hash(password, 10);

        console.log(`Resetting Admin: ${username}`);

        await Admin.findOneAndUpdate(
            { username },
            { passwordHash: hash },
            { upsert: true, new: true }
        );

        console.log('✅ Admin credentials updated successfully.');
        console.log(`Username: ${username}`);
        console.log(`Password: ${password}`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Failed to reset admin:', err);
        process.exit(1);
    }
}

resetAdmin();
