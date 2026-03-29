// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import FormBuilder from './pages/FormBuilder'; // IMPORT YOUR BUILDER
import TokenManager from './pages/TokenManager'; // WE WILL BUILD THIS NEXT
import CandidateLogin from './pages/CandidateLogin';
import TakeAssessment from './pages/TestAssessment';
import ResultsViewer from './pages/ResultsViewer';
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />

        {/* Public Routes */}
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />

        {/* 🔒 Protected Routes */}
        <Route 
          path="/dashboard" 
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>} 
        />
        
        {/* THIS IS WHERE THE FORM BUILDER CONNECTS */}
        <Route 
          path="/build-assessment" 
          element={<ProtectedRoute><FormBuilder /></ProtectedRoute>} 
        />
        
        {/* THIS IS WHERE THE TOKEN GENERATOR CONNECTS */}
        <Route 
          path="/tokens" 
          element={<ProtectedRoute><TokenManager /></ProtectedRoute>} 
        />
        <Route 
  path="/results/:assessmentId" 
  element={<ProtectedRoute><ResultsViewer /></ProtectedRoute>} 
/>
        <Route path="*" element={<Navigate to="/login" replace />} />
        {/* // Add these lines inside your <Routes> block in src/App.jsx

// ... (Your existing creator routes) */}

{/* 📝 CANDIDATE ROUTES (No ProtectedRoute wrapper needed here) */}
<Route path="/assessment/:assessmentId" element={<CandidateLogin />} />

{/* We will build this actual test-taking interface next! */}
<Route path="/take-assessment/:assessmentId" element={<TakeAssessment />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;