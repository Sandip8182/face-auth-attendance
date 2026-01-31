import React, { useRef, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function RegisterFace({ onBack, onNavigate }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [name, setName] = useState('');
  const [userId, setUserId] = useState('');
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 400 }, height: { ideal: 300 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error('Camera error:', err);
      setStatus({ type: 'error', message: '❌ Camera access denied. Please allow camera permissions.' });
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  const captureFace = async () => {
    if (!name.trim()) {
      setStatus({ type: 'error', message: 'Please enter your name' });
      return;
    }

    if (!userId.trim()) {
      setStatus({ type: 'error', message: 'Please enter user ID' });
      return;
    }

    if (!videoRef.current) {
      setStatus({ type: 'error', message: 'Camera not available' });
      return;
    }

    setLoading(true);
    setStatus({ type: 'info', message: '📸 Capturing face...' });
    
    try {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      // Draw video frame to canvas
      context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(async (blob) => {
        if (!blob) {
          setStatus({ type: 'error', message: '❌ Failed to capture image' });
          setLoading(false);
          return;
        }

        const formData = new FormData();
        formData.append('image', blob, 'face.jpg');
        formData.append('name', name.trim());
        formData.append('user_id', userId.trim());

        try {
          console.log('📤 Registering user...');
          console.log('API URL:', `${API_BASE}/register`);
          
          const response = await axios.post(`${API_BASE}/register`, formData, {
            headers: {
              'Content-Type': 'multipart/form-data'
            },
            timeout: 60000
          });
          
          console.log('✅ Response:', response.data);
          setStatus({ 
            type: 'success', 
            message: `✅ Face captured successfully!\n${response.data.message}` 
          });
          
          // Reset form
          setTimeout(() => {
            setName('');
            setUserId('');
            setStatus(null);
          }, 2000);
        } catch (error) {
          console.error('❌ Error details:', error);
          const errorMsg = error.response?.data?.error || 
                          error.message || 
                          'Network error. Ensure backend is running at http://localhost:5000';
          
          setStatus({ type: 'error', message: `❌ ${errorMsg}` });
        }
        setLoading(false);
      }, 'image/jpeg', 0.95);
    } catch (error) {
      console.error('❌ Capture error:', error);
      setStatus({ type: 'error', message: '❌ Failed to capture image from camera' });
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="header">
        <h1 className="title">Face Registration</h1>
        <p className="subtitle">ENROLL YOUR FACE</p>
      </div>

      <p className="message">Please look straight at the camera and remove any hats or sunglasses.</p>

      <div className="tips">
        <h4>📋 Tips:</h4>
        <ul>
          <li>Keep your face well-lit</li>
          <li>Keep neutral expression</li>
          <li>Ensure camera is focused</li>
        </ul>
      </div>

      <div className="camera-container">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{ width: '100%', height: '300px', objectFit: 'cover' }}
        />
      </div>

      <canvas ref={canvasRef} width="400" height="300" style={{ display: 'none' }} />

      <div className="form-group">
        <label>User ID (e.g., EMP001)</label>
        <input
          type="text"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Enter unique ID"
          disabled={loading}
        />
      </div>

      <div className="form-group">
        <label>Your Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your full name"
          disabled={loading}
        />
      </div>

      {status && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}

      <div className="button-group">
        <button
          onClick={captureFace}
          disabled={loading}
          className="btn btn-success"
        >
          {loading ? <span className="spinner"></span> : '📸'} Capture Face
        </button>
        <button onClick={onBack} disabled={loading} className="btn btn-secondary">
          ➡️ Go to Home
        </button>
      </div>
    </div>
  );
}
