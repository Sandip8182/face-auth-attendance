# Face Authentication Backend

Flask backend for face recognition and attendance system.

## Setup

1. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Run the server:
```bash
python app.py
```

The server will start at `http://localhost:5000`

## API Endpoints

- `POST /api/register` - Register a new face
- `POST /api/detect` - Detect and verify face
- `GET /api/attendance` - Get attendance records
- `GET /api/admin/users` - Get registered users
- `GET /api/health` - Health check
