// src/pages/CandidateLogin.jsx
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import styles from './Register.module.css'; // We can reuse this clean layout!

const CandidateLogin = () => {
  const { assessmentId } = useParams(); // Grabs the ID from the URL
  const navigate = useNavigate();
  
  const [rawToken, setRawToken] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // Hit the public respondent route we built earlier
      const response = await api.post('/respondent/access-assessment', {
        rawToken: rawToken.trim(),
        assessmentId: assessmentId
      });

      // If the token is valid, we take the assessment data from the backend
      // and pass it directly to the actual test-taking page via React Router state!
      navigate(`/take-assessment/${assessmentId}`, { 
        state: { 
          assessmentData: response.data,
          rawToken: rawToken.trim() // We need to keep this to submit the final answers
        } 
      });

    } catch (err) {
      setError(err.response?.data?.error || 'Invalid or expired access code.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container} style={{ backgroundColor: '#f1f5f9' }}>
      <div className={styles.formCard}>
        <h2 className={styles.title}>Secure Assessment Portal</h2>
        <p style={{ textAlign: 'center', color: '#64748b', marginBottom: '2rem' }}>
          Please enter your unique access code to begin.
        </p>
        
        {error && <div className={styles.errorMessage}>{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label htmlFor="token" className={styles.label}>Access Code</label>
            <input 
              type="text" 
              id="token"
              value={rawToken}
              onChange={(e) => setRawToken(e.target.value)}
              className={styles.input}
              placeholder="e.g. f8a3b2c1..."
              required 
              autoComplete="off"
            />
          </div>

          <button 
            type="submit" 
            className={styles.submitBtn}
            disabled={isLoading}
            style={{ backgroundColor: '#10b981' }} /* Green to feel different from Creator side */
          >
            {isLoading ? 'Verifying...' : 'Start Assessment'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CandidateLogin;