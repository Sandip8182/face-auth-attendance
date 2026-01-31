import React from 'react';

export default function HomeScreen({ onNavigate }) {
  return (
    <div className="card">
      <div className="header">
        <h1 className="title">Face Mask & Face Attendance System</h1>
        <p className="subtitle">SECURE • CONTACTLESS • FAST</p>
      </div>
      
      <p className="message">
        👤 Please stand in front of the camera to continue.
      </p>

      <div className="button-group">
        <button onClick={() => onNavigate('register')} className="btn btn-success">
          🟢 Register New Face
        </button>
        <button onClick={() => onNavigate('mask')} className="btn btn-info">
          🔵 Mark Attendance
        </button>
        <button onClick={() => onNavigate('admin')} className="btn btn-primary">
          ⚙️ Admin Login
        </button>
      </div>

      <div className="privacy-note">
        🔒 <strong>Privacy Note:</strong> Your face and mask data is encrypted and used only for authentication.
      </div>
    </div>
  );
}
