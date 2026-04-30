const mongoose = require('mongoose');

const layoutSchema = new mongoose.Schema({
    _id: { type: String, required: true }, // e.g., 'master-standard', 'pro-custom'
    name: { type: String, required: true, maxlength: 100 },
    description: { type: String, default: null },
    thumbnailUrl: { type: String, maxlength: 255, default: null },
    previewUrl: { type: String, maxlength: 255, default: null },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },

    // Pricing
    basePrice: { type: Number, default: 0.00 },
    price1mo: { type: Number, default: null },
    price3mo: { type: Number, default: null },
    price6mo: { type: Number, default: null },
    price1yr: { type: Number, default: null },
}, {
    _id: false, // We manage _id ourselves
    timestamps: false,
});

module.exports = mongoose.model('Layout', layoutSchema);
