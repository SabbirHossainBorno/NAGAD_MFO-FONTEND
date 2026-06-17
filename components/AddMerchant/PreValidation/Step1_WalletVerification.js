// components/AddMerchant/PreValidation/Step1_WalletVerification.js
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, Platform, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { mnoOptions } from '../../../constants/MerchantConstants';

// MNO Logo mapping
const mnoLogos = {
  'Grameenphone': require('../../../assets/logo/MNO_LOGO/Grameenphone_logo.png'),
  'Banglalink': require('../../../assets/logo/MNO_LOGO/Banglalink_logo.png'),
  'Robi': require('../../../assets/logo/MNO_LOGO/Robi_logo.png'),
  'Airtel': require('../../../assets/logo/MNO_LOGO/Airtel_logo.png'),
  'Teletalk': require('../../../assets/logo/MNO_LOGO/Teletalk_logo.png'),
};

// Get MNO from wallet number prefix
const getMNOFromPrefix = (walletNumber) => {
  if (!walletNumber || walletNumber.length < 3) return null;
  const mno = mnoOptions.find(opt => opt.prefixes.some(prefix => walletNumber.startsWith(prefix)));
  return mno ? mno.value : null;
};

export default function Step1_WalletVerification({ 
  formData, updateForm, isWalletValid, setIsWalletValid, onNext,
  showGenericDropdown,
  primaryColor, primaryDarkColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  // Track number of attempts to alternate between success and failure
  const [attemptCount, setAttemptCount] = useState(0);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isVerifyDisabled, setIsVerifyDisabled] = useState(false);
  const [autoDetectedMNO, setAutoDetectedMNO] = useState(null);
  const [showMNPMessage, setShowMNPMessage] = useState(false);
  const [showSuccessIndicator, setShowSuccessIndicator] = useState(false);
  
  console.log('🔥 Step1_WalletVerification rendered - State:', {
    walletNumber: formData.walletNumber,
    mno: formData.mno,
    isWalletValid,
    autoDetectedMNO,
    showMNPMessage
  });

  // Check for MNP (Mobile Number Portability) when wallet number or MNO changes
  useEffect(() => {
    if (formData.walletNumber && formData.walletNumber.length >= 11 && !isWalletValid) {
      const detectedMNO = getMNOFromPrefix(formData.walletNumber);
      setAutoDetectedMNO(detectedMNO);
      
      // Check if selected MNO is different from auto-detected MNO
      if (formData.mno && detectedMNO && formData.mno !== detectedMNO) {
        setShowMNPMessage(true);
        console.log('⚠️ MNP Detected! Auto-detected:', detectedMNO, 'Manually selected:', formData.mno);
      } else {
        setShowMNPMessage(false);
      }
    } else {
      setAutoDetectedMNO(null);
      setShowMNPMessage(false);
    }
  }, [formData.walletNumber, formData.mno, isWalletValid]);

  const validateWallet = (number) => {
    return /^(017|013|019|014|018|016|015)\d{8}$/.test(number);
  };

  const handleWalletCheck = () => {
    console.log('🔘 Verify button clicked - walletNumber:', formData.walletNumber);
    console.log(`📊 Attempt count: ${attemptCount}`);
    
    // Disable verify button immediately when clicked
    setIsVerifyDisabled(true);
    setShowError(false);
    setErrorMessage('');
    
    if (!formData.walletNumber || formData.walletNumber.length < 11) {
      console.log('❌ Validation failed - Invalid wallet number length');
      Alert.alert('Error', 'Please enter a valid 11-digit wallet number');
      setIsVerifyDisabled(false);
      return;
    }
    
    const isValidFormat = validateWallet(formData.walletNumber);
    console.log(`📊 Wallet format validation: ${isValidFormat ? 'VALID' : 'INVALID'}`);
    
    if (!isValidFormat) {
      setIsWalletValid(false);
      setShowError(true);
      setErrorMessage('Invalid wallet number format');
      Alert.alert('Error', '❌ Invalid wallet number. Must be 11 digits starting with 017, 013, 019, 014, 018, 016, or 015');
      setIsVerifyDisabled(false);
      return;
    }
    
    // Check if MNO is selected
    if (!formData.mno) {
      setIsWalletValid(false);
      setShowError(true);
      setErrorMessage('Please select Mobile Network Operator');
      Alert.alert('Error', '❌ Please select your Mobile Network Operator');
      setIsVerifyDisabled(false);
      return;
    }
    
    // Alternate between success and failure based on attempt count
    const isSuccess = attemptCount % 2 === 0;
    
    if (isSuccess) {
      setIsWalletValid(true);
      setShowError(false);
      setErrorMessage('');
      setShowSuccessIndicator(true);
      Alert.alert('Success', '✅ Wallet number is available to use!');
      // Keep verify button disabled after successful verification
    } else {
      setIsWalletValid(false);
      setShowError(true);
      setErrorMessage('This wallet number is already registered');
      setShowSuccessIndicator(false);
      Alert.alert(
        'Wallet Already Exists',
        '❌ This wallet number is already registered. Please try with a different wallet number.',
        [{ text: 'Try Again' }]
      );
      // Re-enable verify button on failure so user can try again
      setIsVerifyDisabled(false);
    }
    
    setAttemptCount(prev => prev + 1);
    console.log(`📊 Attempt count incremented to: ${attemptCount + 1}`);
  };

  const handleWalletNumberChange = (number) => {
    // Don't allow changes if already verified
    if (isWalletValid) {
      console.log('⚠️ Wallet already verified, cannot edit');
      return;
    }
    
    const cleaned = number.replace(/[^0-9]/g, '');
    if (cleaned.length <= 11) {
      console.log(`📝 Wallet number changed: ${cleaned}`);
      updateForm('walletNumber', cleaned);
      setIsWalletValid(false);
      setShowError(false);
      setErrorMessage('');
      // Re-enable verify button when wallet number changes
      setIsVerifyDisabled(false);
      
      // Show success indicator when 11 digits are entered and valid format
      if (cleaned.length === 11 && validateWallet(cleaned)) {
        setShowSuccessIndicator(true);
      } else {
        setShowSuccessIndicator(false);
      }
      
      // Auto-detect MNO based on prefix
      const detectedMNO = getMNOFromPrefix(cleaned);
      if (detectedMNO && cleaned.length >= 3) {
        console.log(`📱 Auto-detected MNO: ${detectedMNO}`);
        // Only auto-set if no MNO is selected yet or if user hasn't manually changed it
        if (!formData.mno) {
          updateForm('mno', detectedMNO);
        }
      } else if (cleaned.length < 3) {
        updateForm('mno', '');
      }
    }
  };

  const handleMNOSelect = () => {
    // Don't allow MNO changes if wallet is already verified
    if (isWalletValid) {
      console.log('⚠️ Wallet already verified, cannot change MNO');
      Alert.alert('Information', 'Wallet is already verified. You cannot change MNO after verification.');
      return;
    }
    
    console.log('📋 Opening MNO dropdown');
    if (showGenericDropdown && typeof showGenericDropdown === 'function') {
      const mnoValues = mnoOptions.map(opt => opt.value);
      showGenericDropdown(mnoValues, (selected) => {
        console.log(`📱 MNO selected: ${selected}`);
        updateForm('mno', selected);
        // If MNO is manually changed, we keep it (for MNP cases)
      });
    } else {
      console.error('showGenericDropdown is not available');
      Alert.alert('Error', 'Dropdown functionality not available');
    }
  };

  const handleContainerPress = () => {
    console.log('📱 MNO field container pressed - Opening dropdown');
    handleMNOSelect();
  };

  // Get MNO logo based on selected MNO
  const getMNOIcon = () => {
    if (!formData.mno) {
      return <Ionicons name="cellular-outline" size={20} color={primaryColor} style={styles.dropdownIcon} />;
    }
    
    const logo = mnoLogos[formData.mno];
    if (logo) {
      return (
        <Image 
          source={logo} 
          style={styles.mnoLogo} 
          resizeMode="contain"
        />
      );
    }
    
    return <Ionicons name="cellular-outline" size={20} color={primaryColor} style={styles.dropdownIcon} />;
  };

  return (
    <View style={styles.preStepContainer}>
      <LinearGradient colors={[primaryColor, primaryDarkColor]} style={styles.preStepHeader}>
        <View style={styles.stepNumberCircle}>
          <Text style={styles.stepNumberText}>1</Text>
        </View>
        <Text style={styles.preStepTitle}>Wallet Verification</Text>
        <Text style={styles.preStepDesc}>Verify your mobile wallet number</Text>
      </LinearGradient>
      
      <View style={styles.preStepContent}>
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Mobile Account Number *</Text>
          <View style={styles.mobileInputContainer}>
            <View style={styles.inputWithIcon}>
              <TextInput 
                style={[
                  styles.inputField,
                  { 
                    borderColor: isWalletValid ? '#10B981' : (showSuccessIndicator ? '#10B981' : borderColor), 
                    backgroundColor: isWalletValid ? '#10B98110' : inputBgColor,
                    color: isWalletValid ? '#10B981' : textColor,
                    paddingRight: 40
                  }
                ]} 
                placeholderTextColor={textSecondaryColor} 
                placeholder="017XXXXXXXX" 
                keyboardType="phone-pad"
                maxLength={11}
                value={formData.walletNumber} 
                onChangeText={handleWalletNumberChange} 
                editable={!isWalletValid}
              />
              {(showSuccessIndicator || isWalletValid) && formData.walletNumber?.length === 11 && (
                <View style={styles.inputRightIcon}>
                  <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                </View>
              )}
              {!showSuccessIndicator && !isWalletValid && formData.walletNumber?.length === 11 && !showError && (
                <View style={styles.inputRightIcon}>
                  <Ionicons name="radio-button-on" size={14} color="#0cae00" />
                </View>
              )}
            </View>
            
            <Pressable 
              onPress={handleWalletCheck} 
              style={[
                styles.checkBtn, 
                { backgroundColor: isWalletValid ? '#10B981' : primaryColor },
                ((!formData.walletNumber || formData.walletNumber.length !== 11) || isWalletValid || isVerifyDisabled) && styles.checkBtnDisabled
              ]}
              disabled={!formData.walletNumber || formData.walletNumber.length !== 11 || isWalletValid || isVerifyDisabled}
            >
              <Text style={styles.checkBtnText}>
                {isWalletValid ? 'Verified ✓' : 'Verify'}
              </Text>
            </Pressable>
          </View>
          
          {isWalletValid && (
            <View style={styles.successIndicator}>
              <LinearGradient colors={['#10B981', '#059669']} style={styles.successGradient}>
                <Ionicons name="checkmark-circle" size={18} color="#fff" />
                <Text style={styles.successText}>Wallet number verified successfully!</Text>
              </LinearGradient>
            </View>
          )}
          
          {showError && !isWalletValid && (
            <View style={styles.errorIndicator}>
              <LinearGradient colors={['#f44336', '#d32f2f']} style={styles.errorGradient}>
                <Ionicons name="alert-circle" size={18} color="#fff" />
                <Text style={styles.errorText}>{errorMessage || 'Wallet number already exists!'}</Text>
              </LinearGradient>
            </View>
          )}
          
          <Text style={[styles.hintText, { color: textSecondaryColor }]}>
            Enter 11-digit mobile number starting with 017, 013, 019, 014, 018, 016, or 015
          </Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Mobile Network Operator (MNO) *</Text>
          <Pressable 
            onPress={handleContainerPress}
            style={({ pressed }) => [
              styles.dropdownWrapper, 
              { 
                borderColor: isWalletValid ? '#10B981' : (showMNPMessage ? '#f59e0b' : borderColor), 
                backgroundColor: isWalletValid ? '#10B98110' : inputBgColor, 
                opacity: pressed ? 0.8 : 1 
              },
              formData.mno && styles.dropdownFilled,
              showMNPMessage && styles.dropdownWarning,
              isWalletValid && styles.dropdownDisabled
            ]}
            disabled={isWalletValid}
          >
            <View style={styles.dropdownContent}>
              {getMNOIcon()}
              <Text style={[styles.dropdownText, { color: isWalletValid ? '#10B981' : (formData.mno ? textColor : textSecondaryColor) }]}>
                {formData.mno || 'Select MNO'}
              </Text>
            </View>
            {!isWalletValid && <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />}
            {isWalletValid && <Ionicons name="checkmark-circle" size={20} color="#10B981" />}
          </Pressable>
          
          {/* MNP Warning Message - When manually selected MNO differs from auto-detected */}
          {showMNPMessage && !isWalletValid && autoDetectedMNO && (
            <View style={styles.mnpWarningCard}>
              <Ionicons name="warning-outline" size={16} color="#f59e0b" />
              <Text style={styles.mnpWarningText}>
                Mobile Number Portability detected! Your number ({formData.walletNumber}) originally belongs to {autoDetectedMNO}, but you&apos;ve selected {formData.mno}. 
                Please confirm this is correct.
              </Text>
            </View>
          )}
        </View>

        {/* Updated Info Card with MNP Note */}
        <View style={[styles.infoCard, { backgroundColor: inputBgColor, borderColor: borderColor }]}>
          <Ionicons name="information-circle-outline" size={20} color={primaryColor} />
          <Text style={[styles.infoText, { color: textSecondaryColor }]}>
            MNO will be auto-detected based on your mobile number prefix. If you have ported your number (MNP), please manually select your current operator.
          </Text>
        </View>
        
        <View style={styles.preNavButtons}>
          <Pressable 
            onPress={() => {
              console.log('🔘 Next Step button clicked - isWalletValid:', isWalletValid);
              onNext();
            }}
            disabled={!isWalletValid} 
            style={[
              styles.nextPreBtn, 
              { backgroundColor: isWalletValid ? primaryColor : borderColor },
              !isWalletValid && styles.nextPreBtnDisabled
            ]}
          >
            <Text style={[styles.nextPreBtnText, { color: isWalletValid ? '#fff' : textSecondaryColor }]}>
              Next Step
            </Text>
            <Ionicons name="arrow-forward" size={20} color={isWalletValid ? '#fff' : textSecondaryColor} />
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
  
  inputGroup: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginLeft: 3 },
  
  mobileInputContainer: { flexDirection: 'row', gap: 12, alignItems: 'stretch' },
  inputWithIcon: { flex: 3, position: 'relative' },
  inputField: {
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    height: 56,
    fontSize: 16,
    fontWeight: '500',
    width: '100%',
  },
  inputRightIcon: {
    position: 'absolute',
    right: 16,
    top: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  checkBtn: { borderRadius: 14, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2, minWidth: 100 },
  checkBtnDisabled: { opacity: 0.5 },
  checkBtnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  
  successIndicator: { marginTop: 12 },
  successGradient: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, gap: 8 },
  successText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  
  errorIndicator: { marginTop: 12 },
  errorGradient: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12, gap: 8 },
  errorText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  
  hintText: { fontSize: 11, marginTop: 8, marginLeft: 4 },
  
  dropdownWrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, height: 56 },
  dropdownFilled: { borderColor: '#10B981', borderWidth: 1.5 },
  dropdownWarning: { borderColor: '#f59e0b', borderWidth: 1.5, backgroundColor: '#fef3c7' },
  dropdownDisabled: { backgroundColor: '#10B98110', opacity: 0.8 },
  dropdownContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  dropdownIcon: { marginRight: 12 },
  dropdownText: { fontSize: 15, flex: 1, fontWeight: '500' },
  mnoLogo: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  
  // MNP Warning Card
  mnpWarningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginTop: 8,
    gap: 8,
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
  },
  mnpWarningText: {
    flex: 1,
    fontSize: 11,
    color: '#92400e',
    lineHeight: 16,
  },
  
  infoCard: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12, borderWidth: 1, gap: 10, marginBottom: 24 },
  infoText: { flex: 1, fontSize: 12, lineHeight: 18 },
  
  preNavButtons: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16, marginBottom: 20 },
  nextPreBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14, gap: 10, minWidth: 160, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  nextPreBtnDisabled: { opacity: 0.5 },
  nextPreBtnText: { fontSize: 16, fontWeight: '700' },
});