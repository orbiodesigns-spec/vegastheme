const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true, maxlength: 255 },
    description: { type: String, default: null },
    price: { type: Number, required: true, default: 0.00 },
    fileUrl: { type: String, required: true, maxlength: 500 },
    fileType: { type: String, maxlength: 50, default: null },
    thumbnailUrl: { type: String, maxlength: 500, default: null },
    isActive: { type: Boolean, default: true },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

module.exports = mongoose.model('Product', productSchema);
