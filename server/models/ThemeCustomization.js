const mongoose = require('mongoose');

const themeCustomizationSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    layoutId: { type: String, ref: 'Layout', required: true },

    config: { type: mongoose.Schema.Types.Mixed, required: true }, // JSON config object
    publicToken: { type: String, maxlength: 64, unique: true, required: true },

    activeSessionId: { type: String, maxlength: 100, default: null },
    lastHeartbeat: { type: Date, default: null },
}, {
    timestamps: { createdAt: false, updatedAt: true }, // Only track updatedAt
});

// Compound unique index — one config per user per layout
themeCustomizationSchema.index({ userId: 1, layoutId: 1 }, { unique: true });
themeCustomizationSchema.index({ publicToken: 1 });

module.exports = mongoose.model('ThemeCustomization', themeCustomizationSchema);
