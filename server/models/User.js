const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, maxlength: 255, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, maxlength: 255 },
    phoneNumber: { type: String, maxlength: 20, default: null },
    age: { type: Number, default: null },

    // Verification
    isEmailVerified: { type: Boolean, default: false },
    verificationToken: { type: String, maxlength: 100, default: null },

    // Trial Access
    trialUsed: { type: Boolean, default: false },
    trialExpiry: { type: Date, default: null },

    // Password Reset
    passwordResetToken: { type: String, default: null },
    passwordResetExpiry: { type: Date, default: null },

    // Status
    isActive: { type: Boolean, default: true },
}, {
    timestamps: true, // creates createdAt and updatedAt
});

// Index for faster email lookup
userSchema.index({ email: 1 });

module.exports = mongoose.model('User', userSchema);
