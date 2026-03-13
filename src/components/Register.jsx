import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './AuthForm.css'; // Optional: shared styling for auth forms

const Register = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post('http://localhost:3001/api/auth/register', {
        username,
        password
      });
      // response.data will have { token, user }
      login(response.data.user, response.data.token);
      navigate('/dashboard'); // Go to dashboard after successful registration
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="auth-container">
      <h2>Senin İçin Fitness Asistanı</h2>
      <p>Yeni bir hesap oluştur</p>
      
      {error && <div className="auth-error">{error}</div>}
      
      <form onSubmit={handleSubmit} className="auth-form">
        <label>
          Kullanıcı Adı:
          <input 
            type="text" 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            required
            autoComplete="username"
          />
        </label>
        <label>
          Şifre:
          <input 
            type="password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            required 
            autoComplete="new-password"
          />
        </label>
        <button type="submit" className="auth-button">Kayıt Ol</button>
      </form>
      
      <p className="auth-switch">
        Zaten hesabın var mı? <Link to="/login">Giriş Yap</Link>
      </p>
    </div>
  );
};

export default Register;
