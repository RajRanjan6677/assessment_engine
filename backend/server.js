// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const authRoutes = require('./routes/auth');
// Assume we split our routes into these files
const creatorRoutes = require('./routes/creator'); 
const respondentRoutes = require('./routes/respondent'); 

const app = express();

// 1. Crucial Middleware for Cookies
app.use(cors({
  origin: 'http://localhost:5173', // Must be your exact React frontend URL
  credentials: true // MUST be true to allow cookies to be sent back and forth
}));
app.use(express.json());
app.use(cookieParser());

// 2. Database Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB Connected successfully'))
  .catch((err) => console.log('DB Connection Error:', err));

// 3. Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/creator', creatorRoutes); // Protected by requireAuth middleware inside the file
app.use('/api/respondent', respondentRoutes); // Public routes for taking tests

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));