const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const Transaction = require('../models/Transaction');
const Coupon = require('../models/Coupon');
const Layout = require('../models/Layout');
const SupportQuery = require('../models/SupportQuery');
const Product = require('../models/Product');
const Setting = require('../models/Setting');
const InstallationVideo = require('../models/InstallationVideo');
const Changelog = require('../models/Changelog');
const { verifyToken } = require('../middleware/authMiddleware');

// 14. ADMIN LOGIN
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const admin = await Admin.findOne({ username });
        if (!admin) return res.status(401).json({ error: 'Invalid admin credentials' });

        const match = await bcrypt.compare(password, admin.passwordHash);
        if (match) {
            const token = jwt.sign({ role: 'admin', id: admin._id }, process.env.JWT_SECRET, { expiresIn: '12h' });
            res.json({ token });
        } else {
            res.status(401).json({ error: 'Invalid admin credentials' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 9. ADMIN STATS
router.get('/stats', verifyToken, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const activeSubs = await Subscription.countDocuments({ expiryDate: { $gt: new Date() } });
        const revResult = await Subscription.aggregate([{ $group: { _id: null, total: { $sum: '$pricePaid' } } }]);
        const totalRevenue = revResult.length > 0 ? revResult[0].total : 0;
        const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).lean();

        // Map recentUsers to snake_case
        const mappedUsers = recentUsers.map(u => ({
            id: u._id, full_name: u.fullName, email: u.email, phone_number: u.phoneNumber,
            age: u.age, is_active: u.isActive, created_at: u.createdAt,
        }));

        res.json({ totalUsers, activeSubs, totalRevenue, recentUsers: mappedUsers });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 10. ADMIN USERS LIST
router.get('/users', verifyToken, async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 }).lean();
        const result = [];
        for (const u of users) {
            const purchaseCount = await Subscription.countDocuments({ userId: u._id });
            const spentResult = await Subscription.aggregate([
                { $match: { userId: u._id } },
                { $group: { _id: null, total: { $sum: '$pricePaid' } } }
            ]);
            const totalSpent = spentResult.length > 0 ? spentResult[0].total : 0;

            const activeSub = await Subscription.findOne({
                userId: u._id, expiryDate: { $gt: new Date() }
            }).sort({ expiryDate: -1 });

            let activePlan = null;
            let planExpiry = null;
            if (activeSub) {
                const plan = await SubscriptionPlan.findById(activeSub.planId);
                activePlan = plan ? plan.name : null;
                planExpiry = activeSub.expiryDate;
            }

            // Check trial access
            const hasTrial = u.trialExpiry && new Date(u.trialExpiry) > new Date();
            const hasActiveSub = !!activeSub;
            const hasAccess = hasActiveSub || hasTrial;

            result.push({
                id: u._id, full_name: u.fullName, email: u.email,
                phone_number: u.phoneNumber, age: u.age, password_hash: u.passwordHash,
                created_at: u.createdAt, is_active: u.isActive,
                purchase_count: purchaseCount, total_spent: totalSpent,
                active_plan: hasTrial && !hasActiveSub ? 'Trial (24h)' : activePlan,
                plan_expiry: hasTrial && !hasActiveSub ? u.trialExpiry : planExpiry,
                has_access: hasAccess,
                access_type: hasActiveSub ? 'SUBSCRIPTION' : (hasTrial ? 'TRIAL' : 'NONE'),
            });
        }
        res.json(result);
    } catch (err) {
        console.error("Error fetching users:", err);
        res.status(500).json({ error: err.message });
    }
});

// 11. ADMIN DELETE USER
router.delete('/users/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        await Subscription.deleteMany({ userId: id });
        await Transaction.deleteMany({ userId: id });
        await User.findByIdAndDelete(id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 12. ADMIN ADD USER
router.post('/users', verifyToken, async (req, res) => {
    const { name, email, password, phone, age } = req.body;
    try {
        const hash = await bcrypt.hash(password, 10);
        const user = await User.create({
            fullName: name, email, passwordHash: hash, phoneNumber: phone, age
        });
        res.json({ id: user._id, message: 'User created' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 13. ADMIN TRANSACTIONS
router.get('/transactions', verifyToken, async (req, res) => {
    try {
        const txns = await Transaction.find().sort({ createdAt: -1 }).lean();
        const result = [];
        for (const t of txns) {
            let userName = null, userEmail = null;
            if (t.userId) {
                const user = await User.findById(t.userId).lean();
                if (user) { userName = user.fullName; userEmail = user.email; }
            }
            result.push({
                order_id: t.orderId, amount: t.amount, status: t.status,
                created_at: t.createdAt, user_name: userName, user_email: userEmail,
            });
        }
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 14. ADMIN: BLOCK/UNBLOCK USER
router.put('/users/:id/status', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { isActive } = req.body;
    try {
        await User.findByIdAndUpdate(id, { isActive });
        res.json({ success: true, message: `User ${isActive ? 'unblocked' : 'blocked'}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 15. ADMIN: UPDATE PASSWORD
router.put('/users/:id/password', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { newPassword } = req.body;
    try {
        const hash = await bcrypt.hash(newPassword, 10);
        await User.findByIdAndUpdate(id, { passwordHash: hash });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 16. ADMIN: GET USER SUBSCRIPTIONS
router.get('/users/:id/subscriptions', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        const subs = await Subscription.find({ userId: id }).lean();
        const result = subs.map(s => ({
            id: s._id, user_id: s.userId, plan_id: s.planId, layout_id: s.layoutId,
            start_date: s.startDate, expiry_date: s.expiryDate, price_paid: s.pricePaid,
            order_id: s.orderId, payment_id: s.paymentId, status: s.status,
            public_token: s.publicToken, created_at: s.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 17. ADMIN: GRANT SUBSCRIPTION (FREE)
router.post('/users/:id/subscription', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { layoutId, months } = req.body;
    try {
        const startDate = new Date();
        const expiryDate = new Date();
        expiryDate.setMonth(expiryDate.getMonth() + (months || 1));
        const crypto = require('crypto');

        await Subscription.create({
            userId: id, layoutId, planId: 'gift',
            startDate, expiryDate, pricePaid: 0,
            publicToken: crypto.randomUUID(),
        });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 18. ADMIN: EXTEND SUBSCRIPTION
router.put('/users/:id/subscription', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { subId, months } = req.body;
    try {
        const sub = await Subscription.findOne({ _id: subId, userId: id });
        if (!sub) return res.status(404).json({ error: 'Subscription not found' });
        sub.expiryDate = new Date(sub.expiryDate);
        sub.expiryDate.setMonth(sub.expiryDate.getMonth() + (months || 1));
        await sub.save();
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 18b. ADMIN: REVOKE SUBSCRIPTION
router.put('/users/:id/subscription/revoke', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        await Subscription.updateMany(
            { userId: id, status: 'ACTIVE', expiryDate: { $gt: new Date() } },
            { status: 'EXPIRED', expiryDate: new Date() }
        );
        res.json({ success: true, message: "Subscription revoked" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 19. ADMIN: GET COUPONS
router.get('/coupons', verifyToken, async (req, res) => {
    try {
        const coupons = await Coupon.find().sort({ createdAt: -1 }).lean();
        const result = [];
        for (const c of coupons) {
            let layoutName = null, planName = null, productName = null;
            if (c.layoutId) { const l = await Layout.findById(c.layoutId); layoutName = l ? l.name : null; }
            if (c.planId) { const p = await SubscriptionPlan.findById(c.planId); planName = p ? p.name : null; }
            if (c.productId) { const pr = await Product.findById(c.productId); productName = pr ? pr.name : null; }
            result.push({
                id: c._id, code: c.code, discount_type: c.discountType,
                discount_value: c.discountValue, description: c.description,
                layout_id: c.layoutId, plan_id: c.planId, product_id: c.productId,
                max_uses: c.maxUses, used_count: c.usedCount,
                expiry_date: c.expiryDate, created_at: c.createdAt,
                layout_name: layoutName, plan_name: planName, product_name: productName,
            });
        }
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 20. ADMIN: CREATE COUPON
router.post('/coupons', verifyToken, async (req, res) => {
    const { code, discount_type, discount_value, description, layout_id, plan_id, product_id } = req.body;
    try {
        await Coupon.create({
            code, discountType: discount_type, discountValue: discount_value,
            description, layoutId: layout_id || null,
            planId: plan_id || null, productId: product_id || null,
        });
        res.json({ success: true, message: 'Coupon created' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 21. ADMIN: DELETE COUPON
router.delete('/coupons/:code', verifyToken, async (req, res) => {
    const { code } = req.params;
    try {
        await Coupon.deleteOne({ code });
        res.json({ success: true, message: 'Coupon deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 22a. ADMIN: GET ALL LAYOUTS
router.get('/layouts', verifyToken, async (req, res) => {
    try {
        const rows = await Layout.find().sort({ _id: 1 }).lean();
        const result = rows.map(r => ({
            id: r._id, name: r.name, description: r.description,
            thumbnail_url: r.thumbnailUrl, preview_url: r.previewUrl,
            is_active: r.isActive, is_featured: r.isFeatured,
            display_order: r.displayOrder, base_price: r.basePrice,
            price_1mo: r.price1mo, price_3mo: r.price3mo,
            price_6mo: r.price6mo, price_1yr: r.price1yr,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 22. ADMIN: UPDATE LAYOUT
router.put('/layouts/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { base_price, price_1mo, price_3mo, price_6mo, price_1yr, is_active, thumbnail_url } = req.body;
    const update = {};
    if (base_price !== undefined) update.basePrice = base_price;
    if (price_1mo !== undefined) update.price1mo = price_1mo;
    if (price_3mo !== undefined) update.price3mo = price_3mo;
    if (price_6mo !== undefined) update.price6mo = price_6mo;
    if (price_1yr !== undefined) update.price1yr = price_1yr;
    if (is_active !== undefined) update.isActive = !!is_active;
    if (thumbnail_url !== undefined) update.thumbnailUrl = thumbnail_url;

    if (Object.keys(update).length === 0) return res.status(400).json({ error: "No fields to update" });

    try {
        await Layout.findByIdAndUpdate(id, update);
        res.json({ success: true, message: 'Layout updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 23. ADMIN: CREATE LAYOUT
router.post('/layouts', verifyToken, async (req, res) => {
    const { id, name, base_price, price_1mo, price_3mo, price_6mo, price_1yr, thumbnail_url } = req.body;
    if (!id || !name || base_price === undefined) {
        return res.status(400).json({ error: "Missing required fields (id, name, base_price)" });
    }
    const p1 = price_1mo || base_price * 1;
    const p3 = price_3mo || base_price * 2.5;
    const p6 = price_6mo || base_price * 4.5;
    const p12 = price_1yr || base_price * 8;

    try {
        await Layout.create({
            _id: id, name, basePrice: base_price,
            price1mo: p1, price3mo: p3, price6mo: p6, price1yr: p12,
            thumbnailUrl: thumbnail_url || null, isActive: true,
        });
        res.json({ success: true, message: 'Layout created' });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ error: "Layout ID already exists" });
        }
        res.status(500).json({ error: err.message });
    }
});

// 19. ADMIN: MANAGE SUPPORT QUERIES
router.get('/support', verifyToken, async (req, res) => {
    try {
        const rows = await SupportQuery.find().sort({ createdAt: -1 }).lean();
        const result = rows.map(r => ({
            id: r._id, name: r.name, email: r.email,
            subject: r.subject, message: r.message,
            status: r.status, created_at: r.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/support/:id/status', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        await SupportQuery.findByIdAndUpdate(id, { status });
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/support/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        await SupportQuery.findByIdAndDelete(id);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 24. ADMIN: PRODUCT MANAGEMENT
router.get('/products', verifyToken, async (req, res) => {
    try {
        const rows = await Product.find().sort({ createdAt: -1 }).lean();
        const result = rows.map(r => ({
            id: r._id, name: r.name, description: r.description,
            price: r.price, file_url: r.fileUrl, file_type: r.fileType,
            thumbnail_url: r.thumbnailUrl, is_active: r.isActive,
            created_at: r.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/products', verifyToken, async (req, res) => {
    const { name, description, price, file_url, file_type, thumbnail_url, is_active } = req.body;
    try {
        await Product.create({
            name, description, price, fileUrl: file_url,
            fileType: file_type, thumbnailUrl: thumbnail_url, isActive: !!is_active,
        });
        res.json({ success: true, message: 'Product created' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/products/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { name, description, price, file_url, file_type, thumbnail_url, is_active } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (description !== undefined) update.description = description;
    if (price !== undefined) update.price = price;
    if (file_url !== undefined) update.fileUrl = file_url;
    if (file_type !== undefined) update.fileType = file_type;
    if (thumbnail_url !== undefined) update.thumbnailUrl = thumbnail_url;
    if (is_active !== undefined) update.isActive = !!is_active;

    if (Object.keys(update).length === 0) return res.status(400).json({ error: "No fields to update" });

    try {
        await Product.findByIdAndUpdate(id, update);
        res.json({ success: true, message: 'Product updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/products/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        await Product.findByIdAndDelete(id);
        res.json({ success: true, message: 'Product deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 25. ADMIN: MANAGE PLANS
router.get('/plans', verifyToken, async (req, res) => {
    try {
        const rows = await SubscriptionPlan.find().sort({ displayOrder: 1 }).lean();
        const result = rows.map(r => ({
            id: r._id, name: r.name, description: r.description,
            price: r.price, duration_months: r.durationMonths,
            is_active: r.isActive, display_order: r.displayOrder,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/plans/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { name, description, price, duration_months, is_active } = req.body;
    const update = {};
    if (name !== undefined) update.name = name;
    if (description !== undefined) update.description = description;
    if (price !== undefined) update.price = price;
    if (duration_months !== undefined) update.durationMonths = duration_months;
    if (is_active !== undefined) update.isActive = !!is_active;

    if (Object.keys(update).length === 0) return res.status(400).json({ error: "No fields to update" });

    try {
        await SubscriptionPlan.findByIdAndUpdate(id, update);
        res.json({ success: true, message: 'Plan updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 26. ADMIN: MANAGE SETTINGS
router.get('/settings', verifyToken, async (req, res) => {
    try {
        const rows = await Setting.find();
        const settings = {};
        rows.forEach(row => { settings[row._id] = row.value; });
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/settings', verifyToken, async (req, res) => {
    const settings = req.body;
    try {
        const promises = Object.keys(settings).map(key => {
            return Setting.findByIdAndUpdate(key, { value: settings[key] }, { upsert: true, new: true });
        });
        await Promise.all(promises);
        res.json({ success: true, message: 'Settings updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 27. ADMIN: MANAGE INSTALLATION VIDEOS
router.get('/installation-videos', verifyToken, async (req, res) => {
    try {
        const rows = await InstallationVideo.find().sort({ displayOrder: 1 }).lean();
        const result = rows.map(r => ({
            id: r._id, title: r.title, video_url: r.videoUrl,
            thumbnail_url: r.thumbnailUrl, display_order: r.displayOrder,
            created_at: r.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/installation-videos', verifyToken, async (req, res) => {
    const { title, video_url, thumbnail_url, display_order } = req.body;
    try {
        await InstallationVideo.create({
            title, videoUrl: video_url, thumbnailUrl: thumbnail_url,
            displayOrder: display_order || 0,
        });
        res.json({ success: true, message: 'Video added' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/installation-videos/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { title, video_url, thumbnail_url, display_order } = req.body;
    const update = {};
    if (title !== undefined) update.title = title;
    if (video_url !== undefined) update.videoUrl = video_url;
    if (thumbnail_url !== undefined) update.thumbnailUrl = thumbnail_url;
    if (display_order !== undefined) update.displayOrder = display_order;

    if (Object.keys(update).length === 0) return res.status(400).json({ error: "No fields to update" });

    try {
        await InstallationVideo.findByIdAndUpdate(id, update);
        res.json({ success: true, message: 'Video updated' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/installation-videos/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        await InstallationVideo.findByIdAndDelete(id);
        res.json({ success: true, message: 'Video deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 28. ADMIN: MANAGE CHANGELOGS
router.get('/changelogs', verifyToken, async (req, res) => {
    try {
        const rows = await Changelog.find().sort({ releaseDate: -1, createdAt: -1 }).lean();
        const result = rows.map(r => ({
            id: r._id, version: r.version, description: r.description,
            pdf_url: r.pdfUrl, release_date: r.releaseDate, created_at: r.createdAt,
        }));
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/changelogs', verifyToken, async (req, res) => {
    const { version, description, pdf_url, release_date } = req.body;
    try {
        await Changelog.create({ version, description, pdfUrl: pdf_url, releaseDate: release_date });
        res.json({ success: true, message: 'Changelog added' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/changelogs/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        await Changelog.findByIdAndDelete(id);
        res.json({ success: true, message: 'Changelog deleted' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
