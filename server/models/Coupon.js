const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, maxlength: 50, uppercase: true, trim: true },
    discountType: { type: String, enum: ['PERCENT', 'FIXED'], required: true },
    discountValue: { type: Number, required: true },
    description: { type: String, default: null },

    // Optional restrictions
    layoutId: { type: String, ref: 'Layout', default: null },
    planId: { type: String, ref: 'SubscriptionPlan', default: null },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },

    maxUses: { type: Number, default: -1 }, // -1 = unlimited
    usedCount: { type: Number, default: 0 },
    expiryDate: { type: Date, default: null },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

module.exports = mongoose.model('Coupon', couponSchema);
