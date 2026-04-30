const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Layout = require('../models/Layout');
const ThemeCustomization = require('../models/ThemeCustomization');
const { sendVerificationEmail } = require('../utils/emailService');
const { verifyToken } = require('../middleware/authMiddleware');

function log(message, type = 'INFO') {
    console.log(`[${new Date().toISOString()}] [${type}] ${message}`);
}

// 2. REGISTER
router.post('/register', async (req, res) => {
    const { name, email, password, phone, age } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing fields' });

    try {
        const existing = await User.findOne({ email });
        if (existing) return res.status(400).json({ error: 'User already exists' });

        const hash = await bcrypt.hash(password, 10);
        const verificationToken = crypto.randomUUID();

        await User.create({
            fullName: name,
            email,
            passwordHash: hash,
            phoneNumber: phone,
            age,
            verificationToken,
            isEmailVerified: false,
        });

        // Send verification email
        const emailSent = await sendVerificationEmail(email, verificationToken);

        if (!emailSent) {
            log(`Warning: User registered but email failed to send: ${email}`, 'WARN');
        }

        res.status(201).json({ message: 'Registration successful. Please check your email to verify your account.' });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2b. VERIFY EMAIL
router.post('/verify', async (req, res) => {
    const { token } = req.body;
    try {
        const user = await User.findOne({ verificationToken: token });
        if (!user) return res.status(400).json({ error: 'Invalid token' });

        user.isEmailVerified = true;
        user.verificationToken = null;
        await user.save();

        res.json({ success: true, message: 'Email verified successfully!' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. LOGIN
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ error: 'Invalid credentials' });

        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match) return res.status(401).json({ error: 'Invalid credentials' });

        if (!user.isEmailVerified) {
            return res.status(403).json({ error: 'Email not verified. Please check your inbox.' });
        }

        // Check active subscription
        const subs = await Subscription.find({
            userId: user._id,
            status: 'ACTIVE',
            expiryDate: { $gt: new Date() }
        });
        const hasActiveSub = subs.length > 0;

        // Check trial
        const hasTrial = user.trialExpiry && new Date(user.trialExpiry) > new Date();

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '30d' }
        );

        // Set Cookie (30 Days)
        res.cookie('token', token, {
            httpOnly: true,
            secure: false, // Set to true in production with HTTPS
            sameSite: 'lax',
            maxAge: 30 * 24 * 60 * 60 * 1000 // 30 Days
        });

        res.json({
            id: user._id.toString(),
            name: user.fullName,
            email: user.email,
            phone: user.phoneNumber,
            hasAccess: hasActiveSub || hasTrial,
            accessType: hasActiveSub ? 'SUBSCRIPTION' : (hasTrial ? 'TRIAL' : 'NONE'),
            trialUsed: user.trialUsed,
            token
        });

    } catch (err) {
        log(`Login Failed: ${err.message}`, 'ERROR');
        res.status(500).json({ error: err.message });
    }
});

// 3a. GET ME (Refresh Profile)
router.get('/me', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if (!user) return res.status(404).json({ error: 'User not found' });

        // Get Subscriptions with layout info
        const subs = await Subscription.find({ userId: user._id, status: 'ACTIVE' });

        // Get Theme Configs
        const configs = await ThemeCustomization.find({ userId: user._id });

        let purchases = [];
        for (const sub of subs) {
            // Fetch layout info
            const layout = await Layout.findById(sub.layoutId);

            // Relaxed matching: Find ANY config for this layout, priority to matching token
            const config = configs.find(c => c.layoutId === sub.layoutId && c.publicToken === sub.publicToken) ||
                configs.find(c => c.layoutId === sub.layoutId);

            purchases.push({
                layoutId: sub.layoutId || 'master-standard',
                purchaseDate: sub.startDate,
                expiryDate: sub.expiryDate,
                durationLabel: sub.planId,
                pricePaid: sub.pricePaid,
                publicToken: sub.publicToken,
                savedThemeConfig: config ? config.config : null
            });
        }

        // NEW: Include layouts that have a saved config/token but NO active subscription
        configs.forEach(config => {
            const hasSub = purchases.some(p => p.layoutId === config.layoutId);
            if (!hasSub) {
                purchases.push({
                    layoutId: config.layoutId,
                    purchaseDate: config.updatedAt,
                    expiryDate: null,
                    durationLabel: 'saved-config',
                    pricePaid: 0,
                    publicToken: config.publicToken,
                    savedThemeConfig: config.config
                });
            }
        });

        // Inject Trial Access if Active
        const hasTrial = user.trialExpiry && new Date(user.trialExpiry) > new Date();
        if (hasTrial) {
            const trialLayoutId = 'master-standard';
            const hasSub = purchases.some(p => p.layoutId === trialLayoutId);

            if (!hasSub) {
                const config = configs.find(c => c.layoutId === trialLayoutId);
                purchases.push({
                    layoutId: trialLayoutId,
                    purchaseDate: new Date(),
                    expiryDate: user.trialExpiry,
                    durationLabel: 'trial',
                    pricePaid: 0,
                    publicToken: config ? config.publicToken : null,
                    savedThemeConfig: config ? config.config : null
                });
            }
        }

        res.json({
            id: user._id.toString(),
            name: user.fullName,
            email: user.email,
            phone: user.phoneNumber,
            age: user.age,
            created_at: user.createdAt,
            purchases: purchases
        });

    } catch (err) {
        log(`GetMe Failed: ${err.message}`, 'ERROR');
        res.status(500).json({ error: err.message });
    }
});

// 4. UPDATE PROFILE
router.put('/profile', verifyToken, async (req, res) => {
    const { name, phone, age } = req.body;
    try {
        await User.findByIdAndUpdate(req.user.id, {
            fullName: name,
            phoneNumber: phone,
            age: age
        });
        res.json({ success: true, message: "Profile updated successfully" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 5. LOGOUT
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ success: true, message: 'Logged out successfully' });
});

// 6. FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ error: 'User not found' });

        const resetToken = crypto.randomUUID();
        const expiry = new Date();
        expiry.setHours(expiry.getHours() + 1); // 1 Hour

        user.passwordResetToken = resetToken;
        user.passwordResetExpiry = expiry;
        await user.save();

        await require('../utils/emailService').sendPasswordResetEmail(email, resetToken);

        res.json({ success: true, message: 'Password reset email sent' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 7. RESET PASSWORD
router.post('/reset-password', async (req, res) => {
    const { token, newPassword } = req.body;
    try {
        const user = await User.findOne({
            passwordResetToken: token,
            passwordResetExpiry: { $gt: new Date() }
        });
        if (!user) return res.status(400).json({ error: 'Invalid or expired token' });

        const hash = await bcrypt.hash(newPassword, 10);

        user.passwordHash = hash;
        user.passwordResetToken = null;
        user.passwordResetExpiry = null;
        await user.save();

        res.json({ success: true, message: 'Password reset successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
