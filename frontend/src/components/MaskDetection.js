import React, { useRef, useState } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function MaskDetection({ onBack, onSuccess }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [status, setStatus] = useState(null);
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

  const verifyMask = async () => {
    if (!videoRef.current) return;

    setLoading(true);
    setStatus({ type: 'info', message: '🔄 Verifying mask… Please wait.' });

    try {
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);

      canvas.toBlob(async (blob) => {
        const formData = new FormData();
        formData.append('image', blob, 'face.jpg');

        try {
          const response = await axios.post(`${API_BASE}/verify-mask`, formData);
          const data = response.data;

          if (data.mask_detected) {
            setStatus({ type: 'success', message: '✅ Mask detected successfully!' });
            setTimeout(() => {
              onSuccess(blob);
            }, 1500);
          } else {
            setStatus({ type: 'error', message: '⚠️ Mask not detected or worn incorrectly.\nPlease adjust mask and retry.' });
          }
        } catch (error) {
          setStatus({ type: 'error', message: 'Verification failed' });
        }
        setLoading(false);
      });
    } catch (error) {
      setStatus({ type: 'error', message: 'Failed to capture face' });
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setStatus(null);
  };

  return (
    <div className="card">
      <div className="header">
        <h1 className="title">Face Mask Detection</h1>
        <p className="subtitle">VERIFY YOUR MASK</p>
      </div>

      <p className="message">
        Wear your mask properly. Nose and mouth must be covered.
      </p>

      <div className="tips">
        <h4>📋 Tips:</h4>
        <ul>
          <li>Adjust mask snugly</li>
          <li>Avoid touching the mask</li>
          <li>Ensure face is well-lit</li>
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

      {status && (
        <div className={`status ${status.type}`}>
          {status.message}
        </div>
      )}

      <div className="button-group">
        <button
          onClick={verifyMask}
          disabled={loading}
          className="btn btn-success"
        >
          {loading ? <span className="spinner"></span> : '😷'} Verify Mask
        </button>
        <button onClick={onBack} className="btn btn-secondary">
          ➡️ Go to Home
        </button>
      </div>
    </div>
  );
}
