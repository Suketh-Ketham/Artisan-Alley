import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'artisan_alley_super_secret_jwt_key_2026';
  return jwt.sign({ id }, secret, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res, next) => {
  const { name, email, password, role, bio, location, specialty } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: role || 'customer',
      bio: role === 'artisan' ? bio || '' : undefined,
      location: role === 'artisan' ? location || '' : undefined,
      specialty: role === 'artisan' ? specialty || '' : undefined,
    });

    if (user) {
      res.status(211).json({
        success: true,
        data: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          bio: user.bio,
          location: user.location,
          specialty: user.specialty,
          token: generateToken(user._id),
        },
      });
    } else {
      res.status(400).json({ success: false, message: 'Invalid user data' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    // Check if email and password are provided
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide an email and password' });
    }

    // Get user with password included
    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        bio: user.bio,
        location: user.location,
        specialty: user.specialty,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user profile
// @route   GET /api/auth/profile
// @access  Private
export const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      res.json({
        success: true,
        data: user,
      });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.name = req.body.name || user.name;
      user.email = req.body.email || user.email;
      user.avatar = req.body.avatar || user.avatar;
      
      if (user.role === 'artisan') {
        user.bio = req.body.bio !== undefined ? req.body.bio : user.bio;
        user.location = req.body.location !== undefined ? req.body.location : user.location;
        user.specialty = req.body.specialty !== undefined ? req.body.specialty : user.specialty;
        user.coverImage = req.body.coverImage !== undefined ? req.body.coverImage : user.coverImage;
      }

      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        success: true,
        data: {
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          avatar: updatedUser.avatar,
          bio: updatedUser.bio,
          location: updatedUser.location,
          specialty: updatedUser.specialty,
          coverImage: updatedUser.coverImage,
          token: generateToken(updatedUser._id),
        },
      });
    } else {
      res.status(404).json({ success: false, message: 'User not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get public artisan profile
// @route   GET /api/auth/artisan/:id
// @access  Public
export const getArtisanProfile = async (req, res, next) => {
  try {
    const artisan = await User.findById(req.params.id);

    if (artisan && artisan.role === 'artisan') {
      res.json({
        success: true,
        data: artisan,
      });
    } else {
      res.status(404).json({ success: false, message: 'Artisan not found' });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get all public artisans
// @route   GET /api/auth/artisans
// @access  Public
export const getAllArtisans = async (req, res, next) => {
  try {
    const artisans = await User.find({ role: 'artisan' });
    res.json({
      success: true,
      count: artisans.length,
      data: artisans,
    });
  } catch (error) {
    next(error);
  }
};
