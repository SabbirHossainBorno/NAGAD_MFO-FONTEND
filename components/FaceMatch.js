// components/FaceMatch.js - Updated to properly trigger completion
import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, Pressable, StyleSheet, Dimensions, Alert, StatusBar, ActivityIndicator
} from 'react-native';
import { Camera } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function FaceMatch({ onComplete, onClose }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [capturedImages, setCapturedImages] = useState([]);
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef(null);

  const steps = [
    { id: 1, name: 'Right Side', instruction: 'Turn your face to the RIGHT side', icon: 'arrow-forward-circle' },
    { id: 2, name: 'Left Side', instruction: 'Turn your face to the LEFT side', icon: 'arrow-back-circle' },
    { id: 3, name: 'Smile', instruction: 'Please SMILE naturally', icon: 'happy-outline' },
    { id: 4, name: 'Blink', instruction: 'Please BLINK your eyes', icon: 'eye-outline' },
  ];

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const captureImage = async () => {
    if (cameraRef.current && !isCapturing) {
      setIsCapturing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.8 });
        const newImages = [...capturedImages, photo];
        setCapturedImages(newImages);
        
        if (currentStep + 1 < steps.length) {
          setCurrentStep(currentStep + 1);
          Alert.alert('Success', `${steps[currentStep].name} captured!`);
        } else {
          // All 4 steps completed
          Alert.alert('Success', 'Face matching completed successfully!', [
            { text: 'OK', onPress: () => {
              console.log('All face steps completed, calling onComplete with', newImages.length, 'images');
              onComplete(newImages);
            }}
          ]);
        }
      } catch (error) {
        Alert.alert('Error', 'Failed to capture image');
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const retakeStep = () => {
    const newImages = capturedImages.slice(0, -1);
    setCapturedImages(newImages);
    setCurrentStep(Math.max(0, currentStep - 1));
  };

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#d10000" />
          <Text style={styles.permissionText}>Requesting camera permission...</Text>
        </View>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Ionicons name="camera-off-outline" size={60} color="#666" />
          <Text style={styles.permissionText}>No access to camera</Text>
          <Text style={styles.permissionSubtext}>Please enable camera permission in settings</Text>
          <Pressable onPress={onClose} style={styles.permissionButton}>
            <Text style={styles.permissionButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <Camera
        ref={cameraRef}
        style={styles.camera}
        type="front"
      >
        <LinearGradient
          colors={['rgba(0,0,0,0.7)', 'transparent', 'rgba(0,0,0,0.7)']}
          style={styles.overlay}
        >
          {/* Header */}
          <View style={styles.header}>
            <Pressable onPress={onClose} style={styles.closeButton}>
              <Ionicons name="close" size={24} color="#fff" />
            </Pressable>
            <View style={styles.progressWrapper}>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: '#d10000' }]} />
              </View>
              <Text style={styles.progressText}>{currentStep + 1}/{steps.length}</Text>
            </View>
          </View>

          {/* Face Guide */}
          <View style={styles.faceGuide}>
            <View style={[styles.faceOutline, { borderColor: '#d10000' }]} />
          </View>

          {/* Instruction Box */}
          <View style={styles.instructionBox}>
            <LinearGradient colors={['#d10000', '#8b0000']} style={styles.instructionIcon}>
              <Ionicons name={currentStepData.icon} size={32} color="#fff" />
            </LinearGradient>
            <Text style={styles.instructionText}>{currentStepData.instruction}</Text>
            <Text style={[styles.stepName, { color: '#d10000' }]}>{currentStepData.name}</Text>
          </View>

          {/* Buttons */}
          <View style={styles.buttonsContainer}>
            {capturedImages.length > 0 && (
              <Pressable onPress={retakeStep} style={styles.retakeButton}>
                <Ionicons name="refresh" size={22} color="#fff" />
                <Text style={styles.buttonText}>Retake</Text>
              </Pressable>
            )}
            <Pressable onPress={captureImage} disabled={isCapturing} style={styles.captureButton}>
              <LinearGradient colors={['#d10000', '#8b0000']} style={styles.captureGradient}>
                {isCapturing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Ionicons name="camera" size={36} color="#fff" />
                )}
              </LinearGradient>
            </Pressable>
            {capturedImages.length > 0 && <View style={styles.placeholderButton} />}
          </View>

          {/* Step Indicators */}
          <View style={styles.stepsIndicator}>
            {steps.map((_, idx) => (
              <View
                key={idx}
                style={[
                  styles.stepDot,
                  idx < currentStep && styles.stepDotCompleted,
                  idx === currentStep && styles.stepDotActive,
                  { backgroundColor: idx < currentStep ? '#d10000' : 'rgba(255,255,255,0.3)' }
                ]}
              />
            ))}
          </View>
        </LinearGradient>
      </Camera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'space-between' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 50 },
  closeButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  progressWrapper: { alignItems: 'flex-end' },
  progressBar: { width: 80, height: 4, backgroundColor: 'rgba(255,255,255,0.3)', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 2 },
  progressText: { color: '#fff', fontSize: 11, marginTop: 4 },

  faceGuide: { alignItems: 'center', justifyContent: 'center', flex: 1 },
  faceOutline: { width: 220, height: 220, borderRadius: 110, borderWidth: 2 },

  instructionBox: { marginHorizontal: 20, marginBottom: 30, padding: 20, borderRadius: 24, alignItems: 'center', gap: 10, backgroundColor: 'rgba(0,0,0,0.75)' },
  instructionIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  instructionText: { color: '#fff', fontSize: 18, fontWeight: '700', textAlign: 'center' },
  stepName: { fontSize: 14, fontWeight: '700', marginTop: 4 },

  buttonsContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingBottom: 30, gap: 20 },
  retakeButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 40, gap: 8 },
  captureButton: { borderRadius: 50, overflow: 'hidden' },
  captureGradient: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center' },
  placeholderButton: { width: 100, opacity: 0 },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 14 },

  stepsIndicator: { flexDirection: 'row', justifyContent: 'center', gap: 12, paddingBottom: 30 },
  stepDot: { width: 8, height: 8, borderRadius: 4 },
  stepDotCompleted: { width: 10, height: 10, borderRadius: 5 },
  stepDotActive: { width: 12, height: 12, borderRadius: 6 },

  permissionText: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 16 },
  permissionSubtext: { fontSize: 14, color: '#666', marginTop: 8 },
  permissionButton: { paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12, backgroundColor: '#d10000', marginTop: 16 },
  permissionButtonText: { color: '#fff', fontWeight: '600' },
});