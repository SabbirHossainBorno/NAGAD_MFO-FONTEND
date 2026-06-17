// components/AddMerchant/PreValidation/PreValidationStep.js
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, Pressable, Modal,
  Dimensions, ScrollView, Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import Step1_WalletVerification from './Step1_WalletVerification';
import Step2_NIDVerification from './Step2_NIDVerification';
import Step3_ProfilePhoto from './Step3_ProfilePhoto';

const { width } = Dimensions.get('window');

// ─── Step indicator constants ────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: 'Wallet',  icon: 'wallet-outline',  iconDone: 'wallet' },
  { id: 2, label: 'NID',     icon: 'card-outline',     iconDone: 'card' },
  { id: 3, label: 'Profile', icon: 'person-outline',   iconDone: 'person' },
];
const CONNECTOR_WIDTH = 36;
const DOT_SIZE        = 52;

// ─── Single animated step node ───────────────────────────────────────────────
function StepNode({ step, isActive, isCompleted, onPress, primaryColor, primaryDarkColor, textColor, textSecondaryColor, borderColor }) {
  const scaleAnim = useRef(new Animated.Value(isActive ? 1 : 0.88)).current;
  const glowAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: isActive ? 1 : 0.88,
      useNativeDriver: true,
      tension: 180,
      friction: 12,
    }).start();

    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, { toValue: 1, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
          Animated.timing(glowAnim, { toValue: 0, duration: 900, useNativeDriver: true, easing: Easing.inOut(Easing.ease) }),
        ])
      ).start();
    } else {
      glowAnim.stopAnimation();
      glowAnim.setValue(0);
    }
  }, [isActive]);

  const glowOpacity = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.55] });
  const glowScale   = glowAnim.interpolate({ inputRange: [0, 1], outputRange: [1.1, 1.42] });

  const bgColors = isCompleted
    ? ['#10B981', '#059669']
    : isActive
      ? [primaryColor, primaryDarkColor]
      : ['transparent', 'transparent'];

  // Determine glow ring color - green for completed, primary color for active
  const glowRingColor = isCompleted ? '#10B981' : (isActive ? primaryColor : borderColor);

  return (
    <Pressable onPress={onPress} style={styles.nodeWrapper} hitSlop={8}>
      {isActive && (
        <Animated.View
          style={[
            styles.glowRing,
            {
              borderColor: glowRingColor,
              opacity: glowOpacity,
              transform: [{ scale: glowScale }],
            },
          ]}
        />
      )}

      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <LinearGradient
          colors={bgColors}
          style={[
            styles.nodeDot,
            {
              borderColor: isCompleted
                ? '#10B981'
                : isActive
                  ? primaryColor
                  : borderColor,
              backgroundColor: (!isCompleted && !isActive) ? 'transparent' : undefined,
            },
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {isCompleted ? (
            <Ionicons name="checkmark" size={22} color="#fff" />
          ) : (
            <Ionicons
              name={step.icon}
              size={20}
              color={isActive ? '#fff' : textSecondaryColor}
            />
          )}
        </LinearGradient>
      </Animated.View>

      <Text
        style={[
          styles.nodeLabel,
          {
            color: isCompleted
              ? '#10B981'
              : isActive
                ? primaryColor
                : textSecondaryColor,
            fontWeight: isActive ? '700' : '500',
          },
        ]}
        numberOfLines={1}
      >
        {step.label}
      </Text>
    </Pressable>
  );
}

// ─── Connector line between steps ────────────────────────────────────────────
function Connector({ done, primaryColor, borderColor }) {
  const widthAnim = useRef(new Animated.Value(done ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: done ? 1 : 0,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [done]);

  const fillWidth = widthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.connectorTrack, { backgroundColor: borderColor }]}>
      <Animated.View
        style={[
          styles.connectorFill,
          { width: fillWidth, backgroundColor: '#10B981' },
        ]}
      />
    </View>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function PreValidationStep({
  formData, updateForm,
  isWalletValid, setIsWalletValid,
  isNidValid, setIsNidValid,
  isProfilePhotoTaken, setIsProfilePhotoTaken,
  isFaceMatchDone, setIsFaceMatchDone,
  nidFrontImage, setNidFrontImage,
  nidBackImage, setNidBackImage,
  enteredNid, setEnteredNid,
  profilePhoto, setProfilePhoto,
  setShowFaceMatch, showGenericDropdown,
  setDatePickerField, setShowDatePicker,
  onComplete,
  primaryColor, primaryDarkColor,
  textColor, textSecondaryColor,
  borderColor, inputBgColor,
  isDarkMode,
}) {
  const [currentStep, setCurrentStep] = useState(1);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const stepCompleted = useCallback((id) => {
    if (id === 1) return isWalletValid;
    if (id === 2) return isNidValid;
    if (id === 3) return isProfilePhotoTaken && isFaceMatchDone;
    return false;
  }, [isWalletValid, isNidValid, isProfilePhotoTaken, isFaceMatchDone]);

  const nextStep = () => currentStep < 3 && setCurrentStep(s => s + 1);
  const prevStep = () => currentStep > 1 && setCurrentStep(s => s - 1);

  const handleComplete = () => {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║     🎯 PRE-VALIDATION COMPLETE - CHECKING ALL STEPS        ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log(`   ✅ Wallet Valid: ${isWalletValid}`);
    console.log(`   ✅ NID Valid: ${isNidValid}`);
    console.log(`   ✅ Profile Photo Taken: ${isProfilePhotoTaken}`);
    console.log(`   ✅ Face Match Done: ${isFaceMatchDone}`);
    
    if (isWalletValid && isNidValid && isProfilePhotoTaken && isFaceMatchDone) {
      console.log('\n✅ ALL PRE-VALIDATION STEPS COMPLETED SUCCESSFULLY!');
      console.log('📦 Preparing to save pre-validation data...\n');
      
      // Log all pre-validation data being saved
      console.log('📊 PRE-VALIDATION DATA SUMMARY:');
      console.log(`   Wallet Number: ${formData.walletNumber || 'N/A'}`);
      console.log(`   MNO: ${formData.mno || 'N/A'}`);
      console.log(`   NID Number: ${formData.nidNumber || 'N/A'}`);
      console.log(`   Date of Birth: ${formData.dateOfBirth || 'N/A'}`);
      console.log(`   NID Front Image: ${nidFrontImage ? `Present (${(nidFrontImage.length / 1024).toFixed(2)} KB)` : 'Missing'}`);
      console.log(`   NID Back Image: ${nidBackImage ? `Present (${(nidBackImage.length / 1024).toFixed(2)} KB)` : 'Missing'}`);
      console.log(`   Profile Photo: ${profilePhoto ? `Present (${(profilePhoto.length / 1024).toFixed(2)} KB)` : 'Missing'}`);
      console.log(`   Face Match Percentage: ${formData.faceMatchPercentage || 98.45}%`);
      console.log(`   Merchant Display Name: ${formData.merchantDisplayNameEn || 'N/A'}`);
      console.log(`   Applicant Name: ${formData.applicantName || 'N/A'}`);
      
      setShowSuccessPopup(true);
    } else {
      console.log('\n❌ PRE-VALIDATION INCOMPLETE - Cannot proceed');
      console.log('   Missing requirements:');
      if (!isWalletValid) console.log('   - Wallet verification required');
      if (!isNidValid) console.log('   - NID verification required');
      if (!isProfilePhotoTaken) console.log('   - Profile photo required');
      if (!isFaceMatchDone) console.log('   - Face match required');
      console.log('');
    }
  };

  const handleContinue = () => {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║     🚀 PRE-VALIDATION COMPLETE - CONTINUING TO APP          ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('📦 Final pre-validation data being passed to parent:');
    console.log(`   - Wallet Number: ${formData.walletNumber}`);
    console.log(`   - NID Number: ${formData.nidNumber}`);
    console.log(`   - Date of Birth: ${formData.dateOfBirth}`);
    console.log(`   - Profile Photo Size: ${profilePhoto?.length || 0} chars`);
    console.log(`   - NID Front Size: ${nidFrontImage?.length || 0} chars`);
    console.log(`   - NID Back Size: ${nidBackImage?.length || 0} chars`);
    console.log('✅ Calling onComplete callback...\n');
    
    setShowSuccessPopup(false);
    if (typeof onComplete === 'function') onComplete();
  };

  // ── Step indicator ──────────────────────────────────────────────────────────
  const renderStepIndicator = () => (
    <View style={[styles.indicatorContainer, { backgroundColor: isDarkMode ? '#111' : '#fff', borderBottomColor: borderColor }]}>
      <View style={styles.indicatorRow}>
        {STEPS.map((step, idx) => {
          const isActive    = currentStep === step.id;
          const isCompleted = stepCompleted(step.id);
          const canNavigate = isCompleted || step.id <= currentStep;

          return (
            <React.Fragment key={step.id}>
              <StepNode
                step={step}
                isActive={isActive}
                isCompleted={isCompleted}
                onPress={() => canNavigate && setCurrentStep(step.id)}
                primaryColor={primaryColor}
                primaryDarkColor={primaryDarkColor}
                textColor={textColor}
                textSecondaryColor={textSecondaryColor}
                borderColor={borderColor}
              />
              {idx < STEPS.length - 1 && (
                <Connector
                  done={stepCompleted(step.id)}
                  primaryColor={primaryColor}
                  borderColor={borderColor}
                />
              )}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );

  // ── Step content ────────────────────────────────────────────────────────────
  const renderStep = () => {
    const sharedProps = { primaryColor, primaryDarkColor, textColor, textSecondaryColor, borderColor, inputBgColor };
    switch (currentStep) {
      case 1:
        return (
          <Step1_WalletVerification
            formData={formData} updateForm={updateForm}
            isWalletValid={isWalletValid} setIsWalletValid={setIsWalletValid}
            showGenericDropdown={showGenericDropdown}
            onNext={nextStep}
            {...sharedProps}
          />
        );
      case 2:
        return (
          <Step2_NIDVerification
            formData={formData} updateForm={updateForm}
            enteredNid={enteredNid} setEnteredNid={setEnteredNid}
            nidFrontImage={nidFrontImage} setNidFrontImage={setNidFrontImage}
            nidBackImage={nidBackImage} setNidBackImage={setNidBackImage}
            isNidValid={isNidValid} setIsNidValid={setIsNidValid}
            setDatePickerField={setDatePickerField} setShowDatePicker={setShowDatePicker}
            onNext={nextStep} onPrev={prevStep}
            {...sharedProps}
          />
        );
      case 3:
        return (
          <Step3_ProfilePhoto
            profilePhoto={profilePhoto} setProfilePhoto={setProfilePhoto}
            setIsProfilePhotoTaken={setIsProfilePhotoTaken} isProfilePhotoTaken={isProfilePhotoTaken}
            isFaceMatchDone={isFaceMatchDone} setIsFaceMatchDone={setIsFaceMatchDone}
            onNext={handleComplete} onPrev={prevStep}
            isDarkMode={isDarkMode}
            {...sharedProps}
          />
        );
      default: return null;
    }
  };

  return (
    <View style={styles.container}>
      {renderStepIndicator()}

      <ScrollView
        style={styles.contentContainer}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {renderStep()}
      </ScrollView>

      {/* ── Success modal ── */}
      <Modal
        visible={showSuccessPopup}
        transparent
        animationType="fade"
        onRequestClose={() => setShowSuccessPopup(false)}
        statusBarTranslucent={true}
      >
        <BlurView
          intensity={isDarkMode ? 60 : 90}
          tint={isDarkMode ? "light" : "dark"}
          style={StyleSheet.absoluteFillObject}
        />
        
        <Pressable 
          style={StyleSheet.absoluteFillObject} 
          onPress={() => setShowSuccessPopup(false)} 
        />
        
        <View style={styles.successModalOverlay}>
          <View style={[
            styles.successModalInner,
            { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF' }
          ]}>
            <View style={styles.iconWrapper}>
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.popupIcon}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="checkmark-done" size={50} color="#fff" />
              </LinearGradient>
            </View>

            <Text style={[
              styles.popupTitle,
              { color: isDarkMode ? '#fff' : '#1A1A1A' }
            ]}>
              Pre-Validation Success!
            </Text>
            
            <Text style={[
              styles.popupMessage,
              { color: isDarkMode ? '#A0A0B0' : '#666' }
            ]}>
              Your merchant pre-validation has been successfully completed.
            </Text>

            <View style={[
              styles.divider,
              { backgroundColor: isDarkMode ? '#2A2A3E' : '#EEE' }
            ]} />

            <Pressable
              onPress={handleContinue}
              style={({ pressed }) => [
                styles.popupButton,
                pressed && styles.popupButtonPressed
              ]}
            >
              <LinearGradient
                colors={[primaryColor, primaryDarkColor]}
                style={styles.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.popupButtonText}>Continue to Application</Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </LinearGradient>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'transparent' },
  contentContainer: { flex: 1 },

  indicatorContainer: {
    paddingTop: 16,
    paddingHorizontal: 24,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },

  indicatorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },

  nodeWrapper: {
    alignItems: 'center',
    width: DOT_SIZE + 16,
  },
  nodeDot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  glowRing: {
    position: 'absolute',
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: DOT_SIZE / 2,
    borderWidth: 2,
    top: 0,
    left: 8,
  },
  nodeLabel: {
    fontSize: 11,
    marginTop: 7,
    letterSpacing: 0.2,
    textAlign: 'center',
  },

  connectorTrack: {
    width: CONNECTOR_WIDTH,
    height: 2,
    borderRadius: 1,
    marginBottom: 18,
    overflow: 'hidden',
  },
  connectorFill: {
    height: '100%',
    borderRadius: 1,
  },

  activePillRow: { alignItems: 'center' },
  activePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    alignSelf: 'center',
  },
  activePillDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activePillText: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  activePillBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#10B98118',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  activePillBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#10B981',
  },

  successModalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  successModalInner: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 28,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  popupIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconWrapper: {
    marginBottom: 16,
  },
  popupTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  popupMessage: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    marginBottom: 20,
  },
  popupButton: {
    width: '100%',
    borderRadius: 14,
    overflow: 'hidden',
  },
  popupButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  popupButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
});