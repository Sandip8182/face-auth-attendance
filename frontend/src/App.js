import React, { useState } from 'react';
import axios from 'axios';
import HomeScreen from './components/HomeScreen';
import RegisterFace from './components/RegisterFace';
import MaskDetection from './components/MaskDetection';
import FaceAuthentication from './components/FaceAuthentication';
import AdminPanel from './components/AdminPanel';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [currentScreen, setCurrentScreen] = useState('home');
  const [adminAuth, setAdminAuth] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);

  const handleNavigate = (screen, data = null) => {
    setCurrentScreen(screen);
    if (data && data.image) {
      setCapturedImage(data.image);
    }
  };

  const handleAdminLogin = (credentials) => {
    // Simple admin authentication
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      setAdminAuth(credentials);
      setCurrentScreen('admin');
    } else {
      alert('Invalid credentials');
    }
  };

  const handleLogout = () => {
    setAdminAuth(null);
    setCurrentScreen('home');
  };

  return (
    <div className="container">
      {currentScreen === 'home' && (
        <HomeScreen onNavigate={handleNavigate} />
      )}
      {currentScreen === 'register' && (
        <RegisterFace onBack={() => handleNavigate('home')} onNavigate={handleNavigate} />
      )}
      {currentScreen === 'mask' && (
        <MaskDetection 
          onBack={() => handleNavigate('home')} 
          onSuccess={(image) => handleNavigate('authenticate', { image })}
        />
      )}
      {currentScreen === 'authenticate' && (
        <FaceAuthentication onBack={() => handleNavigate('home')} />
      )}
      {currentScreen === 'admin' && adminAuth && (
        <AdminPanel onLogout={handleLogout} />
      )}
      {currentScreen === 'admin' && !adminAuth && (
        <AdminLogin onLogin={handleAdminLogin} onCancel={() => handleNavigate('home')} />
      )}
    </div>
  );
}

function AdminLogin({ onLogin, onCancel }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin({ username, password });
  };

  return (
    <div className="card admin-login">
      <div className="header">
        <h1 className="title">⚙️ Admin Login</h1>
        <p className="subtitle">SECURE • CONTACTLESS • FAST</p>
      </div>
      <p className="message">Enter credentials to manage users and attendance</p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter username"
            required
          />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            required
          />
        </div>
        
        <div className="button-group">
          <button type="submit" className="btn btn-primary">
            🔐 Login
          </button>
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            ❌ Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default App;
