const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const SupportQuery = require('../models/SupportQuery');

async function debugSupport() {
    await connectDB();
    try {
        console.log('--- SUPPORT QUERIES ---');
        const rows = await SupportQuery.find().lean();
        console.table(rows.map(r => ({
            id: r._id.toString(),
            name: r.name,
            email: r.email,
            subject: r.subject,
            status: r.status,
            created_at: r.createdAt,
        })));

        console.log(`\nTotal: ${rows.length} queries`);

        // Try a test update
        if (rows.length > 0) {
            const id = rows[0]._id;
            console.log(`\nAttempting to update ID ${id} to CLOSED...`);
            await SupportQuery.findByIdAndUpdate(id, { status: 'CLOSED' });
            console.log("Update SUCCESS");

            console.log(`Attempting to update ID ${id} to OPEN...`);
            await SupportQuery.findByIdAndUpdate(id, { status: 'OPEN' });
            console.log("Update SUCCESS");
        } else {
            console.log("No rows to test update on.");
        }

        process.exit(0);
    } catch (err) {
        console.error('ERROR:', err);
        process.exit(1);
    }
}

debugSupport();
