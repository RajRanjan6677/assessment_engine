
// routes/respondent.js
const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const AccessToken = require('../models/AccessToken');
const Response = require('../models/Response');
const Assessment = require('../models/Assessment');
const router = express.Router();
// routes/respondent.js (Simplified Submit Route without Transactions for Local Dev)

router.post('/submit', async (req, res) => {
  const { rawToken, assessmentId, answers } = req.body;

  try {
    const hashedInput = crypto.createHash('sha256').update(rawToken).digest('hex');
    
    // 1. Find the token
    const validToken = await AccessToken.findOne({ 
      token: hashedInput, 
      assessmentId: assessmentId,
      isUsed: false 
    }); 

    if (!validToken) {
      return res.status(400).json({ error: "Invalid or already used token." });
    }

    // 2. Mark token as used
    validToken.isUsed = true;
    validToken.usedAt = new Date();
    await validToken.save(); 

    // 3. Get the assessment settings
    const assessment = await Assessment.findById(assessmentId);
    
    // 4. Create and save the Response
    const newResponse = new Response({
      assessmentId,
      answers,
      respondentIdentifier: assessment.settings.isAnonymous ? undefined : hashedInput 
    });

    await newResponse.save(); 

    res.status(200).json({ message: "Response submitted successfully." });

  } catch (error) {
    console.error("Submit Error:", error);
    res.status(500).json({ error: "Failed to submit response." });
  }
});
// router.post('/submit', async (req, res) => {
//   const { rawToken, assessmentId, answers } = req.body;
  
//   // 1. Start a Mongoose Session for the Transaction
//   const session = await mongoose.startSession();
//   session.startTransaction();

//   try {
//     const hashedInput = crypto.createHash('sha256').update(rawToken).digest('hex');
    
//     // Pass the session to the query
//     const validToken = await AccessToken.findOne({ 
//       token: hashedInput, 
//       assessmentId: assessmentId,
//       isUsed: false 
//     }).session(session); 

//     if (!validToken) {
//       throw new Error("Invalid or already used token."); // Throws to the catch block
//     }

//     // 2. Mark token as used
//     validToken.isUsed = true;
//     validToken.usedAt = new Date();
//     await validToken.save({ session }); // Pass the session

//     const assessment = await Assessment.findById(assessmentId).session(session);
    
//     // 3. Create and save the Response
//     const newResponse = new Response({
//       assessmentId,
//       answers,
//       respondentIdentifier: assessment.settings.isAnonymous ? undefined : hashedInput 
//     });

//     await newResponse.save({ session }); // Pass the session

//     // 4. If everything worked perfectly, commit the transaction!
//     await session.commitTransaction();
//     session.endSession();

//     res.status(200).json({ message: "Response submitted successfully." });

//   } catch (error) {
//     // 5. If ANY error occurred, abort the transaction and undo everything
//     await session.abortTransaction();
//     session.endSession();
    
//     // Determine if it was our custom error or a server error
//     const status = error.message === "Invalid or already used token." ? 400 : 500;
//     console.log(error)
//     res.status(status).json({ error: error.message || "Failed to submit response." });
//   }
// });



// POST: /api/respondent/access-assessment
router.post('/access-assessment', async (req, res) => {
  try {
    const { rawToken, assessmentId } = req.body;

    // 1. Hash the incoming token to check against the database
    const hashedInput = crypto.createHash('sha256').update(rawToken).digest('hex');

    // 2. Let the compound index find the exact unused token instantly
    const validToken = await AccessToken.findOne({ 
      token: hashedInput, 
      assessmentId: assessmentId,
      isUsed: false 
    });

    if (!validToken) {
      return res.status(401).json({ error: "Invalid or already used access code." });
    }

    // 3. Fetch the Assessment
    const assessment = await Assessment.findById(assessmentId);
    if (!assessment) {
      return res.status(404).json({ error: "Assessment not found." });
    }

    // 4. CRITICAL SECURITY: Strip out the correct answers before sending to React!
    // We map over the questions and create a new array without the 'correctAnswer' field
    const sanitizedQuestions = assessment.questions.map(q => ({
      _id: q._id,
      questionText: q.questionText,
      questionType: q.questionType,
      options: q.options
    }));

    res.status(200).json({
      title: assessment.title,
      description: assessment.description,
      settings: assessment.settings,
      questions: sanitizedQuestions
    });

  } catch (error) {
    res.status(500).json({ error: "Server error during access." });
  }
});

module.exports = router;