const mongoose = require('mongoose');

const installationVideoSchema = new mongoose.Schema({
    title: { type: String, required: true, maxlength: 255 },
    videoUrl: { type: String, required: true, maxlength: 500 },
    thumbnailUrl: { type: String, maxlength: 500, default: null },
    displayOrder: { type: Number, default: 0 },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

module.exports = mongoose.model('InstallationVideo', installationVideoSchema);
