const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const Subscription = require('../models/Subscription');
const SubscriptionPlan = require('../models/SubscriptionPlan');
const User = require('../models/User');
const Coupon = require('../models/Coupon');
const Product = require('../models/Product');
const ThemeCustomization = require('../models/ThemeCustomization');
const ProductPurchase = require('../models/ProductPurchase');
const Transaction = require('../models/Transaction');
const { verifyToken } = require('../middleware/authMiddleware');
const Razorpay = require('razorpay');
const { sendTrialStartedEmail, sendSubscriptionActivatedEmail } = require('../utils/emailService');

function log(message, type = 'INFO') {
    console.log(`[${new Date().toISOString()}] [${type}] ${message}`);
}

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// NEW: Check Global Access (Protected)
router.get('/access-status', verifyToken, async (req, res) => {
    const userId = req.user.id;
    try {
        const subs = await Subscription.find({
            userId, status: 'ACTIVE', expiryDate: { $gt: new Date() }
        });
        const hasActiveSub = subs.length > 0;

        const user = await User.findById(userId);
        const hasTrial = user.trialExpiry && new Date(user.trialExpiry) > new Date();

        res.json({
            hasAccess: hasActiveSub || hasTrial,
            accessType: hasActiveSub ? 'SUBSCRIPTION' : (hasTrial ? 'TRIAL' : 'NONE'),
            expiry: hasActiveSub ? subs[0].expiryDate : (hasTrial ? user.trialExpiry : null),
            trialUsed: user.trialUsed
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3b. START TRIAL
router.post('/trial/start', verifyToken, async (req, res) => {
    const userId = req.user.id;
    log(`[TRIAL] Request from User ID: ${userId}`, 'DEBUG');
    try {
        const user = await User.findById(userId);
        log(`[TRIAL] User State: ${JSON.stringify({ fullName: user.fullName, email: user.email, trialUsed: user.trialUsed, trialExpiry: user.trialExpiry })}`, 'DEBUG');

        if (user.trialUsed) {
            log(`[TRIAL] Failed: Trial already used`, 'WARN');
            return res.status(400).json({ error: 'Trial already used' });
        }

        const expiry = new Date();
        expiry.setHours(expiry.getHours() + 24);

        user.trialUsed = true;
        user.trialExpiry = expiry;
        await user.save();

        log(`[TRIAL] Success: Activated until ${expiry}`, 'INFO');

        // Send Email
        await sendTrialStartedEmail(user.email, user.fullName, expiry);

        res.json({ success: true, expiry: expiry.toISOString() });
    } catch (err) {
        log(`[TRIAL] Error: ${err.message}`, 'ERROR');
        res.status(500).json({ error: err.message });
    }
});

// 7. CREATE PAYMENT ORDER
router.post('/payment/create-order', verifyToken, async (req, res) => {
    const { planId, customerPhone, couponCode } = req.body;
    log(`[PAYMENT] Create Order for Plan: ${planId}, User: ${req.user.id}, Coupon: ${couponCode || 'None'}`, 'DEBUG');

    try {
        const plan = await SubscriptionPlan.findById(planId);
        if (!plan) return res.status(404).json({ error: 'Plan not found' });

        let finalPrice = parseFloat(plan.price);
        let couponId = null;

        // Verify Coupon if provided
        if (couponCode) {
            const coupon = await Coupon.findOne({ code: couponCode });
            if (coupon) {
                let isValid = true;
                if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) isValid = false;
                if (coupon.maxUses !== -1 && coupon.usedCount >= coupon.maxUses) isValid = false;
                if (coupon.planId && coupon.planId !== planId) isValid = false;

                if (isValid) {
                    if (coupon.discountType === 'PERCENT') {
                        finalPrice -= (finalPrice * coupon.discountValue / 100);
                    } else {
                        finalPrice -= coupon.discountValue;
                    }
                    if (finalPrice < 0) finalPrice = 0;
                    couponId = coupon._id;
                }
            }
        }

        // Ensure amount is in Paise
        const amountPaise = Math.round(finalPrice * 100);

        const options = {
            amount: amountPaise,
            currency: "INR",
            receipt: `rcpt_${req.user.id}_${Date.now()}`,
            notes: { userId: req.user.id.toString(), planId, email: req.user.email, couponCode: couponCode || '' }
        };

        const order = await razorpay.orders.create(options);
        log(`[PAYMENT] Order Created: ${order.id} Amount: ${order.amount}`, 'INFO');

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: "INR",
            keyId: process.env.RAZORPAY_KEY_ID,
            contact: customerPhone,
            email: req.user.email,
            planId: planId,
            couponCode: couponCode
        });
    } catch (err) {
        log(`[PAYMENT] Create Error: ${err.message}`, 'ERROR');
        res.status(500).json({ error: err.message });
    }
});

// 8. VERIFY PAYMENT
router.post('/payment/verify', verifyToken, async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId, couponCode } = req.body;
    log(`[PAYMENT] Verify Request: ${razorpay_order_id} Coupon: ${couponCode}`, 'DEBUG');

    try {
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            log(`[PAYMENT] Signature Mismatch! Expected: ${expectedSignature}, Got: ${razorpay_signature}`, 'ERROR');
            return res.status(400).json({ status: 'FAILED', message: 'Invalid Signature' });
        }

        const plan = await SubscriptionPlan.findById(planId);
        if (!plan) return res.status(404).json({ status: 'FAILED', message: 'Plan not found' });

        let pricePaid = parseFloat(plan.price);
        if (couponCode) {
            const coupon = await Coupon.findOne({ code: couponCode });
            if (coupon) {
                // Increment usage
                await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });

                if (coupon.discountType === 'PERCENT') {
                    pricePaid -= (pricePaid * coupon.discountValue / 100);
                } else {
                    pricePaid -= coupon.discountValue;
                }
                if (pricePaid < 0) pricePaid = 0;
            }
        }

        const now = new Date();
        const expiry = new Date();
        expiry.setMonth(expiry.getMonth() + plan.durationMonths);
        const publicToken = crypto.randomUUID();

        await Subscription.create({
            userId: req.user.id,
            layoutId: 'master-standard',
            planId,
            startDate: now,
            expiryDate: expiry,
            pricePaid,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            status: 'ACTIVE',
            publicToken,
        });

        // Record Transaction for admin dashboard
        await Transaction.create({
            userId: req.user.id,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amount: pricePaid,
            status: 'SUCCESS',
        });

        log(`[PAYMENT] Subscription Activated for User ${req.user.id}`, 'INFO');

        // Fetch User Info for Email
        const user = await User.findById(req.user.id);
        if (user) {
            await sendSubscriptionActivatedEmail(user.email, user.fullName, plan.name, expiry, pricePaid);
        }

        res.json({ status: 'SUCCESS', message: 'Subscription Activated!' });
    } catch (err) {
        log(`[PAYMENT] Verify Error: ${err.message}`, 'ERROR');
        res.status(500).json({ error: err.message });
    }
});

// 11. GET USER PURCHASES
router.get('/purchases', verifyToken, async (req, res) => {
    try {
        const purchases = await ProductPurchase.find({ userId: req.user.id })
            .sort({ createdAt: -1 })
            .lean();

        const result = [];
        for (const pp of purchases) {
            const product = await Product.findById(pp.productId).lean();
            if (product) {
                result.push({
                    id: product._id,
                    name: product.name,
                    description: product.description,
                    price: product.price,
                    file_url: product.fileUrl,
                    created_at: pp.createdAt,
                });
            }
        }
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- THEME CONFIG (Saving edits) ---
router.post('/purchases/config', verifyToken, async (req, res) => {
    const { layoutId, config } = req.body;
    const userId = req.user.id;

    try {
        const existing = await ThemeCustomization.findOne({ userId, layoutId });

        if (existing) {
            existing.config = config;
            await existing.save();
        } else {
            const publicToken = crypto.randomUUID();
            await ThemeCustomization.create({
                userId, layoutId, config, publicToken
            });
        }

        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 9. CREATE PRODUCT ORDER
router.post('/payment/create-product-order', verifyToken, async (req, res) => {
    const { productId, contact, couponCode } = req.body;
    try {
        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ error: 'Product not found' });

        let finalPrice = parseFloat(product.price);

        // Verify Coupon
        if (couponCode) {
            const coupon = await Coupon.findOne({ code: couponCode });
            if (coupon) {
                let isValid = true;
                if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) isValid = false;
                if (coupon.maxUses !== -1 && coupon.usedCount >= coupon.maxUses) isValid = false;
                if (coupon.productId && String(coupon.productId) !== String(productId)) isValid = false;

                if (isValid) {
                    if (coupon.discountType === 'PERCENT') {
                        finalPrice -= (finalPrice * coupon.discountValue / 100);
                    } else {
                        finalPrice -= coupon.discountValue;
                    }
                    if (finalPrice < 0) finalPrice = 0;
                }
            }
        }

        const amountPaise = Math.round(finalPrice * 100);

        const options = {
            amount: amountPaise,
            currency: "INR",
            receipt: `prod_${req.user.id}_${Date.now()}`,
            notes: { userId: req.user.id.toString(), productId: productId.toString(), type: 'product', couponCode: couponCode || '' }
        };

        const order = await razorpay.orders.create(options);

        res.json({
            orderId: order.id,
            amount: order.amount,
            currency: "INR",
            keyId: process.env.RAZORPAY_KEY_ID,
            contact: contact,
            email: req.user.email,
            productId: productId,
            couponCode: couponCode
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 10. VERIFY PRODUCT PAYMENT
router.post('/payment/verify-product', verifyToken, async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, productId, couponCode } = req.body;
    try {
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ status: 'FAILED', message: 'Invalid Signature' });
        }

        const product = await Product.findById(productId);
        if (!product) return res.status(404).json({ status: 'FAILED', message: 'Product not found' });

        let pricePaid = parseFloat(product.price);
        if (couponCode) {
            const coupon = await Coupon.findOne({ code: couponCode });
            if (coupon) {
                await Coupon.findByIdAndUpdate(coupon._id, { $inc: { usedCount: 1 } });

                if (coupon.discountType === 'PERCENT') {
                    pricePaid -= (pricePaid * coupon.discountValue / 100);
                } else {
                    pricePaid -= coupon.discountValue;
                }
                if (pricePaid < 0) pricePaid = 0;
            }
        }

        // Record Purchase
        await ProductPurchase.create({
            userId: req.user.id,
            productId,
            transactionId: razorpay_payment_id,
            pricePaid,
        });

        // Record Transaction for admin dashboard
        await Transaction.create({
            userId: req.user.id,
            orderId: razorpay_order_id,
            paymentId: razorpay_payment_id,
            amount: pricePaid,
            status: 'SUCCESS',
        });

        // Return the secure link
        res.json({
            status: 'SUCCESS',
            message: 'Purchase Successful!',
            fileUrl: product.fileUrl
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
