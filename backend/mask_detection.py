import cv2
import mediapipe as mp
import numpy as np

mp_face_detection = mp.solutions.face_detection

def detect_mask(image_array):
    """
    Detect if person is wearing a mask.
    Returns: { "has_mask": bool, "confidence": float }
    """
    try:
        # Convert to RGB if needed
        if len(image_array.shape) == 3 and image_array.shape[2] == 3:
            if image_array.dtype == np.uint8 and image_array.max() > 200:
                # Likely BGR, convert to RGB
                image_rgb = cv2.cvtColor(image_array, cv2.COLOR_BGR2RGB)
            else:
                image_rgb = image_array
        
        with mp_face_detection.FaceDetection(
            model_selection=0, min_detection_confidence=0.5) as face_detection:
            
            results = face_detection.process(image_rgb)
            
            if not results.detections:
                return {"has_mask": False, "confidence": 0, "error": "No face detected"}
            
            # For now, use a simple heuristic: check if lower face region has significant skin tone
            # This is a simplified mask detection - in production, use a trained model
            detection = results.detections[0]
            
            # Extract face bounding box
            h, w, _ = image_rgb.shape
            bbox = detection.location_data.bounding_box
            
            xmin = int(bbox.xmin * w)
            ymin = int(bbox.ymin * h)
            width = int(bbox.width * w)
            height = int(bbox.height * h)
            
            # Ensure bounds are valid
            xmin = max(0, xmin)
            ymin = max(0, ymin)
            xmax = min(w, xmin + width)
            ymax = min(h, ymin + height)
            
            # Extract face region
            face_region = image_rgb[ymin:ymax, xmin:xmax]
            
            if face_region.size == 0:
                return {"has_mask": False, "confidence": 0, "error": "Invalid face region"}
            
            # Simple mask detection: check lower face for skin tone vs fabric
            lower_face_height = int(height * 0.6)
            lower_face = face_region[lower_face_height:, :]
            
            if lower_face.size == 0:
                return {"has_mask": False, "confidence": 0}
            
            # Convert to HSV to detect mask (typically darker/less saturated than skin)
            lower_face_hsv = cv2.cvtColor(lower_face.astype(np.uint8), cv2.COLOR_RGB2HSV)
            
            # Skin tone range in HSV
            lower_skin = np.array([0, 20, 70], dtype=np.uint8)
            upper_skin = np.array([20, 255, 255], dtype=np.uint8)
            
            # Create mask for skin tones
            skin_mask = cv2.inRange(lower_face_hsv, lower_skin, upper_skin)
            
            # Calculate skin percentage in lower face
            skin_percentage = (np.count_nonzero(skin_mask) / skin_mask.size) * 100
            
            # If less than 40% skin detected in lower face, likely wearing mask
            has_mask = skin_percentage < 40
            confidence = abs(skin_percentage - 50) / 50.0  # Normalize to 0-1
            
            return {
                "has_mask": has_mask,
                "confidence": float(confidence),
                "skin_percentage": float(skin_percentage)
            }
    
    except Exception as e:
        return {
            "has_mask": False,
            "confidence": 0,
            "error": str(e)
        }

def detect_face(image_array):
    """
    Detect if face is present in image.
    Returns: { "face_detected": bool, "count": int }
    """
    try:
        image_rgb = image_array
        if len(image_array.shape) == 3 and image_array.shape[2] == 3:
            if image_array.dtype == np.uint8 and image_array.max() > 200:
                image_rgb = cv2.cvtColor(image_array, cv2.COLOR_BGR2RGB)
        
        with mp_face_detection.FaceDetection(
            model_selection=0, min_detection_confidence=0.5) as face_detection:
            
            results = face_detection.process(image_rgb)
            
            if results.detections:
                return {
                    "face_detected": True,
                    "count": len(results.detections)
                }
            else:
                return {
                    "face_detected": False,
                    "count": 0
                }
    
    except Exception as e:
        return {
            "face_detected": False,
            "count": 0,
            "error": str(e)
        }
