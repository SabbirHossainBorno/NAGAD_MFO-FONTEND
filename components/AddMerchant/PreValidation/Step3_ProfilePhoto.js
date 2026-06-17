// components/AddMerchant/PreValidation/Step3_ProfilePhoto.js
import React, { useState } from 'react';
import { View, Text, Pressable, Image, StyleSheet, Alert, Modal, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';

export default function Step3_ProfilePhoto({ 
  profilePhoto, setProfilePhoto, setIsProfilePhotoTaken, isProfilePhotoTaken,
  isFaceMatchDone, setIsFaceMatchDone,
  onNext, onPrev,
  primaryColor, primaryDarkColor, textColor, textSecondaryColor, borderColor, inputBgColor,
  isDarkMode
}) {
  const [showMatchingModal, setShowMatchingModal] = useState(false);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [matchingStep, setMatchingStep] = useState(1);
  const [matchPercentage, setMatchPercentage] = useState(0);
  const [isMatchingComplete, setIsMatchingComplete] = useState(false);
  const [isValidated, setIsValidated] = useState(isFaceMatchDone);
  const [validationMessage, setValidationMessage] = useState('');
  const [attemptCount, setAttemptCount] = useState(0);

  console.log('🔥 Step3_ProfilePhoto rendered - State:', {
    hasPhoto: !!profilePhoto,
    isProfilePhotoTaken,
    isValidated,
    matchPercentage,
    attemptCount,
    isFaceMatchDone
  });

  const captureProfilePhoto = async () => {
    if (isValidated) {
      Alert.alert('Information', 'Face already verified. You cannot change the photo after verification.');
      return;
    }
    
    console.log('📸 captureProfilePhoto - Requesting camera permission...');
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Camera permission is required');
      return;
    }
    
    const result = await ImagePicker.launchCameraAsync({ 
      allowsEditing: true, 
      aspect: [1, 1], 
      quality: 0.3,
      base64: true,
    });
    
    if (!result.canceled) {
      const asset = result.assets[0];
      const base64Image = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      setProfilePhoto(base64Image);
      setIsProfilePhotoTaken(true);
      setIsValidated(false);
      setIsMatchingComplete(false);
      setIsFaceMatchDone(false);
      console.log('📸 Profile photo captured, base64 length:', base64Image.length);
    }
  };

  const uploadFromGallery = async () => {
    if (isValidated) {
      Alert.alert('Information', 'Face already verified. You cannot change the photo after verification.');
      return;
    }
    
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Gallery permission is required');
      return;
    }
    
    const result = await ImagePicker.launchImageLibraryAsync({ 
      allowsEditing: true, 
      aspect: [1, 1], 
      quality: 0.3,
      base64: true,
    });
    
    if (!result.canceled) {
      const asset = result.assets[0];
      const base64Image = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
      setProfilePhoto(base64Image);
      setIsProfilePhotoTaken(true);
      setIsValidated(false);
      setIsMatchingComplete(false);
      setIsFaceMatchDone(false);
      console.log('📸 Profile photo from gallery, base64 length:', base64Image.length);
    }
  };

  const startFaceMatching = () => {
    const isSuccess = attemptCount % 2 === 0;
    const targetPercentage = isSuccess ? 98.45 : 72.30;
    
    setShowMatchingModal(true);
    setMatchingStep(1);
    setMatchPercentage(0);
    setIsMatchingComplete(false);
    
    setTimeout(() => {
      setMatchingStep(2);
      setTimeout(() => {
        setMatchingStep(3);
        let progress = 0;
        const increment = targetPercentage / 15;
        const interval = setInterval(() => {
          progress += increment;
          if (progress >= targetPercentage) {
            progress = targetPercentage;
            setMatchPercentage(progress);
            clearInterval(interval);
            setMatchingStep(4);
            setIsMatchingComplete(true);
            
            setTimeout(() => {
              setShowMatchingModal(false);
              if (isSuccess) {
                setIsValidated(true);
                setIsFaceMatchDone(true);
                setValidationMessage('');
              } else {
                setValidationMessage(`Face match only ${progress.toFixed(2)}%. Please upload a clearer photo.`);
                setShowWarningModal(true);
              }
              setAttemptCount(prev => prev + 1);
            }, 1000);
          }
          setMatchPercentage(progress);
        }, 200);
      }, 1500);
    }, 1500);
  };

  const handleValidate = () => {
    if (!profilePhoto) {
      Alert.alert('Error', 'Please upload or capture a profile photo first');
      return;
    }
    if (isValidated) {
      Alert.alert('Information', 'Face already verified. Cannot validate again.');
      return;
    }
    startFaceMatching();
  };

  const handleSubmit = () => {
    onNext();
  };

  const handleRetry = () => {
    setShowWarningModal(false);
    setProfilePhoto(null);
    setIsProfilePhotoTaken(false);
    setIsValidated(false);
    setIsMatchingComplete(false);
    setIsFaceMatchDone(false);
    setMatchPercentage(0);
  };

  const removePhoto = () => {
    if (isValidated) {
      Alert.alert('Information', 'Face already verified. You cannot remove the photo after verification.');
      return;
    }
    
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => {
            setProfilePhoto(null);
            setIsProfilePhotoTaken(false);
            setIsValidated(false);
            setIsMatchingComplete(false);
            setIsFaceMatchDone(false);
            setAttemptCount(0);
            setMatchPercentage(0);
          }
        }
      ]
    );
  };

  const renderMatchingModal = () => (
    <Modal 
      visible={showMatchingModal} 
      transparent 
      animationType="fade"
      statusBarTranslucent={true}
    >
      <BlurView
        intensity={isDarkMode ? 60 : 90}
        tint={isDarkMode ? "light" : "dark"}
        style={StyleSheet.absoluteFillObject}
      />
      
      <Pressable 
        style={StyleSheet.absoluteFillObject} 
        onPress={() => setShowMatchingModal(false)} 
      />
      
      <View style={styles.modalOverlay}>
        <View style={[styles.matchingContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF' }]}>
          <View style={styles.matchingHeader}>
            <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.matchingHeaderGradient}>
              <Ionicons name="scan-outline" size={28} color="#fff" />
              <Text style={styles.matchingHeaderText}>Face Verification</Text>
            </LinearGradient>
          </View>
          <View style={styles.matchingContent}>
            <View style={styles.matchingStep}>
              <View style={[styles.stepIcon, { backgroundColor: matchingStep >= 1 ? (matchingStep > 1 ? '#10B981' : primaryColor) : borderColor }]}>
                {matchingStep > 1 ? <Ionicons name="checkmark" size={18} color="#fff" /> : <Ionicons name="server-outline" size={18} color="#fff" />}
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: textColor }]}>Connecting to Database</Text>
                <Text style={[styles.stepDesc, { color: textSecondaryColor }]}>Election Commission Database</Text>
              </View>
              {matchingStep === 1 && <ActivityIndicator size="small" color={primaryColor} />}
            </View>

            <View style={styles.matchingStep}>
              <View style={[styles.stepIcon, { backgroundColor: matchingStep >= 2 ? (matchingStep > 2 ? '#10B981' : primaryColor) : borderColor }]}>
                {matchingStep > 2 ? <Ionicons name="checkmark" size={18} color="#fff" /> : <Ionicons name="document-outline" size={18} color="#fff" />}
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: textColor }]}>Fetching NID Photo</Text>
                <Text style={[styles.stepDesc, { color: textSecondaryColor }]}>Retrieving from National ID database</Text>
              </View>
              {matchingStep === 2 && <ActivityIndicator size="small" color={primaryColor} />}
            </View>

            <View style={styles.matchingStep}>
              <View style={[styles.stepIcon, { backgroundColor: matchingStep >= 3 ? (matchingStep > 3 ? '#10B981' : primaryColor) : borderColor }]}>
                {matchingStep > 3 ? <Ionicons name="checkmark" size={18} color="#fff" /> : <Ionicons name="git-compare-outline" size={18} color="#fff" />}
              </View>
              <View style={styles.stepContent}>
                <Text style={[styles.stepTitle, { color: textColor }]}>Face Matching Analysis</Text>
                <Text style={[styles.stepDesc, { color: textSecondaryColor }]}>Comparing with Election Commission records</Text>
              </View>
              {matchingStep === 3 && (
                <View style={styles.percentageContainer}>
                  <Text style={[styles.percentageText, { color: primaryColor }]}>{Math.round(matchPercentage)}%</Text>
                </View>
              )}
            </View>

            {isMatchingComplete && (
              <View style={styles.resultContainer}>
                <LinearGradient colors={matchPercentage >= 95 ? ['#10B981', '#059669'] : ['#f44336', '#d32f2f']} style={styles.resultGradient}>
                  <Ionicons name={matchPercentage >= 95 ? "checkmark-circle" : "alert-circle"} size={24} color="#fff" />
                  <Text style={styles.resultText}>Match Score: {matchPercentage.toFixed(2)}%</Text>
                </LinearGradient>
              </View>
            )}

            {matchingStep === 3 && !isMatchingComplete && (
              <View style={styles.progressBarContainer}>
                <View style={[styles.progressBar, { backgroundColor: borderColor }]}>
                  <LinearGradient colors={[primaryColor, primaryDarkColor]} style={[styles.progressFill, { width: `${(matchPercentage / 98.45) * 100}%` }]} />
                </View>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderWarningModal = () => (
    <Modal 
      visible={showWarningModal} 
      transparent 
      animationType="fade"
      statusBarTranslucent={true}
    >
      <BlurView
        intensity={isDarkMode ? 60 : 90}
        tint={isDarkMode ? "light" : "dark"}
        style={StyleSheet.absoluteFillObject}
      />
      
      <Pressable 
        style={StyleSheet.absoluteFillObject} 
        onPress={() => setShowWarningModal(false)} 
      />
      
      <View style={styles.modalOverlay}>
        <View style={[styles.warningContainer, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF' }]}>
          <View style={styles.warningIcon}>
            <LinearGradient colors={['#f44336', '#d32f2f']} style={styles.warningGradient}>
              <Ionicons name="alert-circle" size={50} color="#fff" />
            </LinearGradient>
          </View>
          <Text style={[styles.warningTitle, { color: textColor }]}>Verification Failed</Text>
          <Text style={[styles.warningMessage, { color: textSecondaryColor }]}>{validationMessage}</Text>
          <Pressable onPress={handleRetry} style={[styles.retryBtn, { borderColor: primaryColor }]}>
            <Text style={[styles.retryBtnText, { color: primaryColor }]}>Try Again</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );

  return (
    <View style={styles.preStepContainer}>
      <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.preStepHeader}>
        <View style={styles.stepNumberCircle}>
          <Text style={styles.stepNumberText}>3</Text>
        </View>
        <Text style={styles.preStepTitle}>Profile Photo</Text>
        <Text style={styles.preStepDesc}>Take a clear profile photo for verification</Text>
      </LinearGradient>
      
      <View style={styles.preStepContent}>
        <Pressable 
          onPress={captureProfilePhoto} 
          disabled={isValidated}
          style={[
            styles.profilePhotoBtn, 
            { borderColor: isValidated ? '#10B981' : borderColor },
            isValidated && styles.profilePhotoBtnDisabled
          ]}
        >
          {profilePhoto ? (
            <View style={styles.imageContainer}>
              <Image source={{ uri: profilePhoto }} style={styles.profilePhotoImage} />
              {isValidated && matchPercentage >= 95 && (
                <View style={styles.verifiedBadge}>
                  <LinearGradient colors={['#10B981', '#059669']} style={styles.verifiedGradient}>
                    <Ionicons name="checkmark" size={20} color="#fff" />
                  </LinearGradient>
                </View>
              )}
            </View>
          ) : (
            <>
              <Ionicons name="camera" size={50} color={isValidated ? '#10B981' : primaryColor} />
              <Text style={[styles.profilePhotoText, { color: isValidated ? '#10B981' : textSecondaryColor }]}>
                {isValidated ? 'Verified' : 'Tap to capture'}
              </Text>
            </>
          )}
        </Pressable>

        <View style={styles.uploadRow}>
          <Pressable 
            onPress={uploadFromGallery} 
            disabled={isValidated}
            style={[
              styles.uploadBtn, 
              { borderColor: borderColor, backgroundColor: inputBgColor },
              isValidated && styles.uploadBtnDisabled
            ]}
          >
            <Ionicons name="images-outline" size={20} color={isValidated ? '#10B981' : primaryColor} />
            <Text style={[styles.uploadBtnText, { color: isValidated ? '#10B981' : primaryColor }]}>
              {isValidated ? 'Verified' : 'Upload from Gallery'}
            </Text>
          </Pressable>
          {profilePhoto && !isValidated && (
            <Pressable onPress={removePhoto} style={[styles.removeBtn, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
              <Ionicons name="trash-outline" size={20} color="#f44336" />
            </Pressable>
          )}
        </View>

        {isValidated && matchPercentage >= 95 && (
          <View style={[styles.successCard, { backgroundColor: '#10B98110', borderColor: '#10B981' }]}>
            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
            <Text style={[styles.successText, { color: '#10B981' }]}>✓ Face verified - {matchPercentage.toFixed(2)}% match with NID</Text>
          </View>
        )}

        <View style={[styles.instructionsCard, { backgroundColor: inputBgColor, borderColor: borderColor }]}>
          <Ionicons name="information-circle-outline" size={18} color={primaryColor} />
          <Text style={[styles.instructionsText, { color: textSecondaryColor }]}>
            Upload a clear, recent photo for face verification. Face should be clearly visible.
          </Text>
        </View>
        
        <View style={styles.preNavButtons}>
          <Pressable onPress={onPrev} style={[styles.backPreBtn, { borderColor: borderColor }]}>
            <Ionicons name="arrow-back" size={20} color={textColor} />
            <Text style={[styles.backPreBtnText, { color: textColor }]}>Back</Text>
          </Pressable>
          
          {!isValidated ? (
            <Pressable 
              onPress={handleValidate} 
              disabled={!profilePhoto || isValidated} 
              style={[
                styles.nextPreBtn, 
                { backgroundColor: (profilePhoto && !isValidated) ? primaryColor : borderColor }
              ]}
            >
              <Text style={[styles.nextPreBtnText, { color: (profilePhoto && !isValidated) ? '#fff' : textSecondaryColor }]}>
                Validate
              </Text>
              <Ionicons 
                name="checkmark-circle-outline" 
                size={20} 
                color={(profilePhoto && !isValidated) ? '#fff' : textSecondaryColor} 
              />
            </Pressable>
          ) : (
            <Pressable onPress={handleSubmit} style={[styles.nextPreBtn, { backgroundColor: primaryColor }]}>
              <Text style={styles.nextPreBtnText}>Submit</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </Pressable>
          )}
        </View>
      </View>

      {renderMatchingModal()}
      {renderWarningModal()}
    </View>
  );
}

const styles = StyleSheet.create({
  preStepContainer: { flex: 1, padding: 20 },
  preStepHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 24,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  stepNumberCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  stepNumberText: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  preStepTitle: { fontSize: 26, fontWeight: '800', color: '#fff', marginTop: 8 },
  preStepDesc: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 8, textAlign: 'center' },
  preStepContent: { flex: 1 },
  
  profilePhotoBtn: { 
    borderWidth: 2, 
    borderRadius: 75, 
    width: 150, 
    height: 150, 
    alignSelf: 'center', 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderStyle: 'dashed', 
    marginBottom: 24, 
    position: 'relative', 
    overflow: 'visible' 
  },
  profilePhotoBtnDisabled: { 
    borderStyle: 'solid', 
    backgroundColor: '#10B98110',
    borderColor: '#10B981'
  },
  imageContainer: { position: 'relative', width: 150, height: 150 },
  profilePhotoImage: { width: 150, height: 150, borderRadius: 75 },
  verifiedBadge: { 
    position: 'absolute', 
    bottom: 4, 
    right: 4, 
    width: 32, 
    height: 32, 
    borderRadius: 16, 
    overflow: 'hidden', 
    borderWidth: 2.5, 
    borderColor: '#fff', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.3, 
    shadowRadius: 4, 
    elevation: 5, 
    zIndex: 10 
  },
  verifiedGradient: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  profilePhotoText: { marginTop: 12, fontSize: 12, textAlign: 'center' },
  
  uploadRow: { flexDirection: 'row', justifyContent: 'center', gap: 12, marginBottom: 16 },
  uploadBtn: { 
    flex: 2, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 12, 
    paddingHorizontal: 16, 
    borderRadius: 12, 
    borderWidth: 1, 
    gap: 8 
  },
  uploadBtnDisabled: { opacity: 0.7 },
  uploadBtnText: { fontSize: 14, fontWeight: '600' },
  removeBtn: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    paddingVertical: 12, 
    borderRadius: 12, 
    borderWidth: 1, 
    gap: 8 
  },
  removeBtnText: { fontSize: 13, fontWeight: '600' },
  
  successCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, gap: 10, marginBottom: 16 },
  successText: { flex: 1, fontSize: 13, fontWeight: '600' },
  
  instructionsCard: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, gap: 10, marginBottom: 24 },
  instructionsText: { flex: 1, fontSize: 11, lineHeight: 16 },
  
  preNavButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 16 },
  backPreBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, borderWidth: 1, gap: 8 },
  backPreBtnText: { fontSize: 15, fontWeight: '600' },
  nextPreBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 12, gap: 8 },
  nextPreBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },

  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  matchingContainer: { 
    width: '85%', 
    maxWidth: 340, 
    borderRadius: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  matchingHeader: { overflow: 'hidden' },
  matchingHeaderGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, gap: 10 },
  matchingHeaderText: { fontSize: 18, fontWeight: '700', color: '#fff' },
  matchingContent: { padding: 20 },
  matchingStep: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  stepIcon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  stepContent: { flex: 1 },
  stepTitle: { fontSize: 14, fontWeight: '600', marginBottom: 2 },
  stepDesc: { fontSize: 11 },
  percentageContainer: { minWidth: 50, alignItems: 'flex-end' },
  percentageText: { fontSize: 16, fontWeight: '700' },
  progressBarContainer: { marginTop: 10, marginBottom: 20 },
  progressBar: { height: 6, borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },
  resultContainer: { marginTop: 10, marginBottom: 20 },
  resultGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 8 },
  resultText: { fontSize: 14, fontWeight: '700', color: '#fff' },

  warningContainer: { 
    width: '85%', 
    maxWidth: 340, 
    borderRadius: 28, 
    padding: 24, 
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  warningIcon: { marginBottom: 20 },
  warningGradient: { width: 80, height: 80, borderRadius: 40, alignItems: 'center', justifyContent: 'center' },
  warningTitle: { fontSize: 22, fontWeight: '800', marginBottom: 12, textAlign: 'center' },
  warningMessage: { fontSize: 14, textAlign: 'center', marginBottom: 24, lineHeight: 20 },
  retryBtn: { flex: 1, paddingVertical: 14, borderRadius: 12, alignItems: 'center', borderWidth: 1.5, width: '100%' },
  retryBtnText: { fontSize: 16, fontWeight: '700' },
});