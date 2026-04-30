const mongoose = require('mongoose');

const subscriptionPlanSchema = new mongoose.Schema({
    _id: { type: String, required: true }, // e.g., 'monthly', 'semi_annual', 'yearly', 'gift'
    name: { type: String, required: true, maxlength: 100 },
    description: { type: String, default: null },
    price: { type: Number, required: true },
    durationMonths: { type: Number, required: true },
    isActive: { type: Boolean, default: true },
    displayOrder: { type: Number, default: 0 },
}, {
    _id: false, // We manage _id ourselves
    timestamps: false,
});

module.exports = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
