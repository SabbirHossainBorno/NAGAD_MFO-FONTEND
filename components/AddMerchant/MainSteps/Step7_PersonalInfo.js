// components/AddMerchant/MainSteps/Step7_PersonalInfo.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { 
  relationshipOptions, nationalityOptions, genderOptions, 
  incomeSourceOptions, residentStatusOptions, mnoOptions 
} from '../../../constants/MerchantConstants';

// MNO Logo mapping (same as wallet verification)
const mnoLogos = {
  'Grameenphone': require('../../../assets/logo/MNO_LOGO/Grameenphone_logo.png'),
  'Banglalink': require('../../../assets/logo/MNO_LOGO/Banglalink_logo.png'),
  'Robi': require('../../../assets/logo/MNO_LOGO/Robi_logo.png'),
  'Airtel': require('../../../assets/logo/MNO_LOGO/Airtel_logo.png'),
  'Teletalk': require('../../../assets/logo/MNO_LOGO/Teletalk_logo.png'),
};

// Get MNO from mobile number prefix
const getMNOFromPrefix = (mobileNumber) => {
  if (!mobileNumber || mobileNumber.length < 3) return null;
  const mno = mnoOptions.find(opt => opt.prefixes.some(prefix => mobileNumber.startsWith(prefix)));
  return mno ? mno.value : null;
};

// Validate mobile number format
const validateMobileNumber = (number) => {
  return /^(017|013|019|014|018|016|015)\d{8}$/.test(number);
};

// Validate email format
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export default function Step7_PersonalInfo({ 
  formData, updateForm, showGenericDropdown,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  const [emergencyError, setEmergencyError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [autoDetectedMNO, setAutoDetectedMNO] = useState(null);
  const [showMNPMessage, setShowMNPMessage] = useState(false);

  // Auto-detect MNO from emergency contact number
  useEffect(() => {
    if (formData.emergencyContact && formData.emergencyContact.length >= 11 && validateMobileNumber(formData.emergencyContact)) {
      const detectedMNO = getMNOFromPrefix(formData.emergencyContact);
      setAutoDetectedMNO(detectedMNO);
      
      // Check if selected MNO is different from auto-detected MNO
      if (formData.emergencyMno && detectedMNO && formData.emergencyMno !== detectedMNO) {
        setShowMNPMessage(true);
        console.log('⚠️ MNP Detected for emergency contact! Auto-detected:', detectedMNO, 'Manually selected:', formData.emergencyMno);
      } else {
        setShowMNPMessage(false);
      }
      
      // Auto-set MNO if not already set
      if (!formData.emergencyMno && detectedMNO) {
        updateForm('emergencyMno', detectedMNO);
      }
    } else {
      setAutoDetectedMNO(null);
      setShowMNPMessage(false);
    }
  }, [formData.emergencyContact, formData.emergencyMno]);

  const handleEmergencyContactChange = (text) => {
    // Allow only numbers
    const cleaned = text.replace(/[^0-9]/g, '');
    if (cleaned.length <= 11) {
      updateForm('emergencyContact', cleaned);
      
      // Clear error when user starts typing
      if (emergencyError) setEmergencyError('');
      
      // Validate format
      if (cleaned.length === 11) {
        if (validateMobileNumber(cleaned)) {
          setEmergencyError('');
        } else {
          setEmergencyError('Must start with 017, 013, 019, 014, 018, 016, or 015');
        }
      } else if (cleaned.length > 0 && cleaned.length < 11) {
        setEmergencyError(`Need ${11 - cleaned.length} more digit(s)`);
      }
    }
  };

  const handleEmailChange = (text) => {
    updateForm('email', text);
    
    if (text.length > 0) {
      if (validateEmail(text)) {
        setEmailError('');
      } else {
        setEmailError('Enter a valid email address (e.g., name@example.com)');
      }
    } else {
      setEmailError('');
    }
  };

  const handleMNOSelect = () => {
    console.log('📋 Opening MNO dropdown for emergency contact');
    if (showGenericDropdown && typeof showGenericDropdown === 'function') {
      const mnoValues = mnoOptions.map(opt => opt.value);
      showGenericDropdown(mnoValues, (selected) => {
        console.log(`📱 Emergency MNO selected: ${selected}`);
        updateForm('emergencyMno', selected);
      });
    }
  };

  // Get MNO icon component
  const getMNOIcon = () => {
    if (!formData.emergencyMno) {
      return <Ionicons name="cellular-outline" size={20} color={primaryColor} style={styles.dropdownIcon} />;
    }
    
    const logo = mnoLogos[formData.emergencyMno];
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

  const isValidEmail = formData.email ? validateEmail(formData.email) : true;
  const isValidEmergency = !formData.emergencyContact || (formData.emergencyContact.length === 11 && validateMobileNumber(formData.emergencyContact));

  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Personal Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Applicant&apos;s Name *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Full name" 
            value={formData.applicantName} 
            onChangeText={v => updateForm('applicantName', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Applicant&apos;s Name (Bangla)</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="বাংলায় নাম" 
            value={formData.applicantNameBn} 
            onChangeText={v => updateForm('applicantNameBn', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Relationship With Merchant Account Holder *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(relationshipOptions, 'relationship')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.relationship ? textColor : textSecondaryColor }]}>
            {formData.relationship || 'Select'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      {formData.relationship === 'Other' && (
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Please specify</Text>
          <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="Specify relationship" 
              value={formData.relationshipOther} 
              onChangeText={v => updateForm('relationshipOther', v)} 
            />
          </View>
        </View>
      )}

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Father&apos;s Name *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Father's name" 
            value={formData.fatherName} 
            onChangeText={v => updateForm('fatherName', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Father&apos;s Name (Bangla)</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="বাবার নাম" 
            value={formData.fatherNameBn} 
            onChangeText={v => updateForm('fatherNameBn', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Mother&apos;s Name *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Mother's name" 
            value={formData.motherName} 
            onChangeText={v => updateForm('motherName', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Mother&apos;s Name (Bangla)</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="মায়ের নাম" 
            value={formData.motherNameBn} 
            onChangeText={v => updateForm('motherNameBn', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Husband/Wife Name</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Spouse name" 
            value={formData.spouseName} 
            onChangeText={v => updateForm('spouseName', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Husband/Wife Name (Bangla)</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="স্ত্রী/স্বামীর নাম" 
            value={formData.spouseNameBn} 
            onChangeText={v => updateForm('spouseNameBn', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Nationality *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(nationalityOptions, 'nationality')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.nationality ? textColor : textSecondaryColor }]}>
            {formData.nationality || 'Select'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Date of Birth *</Text>
        <Pressable 
          onPress={() => {}} 
          style={[styles.inputWrapper, { borderColor: borderColor, justifyContent: 'space-between' }]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Ionicons name="calendar-outline" size={20} color={primaryColor} style={styles.inputIcon} />
            <Text style={[styles.input, { color: formData.dateOfBirth ? textColor : textSecondaryColor, flex: 1 }]}>
              {formData.dateOfBirth || 'YYYY-MM-DD'}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Gender *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(genderOptions, 'gender')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.gender ? textColor : textSecondaryColor }]}>
            {formData.gender || 'Select'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Occupation *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Occupation" 
            value={formData.occupation} 
            onChangeText={v => updateForm('occupation', v)} 
          />
        </View>
      </View>

      {/* Emergency Contact with MNO */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Emergency Contact Number *</Text>
        <View style={[
          styles.inputWrapper, 
          { 
            borderColor: emergencyError ? '#f44336' : (formData.emergencyContact?.length === 11 && isValidEmergency ? '#22c55e' : borderColor),
            backgroundColor: inputBgColor 
          }
        ]}>
          <Ionicons name="call-outline" size={20} color={primaryColor} style={styles.inputIcon} />
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="017XXXXXXXX" 
            keyboardType="phone-pad"
            maxLength={11}
            value={formData.emergencyContact} 
            onChangeText={handleEmergencyContactChange} 
          />
          {formData.emergencyContact?.length === 11 && isValidEmergency && (
            <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
          )}
          {formData.emergencyContact?.length === 11 && !isValidEmergency && (
            <Ionicons name="alert-circle" size={20} color="#f44336" />
          )}
        </View>
        
        {emergencyError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{emergencyError}</Text>
          </View>
        ) : formData.emergencyContact?.length === 11 && isValidEmergency ? (
          <View style={styles.validContainer}>
            <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
            <Text style={[styles.validText, { color: '#22c55e' }]}>Valid mobile number</Text>
          </View>
        ) : null}
      </View>

      {/* MNO Selection for Emergency Contact */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>MNO for Emergency *</Text>
        <Pressable 
          onPress={handleMNOSelect}
          style={({ pressed }) => [
            styles.dropdownWrapper, 
            { 
              borderColor: showMNPMessage ? '#f59e0b' : borderColor, 
              backgroundColor: inputBgColor, 
              opacity: pressed ? 0.8 : 1 
            },
            showMNPMessage && styles.dropdownWarning
          ]}
        >
          <View style={styles.dropdownContent}>
            {getMNOIcon()}
            <Text style={[styles.dropdownText, { color: formData.emergencyMno ? textColor : textSecondaryColor }]}>
              {formData.emergencyMno || 'Select MNO'}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
        
        {/* MNP Warning Message */}
        {showMNPMessage && autoDetectedMNO && (
          <View style={styles.mnpWarningCard}>
            <Ionicons name="warning-outline" size={16} color="#f59e0b" />
            <Text style={styles.mnpWarningText}>
              Mobile Number Portability detected! Your number ({formData.emergencyContact}) originally belongs to {autoDetectedMNO}, but you&apos;ve selected {formData.emergencyMno}. 
              Please confirm this is correct.
            </Text>
          </View>
        )}
      </View>

      {/* Email with validation */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Email *</Text>
        <View style={[
          styles.inputWrapper, 
          { 
            borderColor: emailError ? '#f44336' : (formData.email && isValidEmail ? '#22c55e' : borderColor),
            backgroundColor: inputBgColor 
          }
        ]}>
          <Ionicons name="mail-outline" size={20} color={primaryColor} style={styles.inputIcon} />
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="name@example.com" 
            keyboardType="email-address"
            autoCapitalize="none"
            value={formData.email} 
            onChangeText={handleEmailChange} 
          />
          {formData.email && isValidEmail && (
            <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
          )}
          {formData.email && !isValidEmail && (
            <Ionicons name="alert-circle" size={20} color="#f44336" />
          )}
        </View>
        
        {emailError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{emailError}</Text>
          </View>
        ) : formData.email && isValidEmail ? (
          <View style={styles.validContainer}>
            <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
            <Text style={[styles.validText, { color: '#22c55e' }]}>Valid email address</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Income Source *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(incomeSourceOptions, 'incomeSource')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.incomeSource ? textColor : textSecondaryColor }]}>
            {formData.incomeSource || 'Select'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      {formData.incomeSource === 'Other' && (
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Please specify</Text>
          <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="Specify income source" 
              value={formData.incomeSourceOther} 
              onChangeText={v => updateForm('incomeSourceOther', v)} 
            />
          </View>
        </View>
      )}

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Resident Status *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(residentStatusOptions, 'residentStatus')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.residentStatus ? textColor : textSecondaryColor }]}>
            {formData.residentStatus || 'Select'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formSection: { marginBottom: 24 },
  formSectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, paddingVertical: 0 },
  dropdownWrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52 },
  dropdownText: { fontSize: 15, flex: 1 },
  dropdownContent: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  dropdownIcon: { marginRight: 12 },
  dropdownWarning: { borderColor: '#f59e0b', backgroundColor: '#fef3c7' },
  
  mnoLogo: {
    width: 24,
    height: 24,
    marginRight: 12,
  },
  
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    marginLeft: 4,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
  },
  validContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    marginLeft: 4,
  },
  validText: {
    fontSize: 12,
    fontWeight: '500',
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
});