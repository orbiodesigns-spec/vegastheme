const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    orderId: { type: String, maxlength: 100, default: null },
    paymentId: { type: String, maxlength: 100, default: null },
    amount: { type: Number, default: null },
    status: { type: String, maxlength: 50, default: null },
}, {
    timestamps: { createdAt: true, updatedAt: false },
});

transactionSchema.index({ userId: 1 });

module.exports = mongoose.model('Transaction', transactionSchema);
