// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import Navbar from '../components/Navbar';
import styles from './Dashboard.module.css'; 

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user); 
      } catch (error) {
        navigate('/login');
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout'); 
      navigate('/login'); 
    } catch (err) {
      console.error("Logout failed", err);
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#64748b' }}>
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      {/* Top Navigation replaces the sidebar */}
      <Navbar user={user} onLogout={handleLogout} />

      <main className={styles.mainContent}>
        <header className={styles.header}>
          <div>
            <h1 className={styles.greeting}>Welcome back, {user?.name}</h1>
            <p style={{ color: '#64748b', marginTop: '0.5rem', marginBottom: 0 }}>
              Manage your assessments and response data.
            </p>
          </div>
          <span className={styles.roleBadge}>{user?.role}</span>
        </header>

        <div className={styles.grid}>
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Create New Assessment</h3>
            <p className={styles.cardDescription}>
              Build a secure form, anonymous survey, or timed quiz with dynamic question types.
            </p>
            <button 
              className={styles.actionBtn}
              onClick={() => navigate('/build-assessment')}
            >
              + Build Assessment
            </button>
          </div>

          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Manage Access Tokens</h3>
            <p className={styles.cardDescription}>
              Generate highly secure, one-time-use access codes for your candidates.
            </p>
            <button 
              className={styles.actionBtn}
              onClick={() => navigate('/tokens')}
              style={{ backgroundColor: '#10b981' }} /* Different color for distinction */
            >
              Generate Tokens
            </button>
          </div>
          
          {/* Placeholder for the upcoming Results viewing feature */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>View Submissions</h3>
            <p className={styles.cardDescription}>
              Review responses, track time taken, and export leaderboard data.
            </p>
            <button 
              className={styles.actionBtn}
              style={{ backgroundColor: '#f59e0b' }} 
            >
              View Data
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;