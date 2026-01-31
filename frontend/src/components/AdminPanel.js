import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_BASE = 'http://localhost:5000/api';

export default function AdminPanel({ onLogout }) {
  const [view, setView] = useState('users');
  const [users, setUsers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    if (view === 'users') {
      fetchUsers();
    } else if (view === 'attendance') {
      fetchAttendance();
      fetchStats();
    }
  }, [view, selectedDate]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/admin/users`);
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
    setLoading(false);
  };

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/admin/reports?date=${selectedDate}`);
      setAttendance(response.data.records || []);
    } catch (error) {
      console.error('Failed to fetch attendance:', error);
    }
    setLoading(false);
  };

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE}/admin/attendance-stats?date=${selectedDate}`);
      setStats(response.data);
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const deleteUser = async (userId) => {
    if (window.confirm(`Are you sure you want to delete user ${userId}?`)) {
      try {
        await axios.delete(`${API_BASE}/admin/users/${userId}`);
        fetchUsers();
      } catch (error) {
        alert('Failed to delete user');
      }
    }
  };

  return (
    <div className="card" style={{ maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
      <div className="header">
        <h1 className="title">⚙️ Admin Panel</h1>
        <p className="subtitle">MANAGE SYSTEM</p>
      </div>

      <div className="admin-grid">
        <button
          onClick={() => setView('users')}
          className={`btn ${view === 'users' ? 'btn-primary' : 'btn-secondary'}`}
        >
          👥 Registered Faces
        </button>
        <button
          onClick={() => setView('attendance')}
          className={`btn ${view === 'attendance' ? 'btn-primary' : 'btn-secondary'}`}
        >
          📊 Attendance Reports
        </button>
      </div>

      {loading && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <span className="spinner"></span>
        </div>
      )}

      {view === 'users' && !loading && (
        <div style={{ marginTop: '20px', textAlign: 'left' }}>
          <h3 style={{ marginBottom: '15px', color: '#333' }}>Registered Users: {users.length}</h3>
          {users.length > 0 ? (
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {users.map((user, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '12px',
                    background: '#f8f9fa',
                    borderRadius: '5px',
                    marginBottom: '8px',
                    borderLeft: '4px solid #667eea',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: '600' }}>👤 {user.name}</div>
                    <div style={{ fontSize: '12px', color: '#999' }}>ID: {user.user_id}</div>
                  </div>
                  <button
                    onClick={() => deleteUser(user.user_id)}
                    className="btn"
                    style={{
                      background: '#ff6b6b',
                      color: 'white',
                      padding: '5px 10px',
                      fontSize: '12px'
                    }}
                  >
                    ❌ Delete
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#999' }}>No registered users yet</p>
          )}
        </div>
      )}

      {view === 'attendance' && !loading && (
        <div style={{ marginTop: '20px', textAlign: 'left' }}>
          <div className="form-group">
            <label>Select Date:</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          {stats && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr 1fr',
              gap: '10px',
              marginBottom: '20px'
            }}>
              <div style={{
                background: '#d4edda',
                padding: '15px',
                borderRadius: '5px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#155724' }}>
                  {stats.present}
                </div>
                <div style={{ fontSize: '12px', color: '#155724' }}>Present</div>
              </div>
              <div style={{
                background: '#f8d7da',
                padding: '15px',
                borderRadius: '5px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#721c24' }}>
                  {stats.absent}
                </div>
                <div style={{ fontSize: '12px', color: '#721c24' }}>Absent</div>
              </div>
              <div style={{
                background: '#d1ecf1',
                padding: '15px',
                borderRadius: '5px',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#0c5460' }}>
                  {stats.attendance_percentage.toFixed(0)}%
                </div>
                <div style={{ fontSize: '12px', color: '#0c5460' }}>Attendance</div>
              </div>
            </div>
          )}

          <h3 style={{ marginBottom: '15px', color: '#333' }}>Attendance Records: {attendance.length}</h3>
          {attendance.length > 0 ? (
            <div style={{ overflowX: 'auto', maxHeight: '300px', overflowY: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f0f0f0', borderBottom: '2px solid #ddd', position: 'sticky', top: 0 }}>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Name</th>
                    <th style={{ padding: '10px', textAlign: 'left' }}>Time</th>
                    <th style={{ padding: '10px', textAlign: 'center' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={{ padding: '10px' }}>{record.name}</td>
                      <td style={{ padding: '10px', fontSize: '12px' }}>
                        {new Date(record.timestamp).toLocaleTimeString()}
                      </td>
                      <td style={{ padding: '10px', textAlign: 'center', color: '#43e97b' }}>
                        ✅ {record.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ color: '#999' }}>No attendance records for this date</p>
          )}
        </div>
      )}

      <div className="button-group" style={{ marginTop: '30px' }}>
        <button onClick={onLogout} className="btn btn-secondary">
          🚪 Logout
        </button>
      </div>
    </div>
  );
}
