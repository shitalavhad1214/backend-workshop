const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const loginUser = async (req, res) => {
    try {
        // Support POST (body) and GET (query params for browser testing)
        const source = req.method === "GET" ? req.query : req.body;
        const { email, username, password } = source;

        // Accept email or username
        const loginEmail = (email || username || "").trim().toLowerCase();

        // Validate Email
        if (!loginEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is required.",
            });
        }

        if (!EMAIL_REGEX.test(loginEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
        }

        // Validate Password
        if (!password || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Password is required.",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long.",
            });
        }

        // Check JWT Secret
        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) {
            console.error("JWT_SECRET is missing in environment variables.");

            return res.status(500).json({
                success: false,
                message: "Internal server error.",
            });
        }

        // Find User
        const user = await User.findOne({
            email: loginEmail,
        }).select("name email password token createdAt");

        // User Not Found
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        // Compare Password
        const isPasswordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password.",
            });
        }

        // Generate JWT Token
        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
            },
            jwtSecret,
            {
                expiresIn: "7d",
            }
        );

        // Save Token in Database
        user.token = token;
        await user.save();

        // Success Response
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                createdAt: user.createdAt,
            },
            token,
        });
    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Internal server error.",
        });
    }
};

module.exports = { loginUser };