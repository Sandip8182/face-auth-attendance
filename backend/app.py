import os
import face_recognition
import cv2
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime, date
import pickle
from pathlib import Path
import base64
from models import db, User, Attendance, Admin
from mask_detection import detect_mask, detect_face

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///face_auth.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file upload

# Initialize database
db.init_app(app)

# Create database tables
def init_db():
    with app.app_context():
        db.create_all()
        # Create default admin if not exists
        admin = Admin.query.filter_by(username='admin').first()
        if not admin:
            admin = Admin(username='admin')
            admin.set_password('admin123')
            db.session.add(admin)
            db.session.commit()
            print("✅ Default admin created")

init_db()

@app.route('/api/health', methods=['GET'])
def health():
    """Health check endpoint"""
    return jsonify({'status': 'ok', 'message': 'Server is running'}), 200

@app.route('/api/register', methods=['POST', 'OPTIONS'])
def register_face():
    """Register a new face with user information"""
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        if 'image' not in request.files or 'name' not in request.form or 'user_id' not in request.form:
            missing = []
            if 'image' not in request.files:
                missing.append('image')
            if 'name' not in request.form:
                missing.append('name')
            if 'user_id' not in request.form:
                missing.append('user_id')
            return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400
        
        file = request.files['image']
        name = request.form.get('name', '').strip()
        user_id = request.form.get('user_id', '').strip()
        
        if not name or not user_id:
            return jsonify({'error': 'Name and User ID cannot be empty'}), 400
        
        # Check if user already exists
        existing_user = User.query.filter_by(user_id=user_id).first()
        if existing_user:
            return jsonify({'error': f'User ID "{user_id}" already registered'}), 400
        
        # Read image
        img_array = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({'error': 'Invalid or corrupted image file'}), 400
        
        # Convert BGR to RGB
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Get face encodings
        face_encodings = face_recognition.face_encodings(rgb_image)
        
        if not face_encodings:
            return jsonify({'error': 'No face detected in image. Please ensure your face is clearly visible.'}), 400
        
        # Store user with face encoding
        face_encoding = face_encodings[0]
        user = User(
            user_id=user_id,
            name=name,
            face_encoding=face_encoding.tobytes()
        )
        
        db.session.add(user)
        db.session.commit()
        
        print(f"✅ User registered: {user_id} - {name}")
        
        return jsonify({
            'status': 'success',
            'message': f'Face registered successfully for {name}',
            'user_id': user_id
        }), 200
    
    except Exception as e:
        db.session.rollback()
        print(f"❌ Registration error: {str(e)}")
        return jsonify({'error': f'Registration failed: {str(e)}'}), 500

@app.route('/api/verify-mask', methods=['POST', 'OPTIONS'])
def verify_mask():
    """Verify if person is wearing a mask"""
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'Missing image'}), 400
        
        file = request.files['image']
        img_array = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({'error': 'Invalid image'}), 400
        
        # Convert BGR to RGB
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Detect mask
        mask_result = detect_mask(rgb_image)
        
        if mask_result['has_mask']:
            return jsonify({
                'mask_detected': True,
                'confidence': mask_result['confidence'],
                'message': '✅ Mask detected successfully!'
            }), 200
        else:
            return jsonify({
                'mask_detected': False,
                'confidence': mask_result['confidence'],
                'message': '⚠️ Mask not detected or worn incorrectly'
            }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/authenticate', methods=['POST', 'OPTIONS'])
def authenticate():
    """Authenticate user by face and mark attendance"""
    if request.method == 'OPTIONS':
        return '', 204
    
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'Missing image'}), 400
        
        file = request.files['image']
        img_array = np.frombuffer(file.read(), np.uint8)
        image = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
        
        if image is None:
            return jsonify({'error': 'Invalid image'}), 400
        
        # Convert BGR to RGB
        rgb_image = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
        
        # Verify mask first
        mask_result = detect_mask(rgb_image)
        if not mask_result['has_mask']:
            return jsonify({
                'match': False,
                'message': 'Please wear mask properly'
            }), 200
        
        # Get face encodings
        face_encodings = face_recognition.face_encodings(rgb_image)
        
        if not face_encodings:
            return jsonify({'match': False, 'message': 'No face detected'}), 200
        
        # Get all registered users
        users = User.query.all()
        
        if not users:
            return jsonify({'match': False, 'message': 'No registered users found'}), 200
        
        # Compare with all registered faces
        known_encodings = []
        known_user_ids = []
        
        for user in users:
            encoding = np.frombuffer(user.face_encoding, dtype=np.float64)
            known_encodings.append(encoding)
            known_user_ids.append(user.user_id)
        
        matches = face_recognition.compare_faces(known_encodings, face_encodings[0], tolerance=0.6)
        face_distances = face_recognition.face_distance(known_encodings, face_encodings[0])
        
        if len(face_distances) == 0:
            return jsonify({'match': False, 'message': 'No registered faces found'}), 200
        
        best_match_index = np.argmin(face_distances)
        best_distance = face_distances[best_match_index]
        
        # If confident match (distance < 0.6)
        if best_distance < 0.6:
            matched_user_id = known_user_ids[best_match_index]
            user = User.query.filter_by(user_id=matched_user_id).first()
            
            # Create attendance record
            attendance = Attendance(
                user_id=matched_user_id,
                status='Present'
            )
            db.session.add(attendance)
            db.session.commit()
            
            timestamp = datetime.now()
            
            return jsonify({
                'match': True,
                'user_id': matched_user_id,
                'name': user.name,
                'time': timestamp.isoformat(),
                'status': 'Present',
                'confidence': float(1 - best_distance),
                'message': '🎉 Authentication Successful!'
            }), 200
        else:
            return jsonify({
                'match': False,
                'message': 'Face not recognized',
                'distance': float(best_distance)
            }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/attendance', methods=['POST'])
def log_attendance():
    """Manually log attendance"""
    try:
        data = request.get_json()
        
        if not data or 'user_id' not in data:
            return jsonify({'error': 'Missing user_id'}), 400
        
        user_id = data.get('user_id')
        status = data.get('status', 'Present')
        
        # Verify user exists
        user = User.query.filter_by(user_id=user_id).first()
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Create attendance record
        attendance = Attendance(
            user_id=user_id,
            status=status
        )
        
        db.session.add(attendance)
        db.session.commit()
        
        return jsonify({
            'status': 'marked',
            'user_id': user_id,
            'timestamp': attendance.timestamp.isoformat()
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/reports', methods=['GET'])
def get_reports():
    """Get attendance reports filtered by date"""
    try:
        date_str = request.args.get('date')
        
        if date_str:
            try:
                target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
            
            records = Attendance.query.filter_by(date=target_date).all()
        else:
            # Get today's records
            records = Attendance.query.filter_by(date=date.today()).all()
        
        return jsonify({
            'records': [record.to_dict() for record in records],
            'count': len(records)
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/users', methods=['GET'])
def get_users():
    """Get all registered users"""
    try:
        users = User.query.all()
        return jsonify({
            'users': [user.to_dict() for user in users],
            'count': len(users)
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/users/<user_id>', methods=['DELETE'])
def delete_user(user_id):
    """Delete a user"""
    try:
        user = User.query.filter_by(user_id=user_id).first()
        
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        # Delete attendance records first (cascade)
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'message': f'User {user_id} deleted successfully'
        }), 200
    
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/admin/attendance-stats', methods=['GET'])
def get_attendance_stats():
    """Get attendance statistics"""
    try:
        date_str = request.args.get('date')
        
        if date_str:
            try:
                target_date = datetime.strptime(date_str, '%Y-%m-%d').date()
            except ValueError:
                return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
        else:
            target_date = date.today()
        
        # Get all users
        all_users = User.query.all()
        total_users = len(all_users)
        
        # Get attendance for the date
        present = Attendance.query.filter_by(date=target_date, status='Present').count()
        absent = total_users - present
        
        return jsonify({
            'date': target_date.isoformat(),
            'total_users': total_users,
            'present': present,
            'absent': absent,
            'attendance_percentage': (present / total_users * 100) if total_users > 0 else 0
        }), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')
