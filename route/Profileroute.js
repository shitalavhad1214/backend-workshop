const express = require("express");
const router = express.Router();

const authMiddleware = require("../authMiddleware");

// 🔐 Protected Profile API
router.get("/profile", authMiddleware, (req, res) => {
    res.json({
        success: true,
        message: "Profile fetched successfully",
        user: req.user
    });
});

module.exports = router;