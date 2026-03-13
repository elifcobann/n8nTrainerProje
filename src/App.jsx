import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import axios from 'axios';

// Components
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import UserForm from './components/UserForm';
import ViewProgram from './components/ViewProgram';

// A generic PrivateRoute component to protect routes
const PrivateRoute = ({ children }) => {
  const { user, token, loading } = useAuth();
  
  if (loading) return <div>Yükleniyor...</div>;
  if (!token) return <Navigate to="/login" />;
  
  return children;
};

// Main App Layout
function AppRoutes() {
  const { token } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatedProgram, setGeneratedProgram] = useState(null);

  // This replaces our old handleFormSubmit that went directly to n8n
  const handleCreateProgram = async (formData, file) => {
    setIsSubmitting(true);
    setGeneratedProgram(null);
    try {
      // 1. Send the data to our Express backend as multipart/form-data
      // so we can include the image file.
      const data = new FormData();
      Object.keys(formData).forEach(key => {
        data.append(key, formData[key]);
      });
      
      if (file) {
        data.append('file', file);
      }
      
      const response = await axios.post('http://localhost:3001/api/programs/generate', data, {
        headers: {
          'Authorization': `Bearer ${token}`
          // axios automatically sets 'Content-Type': 'multipart/form-data' when receiving a FormData object
        }
      });

      // The backend saves to DB and returns the generated plan
      setGeneratedProgram(response.data);
      alert("Program başarıyla oluşturuldu ve kaydedildi!");

    } catch (error) {
      console.error('Error generating program:', error);
      alert(error.response?.data?.error || 'Program oluşturulurken bir hata oluştu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/dashboard" element={
        <PrivateRoute>
          <Dashboard />
        </PrivateRoute>
      } />

      <Route path="/create-program" element={
        <PrivateRoute>
          {!generatedProgram ? (
            <UserForm onSubmit={handleCreateProgram} isSubmitting={isSubmitting} />
          ) : (
            // Immediately show the newly generated program, re-using ViewProgram component structure conceptually
            <Navigate to="/view-program" state={{ program: generatedProgram }} replace />
          )}
        </PrivateRoute>
      } />

      <Route path="/view-program" element={
        <PrivateRoute>
          <ViewProgram />
        </PrivateRoute>
      } />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
         <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
