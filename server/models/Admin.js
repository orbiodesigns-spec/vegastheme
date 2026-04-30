const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, maxlength: 50, trim: true },
    passwordHash: { type: String, required: true, maxlength: 255 },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

module.exports = mongoose.model('Admin', adminSchema);
