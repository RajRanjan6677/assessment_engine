// middleware/requireAuth.js (Updated)
const jwt = require('jsonwebtoken');

const requireAuth = (req, res, next) => {
  // 1. Grab the token from the cookies (requires cookie-parser in your main app.js)
  const token = req.cookies.jwt; 
  
  if (!token) {
    return res.status(401).json({ error: "Access denied. No token provided." });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; 
    next(); 
  } catch (error) {
    res.status(401).json({ error: "Invalid or expired token." });
  }
};

module.exports = requireAuth;