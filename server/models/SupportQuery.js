const mongoose = require('mongoose');

const supportQuerySchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 255 },
    subject: { type: String, maxlength: 255, default: null },
    message: { type: String, required: true },
    status: { type: String, enum: ['OPEN', 'CLOSED'], default: 'OPEN' },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

module.exports = mongoose.model('SupportQuery', supportQuerySchema);
