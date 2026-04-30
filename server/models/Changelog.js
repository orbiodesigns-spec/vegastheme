const mongoose = require('mongoose');

const changelogSchema = new mongoose.Schema({
    version: { type: String, required: true, maxlength: 50 },
    description: { type: String, default: null },
    pdfUrl: { type: String, maxlength: 255, default: null },
    releaseDate: { type: Date, default: null },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

module.exports = mongoose.model('Changelog', changelogSchema);
