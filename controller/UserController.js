const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // 1. Validate input fields
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: "All fields (name, email, password) are required." });
        }

        if (name.trim().length < 2) {
            return res.status(400).json({ success: false, message: "Name must be at least 2 characters long." });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: "Please provide a valid email address." });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: "Password must be at least 6 characters long." });
        }

        // 2. Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User with this email already exists." });
        }

        // 3. Hash the password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // 4. Create new user in DB
        const newUser = await User.create({
            name: name.trim(),
            email: email.toLowerCase(),
            password: hashedPassword,
        });

        // 5. Generate JWT token using user's DB id
        const token = jwt.sign(
            { id: newUser._id },
            process.env.JWT_SECRET || "your_jwt_secret",
            { expiresIn: "7d" }
        );

        // 6. Update user's token field in DB
        newUser.token = token;
        await newUser.save();

        // 7. Return success response (exclude password)
        return res.status(201).json({
            success: true,
            message: "User registered successfully.",
            user: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
                createdAt: newUser.createdAt,
            },
            token,
        });

    } catch (error) {
        console.error("Registration error:", error.message);
        return res.status(500).json({ success: false, message: "Internal server error." });
    }
};

module.exports = { registerUser };
