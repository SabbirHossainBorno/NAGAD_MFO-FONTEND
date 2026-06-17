// components/VerificationModal.js - WITH WORKING COUNTDOWN
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  TextInput,
  ActivityIndicator,
  Alert,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

export default function VerificationModal({ 
  visible, 
  onClose, 
  onVerified,
  isDarkMode,
  primaryColor,
  userEmail,
  userName
}) {
  const [step, setStep] = useState(1);
  const [verificationCode, setVerificationCode] = useState(['', '', '', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0); // 60 seconds cooldown for resend
  const [codeExpiry, setCodeExpiry] = useState(0); // 600 seconds (10 min) for code expiry
  const [error, setError] = useState('');
  const [canResend, setCanResend] = useState(false);
  const [sentEmail, setSentEmail] = useState('');
  const [codeSentTime, setCodeSentTime] = useState(null);
  
  const inputRefs = useRef([]);

  // Handle resend cooldown timer (60 seconds)
  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
    } else if (resendCooldown === 0 && step === 2) {
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown, step]);

  // Handle code expiry timer (600 seconds / 10 minutes)
  useEffect(() => {
    let timer;
    if (codeExpiry > 0 && step === 2) {
      timer = setTimeout(() => setCodeExpiry(codeExpiry - 1), 1000);
    } else if (codeExpiry === 0 && codeExpiry !== null && step === 2) {
      // Code expired
      setError('Verification code has expired. Please request a new code.');
      Alert.alert('Code Expired', 'Your verification code has expired. Please request a new code.');
      setCanResend(true);
    }
    return () => clearTimeout(timer);
  }, [codeExpiry, step]);

  useEffect(() => {
    if (visible) {
      // Reset all states when modal opens
      setStep(1);
      setVerificationCode(['', '', '', '', '', '', '', '']);
      setError('');
      setResendCooldown(0);
      setCodeExpiry(0);
      setCanResend(false);
      setSentEmail('');
      setCodeSentTime(null);
    }
  }, [visible]);

  const handleCodeChange = (text, index) => {
    if (text.length > 1) return;
    const newCode = [...verificationCode];
    newCode[index] = text.toUpperCase();
    setVerificationCode(newCode);
    
    if (text && index < 7) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !verificationCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const getFullCode = () => verificationCode.join('');

  const handleSendCode = async () => {
    setIsLoading(true);
    setError('');
    
    try {
      const token = await AsyncStorage.getItem('userToken');
      const eid = await AsyncStorage.getItem('userEID');
      
      console.log('🔑 Sending verification request...');
      
      const response = await fetch('http://167.88.38.114:5002/api/users/verify/send-code', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-EID': eid || '',
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSentEmail(userEmail);
        setStep(2);
        // Set 60 seconds cooldown for resend
        setResendCooldown(60);
        // Set 600 seconds (10 minutes) for code expiry
        setCodeExpiry(600);
        setCanResend(false);
        setCodeSentTime(new Date());
        setVerificationCode(['', '', '', '', '', '', '', '']);
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
        
        Alert.alert(
          'Code Sent!', 
          `Verification code sent to ${userEmail}\n\nIt will expire in 10 minutes.`
        );
      } else {
        setError(data.message);
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      console.error('Send code error:', error);
      setError('Failed to send code. Please try again.');
      Alert.alert('Error', 'Failed to send code. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!canResend && resendCooldown > 0) {
      Alert.alert('Please Wait', `Please wait ${resendCooldown} seconds before requesting a new code`);
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const token = await AsyncStorage.getItem('userToken');
      const eid = await AsyncStorage.getItem('userEID');
      
      const response = await fetch('http://167.88.38.114:5002/api/users/verify/send-code', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-EID': eid || '',
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Reset both timers
        setResendCooldown(60);
        setCodeExpiry(600);
        setCanResend(false);
        setCodeSentTime(new Date());
        setVerificationCode(['', '', '', '', '', '', '', '']);
        setError('');
        setTimeout(() => inputRefs.current[0]?.focus(), 100);
        
        Alert.alert('Code Resent', `New verification code sent to ${userEmail}\n\nIt will expire in 10 minutes.`);
      } else {
        setError(data.message);
        Alert.alert('Error', data.message);
      }
    } catch (error) {
      console.error('Resend code error:', error);
      setError('Failed to resend code. Please try again.');
      Alert.alert('Error', 'Failed to resend code. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async () => {
    const fullCode = getFullCode();
    if (fullCode.length !== 8) {
      setError('Please enter the complete 8-digit code');
      return;
    }
    
    // Check if code is expired
    if (codeExpiry === 0) {
      setError('Code has expired. Please request a new code.');
      Alert.alert('Code Expired', 'Your verification code has expired. Please request a new code.');
      return;
    }
    
    setIsLoading(true);
    setError('');
    
    try {
      const token = await AsyncStorage.getItem('userToken');
      const eid = await AsyncStorage.getItem('userEID');
      
      const response = await fetch('http://167.88.38.114:5002/api/users/verify/check-code', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'X-EID': eid || '',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ code: fullCode }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        Alert.alert('Success!', 'Your account has been verified successfully!');
        
        await AsyncStorage.setItem('userVerified', 'true');
        
        const storedUser = await AsyncStorage.getItem('userData');
        if (storedUser) {
          const user = JSON.parse(storedUser);
          user.verification_status = 'VERIFIED';
          await AsyncStorage.setItem('userData', JSON.stringify(user));
        }
        
        onVerified();
        onClose();
      } else {
        setError(data.message);
        Alert.alert('Verification Failed', data.message);
      }
    } catch (error) {
      console.error('Verify code error:', error);
      setError('Failed to verify code. Please try again.');
      Alert.alert('Error', 'Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (seconds) => {
    if (seconds <= 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatExpiryTime = (seconds) => {
    if (seconds <= 0) return 'Expired';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins} min ${secs} sec`;
    }
    return `${secs} seconds`;
  };

  const fullCode = getFullCode();
  const isVerifyDisabled = fullCode.length !== 8 || isLoading || codeExpiry === 0;
  const pinBoxSize = (width - 70) / 8;

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {}}
      statusBarTranslucent={true}
    >
      <BlurView
        intensity={isDarkMode ? 60 : 90}
        tint={isDarkMode ? "light" : "dark"}
        style={StyleSheet.absoluteFillObject}
      />
      
      <View style={styles.modalContainer}>
        <View style={[styles.modalContent, { backgroundColor: isDarkMode ? '#1A1A1A' : '#FFFFFF' }]}>
          
          <LinearGradient
            colors={[primaryColor, primaryColor + 'CC']}
            style={styles.modalHeader}
          >
            <Ionicons name="shield-checkmark" size={32} color="#fff" />
            <Text style={styles.modalTitle}>Verify Account</Text>
            <Text style={styles.modalSubtitle}>Secure access to NAGAD MFO Portal</Text>
          </LinearGradient>
          
          <View style={styles.modalBody}>
            {step === 1 ? (
              <>
                <View style={styles.iconWrapper}>
                  <Ionicons name="mail-outline" size={48} color={primaryColor} />
                </View>
                <Text style={[styles.message, { color: isDarkMode ? '#fff' : '#1a1a1a' }]}>
                  Email Verification
                </Text>
                <Text style={[styles.subMessage, { color: isDarkMode ? '#aaa' : '#666' }]}>
                  We&apos;ll send a verification code to your email
                </Text>
                
                <View style={[styles.emailCard, { backgroundColor: isDarkMode ? '#2a2a2a' : '#f5f5f5' }]}>
                  <Ionicons name="mail" size={14} color={primaryColor} />
                  <Text style={[styles.emailText, { color: primaryColor }]} numberOfLines={1}>{userEmail}</Text>
                </View>
                
                {error ? (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={14} color="#ef4444" />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}
                
                <Pressable
                  onPress={handleSendCode}
                  disabled={isLoading}
                  style={styles.verifyButton}
                >
                  <LinearGradient
                    colors={[primaryColor, primaryColor + 'CC']}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="send-outline" size={18} color="#fff" />
                        <Text style={styles.buttonText}>Send Code</Text>
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
              </>
            ) : (
              <>
                <View style={styles.iconWrapper}>
                  <Ionicons name="key-outline" size={48} color={primaryColor} />
                </View>
                <Text style={[styles.message, { color: isDarkMode ? '#fff' : '#1a1a1a' }]}>
                  Enter Verification Code
                </Text>
                
                <View style={styles.emailInfoContainer}>
                  <Ionicons name="mail-outline" size={14} color={primaryColor} />
                  <Text style={[styles.emailInfoText, { color: isDarkMode ? '#aaa' : '#666' }]}>
                    Code sent to{' '}
                    <Text style={{ color: primaryColor, fontWeight: '600' }}>
                      {sentEmail || userEmail}
                    </Text>
                  </Text>
                </View>
                
                {/* Code expiry timer */}
                <View style={styles.timerContainer}>
                  <Ionicons name="timer-outline" size={14} color={codeExpiry < 60 ? '#ef4444' : primaryColor} />
                  <Text style={[styles.timerText, { color: codeExpiry < 60 ? '#ef4444' : (isDarkMode ? '#aaa' : '#666') }]}>
                    Code expires in: {formatExpiryTime(codeExpiry)}
                  </Text>
                </View>
                
                <Text style={[styles.subMessage, { color: isDarkMode ? '#aaa' : '#666' }]}>
                  Please enter the 8-digit code below
                </Text>
                
                <View style={styles.pinContainer}>
                  {verificationCode.map((digit, index) => (
                    <View
                      key={index}
                      style={[
                        styles.pinInputWrapper,
                        { width: pinBoxSize, height: pinBoxSize }
                      ]}
                    >
                      <TextInput
                        ref={ref => inputRefs.current[index] = ref}
                        style={[
                          styles.pinInput,
                          {
                            backgroundColor: isDarkMode ? '#2a2a2a' : '#f8f8f8',
                            borderColor: digit ? primaryColor : (isDarkMode ? '#444' : '#e0e0e0'),
                            color: isDarkMode ? '#fff' : '#1a1a1a',
                          }
                        ]}
                        value={digit}
                        onChangeText={(text) => handleCodeChange(text, index)}
                        onKeyPress={(e) => handleKeyPress(e, index)}
                        keyboardType="default"
                        maxLength={1}
                        autoCapitalize="characters"
                        textAlign="center"
                        caretHidden={false}
                      />
                    </View>
                  ))}
                </View>
                
                
                {error ? (
                  <View style={styles.errorContainer}>
                    <Ionicons name="alert-circle" size={14} color="#ef4444" />
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                ) : null}
                
                <Pressable
                  onPress={handleVerifyCode}
                  disabled={isVerifyDisabled}
                  style={[styles.verifyButton, isVerifyDisabled && styles.verifyButtonDisabled]}
                >
                  <LinearGradient
                    colors={isVerifyDisabled ? ['#ccc', '#bbb'] : [primaryColor, primaryColor + 'CC']}
                    style={styles.buttonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                  >
                    {isLoading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <>
                        <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
                        <Text style={styles.buttonText}>Verify Account</Text>
                      </>
                    )}
                  </LinearGradient>
                </Pressable>
                
{/* Resend section with cooldown timer */}
                <View style={styles.resendSection}>
                  <TouchableOpacity 
                    onPress={handleResendCode} 
                    disabled={!canResend || isLoading}
                    activeOpacity={0.7}
                  >
                    <View style={styles.resendButtonContainer}>
                      <Ionicons 
                        name="refresh-outline" 
                        size={14} 
                        color={canResend && !isLoading ? primaryColor : (isDarkMode ? '#555' : '#ccc')} 
                      />
                      <Text 
                        style={[
                          styles.resendButtonText, 
                          { 
                            color: canResend && !isLoading ? primaryColor : (isDarkMode ? '#555' : '#ccc'),
                            fontWeight: canResend && !isLoading ? '600' : '400'
                          }
                        ]}
                      >
                        Send Code Again
                      </Text>
                      {!canResend && resendCooldown > 0 && (
                        <Text style={[styles.cooldownText, { color: isDarkMode ? '#666' : '#999' }]}>
                          ({formatTime(resendCooldown)})
                        </Text>
                      )}
                    </View>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginTop: 8,
  },
  modalSubtitle: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  modalBody: {
    padding: 14,
    alignItems: 'center',
  },
  iconWrapper: {
    marginBottom: 6,
  },
  message: {
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  subMessage: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: 16,
  },
  emailCard: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center', // Center the content
  gap: 6,
  paddingHorizontal: 12,
  paddingVertical: 8,
  borderRadius: 10,
  marginBottom: 6,
  width: '100%',
},
emailText: {
  fontSize: 12,
  fontWeight: '600',
  textAlign: 'center',
},
  emailInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 8,
    marginTop: 4,
  },
  emailInfoText: {
    fontSize: 11,
    fontWeight: '500',
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 20,
  },
  timerText: {
    fontSize: 11,
    fontWeight: '500',
  },
  pinContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'nowrap',
    gap: 2,
    marginBottom: 12,
    width: '100%',
  },
  pinInputWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinInput: {
    width: '100%',
    height: '100%',
    borderWidth: 2,
    borderRadius: 12,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    padding: 0,
  },
  resendSection: {
    width: '100%',
    alignItems: 'center',
  },
  resendButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  resendButtonText: {
    fontSize: 11,
  },
  cooldownText: {
    fontSize: 10,
    marginLeft: 2,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#fef2f2',
    borderRadius: 8,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
  verifyButton: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  helpText: {
    fontSize: 10,
    marginTop: 12,
    textAlign: 'center',
  },
});