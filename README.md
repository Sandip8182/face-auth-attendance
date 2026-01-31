# Face Mask & Face Attendance System

A secure, contactless, and fast face mask detection and face recognition-based attendance system with database integration.

## 🎯 Key Features

- **Face Registration**: Enroll users with unique ID and face capture
- **Face Mask Detection**: Verify proper mask wearing before authentication
- **Face Authentication**: Verify identity and mark attendance with mask verification
- **Live Camera Detection**: Real-time face and mask detection
- **Database Integration**: SQLite with User, Attendance, and Admin tables
- **Admin Dashboard**: Comprehensive reporting with attendance statistics
- **User Management**: Add/remove users with attendance tracking
- **Privacy Protection**: Face encodings stored securely in database

## 📊 System Architecture

### Database Schema

**Users Table**
- user_id (Primary Key)
- name
- face_encoding (Binary)
- created_at (Timestamp)

**Attendance Table**
- attendance_id (Primary Key)
- user_id (Foreign Key)
- date
- time
- timestamp
- status (Present/Absent)

**Admin Table**
- admin_id (Primary Key)
- username
- password_hash
- created_at

## 📱 Application Flow

1. **Home Screen** → Select operation
2. **Register** → Capture face with User ID
3. **Mark Attendance** → Mask Detection → Face Authentication
4. **Admin Panel** → View users, attendance reports, statistics

## 📁 Project Structure

```
san123/
├── frontend/                 # React frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── HomeScreen.js
│   │   │   ├── RegisterFace.js
│   │   │   ├── MaskDetection.js
│   │   │   ├── FaceAuthentication.js
│   │   │   └── AdminPanel.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── package.json
│   └── README.md
├── backend/                  # Flask backend server
│   ├── app.py              # Main Flask application
│   ├── models.py           # Database models
│   ├── mask_detection.py   # Mask detection logic
│   ├── requirements.txt     # Python dependencies
│   ├── .env
│   ├── face_auth.db        # SQLite database
│   └── README.md
└── README.md               # This file
```

## 🚀 Quick Start

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create and activate virtual environment:
```bash
python -m venv venv
venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Run Flask server:
```bash
python app.py
```

Backend will run at `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start React development server:
```bash
npm start
```

Frontend will open at `http://localhost:3000`

## 🔐 Default Admin Credentials

- **Username**: `admin`
- **Password**: `admin123`

*(Update in production)*

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/register` | Register new user face |
| POST | `/api/verify-mask` | Verify mask detection |
| POST | `/api/authenticate` | Authenticate and mark attendance |
| POST | `/api/attendance` | Manually log attendance |
| GET | `/api/admin/users` | Get all registered users |
| GET | `/api/admin/reports` | Get attendance reports (by date) |
| GET | `/api/admin/attendance-stats` | Get attendance statistics |
| DELETE | `/api/admin/users/<user_id>` | Delete user |

## 🔧 Technologies Used

### Frontend
- **React 18** - UI framework
- **Axios** - HTTP client
- **CSS3** - Responsive styling with gradients

### Backend
- **Flask** - Python web framework
- **SQLAlchemy** - ORM for database
- **face-recognition** - Face detection & encoding
- **mediapipe** - Mask detection
- **OpenCV** - Image processing
- **SQLite** - Database

## 🎨 UI/UX Features

- Modern gradient design
- Real-time camera preview
- Loading indicators
- Error handling with user-friendly messages
- Responsive design for mobile
- Privacy notice on home screen
- Attendance statistics dashboard

## 🛡️ Security Features

- Password hashing for admin credentials
- Face encoding storage (not raw images)
- Database transactions for data consistency
- CORS enabled for controlled access
- User ID based access control

## 📊 Admin Dashboard

### Features:
- **👥 Registered Faces**: View and delete users
- **📊 Attendance Reports**: 
  - Filter by date
  - View attendance records with timestamps
  - Attendance statistics (Present/Absent/Percentage)
  - Color-coded statistics

## 🔒 Data Privacy

Your face and mask data is:
- Encrypted in the database
- Used only for authentication
- Not shared with third parties
- Stored locally on your server

## 🤝 Contributing

Feel free to modify and extend this project!

## 📄 License

This project is open source and available under the MIT License.

## ⚙️ Production Considerations

Before deploying to production:

1. Change default admin credentials
2. Use HTTPS for data transmission
3. Implement proper authentication
4. Use PostgreSQL or MySQL instead of SQLite
5. Add rate limiting to API endpoints
6. Implement backup and recovery procedures
7. Add encryption for sensitive data
8. Set up proper logging and monitoring
9. Use environment variables for sensitive config
10. Implement user permissions and roles

