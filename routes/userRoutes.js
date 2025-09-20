const express = require("express");
const {createUser,loginUser,logoutUser,getAllUsers,getCurrentUserProfiles,
    updateCurrentUserProfiles,deleteUserById,getUserById,updateUserById} = require("../controllers/userController")
const {authorizedAdmin, authenticate } = require("../middlewares/authMiddleware")
const router= express.Router();
router.post("/", createUser)
router.get("/", authenticate, authorizedAdmin, getAllUsers);
// Login user (with logging middleware)
router.post("/loginUser", (req, res, next) => {
  console.log("🔐 POST /api/user/loginUser");
  next();
}, loginUser);
router.get("/profiles", authenticate, getCurrentUserProfiles);
router.put("/profiles", authenticate, updateCurrentUserProfiles);
router.post("/logout", logoutUser);


// Admin Route
router.route('/:id')
  .delete(authenticate, authorizedAdmin, deleteUserById)
  .get(authenticate, authorizedAdmin, getUserById)
  .put(authenticate, authorizedAdmin, updateUserById);


module.exports = router;