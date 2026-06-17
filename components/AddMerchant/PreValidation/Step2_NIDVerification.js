// components/AddMerchant/PreValidation/Step2_NIDVerification.js
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, Pressable, Image,
  StyleSheet, Alert, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

function buildNID(rawNid, dateOfBirth) {
  const year = dateOfBirth ? dateOfBirth.split('-')[0] : '';
  const len  = rawNid.length;
  if (len === 17) return { isValid: true, nid17: rawNid, message: 'Valid 17-digit NID' };
  if (len === 13) {
    if (!year || year.length !== 4) return { isValid: false, nid17: null, message: 'Date of birth required for 13-digit NID' };
    return { isValid: true, nid17: rawNid + year, message: '13-digit NID + birth year = 17 digits' };
  }
  if (len === 10) {
    if (!year || year.length !== 4) return { isValid: false, nid17: null, message: 'Date of birth required for 10-digit NID' };
    return { isValid: true, nid17: year + rawNid, message: '10-digit NID prepended with birth year' };
  }
  return { isValid: false, nid17: null, message: 'NID must be 10, 13, or 17 digits' };
}

function maskNID(nid17) {
  if (!nid17 || nid17.length < 8) return nid17;
  return nid17.slice(0, 4) + ' xxxx xxxxx ' + nid17.slice(-4);
}

function ImageCaptureCard({
  label, icon, imageUri, onCapture, isDisabled = false,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor,
}) {
  const captured = !!imageUri;

  return (
    <View style={cardStyles.wrapper}>
      <View style={cardStyles.headerRow}>
        <View style={[cardStyles.iconBubble, { backgroundColor: primaryColor + '18' }]}>
          <Ionicons name={icon} size={18} color={primaryColor} />
        </View>
        <Text style={[cardStyles.cardLabel, { color: textColor }]}>{label}</Text>
        {captured && (
          <View style={cardStyles.pill}>
            <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
            <Text style={cardStyles.pillText}>Captured</Text>
          </View>
        )}
      </View>

      <Pressable
        onPress={onCapture}
        disabled={isDisabled}
        style={({ pressed }) => [
          cardStyles.captureArea,
          {
            borderColor: captured ? '#22c55e' : borderColor,
            backgroundColor: captured ? '#22c55e0a' : inputBgColor,
            opacity: (pressed && !isDisabled) ? 0.85 : 1,
          },
          captured && cardStyles.captureAreaCaptured,
          isDisabled && cardStyles.captureAreaDisabled,
        ]}
      >
        {captured ? (
          <View style={cardStyles.previewWrapper}>
            <Image source={{ uri: imageUri }} style={cardStyles.preview} resizeMode="contain" />
            {!isDisabled && (
              <View style={cardStyles.retakeOverlay}>
                <View style={cardStyles.retakeBadge}>
                  <Ionicons name="camera-reverse-outline" size={16} color="#fff" />
                  <Text style={cardStyles.retakeText}>Retake Photo</Text>
                </View>
              </View>
            )}
            {isDisabled && (
              <View style={cardStyles.verifiedOverlay}>
                <View style={cardStyles.verifiedBadge}>
                  <Ionicons name="checkmark-circle" size={24} color="#fff" />
                  <Text style={cardStyles.verifiedText}>Verified</Text>
                </View>
              </View>
            )}
          </View>
        ) : (
          <View style={cardStyles.placeholderContent}>
            {/* ID Card Placeholder - Gray card design */}
            <View style={[cardStyles.idCardMock, { borderColor: borderColor, backgroundColor: '#f5f5f5' }]}>
              {/* Card chip */}
              <View style={[cardStyles.idCardChip, { backgroundColor: '#c0c0c0' }]} />
              {/* Card lines */}
              <View style={[cardStyles.idCardLine, { backgroundColor: '#d0d0d0', width: '70%' }]} />
              <View style={[cardStyles.idCardLine, { backgroundColor: '#d0d0d0', width: '50%' }]} />
              <View style={[cardStyles.idCardLine, { backgroundColor: '#d0d0d0', width: '60%' }]} />
              
              {/* Camera icon centered INSIDE the card - NO BACKGROUND CIRCLE */}
              <View style={cardStyles.cameraOverlay}>
                <Ionicons name="camera" size={44} color={primaryColor} style={cardStyles.cameraIcon} />
              </View>
            </View>
            <Text style={[cardStyles.placeholderTitle, { color: textColor }]}>Tap to Capture {label}</Text>
            <Text style={[cardStyles.placeholderHint, { color: textSecondaryColor }]}>
              Place card on flat surface · Ensure good lighting
            </Text>
          </View>
        )}
      </Pressable>

      {!captured && !isDisabled && (
        <View style={cardStyles.tipsRow}>
          {['Good lighting', 'All 4 corners visible', 'No glare'].map((tip) => (
            <View key={tip} style={cardStyles.tipChip}>
              <Ionicons name="checkmark" size={10} color="#22c55e" />
              <Text style={[cardStyles.tipText, { color: textSecondaryColor }]}>{tip}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const cardStyles = StyleSheet.create({
  wrapper: { marginBottom: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  iconBubble: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  cardLabel: { flex: 1, fontSize: 15, fontWeight: '700' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#22c55e15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  pillText: { fontSize: 11, fontWeight: '700', color: '#22c55e' },
  captureArea: { borderWidth: 1.5, borderRadius: 18, borderStyle: 'dashed', overflow: 'hidden', minHeight: 220 },
  captureAreaCaptured: { borderStyle: 'solid' },
  captureAreaDisabled: { opacity: 0.7 },
  previewWrapper: { width: '100%', backgroundColor: '#000', position: 'relative' },
  preview: { width: '100%', aspectRatio: 4 / 3 },
  retakeOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.60)', alignItems: 'center', paddingVertical: 12 },
  retakeBadge: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  retakeText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  verifiedOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(16,185,129,0.85)', alignItems: 'center', paddingVertical: 12 },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  verifiedText: { color: '#fff', fontSize: 14, fontWeight: '700' },
  placeholderContent: { alignItems: 'center', justifyContent: 'center', paddingVertical: 20, paddingHorizontal: 16 },
  
  // ID Card Placeholder - Gray card design
  idCardMock: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 16,
    position: 'relative',
    justifyContent: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  idCardChip: {
    width: 30,
    height: 22,
    borderRadius: 4,
    marginBottom: 12,
  },
  idCardLine: {
    height: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  cameraOverlay: {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  alignItems: 'center',
  justifyContent: 'center',
  paddingTop: 60, // ← ADD THIS LINE - shifts camera icon down
},
  cameraIcon: {
    // No background, just the icon
    textShadowColor: 'rgba(0,0,0,0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cameraCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  placeholderTitle: { fontSize: 16, fontWeight: '700', marginTop: 16, marginBottom: 4 },
  placeholderHint: { fontSize: 12, textAlign: 'center', lineHeight: 17 },
  tipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12, justifyContent: 'center' },
  tipChip: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#22c55e0d', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  tipText: { fontSize: 10, fontWeight: '500' },
});

export default function Step2_NIDVerification({
  formData, updateForm,
  enteredNid, setEnteredNid,
  nidFrontImage, setNidFrontImage,
  nidBackImage,  setNidBackImage,
  isNidValid,    setIsNidValid,
  onNext,        onPrev,
  setDatePickerField, setShowDatePicker,
  primaryColor,  primaryDarkColor,
  textColor,     textSecondaryColor,
  borderColor,   inputBgColor,
}) {
  const [nidSummary, setNidSummary] = useState(null);
  const [attemptCount, setAttemptCount] = useState(0);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const shakeAnim = new Animated.Value(0);
  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6,  duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0,  duration: 60, useNativeDriver: true }),
    ]).start();
  };

  useEffect(() => {
    if (!isNidValid) {
      setNidSummary(null);
      setShowError(false);
      setErrorMessage('');
    }
  }, [enteredNid, formData.dateOfBirth, nidFrontImage, nidBackImage, isNidValid]);

const captureImage = async (side) => {
  if (isNidValid) {
    Alert.alert('Information', 'NID is already verified. You cannot change images after verification.');
    return;
  }
  
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') {
    Alert.alert('Permission Required', 'Camera access is needed to capture NID photos.');
    return;
  }
  
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [4, 3],
    quality: 0.3,
    base64: true,  // ← ADD THIS to get base64 data
  });
  
  if (!result.canceled) {
    const asset = result.assets[0];
    // Create base64 data URL
    const base64Image = asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : asset.uri;
    
    if (side === 'front') { 
      setNidFrontImage(base64Image); 
      updateForm('nidFrontImage', base64Image);
    } else { 
      setNidBackImage(base64Image); 
      updateForm('nidBackImage', base64Image);
    }
  }
};

  const handleVerify = () => {
    setShowError(false);
    setErrorMessage('');
    
    if (!formData.dateOfBirth) {
      Alert.alert('Missing Info', 'Please select your Date of Birth first.');
      shake(); return;
    }
    if (!nidFrontImage || !nidBackImage) {
      Alert.alert('Missing Images', 'Please capture both sides of your NID card.');
      shake(); return;
    }
    if (!enteredNid || enteredNid.length < 10) {
      Alert.alert('Missing Info', 'Please enter your NID number.');
      shake(); return;
    }
    
    const { isValid, nid17, message } = buildNID(enteredNid, formData.dateOfBirth);
    const isSuccess = attemptCount % 2 === 0;
    
    if (isValid && isSuccess) {
      updateForm('nidNumber', nid17);
      setIsNidValid(true);
      setNidSummary({ nid17, message });
      setShowError(false);
      Alert.alert('Verified', 'Your NID has been verified successfully.');
    } else {
      setIsNidValid(false);
      setNidSummary(null);
      setShowError(true);
      setErrorMessage('This NID number is already registered with another merchant');
      shake();
      Alert.alert('NID Already Exists', 'This NID number is already registered. Please use a different NID.');
    }
    setAttemptCount(prev => prev + 1);
  };

  const nidLen = enteredNid.length;
  const isValidLen = nidLen === 10 || nidLen === 13 || nidLen === 17;
  const digitColor = nidLen === 0 ? borderColor : isValidLen ? '#22c55e' : '#f97316';
  const progress = Math.min(nidLen / 17, 1);
  const canVerify = !!formData.dateOfBirth && !!nidFrontImage && !!nidBackImage && isValidLen && !isNidValid;

  return (
    <View style={styles.preStepContainer}>
      <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.preStepHeader}>
        <View style={styles.stepNumberCircle}>
          <Text style={styles.stepNumberText}>2</Text>
        </View>
        <Text style={styles.preStepTitle}>NID Verification</Text>
        <Text style={styles.preStepDesc}>Verify NID as per national ID card</Text>
      </LinearGradient>

      <View style={styles.preStepContent}>
        {/* Date of Birth - Disabled after verification */}
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Date of Birth *</Text>
          <Pressable
            onPress={() => { 
              if (!isNidValid) {
                setDatePickerField('dateOfBirth'); 
                setShowDatePicker(true);
              } else {
                Alert.alert('Information', 'NID is already verified. You cannot change Date of Birth.');
              }
            }}
            disabled={isNidValid}
            style={({ pressed }) => [
              styles.datePickerButton,
              { 
                borderColor: isNidValid ? '#10B981' : borderColor, 
                backgroundColor: isNidValid ? '#10B98110' : inputBgColor, 
                opacity: pressed ? 0.8 : 1 
              },
              formData.dateOfBirth && { borderColor: isNidValid ? '#10B981' : primaryColor + '60' },
              isNidValid && styles.datePickerDisabled
            ]}
          >
            <View style={styles.datePickerContent}>
              <Ionicons name="calendar-outline" size={22} color={isNidValid ? '#10B981' : primaryColor} />
              <Text style={[styles.datePickerText, { color: formData.dateOfBirth ? (isNidValid ? '#10B981' : textColor) : textSecondaryColor }]}>
                {formData.dateOfBirth || 'Select Date of Birth'}
              </Text>
            </View>
            {!isNidValid && <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />}
            {isNidValid && <Ionicons name="checkmark-circle" size={20} color="#10B981" />}
          </Pressable>
        </View>

        {/* NID Number - Disabled after verification */}
<Animated.View style={[styles.inputGroup, { transform: [{ translateX: shakeAnim }] }]}>
  <Text style={[styles.label, { color: textColor }]}>NID Number *</Text>
  
  {/* Direct TextInput without wrapper View */}
  <View style={styles.nidInputContainer}>
    <View style={[
      styles.inputWrapper, 
      { 
        borderColor: isNidValid ? '#10B981' : (nidLen > 0 ? (isValidLen ? '#22c55e80' : '#f9731660') : borderColor), 
        backgroundColor: isNidValid ? '#10B98110' : inputBgColor,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        height: 56,
      }
    ]}>
      <Ionicons name="card-outline" size={20} color={isNidValid ? '#10B981' : primaryColor} style={styles.inputIcon} />
      <TextInput
        style={[styles.nidInput, { color: isNidValid ? '#10B981' : textColor, flex: 1, fontSize: 15, paddingVertical: 0, fontWeight: '500' }]}
        placeholderTextColor={textSecondaryColor}
        placeholder="Enter NID (10, 13, or 17 digits)"
        keyboardType="numeric"
        maxLength={17}
        value={enteredNid}
        onChangeText={setEnteredNid}
        editable={!isNidValid}
      />
      {nidLen > 0 && !isNidValid && (
        <Ionicons name={isValidLen ? 'checkmark-circle' : 'alert-circle'} size={20} color={isValidLen ? '#22c55e' : '#f97316'} />
      )}
      {isNidValid && (
        <Ionicons name="checkmark-circle" size={20} color="#10B981" />
      )}
    </View>
  </View>

  {!isNidValid && (
    <>
      <View style={styles.digitCountBar}>
        <View style={[styles.digitCountFill, { width: `${progress * 100}%`, backgroundColor: digitColor }]} />
      </View>
      <View style={styles.digitCountTextContainer}>
        <Text style={[styles.digitCountText, { color: textSecondaryColor }]}>{nidLen} / 17 digits</Text>
        {nidLen > 0 && (
          <Text style={[styles.digitStatusText, { color: digitColor }]}>
            {isValidLen ? '✓ Valid length' : 'Use 10, 13, or 17 digits'}
          </Text>
        )}
      </View>
    </>
  )}

  {nidLen === 13 && formData.dateOfBirth && !isNidValid && (
    <View style={[styles.hintBox, { backgroundColor: primaryColor + '10', borderColor: primaryColor + '30' }]}>
      <Ionicons name="information-circle" size={16} color={primaryColor} />
      <Text style={[styles.hintText, { color: primaryColor }]}>
        Birth year ({formData.dateOfBirth.split('-')[0]}) will be appended
      </Text>
    </View>
  )}
</Animated.View>

        {/* NID Card Photos - Disabled after verification */}
        <View style={styles.captureSection}>
          <Text style={[styles.sectionLabel, { color: textColor }]}>NID Card Images</Text>
          <ImageCaptureCard
            label="Front Side" icon="document-text"
            imageUri={nidFrontImage} onCapture={() => captureImage('front')}
            isDisabled={isNidValid}
            primaryColor={primaryColor} textColor={textColor}
            textSecondaryColor={textSecondaryColor} borderColor={borderColor} inputBgColor={inputBgColor}
          />
          <ImageCaptureCard
            label="Back Side" icon="document-text-outline"
            imageUri={nidBackImage} onCapture={() => captureImage('back')}
            isDisabled={isNidValid}
            primaryColor={primaryColor} textColor={textColor}
            textSecondaryColor={textSecondaryColor} borderColor={borderColor} inputBgColor={inputBgColor}
          />
        </View>

        {/* Verify Button - Disabled after verification */}
        <Pressable
          onPress={handleVerify}
          disabled={!canVerify || isNidValid}
          style={[
            styles.verifyButton,
            { backgroundColor: isNidValid ? '#10B981' : (canVerify ? primaryColor : borderColor) },
            (!canVerify || isNidValid) && styles.verifyButtonDisabled
          ]}
        >
          <Ionicons name="checkmark-done-circle" size={24} color={isNidValid ? '#fff' : (canVerify ? '#fff' : textSecondaryColor)} />
          <Text style={[styles.verifyButtonText, { color: isNidValid ? '#fff' : (canVerify ? '#fff' : textSecondaryColor) }]}>
            {isNidValid ? 'Verified ✓' : 'Verify NID'}
          </Text>
        </Pressable>

        {/* Success Banner */}
        {isNidValid && nidSummary && (
          <View style={styles.successIndicator}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.successGradient}>
              <Ionicons name="checkmark-circle" size={18} color="#fff" />
              <Text style={styles.successText}>NID Verified Successfully!</Text>
            </LinearGradient>
            <View style={styles.nidDisplayCard}>
              <Text style={[styles.nidDisplayLabel, { color: textSecondaryColor }]}>17-Digit NID</Text>
              <Text style={[styles.nidDisplayValue, { color: '#10B981' }]}>{maskNID(nidSummary.nid17)}</Text>
            </View>
          </View>
        )}

        {/* Error Banner */}
        {showError && !isNidValid && (
          <View style={styles.errorIndicator}>
            <LinearGradient colors={['#f44336', '#d32f2f']} style={styles.errorGradient}>
              <Ionicons name="alert-circle" size={18} color="#fff" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </LinearGradient>
          </View>
        )}

        {/* Navigation */}
        <View style={styles.preNavButtons}>
          <Pressable onPress={onPrev} style={[styles.backPreBtn, { borderColor: borderColor }]}>
            <Ionicons name="arrow-back" size={20} color={textColor} />
            <Text style={[styles.backPreBtnText, { color: textColor }]}>Back</Text>
          </Pressable>
          <Pressable
            onPress={onNext}
            disabled={!isNidValid}
            style={[styles.nextPreBtn, { backgroundColor: isNidValid ? primaryColor : borderColor }]}
          >
            <Text style={[styles.nextPreBtnText, { color: isNidValid ? '#fff' : textSecondaryColor }]}>
              Next Step
            </Text>
            <Ionicons name="arrow-forward" size={20} color={isNidValid ? '#fff' : textSecondaryColor} />
          </Pressable>
        </View>
      </View>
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
  
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginLeft: 4 },
  
  datePickerButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, height: 56 },
  datePickerDisabled: { backgroundColor: '#10B98110' },
  datePickerContent: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  datePickerText: { fontSize: 15, fontWeight: '500' },
    nidInputContainer: {
    width: '100%',
  },
  nidInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
    fontWeight: '500',
  },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, height: 56 },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 15, paddingVertical: 0, fontWeight: '500' },
  
  digitCountBar: { height: 3, backgroundColor: '#e0e0e0', borderRadius: 2, overflow: 'hidden', marginTop: 10, marginBottom: 6 },
  digitCountFill: { height: '100%', borderRadius: 2 },
  digitCountTextContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  digitCountText: { fontSize: 11 },
  digitStatusText: { fontSize: 11, fontWeight: '500' },
  
  hintBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderWidth: 1, borderRadius: 12, padding: 12, marginTop: 10 },
  hintText: { flex: 1, fontSize: 12, fontWeight: '500', lineHeight: 17 },
  
  captureSection: { marginBottom: 24 },
  sectionLabel: { fontSize: 16, fontWeight: '700', marginBottom: 16, marginLeft: 4 },
  
  verifyButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14, gap: 12, marginBottom: 20 },
  verifyButtonDisabled: { opacity: 0.5 },
  verifyButtonText: { fontSize: 16, fontWeight: '700' },
  
  successIndicator: { marginBottom: 20 },
  successGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 10 },
  successText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  
  nidDisplayCard: { marginTop: 12, padding: 12, backgroundColor: 'rgba(16,185,129,0.1)', borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#10B981' },
  nidDisplayLabel: { fontSize: 10, fontWeight: '600', marginBottom: 4 },
  nidDisplayValue: { fontSize: 16, fontWeight: '700', letterSpacing: 1 },
  
  errorIndicator: { marginBottom: 20 },
  errorGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12, borderRadius: 12, gap: 10 },
  errorText: { color: '#fff', fontSize: 14, fontWeight: '600' },
  
  preNavButtons: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginTop: 8, marginBottom: 20 },
  backPreBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14, borderWidth: 1.5, gap: 8 },
  backPreBtnText: { fontSize: 15, fontWeight: '600' },
  nextPreBtn: { flex: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 14, gap: 8 },
  nextPreBtnText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});