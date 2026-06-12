const express = require("express");
const router = express.Router();

// SIMPLE LOGIN TEST ROUTE
router.post("/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password required"
        });
    }

    res.json({
        message: "Login successful",
        email: email
    });
});

module.exports = router;