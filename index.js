const express = require("express");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const dns = require("dns");

dotenv.config({ override: true });

// Fix DNS for MongoDB SRV issues
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const app = express();

// Middleware
app.use(express.json());

// MongoDB Connection
const mongoURI = process.env.MONGODB_URL || process.env.MONGO_URI;

mongoose.connect(mongoURI)
.then(() => {
    console.log("MongoDB connected successfully");
})
.catch((err) => {
    console.log("MongoDB connection error:", err.message);
});

// ================= ROUTES =================

// 🔐 LOGIN ROUTE (POST)
app.post("/api/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            success: false,
            message: "Email and password required"
        });
    }

    return res.json({
        success: true,
        message: "Login successful",
        user: {
            email: email
        }
    });
});

// 🌐 HELLO ROUTE (GET)
app.get("/api/hello", (req, res) => {
    res.json({
        message: "Hello route working"
    });
});

// 🧪 TEST ROUTE (BROWSER CHECK)
app.get("/api/login-test", (req, res) => {
    res.json({
        message: "Login API is working (test route)"
    });
});

// ⭐ PROFILE ROUTE (FIXED / READY FOR FUTURE JWT)
app.get("/api/profile", (req, res) => {
    res.json({
        success: true,
        message: "Profile fetched successfully",
        user: {
            name: "Test User",
            email: "test@gmail.com"
        }
    });
});

// 🏠 HOME ROUTE
app.get("/", (req, res) => {
    res.json({
        message: "Server is running successfully!",
        endpoints: {
            hello: "GET /api/hello",
            login: "POST /api/login",
            loginTest: "GET /api/login-test",
            profile: "GET /api/profile"
        }
    });
});

// ❌ 404 HANDLER
app.use((req, res) => {
    res.status(404).json({
        message: "Route not found"
    });
});

// 🚀 START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});