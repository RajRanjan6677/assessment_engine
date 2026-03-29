// src/pages/TakeAssessment.jsx
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosConfig';
import styles from './TestAssessment.module.css';

const TakeAssessment = () => {
  const { assessmentId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // 1. Extract the secure data passed from CandidateLogin.jsx
  const assessmentData = location.state?.assessmentData;
  const rawToken = location.state?.rawToken;

  const [answers, setAnswers] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  // Timer State (Convert minutes to seconds)
  const [timeLeft, setTimeLeft] = useState(() => {
    if (assessmentData?.settings?.timeLimit) {
      return assessmentData.settings.timeLimit * 60;
    }
    return null; // Null means no time limit
  });

  // We use a ref to hold the latest answers for the auto-submit interval
  const answersRef = useRef(answers);
  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  // 2. Security Check: If they didn't come from the login screen, kick them out
  useEffect(() => {
    if (!assessmentData || !rawToken) {
      navigate(`/assessment/${assessmentId}`);
    }
  }, [assessmentData, rawToken, navigate, assessmentId]);

  // 3. The Countdown Timer Logic
  useEffect(() => {
    if (timeLeft === null || isFinished) return;

    // Auto-submit when time hits 0
    if (timeLeft <= 0) {
      handleFinalSubmit(answersRef.current);
      return;
    }

    const timerInterval = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timerInterval); // Cleanup on unmount
  }, [timeLeft, isFinished]);

  // Helper to format seconds into MM:SS
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  // 4. Handle Input Changes
  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  // 5. Submit Payload to the Transaction Route
  const handleFinalSubmit = async (finalAnswers) => {
    if (isSubmitting || isFinished) return;
    setIsSubmitting(true);

    try {
      // Format answers into an array for the backend
      const formattedAnswers = Object.keys(finalAnswers).map(qId => ({
        questionId: qId,
        providedAnswer: finalAnswers[qId]
      }));

      await api.post('/respondent/submit', {
        rawToken: rawToken,
        assessmentId: assessmentId,
        answers: formattedAnswers
      });

      setIsFinished(true); // Shows the thank you screen

    } catch (error) {
      alert("Failed to submit assessment. Please contact your administrator.");
      setIsSubmitting(false);
    }
  };
   
  // Prevent rendering if security check is currently bouncing them
  if (!assessmentData) return null;

  // --- SUCCESS SCREEN ---
  if (isFinished) {
    return (
      <div className={styles.pageContainer} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className={styles.questionCard} style={{ textAlign: 'center', maxWidth: '500px' }}>
          <h2 style={{ color: '#10b981', fontSize: '2rem', marginBottom: '1rem' }}>✅ Submitted!</h2>
          <p style={{ color: '#475569', fontSize: '1.1rem' }}>
            Your responses have been securely recorded. You may now close this window.
          </p>
        </div>
      </div>
    );
  }

  // --- ASSESSMENT SCREEN ---
  return (
    <div className={styles.pageContainer}>
      
      {/* Sticky Header with Timer */}
      <header className={styles.stickyHeader}>
        <h1 className={styles.assessmentTitle}>{assessmentData.title}</h1>
        
        {timeLeft !== null && (
          <div className={`${styles.timerContainer} ${timeLeft < 60 ? styles.timerWarning : ''}`}>
            ⏱️ {formatTime(timeLeft)}
          </div>
        )}
      </header>

      <div className={styles.contentWrapper}>
        
        {assessmentData.description && (
          <div className={styles.descriptionCard}>
            {assessmentData.description}
          </div>
        )}

        {/* Form rendering the questions */}
        <form onSubmit={(e) => { e.preventDefault(); handleFinalSubmit(answers); }}>
          {assessmentData.questions.map((question, index) => (
            <div key={question._id} className={styles.questionCard}>
              <h3 className={styles.questionText}>
                {index + 1}. {question.questionText}
              </h3>

              {question.questionType === 'text_input' ? (
                <textarea 
                  className={styles.textInput}
                  placeholder="Type your answer here..."
                  value={answers[question._id] || ''}
                  onChange={(e) => handleAnswerChange(question._id, e.target.value)}
                  required
                />
              ) : (
                <div className={styles.optionsWrapper}>
                  {question.options.map((option, optIndex) => (
                    <label key={optIndex} className={styles.radioLabel}>
                      <input 
                        type="radio" 
                        name={`question_${question._id}`}
                        value={option}
                        className={styles.radioInput}
                        checked={answers[question._id] === option}
                        onChange={(e) => handleAnswerChange(question._id, e.target.value)}
                        required
                      />
                      {option}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}

          <button 
            type="submit" 
            className={styles.submitBtn} 
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting securely...' : 'Submit Assessment'}
          </button>
        </form>

      </div>
    </div>
  );
};

export default TakeAssessment;