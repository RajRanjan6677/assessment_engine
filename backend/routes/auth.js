// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const requireAuth = require('../middleware/requireAuth');
const router = express.Router();

// POST: /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // 1. Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: "Email already in use." });
    }

    // 2. Hash the password with a salt round of 10
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 3. Create and save the new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: role || 'creator'
    });
    await newUser.save();

    res.status(201).json({ message: "User registered successfully." });

  } catch (error) {
    res.status(500).json({ error: "Server error during registration." });
  }
});

// POST: /api/auth/login
// routes/auth.js (Updated Login Route)

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials." });
    }

    const payload = { userId: user._id, role: user.role };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' });

    // 🍪 Set the HTTP-Only Cookie
    res.cookie('jwt', token, {
      httpOnly: true, // Strictly prevents client-side JS from reading the cookie
      secure: process.env.NODE_ENV === 'production', // Requires HTTPS in production
      sameSite: 'strict', // Prevents Cross-Site Request Forgery (CSRF)
      maxAge: 24 * 60 * 60 * 1000 // 1 day in milliseconds
    });

    // Notice we no longer send the token in the JSON body!
    res.status(200).json({ 
      message: "Login successful", 
      user: { id: user._id, name: user.name, role: user.role }
    });

  } catch (error) {
    res.status(500).json({ error: "Server error during login." });
  }
});

// POST: /api/auth/logout
router.post('/logout', (req, res) => {
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0) // Sets expiration to the past, deleting the cookie
  });
  res.status(200).json({ message: "Logged out successfully." });
});

// GET: /api/auth/me
// The requireAuth middleware automatically intercepts the request, 
// reads the HTTP-Only cookie, and attaches the decoded JWT to req.user
router.get('/me', requireAuth, async (req, res) => {
  try {
    // 1. req.user.userId comes from the JWT payload we created during login
    // We use .select('-password') to ensure we NEVER send the hashed password back to React
    const user = await User.findById(req.user.userId).select('-password');
    
    // 2. If the token is valid but the user was deleted from the database
    if (!user) {
      return res.status(404).json({ error: "User not found." });
    }

    // 3. Send the verified user data back to the stateless React frontend
    res.status(200).json({ 
      user: { 
        id: user._id, 
        name: user.name, 
        role: user.role 
      } 
    });

  } catch (error) {
    console.error("Error in /me route:", error);
    res.status(500).json({ error: "Server error while verifying session." });
  }
});

module.exports = router;