# Face Registration Troubleshooting Guide

## Common Issues & Solutions

### ❌ "Network Error" or "fail to detect"

#### **Issue 1: Backend not running**
**Solution:**
1. Open a terminal
2. Run this command:
   ```bash
   cd backend
   venv\Scripts\activate
   pip install -r requirements.txt
   python app.py
   ```
3. You should see:
   ```
   ✅ Default admin created
   * Running on http://127.0.0.1:5000
   ```
4. Keep this terminal open and running

#### **Issue 2: Backend running but frontend can't connect**
**Solution:**
1. Check backend is on port 5000:
   ```
   http://localhost:5000/api/health
   ```
   Should return: `{"status": "ok", "message": "Server is running"}`

2. In another terminal, test from backend folder:
   ```bash
   python test_api.py
   ```

3. Check browser console (F12) for actual error messages

#### **Issue 3: No face detected in image**
**Solution:**
1. Ensure good lighting on your face
2. Face should be clearly visible (300x300 pixels minimum)
3. Remove sunglasses/hat if wearing
4. Keep face 30-50cm from camera
5. Try multiple capture attempts

#### **Issue 4: Registration works but says "User ID already exists"**
**Solution:**
- Use a different User ID for each registration
- Or clear the database by:
  1. Deleting `face_auth.db` file in backend folder
  2. Restarting backend (`python app.py`)

### ✅ Successful Flow

1. **Backend running** → Terminal shows: `* Running on http://127.0.0.1:5000`
2. **Frontend running** → Browser shows app at `http://localhost:3000`
3. **Register screen** → Enter User ID and Name
4. **Capture face** → Click "Capture Face" button
5. **Success message** → "✅ Face captured successfully!"

### 📋 Quick Checklist

- [ ] Backend terminal running with `python app.py`
- [ ] Backend shows `✅ Default admin created`
- [ ] Frontend loads at `http://localhost:3000`
- [ ] Browser console (F12) shows no errors
- [ ] Good lighting on face
- [ ] Camera permission granted to browser
- [ ] Using different User ID for each person

### 🔍 Advanced Debugging

**Check backend logs:**
- Look for ✅ and ❌ markers in backend terminal
- ✅ means operation succeeded
- ❌ means operation failed

**Check frontend logs:**
- Press F12 in browser
- Go to Console tab
- Look for messages starting with 📤, 📸, ✅, ❌

**Test API directly:**
```bash
python test_api.py
```
Should show all green checkmarks if setup is correct

### 💡 Still Having Issues?

**Create a simple test:**
1. Copy any JPG image to `backend/test.jpg`
2. Run:
   ```bash
   python test_api.py
   ```
3. Check what fails

This will tell you exactly what's not working!
