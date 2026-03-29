// src/pages/TokenManager.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // 1. Added useNavigate
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import styles from './Dashboard.module.css'; 

const TokenManager = () => {
  const navigate = useNavigate(); // 2. Initialize navigate
  const [user, setUser] = useState(null); // 3. State for the Navbar user

  const [assessments, setAssessments] = useState([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState('');
  const [numberOfTokens, setNumberOfTokens] = useState(1);
  const [generatedTokens, setGeneratedTokens] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // 4. Fetch the user data for the Navbar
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

  // 1. Fetch the creator's assessments when the page loads
  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        // Assume you create a simple GET route returning the creator's assessments
        const res = await api.get('/creator/my-assessments');
        setAssessments(res.data);
        if (res.data.length > 0) setSelectedAssessmentId(res.data[0]._id);
      } catch (error) {
        console.error("Failed to fetch assessments");
      }
    };
    fetchAssessments();
  }, []);

  // 5. Handle Logout Function
  const handleLogout = async () => {
    try {
      await api.post('/auth/logout'); 
      navigate('/login'); 
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  // 2. Handle Token Generation
  const handleGenerate = async (e) => {
    e.preventDefault();
    setIsGenerating(true);
    setGeneratedTokens([]); 

    try {
      const res = await api.post('/creator/generate-tokens', {
        assessmentId: selectedAssessmentId,
        numberOfTokens: Number(numberOfTokens)
      });
      
      setGeneratedTokens(res.data.tokens);
    } catch (error) {
      alert("Failed to generate tokens.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className={styles.dashboardContainer} style={{ flexDirection: 'column' }}>
      
      {/* 6. Passed the user and logout props to Navbar */}
      <Navbar user={user} onLogout={handleLogout} /> 
      
      <main className={styles.mainContent}>
        <h2 className={styles.greeting}>Generate Access Tokens</h2>
        <p style={{ color: '#64748b', marginBottom: '2rem' }}>
          Select an assessment and generate secure, one-time-use access codes.
        </p>

        <div className={styles.grid}>
          {/* Generation Form Card */}
          <div className={styles.card}>
            <form onSubmit={handleGenerate}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Select Assessment
                </label>
                <select 
                  value={selectedAssessmentId} 
                  onChange={(e) => setSelectedAssessmentId(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}
                  required
                >
                  {assessments.map(a => (
                    <option key={a._id} value={a._id}>{a.title}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 'bold' }}>
                  Number of Tokens to Generate
                </label>
                <input 
                  type="number" 
                  min="1" max="1000"
                  value={numberOfTokens}
                  onChange={(e) => setNumberOfTokens(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem', borderRadius: '4px', border: '1px solid #ccc' }}
                  required
                />
              </div>

              <button type="submit" className={styles.actionBtn} disabled={isGenerating}>
                {isGenerating ? 'Generating...' : 'Generate Tokens'}
              </button>
            </form>
          </div>

          {/* Results Display Card */}
          {generatedTokens.length > 0 && (
            <div className={styles.card} style={{ borderLeft: '4px solid #4a90e2' }}>
              <h3 className={styles.cardTitle} style={{ color: '#d93025' }}>⚠️ Copy these now!</h3>
              <p style={{ fontSize: '0.9rem', color: '#64748b', marginBottom: '1rem' }}>
                For security reasons, these raw tokens will <strong>never</strong> be shown again. 
                Save them to a spreadsheet and distribute them to your candidates.
              </p>
              
              <div style={{ 
                backgroundColor: '#f1f5f9', 
                padding: '1rem', 
                borderRadius: '4px', 
                maxHeight: '200px', 
                overflowY: 'auto',
                fontFamily: 'monospace'
              }}>
                {generatedTokens.map((token, index) => (
                  <div key={index} style={{ marginBottom: '0.5rem' }}>
                    {index + 1}. {token}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default TokenManager;