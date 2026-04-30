require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const { connectDB } = require('./config/db');

// --- MODELS ---
const SubscriptionPlan = require('./models/SubscriptionPlan');
const Layout = require('./models/Layout');
const Admin = require('./models/Admin');
const Setting = require('./models/Setting');

// --- ROUTES ---
const authRoutes = require('./routes/auth.routes');
const publicRoutes = require('./routes/public.routes');
const adminRoutes = require('./routes/admin.routes');
const userRoutes = require('./routes/users.routes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// Rate Limiting
app.set('trust proxy', 1);
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 2000, // Increased for dev/testing
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            error: 'TOO_MANY_REQUESTS',
            message: 'Too many requests. Please try again after some time.'
        });
    }
});

app.use(limiter);

// CORS
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173', // Must be explicit for credentials
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// --- DB INITIALIZATION (MongoDB) ---
async function seedDB() {
    console.log("Checking Database Seeds...");
    try {
        // Seed Plans if empty
        const planCount = await SubscriptionPlan.countDocuments();
        if (planCount === 0) {
            console.log('Seeding Default Plans...');
            await SubscriptionPlan.insertMany([
                { _id: 'monthly', name: 'Monthly Access', description: 'Full access for 1 month', price: 299.00, durationMonths: 1, displayOrder: 1, isActive: true },
                { _id: 'semi_annual', name: 'Semi-Annual Access', description: 'Popular! Full access for 6 months', price: 1599.00, durationMonths: 6, displayOrder: 2, isActive: true },
                { _id: 'yearly', name: 'Yearly Access', description: 'Best Value! Full access for 1 year', price: 2999.00, durationMonths: 12, displayOrder: 3, isActive: true },
                { _id: 'gift', name: 'Gifted Premium', description: 'Admin granted access', price: 0.00, durationMonths: 1, displayOrder: 99, isActive: false },
            ]);
        }

        // Ensure "gift" plan exists (even if other plans exist)
        const giftPlan = await SubscriptionPlan.findById('gift');
        if (!giftPlan) {
            console.log("Seeding missing 'gift' plan...");
            await SubscriptionPlan.create({ _id: 'gift', name: 'Gifted Premium', description: 'Admin granted access', price: 0.00, durationMonths: 1, displayOrder: 99, isActive: false });
        }

        // Seed Layouts if empty
        const layoutCount = await Layout.countDocuments();
        if (layoutCount === 0) {
            console.log('Seeding Default Layouts...');
            await Layout.create({
                _id: 'master-standard',
                name: 'Master Standard',
                description: 'The classic reliable layout for everyday streaming.',
                thumbnailUrl: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
                isActive: true,
                displayOrder: 1,
            });
        }

        // Ensure PRO Custom exists
        const proCustom = await Layout.findById('pro-custom');
        if (!proCustom) {
            console.log('Seeding PRO Custom Layout...');
            await Layout.create({
                _id: 'pro-custom',
                name: 'PRO Custom',
                description: 'A professional custom layout for advanced streamers.',
                thumbnailUrl: 'linear-gradient(135deg, #4338ca 0%, #312e81 100%)',
                isActive: true,
                displayOrder: 2,
            });
        }

        // Ensure Orex exists
        const orex = await Layout.findById('orex');
        if (!orex) {
            console.log('Seeding Orex Layout...');
            await Layout.create({
                _id: 'orex',
                name: 'Orex',
                description: 'A bold dark theme with vibrant red accents for intense broadcasts.',
                thumbnailUrl: 'linear-gradient(135deg, #27272a 0%, #ef4444 100%)',
                isActive: true,
                isFeatured: false,
                displayOrder: 3,
            });
        }

        // Ensure Aura exists
        const aura = await Layout.findById('aura');
        if (!aura) {
            console.log('Seeding Aura Layout...');
            await Layout.create({
                _id: 'aura',
                name: 'Aura',
                description: 'A dynamic dark theme with vibrant energy for modern broadcasts.',
                thumbnailUrl: 'linear-gradient(135deg, #27272a 0%, #ef4444 100%)',
                isActive: true,
                isFeatured: true,
                displayOrder: 4,
            });
        }

        // Ensure Vegas exists
        const vegas = await Layout.findById('vegas');
        if (!vegas) {
            console.log('Seeding Vegas Layout...');
            await Layout.create({
                _id: 'vegas',
                name: 'Vegas',
                description: 'A luxurious gold and crimson theme inspired by the glitz of Las Vegas.',
                thumbnailUrl: 'linear-gradient(135deg, #0a0a0a 0%, #ffd700 50%, #dc143c 100%)',
                isActive: true,
                isFeatured: false,
                displayOrder: 5,
            });
        }

        console.log("✓ Database Seeds Verified.");

        // Seed Admins
        const defaultAdmin = 'admin';
        const defaultPass = process.env.ADMIN_INITIAL_PASSWORD || 'ChangeMe@123';
        if (!process.env.ADMIN_INITIAL_PASSWORD) {
            console.warn('WARNING: Using default insecure admin password. Set ADMIN_INITIAL_PASSWORD in .env');
        }
        const defaultHash = await bcrypt.hash(defaultPass, 10);

        const existingAdmin = await Admin.findOne({ username: defaultAdmin });

        if (!existingAdmin) {
            console.log('Seeding Default Admin...');
            await Admin.create({ username: defaultAdmin, passwordHash: defaultHash });
        } else if (process.env.ADMIN_INITIAL_PASSWORD) {
            // Only enforce if explicitly set in environment
            console.log('Enforcing Admin Password from Environment...');
            existingAdmin.passwordHash = defaultHash;
            await existingAdmin.save();
        }
    } catch (err) {
        console.error(`DB Seed Failed: ${err.message}`);
    }
}

// Connect to MongoDB and seed
async function startServer() {
    await connectDB();
    await seedDB();

    // --- MOUNT ROUTES ---
    app.use('/api', publicRoutes); // Public routes (layouts, products, etc) - NO AUTH
    app.use('/api/auth', authRoutes); // Auth routes (login, register, me)
    app.use('/api/admin', adminRoutes); // Admin routes (stats, users, manage)
    app.use('/api', userRoutes);  // User actions (subscribe, payment, config save) - REQUIRES AUTH (middleware inside)

    // Health Check
    const mongoose = require('mongoose');
    app.get('/api/health', async (req, res) => {
        try {
            const state = mongoose.connection.readyState;
            if (state === 1) {
                res.json({
                    status: 'healthy',
                    database: 'connected',
                    message: 'Server and database are running properly'
                });
            } else {
                throw new Error('MongoDB not connected');
            }
        } catch (err) {
            res.status(500).json({
                status: 'unhealthy',
                database: 'disconnected',
                error: err.message,
                message: 'Database connection failed'
            });
        }
    });

    // --- START SERVER ---
    app.listen(PORT, () => {
        console.log(`✅ Server running on http://localhost:${PORT}`);
    });
}

startServer();

// --- ERROR HANDLERS ---
process.on('uncaughtException', (err) => {
    console.error(`FATAL: Uncaught Exception: ${err.message}\n${err.stack}`);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error(`FATAL: Unhandled Rejection at: ${promise} reason: ${reason}`);
});

process.on('SIGINT', () => {
    console.log('Server shutting down (SIGINT)...');
    const mongoose = require('mongoose');
    mongoose.connection.close().then(() => {
        console.log('MongoDB connection closed.');
        process.exit(0);
    });
});