const jwt = require("jsonwebtoken");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const { sendSuccess } = require("../utils/apiResponse");
const User = require("../models/User");

function signToken(id, role) {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// @desc    Register a reader account
// @route   POST /api/users/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) throw new ApiError(400, "Name, email and password are required");

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(409, "An account with this email already exists");

  const user = await User.create({ name, email: email.toLowerCase().trim(), password });
  const token = signToken(user._id, "user");

  return sendSuccess(res, {
    statusCode: 201,
    message: "Account created",
    data: { token, user: user.toSafeObject() },
  });
});

// @desc    Reader login
// @route   POST /api/users/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) throw new ApiError(400, "Email and password are required");

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+password");
  if (!user || !user.isActive) throw new ApiError(401, "Invalid email or password");

  const isMatch = await user.comparePassword(password);
  if (!isMatch) throw new ApiError(401, "Invalid email or password");

  const token = signToken(user._id, "user");

  return sendSuccess(res, { message: "Login successful", data: { token, user: user.toSafeObject() } });
});

// @desc    Get logged-in reader profile
// @route   GET /api/users/me
// @access  Private (user)
const getMyProfile = asyncHandler(async (req, res) => {
  return sendSuccess(res, { data: req.user.toSafeObject() });
});

module.exports = { registerUser, loginUser, getMyProfile };
