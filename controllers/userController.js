const User = require("../models/userModels")
const asyncHandler = require("../middlewares/asyncHandler")
const bcrypt = require("bcryptjs")
const {generateToken} = require("../utilis/createToken");

const createUser = asyncHandler(async (req, res) => {
  console.log("👉 [Request Received]")
  console.log("🔸 Raw Body:", req.body)

  const { username, password, email } = req.body
  console.log("🧪 Destructured Fields:", { username, password, email })

  if (!username || !password || !email) {
    return res.status(400).json({ message: "Please fill input fields" })
  }


 
  const userExists = await User.findOne({ email })

  if (userExists) {
    return res.status(400).json({ message: "User already exists" })
  }

 const salt = await bcrypt.genSalt(10)
 const hashedPassword = await bcrypt.hash(password, salt)
  const newUser = new User({ username, password:hashedPassword  , email })

  // Log each field separately to confirm it's correc

  try {
    await newUser.save()
    generateToken(res, newUser._id)

    res.status(201).json({
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      isAdmin: newUser.isAdmin,
    })
  } catch (error) {
    console.log("❌ Error while saving user:", error)
    res.status(400)
    throw new Error(error.message || "Invalid user data")
  }
})


const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  console.log("📩 Login Request Received:", req.body);

  // Step 1: Input validation
  if (!email || !password) {
    res.status(400);
    throw new Error("Please provide both email and password");
  }

  // Step 2: Check if user exists
  const existingUser = await User.findOne({ email });

  if (!existingUser) {
    res.status(401);
    throw new Error("Invalid credentials - user not found");
  }

  // Step 3: Compare passwords
  const isPasswordValid = await bcrypt.compare(password, existingUser.password);

  if (!isPasswordValid) {
    res.status(401);
    throw new Error("Invalid credentials - wrong password");
  }

  // Step 4: Create token and send response
  console.log("🍪 About to generate token for user:", existingUser._id);
  console.log("🌍 NODE_ENV:", process.env.NODE_ENV);
  console.log("🔐 JWT_SECRET exists:", !!process.env.JWT_SECRET);
  
  const token = generateToken(res, existingUser._id);
  
  console.log("🔑 Token returned from generateToken:", token ? "Generated Successfully" : "FAILED");
  console.log("🔑 Token length:", token ? token.length : 0);

  res.status(200).json({
    id: existingUser._id,
    username: existingUser.username,
    email: existingUser.email,
    isAdmin: existingUser.isAdmin,
  });

  console.log("✅ Login response sent successfully");
});




const logoutUser = asyncHandler(async (req, res) => {
  try {
    res.cookie("jwt", "", {
      httpOnly: true,
      expires: new Date(0),
    });
    res.status(200).json({
      message: "✅ Logged out successfully",
    });
  } catch (error) {
    res.status(500).json({ message: "Server error during logout" });
  }
});
 
const getAllUsers = asyncHandler(async (req, res) =>{
    const users = await User.find({})
    res.json(users);
})

const getCurrentUserProfiles = asyncHandler(async (req, res) =>{
   const user = await User.findById(req.user.id);

    if(user){
        res.json({
            _id: user._id,
            username: user.username,
            email: user.email,
        });
    }else{
        res.status(404)
        throw new Error("User not found");
    }
    })

const updateCurrentUserProfiles = asyncHandler(async (req, res) =>{
 const user = await User.findById(req.user._id);
  console.log("🔄 Profile Update Request:");
  console.log("  - User ID:", req.user?._id);
  console.log("  - Request Body:", req.body);

 if(user){
    user.username = req.body.username || user.username;
    user.email = req.body.email || user.email;

    if(req.body.password){
        const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash(req.body.password, salt)
     user.password = hashedPassword;
    }
    const updatedUser = await user.save()

    res.json({
        _id:updatedUser._id,
        username:updatedUser.username,
        email:updatedUser.email,
        isAdmin:updatedUser.isAdmin,
    })
 }else{
    res.status(404)
     console.error("❌ Profile Update Error:", error);
    throw new Error("user not found")
 }
})

const deleteUserById = asyncHandler(async (req, res) =>{
  const user = await User.findById(req.params.id);
    if(user){
        if(user.isAdmin){
            res.status(400)
            throw new Error("cannot delete admin user")
        }
       await user.deleteOne();
        res.json({message:"user removed"})
    }else{
        res.status(404);
        throw new Error("user not found")
    }
})

const getUserById = asyncHandler(async (req, res) =>{
  const user = await User.findById(req.params.id).select('-password')

  if(user){
    res.json(user)
    
  }else{
    res.status(404);
    throw new Error("user not found")
  }
})
const updateUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (user) {
    user.username = req.body.username || user.username;
    user.email = req.body.email || user.email;
    user.isAdmin = Boolean(req.body.isAdmin);

    const updatedUser = await user.save();

    res.json({
      id: updatedUser.id,
      username: updatedUser.username,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
    });
  } else {
    res.status(404);
    throw new Error("User not found");
  }
});

module.exports = {
  createUser,
  loginUser,
  logoutUser,
  getAllUsers,
  getCurrentUserProfiles,
  updateCurrentUserProfiles,
  deleteUserById,
  getUserById,
  updateUserById,
}
