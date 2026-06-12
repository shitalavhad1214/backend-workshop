const mongoose = require("mongoose");

let mongodInstance = null;

const connectDB = async () => {
    const uri = process.env.MONGODB_URL;
    if (!uri) {
        throw new Error("Missing MONGODB_URL in environment variables.");
    }

    const connectOptions = {
        family: 4,
        serverSelectionTimeoutMS: 30000,
        socketTimeoutMS: 60000,
        connectTimeoutMS: 30000,
    };

    const connectWithUri = async (mongoUri) => {
        await mongoose.connect(mongoUri, connectOptions);
        console.log("MongoDB connected successfully");
    };

    try {
        await connectWithUri(uri);
        return;
    } catch (error) {
        const msg = error.message || "";
        console.error("MongoDB connection error:", msg);

        // Try direct fallback if provided
        if (process.env.MONGODB_URL_DIRECT && /querySrv|Server selection timed out|ENOTFOUND|DNS/.test(msg)) {
            console.log("Attempting fallback to direct MongoDB URI...");
            try {
                await connectWithUri(process.env.MONGODB_URL_DIRECT);
                return;
            } catch (directError) {
                console.error("Direct MongoDB fallback error:", directError.message || directError);
            }
        }

        // As a last resort (development), start an in-memory MongoDB server so the app can run locally
        if (process.env.FORCE_INMEMORY === 'true' || process.env.NODE_ENV !== 'production') {
            try {
                console.log('Starting in-memory MongoDB server for local development...');
                // lazy-require to avoid adding dependency in production if not needed
                const { MongoMemoryServer } = require('mongodb-memory-server');
                mongodInstance = await MongoMemoryServer.create();
                const memUri = mongodInstance.getUri();
                await connectWithUri(memUri);
                console.log('Connected to in-memory MongoDB');
                return;
            } catch (memErr) {
                console.error('In-memory MongoDB startup error:', memErr.message || memErr);
            }
        }

        throw error;
    }
};

// Cleanup helper (if needed elsewhere)
connectDB.closeInMemory = async () => {
    if (mongodInstance) {
        await mongoose.disconnect();
        await mongodInstance.stop();
        mongodInstance = null;
    }
};

module.exports = connectDB;
