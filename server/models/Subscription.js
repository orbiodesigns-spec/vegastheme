const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    planId: { type: String, ref: 'SubscriptionPlan', required: true },
    layoutId: { type: String, ref: 'Layout', default: 'master-standard' },

    startDate: { type: Date, required: true },
    expiryDate: { type: Date, required: true },

    pricePaid: { type: Number, required: true },
    orderId: { type: String, default: null },   // Razorpay Order ID
    paymentId: { type: String, default: null },  // Razorpay Payment ID

    status: { type: String, enum: ['ACTIVE', 'EXPIRED'], default: 'ACTIVE' },
    publicToken: { type: String, maxlength: 64, default: null },
}, {
    timestamps: true,
});

// Indexes for common queries
subscriptionSchema.index({ userId: 1 });
subscriptionSchema.index({ publicToken: 1 });
subscriptionSchema.index({ userId: 1, status: 1, expiryDate: 1 });

module.exports = mongoose.model('Subscription', subscriptionSchema);
