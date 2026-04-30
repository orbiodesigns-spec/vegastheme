const mongoose = require('mongoose');

const productPurchaseSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    transactionId: { type: String, default: null }, // Razorpay Payment ID
    pricePaid: { type: Number, default: 0 },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

productPurchaseSchema.index({ userId: 1 });

module.exports = mongoose.model('ProductPurchase', productPurchaseSchema);
