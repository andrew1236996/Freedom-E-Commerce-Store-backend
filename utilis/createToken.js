const jwt = require("jsonwebtoken")

const generateToken = (res, userId) => {
    console.log("🔧 Inside generateToken:");
    console.log("  - User ID:", userId);
    console.log("  - JWT_SECRET exists:", !!process.env.JWT_SECRET);
    
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: "30d",
    });

    console.log("📝 JWT token created:", token ? "SUCCESS" : "FAILED");
    console.log("📝 Token length:", token ? token.length : 0);

    res.cookie("jwt", token, {
        httpOnly: true,    // Fixed: capital O
        secure: process.env.NODE_ENV === "production", // Fixed
        sameSite: "lax",   // Fixed
        maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    console.log("🍪 Cookie set with options:");
    console.log("  - httpOnly: true");
    console.log("  - secure:", process.env.NODE_ENV === "production");
    console.log("  - sameSite: lax");

    return token;
}

module.exports = {generateToken}