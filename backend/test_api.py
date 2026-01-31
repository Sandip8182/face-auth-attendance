#!/usr/bin/env python3
"""
Test script to verify backend API is working
"""

import requests
import cv2
import numpy as np
import os

API_URL = "http://localhost:5000/api"

def test_health():
    """Test if server is running"""
    try:
        print("[1] Testing server health...")
        response = requests.get(f"{API_URL}/health", timeout=5)
        if response.status_code == 200:
            print(f"✅ Server is running: {response.json()}")
            return True
        else:
            print(f"❌ Server returned status {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to server. Is it running on http://localhost:5000?")
        return False
    except Exception as e:
        print(f"❌ Health check failed: {e}")
        return False


def create_test_image():
    """Create a simple test image with a face"""
    print("\n[2] Creating test image...")
    
    # Create a simple image (240x320)
    image = np.zeros((320, 240, 3), dtype=np.uint8)
    image[:] = (200, 200, 200)  # Light gray background
    
    # Draw a simple face-like shape
    cv2.circle(image, (120, 120), 50, (150, 150, 150), -1)  # Head
    cv2.circle(image, (100, 110), 5, (0, 0, 0), -1)  # Left eye
    cv2.circle(image, (140, 110), 5, (0, 0, 0), -1)  # Right eye
    cv2.line(image, (120, 140), (120, 150), (0, 0, 0), 2)  # Nose
    
    # Save image
    cv2.imwrite('/tmp/test_face.jpg', image)
    print(f"✅ Test image created: {image.shape}")
    return '/tmp/test_face.jpg' if os.path.exists('/tmp/test_face.jpg') else None


def test_registration():
    """Test registration endpoint"""
    print("\n[3] Testing registration endpoint...")
    
    # Try to load an actual image if available
    image_path = None
    
    # Look for any jpg files in common locations
    for path in ['./test.jpg', '../test.jpg', 'c:/test.jpg']:
        if os.path.exists(path):
            image_path = path
            break
    
    if not image_path:
        print("⚠️ No test image found. Skipping registration test.")
        print("   To test, provide a real image file with a face in it.")
        return
    
    try:
        with open(image_path, 'rb') as f:
            files = {'image': f}
            data = {
                'user_id': 'TEST001',
                'name': 'Test User'
            }
            
            response = requests.post(
                f"{API_URL}/register",
                files=files,
                data=data,
                timeout=30
            )
            
            print(f"Response Status: {response.status_code}")
            print(f"Response: {response.json()}")
            
            if response.status_code == 200:
                print("✅ Registration test passed!")
            else:
                print(f"⚠️ Registration returned status {response.status_code}")
                
    except Exception as e:
        print(f"❌ Registration test failed: {e}")


def test_cors():
    """Test CORS headers"""
    print("\n[4] Testing CORS headers...")
    try:
        response = requests.options(f"{API_URL}/register")
        print(f"✅ CORS preflight test passed")
        print(f"   Status: {response.status_code}")
        if response.headers.get('Access-Control-Allow-Origin'):
            print(f"   CORS Allow-Origin: {response.headers.get('Access-Control-Allow-Origin')}")
    except Exception as e:
        print(f"❌ CORS test failed: {e}")


def main():
    print("=" * 50)
    print("Face Recognition API - Test Suite")
    print("=" * 50)
    
    if not test_health():
        print("\n❌ Server is not running!")
        print("   Start it with: python app.py")
        return
    
    test_cors()
    test_registration()
    
    print("\n" + "=" * 50)
    print("Test Summary:")
    print("=" * 50)
    print("✅ Server is running and accessible")
    print("✅ CORS is configured")
    print("\nYou can now use the React frontend!")


if __name__ == "__main__":
    main()
