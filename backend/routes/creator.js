const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const AccessToken = require('../models/AccessToken');
const requireAuth = require('../middleware/requireAuth');

// routes/creator.js
const Assessment = require('../models/Assessment');
const Response = require('../models/Response');

// Apply the middleware to all routes in this file
router.use(requireAuth); 

// GET: /api/creator/assessments/:assessmentId/responses




// POST: /api/creator/generate-tokens
// Middleware like `requireAuth` should go here so only creators can hit this
router.post('/generate-tokens',requireAuth, async (req, res) => {
  try {
    const { assessmentId, numberOfTokens } = req.body;
    
    // 1. Array to hold the raw tokens we will show the creator ONCE
    const rawTokensToReturn = []; 
    // 2. Array to hold the hashed documents to save to MongoDB
    const hashedTokensToSave = []; 

    for (let i = 0; i < numberOfTokens; i++) {
      // Generate a secure 8-character hex string (16 chars total)
      const rawToken = crypto.randomBytes(8).toString('hex'); 
      rawTokensToReturn.push(rawToken);

      // Hash it with SHA-256 before saving
      const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
      
      hashedTokensToSave.push({
        token: hashedToken,
        assessmentId: assessmentId,
        isUsed: false
      });
    }

    // Insert all hashed tokens into MongoDB in one efficient trip
    await AccessToken.insertMany(hashedTokensToSave);

    // Send the RAW tokens back to the frontend. 
    res.status(201).json({ 
      message: `${numberOfTokens} tokens generated successfully.`,
      tokens: rawTokensToReturn 
    });

  } catch (error) {
    res.status(500).json({ error: "Failed to generate tokens." });
  }
});

// POST: /api/creator/assessments
router.post('/assessments', async (req, res) => {
  try {
    const { title, description, settings, questions } = req.body;
    
    // Extracted from the HTTP-Only cookie by the requireAuth middleware!
    const creatorId = req.user.userId; 

    // 1. Basic Backend Validation
    if (!title || !questions || questions.length === 0) {
      return res.status(400).json({ error: "A title and at least one question are required." });
    }

    // 2. Data Sanitization (Never fully trust the client!)
    // Even though React clears options for text inputs, a malicious user could bypass 
    // the frontend and send garbage data via Postman. This cleans it up.
    const sanitizedQuestions = questions.map(q => {
      if (q.questionType === 'text_input') {
        return {
          questionText: q.questionText,
          questionType: q.questionType
          // Notice we explicitly drop 'options' and 'correctAnswer' here
        };
      }
      
      // If it is multiple choice:
      return {
        questionText: q.questionText,
        questionType: q.questionType,
        options: q.options,
        // Only save the correct answer if the assessment is actually graded
        correctAnswer: settings.isGraded ? q.correctAnswer : undefined
      };
    });

    // 3. Build the Mongoose Document
    const newAssessment = new Assessment({
      title,
      description,
      creatorId, // Crucial: This locks the assessment to the user who made it
      settings,
      questions: sanitizedQuestions
    });

    // 4. Save to Database
    const savedAssessment = await newAssessment.save();

    // 5. Send success response with the new ID
    res.status(201).json({ 
      message: "Assessment published successfully!",
      assessmentId: savedAssessment._id 
    });

  } catch (error) {
    console.error("Error creating assessment:", error);
    res.status(500).json({ error: "Failed to save assessment to the database." });
  }
});

// routes/creator.js (Add this below your POST route)

// GET: /api/creator/my-assessments
router.get('/my-assessments', async (req, res) => {
  try {
    // req.user.userId comes from the verified HTTP-Only cookie
    const assessments = await Assessment.find({ creatorId: req.user.userId })
                                        .select('title _id createdAt') // Only fetch what we need
                                        .sort({ createdAt: -1 }); // Newest first

    res.status(200).json(assessments);
  } catch (error) {
    console.error("Error fetching assessments:", error);
    res.status(500).json({ error: "Failed to load your assessments." });
  }
});

// routes/creator.js

// GET: /api/creator/assessments/:assessmentId/responses
// routes/creator.js

// GET: /api/creator/assessments/:assessmentId/responses
router.get('/assessments/:assessmentId/responses', async (req, res) => {
  try {
    const { assessmentId } = req.params;
    const userId = req.user.userId;

    // 1. Fetch the FULL Assessment document
    const assessment = await Assessment.findById(assessmentId);

    if (!assessment) {
      return res.status(404).json({ error: "Assessment not found." });
    }

    // Security Check: Ensure the person requesting it actually created it
    if (assessment.creatorId.toString() !== userId) {
      return res.status(403).json({ error: "You do not have permission to view these responses." });
    }

    // 2. Fetch all responses for this assessment
    const responses = await Response.find({ assessmentId: assessmentId }).sort({ submittedAt: -1 }).lean();

    // 3. Send BOTH full objects back to React
    res.status(200).json({
      assessment: assessment, 
      responses: responses
    });

  } catch (error) {
    console.error("Error fetching responses:", error);
    res.status(500).json({ error: "Failed to fetch responses." });
  }
});

module.exports = router;