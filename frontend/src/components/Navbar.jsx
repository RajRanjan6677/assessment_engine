// src/components/Navbar.jsx
import { Link } from 'react-router-dom';
import styles from './Navbar.module.css'; // We will assume standard flexbox styling here

const Navbar = ({ user, onLogout }) => {
  return (
    <nav className={styles.navbar}>
      <div className={styles.logo}>
        <Link to="/dashboard" className={styles.logoLink}>Secure Engine</Link>
      </div>
      
      <div className={styles.navLinks}>
        <Link to="/dashboard" className={styles.link}>Dashboard</Link>
        <Link to="/build-assessment" className={styles.link}>+ New Assessment</Link>
        <Link to="/tokens" className={styles.link}>Manage Tokens</Link>
      </div>

      <div className={styles.userSection}>
        <span className={styles.userName}>Hello, {user?.name || 'Creator'}</span>
        <button onClick={onLogout} className={styles.logoutBtn}>Log Out</button>
      </div>
    </nav>
  );
};

export default Navbar;