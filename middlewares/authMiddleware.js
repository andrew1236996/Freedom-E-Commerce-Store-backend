const jwt = require("jsonwebtoken");
const User = require("../models/userModels");
const asyncHandler = require("../middlewares/asyncHandler");

const authenticate = asyncHandler(async (req, res, next) => {
  console.log("🔍 Debug Auth Middleware:");
  console.log("  - All cookies:", req.cookies);
  console.log("  - JWT cookie specifically:", req.cookies.jwt);
  console.log("  - Cookie header:", req.headers.cookie);
  
  let token = req.cookies.jwt;

  if (token) {
    try {
      const decode = jwt.verify(token, process.env.JWT_SECRET);
      console.log("✅ Token decoded successfully:", decode);

      req.user = await User.findById(decode.userId).select("-password");

      if (!req.user) {
        console.log("❌ User not found in database");
        res.status(401);
        throw new Error("User not found");
      }

      console.log("🧑 User authenticated:", req.user.email || req.user.username);
      next();
    } catch (error) {
      console.error("❌ Token verification failed:", error.message);
      res.status(401);
      throw new Error("not authorised, token failed");
    }
  } else {
    console.log("❌ No JWT cookie found");
    console.log("  - Available cookies:", Object.keys(req.cookies || {}));
    res.status(401);
    throw new Error("not authorised, token missing");
  }
});

const authorizedAdmin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next();
  } else {
    res.status(401).send("not authorised as an admin");
  }
};

module.exports = {
  authenticate,
  authorizedAdmin,
};
