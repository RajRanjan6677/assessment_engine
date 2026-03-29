// src/pages/FormBuilder.jsx
import { useState,useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import styles from './FormBuilder.module.css';
import Navbar from '../components/Navbar';
const FormBuilder = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState(null);
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
      } catch (error) {
        console.error("Failed to fetch user data");
      }
    };
    fetchUserData();
  }, []);
  // 1. The Master State Object
  const [assessment, setAssessment] = useState({
    title: '',
    description: '',
    settings: {
      isAnonymous: false,
      isGraded: false,
      timeLimit: '' // In minutes
    },
    questions: [
      { questionText: '', questionType: 'text_input', options: [], correctAnswer: '' }
    ]
  });

  // 2. Handlers for basic text inputs and settings
  const handleBasicChange = (e) => {
    setAssessment({ ...assessment, [e.target.name]: e.target.value });
  };

  const handleSettingChange = (e) => {
    setAssessment({
      ...assessment,
      settings: { ...assessment.settings, [e.target.name]: e.target.checked }
    });
  };

  // 3. Handlers for the Dynamic Questions Array
  const addQuestion = () => {
    setAssessment({
      ...assessment,
      questions: [
        ...assessment.questions, 
        { questionText: '', questionType: 'text_input', options: [], correctAnswer: '' }
      ]
    });
  };

  const updateQuestion = (index, field, value) => {
    const updatedQuestions = [...assessment.questions];
    updatedQuestions[index][field] = value;
    
    // If they change away from multiple choice, clear the options array to keep DB clean
    if (field === 'questionType' && value === 'text_input') {
      updatedQuestions[index].options = [];
      updatedQuestions[index].correctAnswer = '';
    }
    
    setAssessment({ ...assessment, questions: updatedQuestions });
  };

  // 4. Handlers for Dynamic Options (Multiple Choice)
  const addOption = (questionIndex) => {
    const updatedQuestions = [...assessment.questions];
    updatedQuestions[questionIndex].options.push('');
    setAssessment({ ...assessment, questions: updatedQuestions });
  };

  const updateOption = (questionIndex, optionIndex, value) => {
    const updatedQuestions = [...assessment.questions];
    updatedQuestions[questionIndex].options[optionIndex] = value;
    setAssessment({ ...assessment, questions: updatedQuestions });
  };

  // 5. Submit the entire payload to the Express backend
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // Assuming you create a POST route at /api/creator/assessments
      await api.post('/creator/assessments', assessment);
      navigate('/dashboard'); 
    } catch (err) {
      console.error("Failed to save assessment", err);
      alert("Failed to save assessment.");
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleLogout = async () => {
    try {
      await api.post('/auth/logout'); 
      navigate('/login'); 
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  return (
    <>
    <Navbar user={user} onLogout={handleLogout} />
    <div className={styles.builderContainer}>
      <form onSubmit={handleSubmit} className={styles.formCard}>
        <h2 className={styles.header}>Build New Assessment</h2>

        {/* --- ASSESSMENT DETAILS --- */}
        <div className={styles.section}>
          <input 
            type="text" name="title" placeholder="Assessment Title" 
            value={assessment.title} onChange={handleBasicChange}
            className={styles.titleInput} required 
          />
          <textarea 
            name="description" placeholder="Instructions or Description" 
            value={assessment.description} onChange={handleBasicChange}
            className={styles.descriptionInput} 
          />
        </div>

        {/* --- SETTINGS --- */}
        <div className={styles.settingsSection}>
          <label className={styles.checkboxLabel}>
            <input 
              type="checkbox" name="isAnonymous" 
              checked={assessment.settings.isAnonymous} onChange={handleSettingChange} 
            />
            Make Submissions Anonymous (Drops identifying data)
          </label>
          <label className={styles.checkboxLabel}>
            <input 
              type="checkbox" name="isGraded" 
              checked={assessment.settings.isGraded} onChange={handleSettingChange} 
            />
            Enable Grading (Requires correct answers)
          </label>
          <input 
            type="number" name="timeLimit" placeholder="Time Limit (Minutes) - Optional" 
            value={assessment.settings.timeLimit} onChange={(e) => setAssessment({
              ...assessment, settings: { ...assessment.settings, timeLimit: e.target.value }
            })}
            className={styles.numberInput} 
          />
        </div>

        {/* --- DYNAMIC QUESTIONS ARRAY --- */}
        <div className={styles.questionsContainer}>
          {assessment.questions.map((q, qIndex) => (
            <div key={qIndex} className={styles.questionCard}>
              <div className={styles.questionHeader}>
                <span className={styles.questionNumber}>Question {qIndex + 1}</span>
                <select 
                  value={q.questionType} 
                  onChange={(e) => updateQuestion(qIndex, 'questionType', e.target.value)}
                  className={styles.typeSelect}
                >
                  <option value="text_input">Short Answer</option>
                  <option value="multiple_choice">Multiple Choice</option>
                </select>
              </div>

              <input 
                type="text" placeholder="Type your question here..." 
                value={q.questionText} 
                onChange={(e) => updateQuestion(qIndex, 'questionText', e.target.value)}
                className={styles.questionInput} required 
              />

              {/* RENDER OPTIONS ONLY IF MULTIPLE CHOICE */}
              {q.questionType === 'multiple_choice' && (
                <div className={styles.optionsContainer}>
                  {q.options.map((opt, optIndex) => (
                    <div key={optIndex} className={styles.optionRow}>
                      <span className={styles.bullet}>•</span>
                      <input 
                        type="text" placeholder={`Option ${optIndex + 1}`} 
                        value={opt} 
                        onChange={(e) => updateOption(qIndex, optIndex, e.target.value)}
                        className={styles.optionInput} required 
                      />
                    </div>
                  ))}
                  <button type="button" onClick={() => addOption(qIndex)} className={styles.addTextBtn}>
                    + Add Option
                  </button>
                  
                  {/* Show Correct Answer field if grading is enabled */}
                  {assessment.settings.isGraded && (
                    <input 
                      type="text" placeholder="Type the EXACT correct option here to enable grading" 
                      value={q.correctAnswer} 
                      onChange={(e) => updateQuestion(qIndex, 'correctAnswer', e.target.value)}
                      className={styles.correctAnswerInput} 
                    />
                  )}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* --- FORM ACTIONS --- */}
        <div className={styles.actionsContainer}>
          <button type="button" onClick={addQuestion} className={styles.secondaryBtn}>
            + Add Another Question
          </button>
          <button type="submit" disabled={isSubmitting} className={styles.primaryBtn}>
            {isSubmitting ? 'Saving...' : 'Publish Assessment'}
          </button>
        </div>
      </form>
    </div>
    </>
  );
};

export default FormBuilder;