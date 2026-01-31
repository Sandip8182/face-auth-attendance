import React, { useRef, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function FaceAuthentication({ onBack }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'Camera access denied' });
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  const authenticateFace = async () => {
    if (!videoRef.current) return;

    setLoading(true);
    setStatus({ type: 'info', message: '🔄 Verifying identity… Please wait.' });

    try {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(async (blob) => {
        const formData = new FormData();
        formData.append('image', blob, 'face.jpg');

        try {
          const response = await axios.post(`${API_BASE}/authenticate`, formData);
          const data = response.data;

          if (data.match) {
            setResult({
              type: 'success',
              user_id: data.user_id,
              name: data.name,
              time: new Date(data.time).toLocaleTimeString(),
              status: data.status,
              confidence: (data.confidence * 100).toFixed(2)
            });
            setStatus(null);
          } else {
            setStatus({ type: 'error', message: data.message || '❌ Face not recognized\nPlease try again or contact admin.' });
            setResult(null);
          }
        } catch (error) {
          setStatus({ type: 'error', message: error.response?.data?.error || 'Authentication failed' });
          setResult(null);
        }
        setLoading(false);
      });
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to capture face' });
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setStatus(null);
  };

  if (result) {
    return (
      <div className="card">
        <div className="header">
          <h1 className="title">🎉 Authentication Successful!</h1>
          <p className="subtitle">ATTENDANCE MARKED</p>
        </div>

        <div className="status success">
          ✅ Attendance marked successfully.
        </div>

        <div className="details">
          <div className="detail-row">
            <span className="detail-label">Name:</span>
            <span className="detail-value">{result.name}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">User ID:</span>
            <span className="detail-value">{result.user_id}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Time:</span>
            <span className="detail-value">{result.time}</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Status:</span>
            <span className="detail-value">{result.status} ✅</span>
          </div>
          <div className="detail-row">
            <span className="detail-label">Confidence:</span>
            <span className="detail-value">{result.confidence}%</span>
          </div>
        </div>

        <div className="button-group">
          <button onClick={handleRetry} className="btn btn-info">
            🔁 Retry
          </button>
          <button onClick={onBack} className="btn btn-secondary">
            ➡️ Go to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="header">
        <h1 className="title">Face Authentication</h1>
        <p className="subtitle">VERIFY YOUR IDENTITY</p>
      </div>

      <p className="message">
        Detecting face…<br />
        Please stay still and look at the camera.
      </p>

      <div className="camera-container">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          style={{ width: '100%', height: '300px', objectFit: 'cover' }}
        />
      </div>

      <canvas ref={canvasRef} width="400" height="300" style={{ display: 'none' }} />

      {status && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}

      <div className="button-group">
        <button
          onClick={authenticateFace}
          disabled={loading}
          className="btn btn-success"
        >
          {loading ? <span className="spinner"></span> : '📸'} Capture & Verify
        </button>
        <button onClick={onBack} className="btn btn-secondary">
          ➡️ Go to Home
        </button>
      </div>
    </div>
  );
}
