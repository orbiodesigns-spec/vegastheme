const express = require('express');
const router = express.Router();
const Layout = require('../models/Layout');
const Changelog = require('../models/Changelog');
const SupportQuery = require('../models/SupportQuery');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Product = require('../models/Product');
const Subscription = require('../models/Subscription');
const ThemeCustomization = require('../models/ThemeCustomization');
const Setting = require('../models/Setting');
const InstallationVideo = require('../models/InstallationVideo');
const Coupon = require('../models/Coupon');

// 21. GET LAYOUTS (Public)
router.get('/layouts', async (req, res) => {
    try {
        const rows = await Layout.find({ isActive: true })
            .select('_id name description thumbnailUrl')
            .sort({ displayOrder: 1 });

        const result = rows.map(r => ({
            id: r._id,
            name: r.name,
            description: r.description,
            thumbnail_url: r.thumbnailUrl,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUBLIC: Get Changelogs
router.get('/changelogs', async (req, res) => {
    try {
        const rows = await Changelog.find().sort({ releaseDate: -1, createdAt: -1 });
        const result = rows.map(r => ({
            id: r._id,
            version: r.version,
            description: r.description,
            pdf_url: r.pdfUrl,
            release_date: r.releaseDate,
            created_at: r.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUBLIC: Submit Support Query
router.post('/support', async (req, res) => {
    const { name, email, subject, message } = req.body;
    try {
        await SupportQuery.create({ name, email, subject, message });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// NEW: Get Subscription Plans (Public)
router.get('/subscription-plans', async (req, res) => {
    try {
        const rows = await SubscriptionPlan.find({ isActive: true })
            .sort({ displayOrder: 1 });

        const result = rows.map(r => ({
            id: r._id,
            name: r.name,
            description: r.description,
            duration_months: r.durationMonths,
            price: r.price,
            display_order: r.displayOrder,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUBLIC: Get All Active Products
router.get('/products', async (req, res) => {
    try {
        const rows = await Product.find({ isActive: true }).sort({ createdAt: -1 });
        const result = rows.map(r => ({
            id: r._id,
            name: r.name,
            description: r.description,
            price: r.price,
            thumbnail_url: r.thumbnailUrl,
            file_type: r.fileType,
            created_at: r.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUBLIC: Get Single Product
router.get('/products/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const r = await Product.findOne({ _id: id, isActive: true });
        if (!r) return res.status(404).json({ error: 'Product not found' });
        res.json({
            id: r._id,
            name: r.name,
            description: r.description,
            price: r.price,
            thumbnail_url: r.thumbnailUrl,
            file_type: r.fileType,
            created_at: r.createdAt,
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 24. PUBLIC LAYOUT VIEW (OBS)
router.get('/public/:token', async (req, res) => {
    const { token } = req.params;
    const { sessionId } = req.query;

    try {
        let layoutId, userId;

        // 1. Check Subscriptions (Paid Access)
        const sub = await Subscription.findOne({ publicToken: token, status: 'ACTIVE' });

        if (sub) {
            layoutId = sub.layoutId;
            userId = sub.userId;

            if (new Date(sub.expiryDate) < new Date()) {
                return res.json({ isExpired: true });
            }
        } else {
            // 2. Check Customizations (Trial Access)
            const theme = await ThemeCustomization.findOne({ publicToken: token });

            if (!theme) {
                return res.status(404).json({ error: 'Layout invalid or expired' });
            }

            layoutId = theme.layoutId;
            userId = theme.userId;
        }

        // 3. Get Configuration & Handle Session
        const config = await ThemeCustomization.findOne({ userId, layoutId });

        let configData = null;
        if (config) {
            configData = config.config;

            // Session Lock Logic
            if (sessionId) {
                config.activeSessionId = sessionId;
                config.lastHeartbeat = new Date();
                await config.save();
            }
        }

        res.json({
            layoutId: layoutId,
            config: configData,
            isExpired: false
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/public/heartbeat', async (req, res) => {
    const { token, sessionId } = req.body;
    try {
        const sub = await Subscription.findOne({ publicToken: token });
        if (sub) {
            await ThemeCustomization.findOneAndUpdate(
                { userId: sub.userId, layoutId: sub.layoutId, activeSessionId: sessionId },
                { lastHeartbeat: new Date() }
            );
        }
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUBLIC: Get Global Settings
router.get('/settings', async (req, res) => {
    try {
        const rows = await Setting.find();
        const settings = {};
        rows.forEach(row => {
            settings[row._id] = row.value;
        });
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUBLIC: Get Installation Videos
router.get('/installation-videos', async (req, res) => {
    try {
        const rows = await InstallationVideo.find().sort({ displayOrder: 1 });
        const result = rows.map(r => ({
            id: r._id,
            title: r.title,
            video_url: r.videoUrl,
            thumbnail_url: r.thumbnailUrl,
            display_order: r.displayOrder,
            created_at: r.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// NEW: Verify Coupon
router.post('/coupons/verify', async (req, res) => {
    const { code, productId, planId, layoutId } = req.body;
    try {
        const coupon = await Coupon.findOne({ code });
        if (!coupon) return res.status(404).json({ error: 'Invalid coupon code' });

        // Check Expiry
        if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
            return res.status(400).json({ error: 'Coupon expired' });
        }

        // Check Max Uses
        if (coupon.maxUses !== -1 && coupon.usedCount >= coupon.maxUses) {
            return res.status(400).json({ error: 'Coupon usage limit reached' });
        }

        // Check Applicability
        let isValid = true;

        if (coupon.layoutId && coupon.layoutId !== layoutId) {
            isValid = false;
        }

        if (coupon.planId && coupon.planId !== planId) {
            isValid = false;
        }

        if (coupon.productId && String(coupon.productId) !== String(productId)) {
            isValid = false;
        }

        if (!isValid) {
            return res.status(400).json({ error: 'Coupon not applicable to this item' });
        }

        res.json({
            success: true,
            discount_type: coupon.discountType,
            discount_value: coupon.discountValue,
            code: coupon.code
        });

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
