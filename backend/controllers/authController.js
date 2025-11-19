const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const generateToken = (userId) => {
  return jwt.sign({id : userId} , process.env.JWT_SECRET , { expiresIn : "3d"});
};

//@desc     Register a new User
//@route    POST /api/auth/register
//access    Public
//CreatedBy Ayan Yadav

const registerUser = async (req,res) => {
   try{
    const {name, email, password, profileImageUrl}=req.body;
    // check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists){
      return res.status(400).json ({message: "User already exists"});
    }


    // Hash Password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash (password, salt);
    
    // Create new user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      profileImageUrl,
    });

    // Return user data with JWT
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      profileImageUrl: user.profileImageUrl,
      token: generateToken(user._id)
    });
  }catch (error){
    res.status(500).json({message: "Server error", error: error.message});
  }
};


//@desc     Register a new User
//@route    POST /api/auth/login
//access    Public
//CreatedBy Ayan Yadav

const loginUser = async (req,res) => {
  try{
    const {email , password} = req.body;
    const user = await User.findOne({ email });
    if(!user){
      return res.status(400).json({ message : "User does not exist" });
    }
     const isMatch = await bcrypt.compare(password,user.password);
  if(!isMatch){
    return res.status(400).json({message : "Invalid email or password"});
  } 
  //Return user data with JWT
  res.json({
    _id : user._id,
    name : user.name,
    email : user.email,
    profileImageUrl : user.profileImageUrl,
    token : generateToken(user._id)
  });
  } catch(err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};


//@desc     Register a new User
//@route    POST /api/auth/profile
//access    Private
//CreatedBy Ayan Yadav

const getUserProfile = async (req,res) => {
  try{
    const user = await User.findById(req.user.id).select("-password");
    if(!user){
      return res.status(500).json({ message : "User does not exist" });
    }
    res.json(user);
  } catch(err) {
    res.status(500).json({message: "Server error", error: error.message});
  }
};

// @desc    Get all users (basic info)
// @route   GET /api/auth/users
// @access  Private
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("name email");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = {registerUser,loginUser,getUserProfile,getAllUsers}