// src/pages/ResultsViewer.jsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import styles from './ResultsViewer.module.css';

const ResultsViewer = () => {
  const { assessmentId } = useParams();
  const navigate = useNavigate();
  
  const [user, setUser] = useState(null);
  const [data, setData] = useState({ assessment: null, responses: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // 1. Fetch User Data & Assessment Results on mount
 useEffect(() => {
    const fetchData = async () => {
  try {
    const userRes = await api.get('/auth/me');
    setUser(userRes.data.user);

    const resultsRes = await api.get(`/creator/assessments/${assessmentId}/responses`);
    
    // 🚀 ADD THIS ONE LINE:
    console.log("BACKEND DATA:", resultsRes.data); 

    setData(resultsRes.data);
  } catch (err) {
    setError("Failed to load data. You may not have permission to view this.");
  } finally {
    setIsLoading(false);
  }
};
  
    fetchData();
  }, [assessmentId]);
     // Inside ResultsViewer.jsx



  // 2. Helper function to find a specific answer for a specific question
  const getAnswerForQuestion = (response, questionId) => {
    const foundAnswer = response.answers.find(a => a.questionId.toString() === questionId.toString());
    return foundAnswer ? foundAnswer.providedAnswer : <em style={{color: '#94a3b8'}}>No answer provided</em>;
  };

  // 1. Existing loading/error checks
  if (isLoading) return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Loading results...</div>;
  if (error) return <div style={{ color: 'red', textAlign: 'center', marginTop: '3rem' }}>{error}</div>;

  // 🚀 2. THE FIX: The Safety Guard
  // If the backend sent an empty object or the data hasn't painted yet, stop here!
  if (!data || !data.assessment) {
    return <div style={{ textAlign: 'center', marginTop: '3rem' }}>Waiting for assessment data...</div>;
  }
 const handleLogout = async () => {
    try {
      await api.post('/auth/logout'); 
      navigate('/login'); 
    } catch (err) {
      console.error("Logout failed", err);
    }
  };
  // 3. Now it is 100% safe to destructure because we know data.assessment exists
  const { assessment, responses } = data;

  return (
    <div style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <Navbar user={user} onLogout={handleLogout} />

      <main className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>{assessment.title} - Results</h1>
          <p className={styles.subtitle}>
            Total Submissions: {responses.length} | 
            Settings: {assessment.settings.isAnonymous ? 'Anonymous' : 'Identifiable'}
          </p>
        </header>

        {responses.length === 0 ? (
          <div className={styles.responseCard} style={{ textAlign: 'center', color: '#64748b' }}>
            No one has submitted answers for this assessment yet.
          </div>
        ) : (
          responses.map((resp, index) => (
            <div key={resp._id} className={styles.responseCard}>
              <div className={styles.respondentId}>
                Respondent #{responses.length - index} 
                {!assessment.settings.isAnonymous && ` - ID: ${resp.respondentIdentifier.substring(0, 8)}...`}
              </div>

              {/* Map through the ORIGINAL questions to keep them in order */}
              {assessment.questions.map((q, qIndex) => (
                <div key={q._id} className={styles.qaPair}>
                  <p className={styles.questionText}>Q{qIndex + 1}: {q.questionText}</p>
                  <p className={styles.answerText}>
                    {getAnswerForQuestion(resp, q._id)}
                  </p>
                </div>
              ))}
            </div>
          ))
        )}
      </main>
    </div>
  );
};

export default ResultsViewer;