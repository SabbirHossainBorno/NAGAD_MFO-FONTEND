// components/AddMerchant/MainSteps/Step5_IntroducerInfo.js
import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Step5_IntroducerInfo({ 
  formData, updateForm,
  textColor, textSecondaryColor, borderColor, inputBgColor, primaryColor
}) {
  const [accountError, setAccountError] = useState('');

  // Valid mobile prefixes in Bangladesh
  const validPrefixes = ['017', '013', '019', '014', '018', '016', '015'];

  const validateAccountNumber = (value) => {
    // Remove any non-digit characters
    const cleaned = value.replace(/\D/g, '');
    
    // Check length
    if (cleaned.length === 0) {
      setAccountError('');
      updateForm('introducerAccountNo', cleaned);
      return;
    }
    
    if (cleaned.length !== 11) {
      setAccountError('Account number must be exactly 11 digits');
      updateForm('introducerAccountNo', cleaned);
      return;
    }
    
    // Check prefix
    const prefix = cleaned.substring(0, 3);
    if (!validPrefixes.includes(prefix)) {
      setAccountError('Must start with 017, 013, 019, 014, 018, 016, or 015');
    } else {
      setAccountError('');
    }
    
    updateForm('introducerAccountNo', cleaned);
  };

  const handleAccountChange = (text) => {
    // Allow only numbers
    const numbersOnly = text.replace(/\D/g, '');
    // Limit to 11 digits
    const limited = numbersOnly.slice(0, 11);
    validateAccountNumber(limited);
  };

  // Format display with spaces for better readability
  const formatDisplayNumber = (number) => {
    if (!number || number.length !== 11) return number;
    return `${number.slice(0, 3)} ${number.slice(3, 7)} ${number.slice(7, 11)}`;
  };

  const getPrefixColor = () => {
    const number = formData.introducerAccountNo;
    if (!number || number.length !== 11) return textSecondaryColor;
    const prefix = number.substring(0, 3);
    return validPrefixes.includes(prefix) ? '#22c55e' : '#f44336';
  };

  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Introducer Info</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Introducer Name *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Introducer name" 
            value={formData.introducerName} 
            onChangeText={v => updateForm('introducerName', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Introducer Account No *</Text>
        <View style={[
          styles.inputWrapper, 
          { 
            borderColor: accountError ? '#f44336' : (formData.introducerAccountNo?.length === 11 && !accountError ? '#22c55e' : borderColor),
            backgroundColor: inputBgColor 
          }
        ]}>
          <Ionicons name="call-outline" size={20} color={getPrefixColor()} style={styles.inputIcon} />
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="017XXXXXXXX" 
            value={formData.introducerAccountNo} 
            onChangeText={handleAccountChange}
            keyboardType="numeric"
            maxLength={11}
          />
          {formData.introducerAccountNo?.length === 11 && !accountError && (
            <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
          )}
          {formData.introducerAccountNo?.length === 11 && accountError && (
            <Ionicons name="alert-circle" size={20} color="#f44336" />
          )}
        </View>
        
        {/* Formatted display */}
        {formData.introducerAccountNo && formData.introducerAccountNo.length === 11 && !accountError && (
          <View style={styles.formattedContainer}>
            <Text style={[styles.formattedText, { color: textSecondaryColor }]}>
              Format: {formatDisplayNumber(formData.introducerAccountNo)}
            </Text>
          </View>
        )}
        
        {/* Error message */}
        {accountError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{accountError}</Text>
          </View>
        ) : formData.introducerAccountNo?.length === 11 ? (
          <View style={styles.validContainer}>
            <Ionicons name="checkmark-circle" size={14} color="#22c55e" />
            <Text style={[styles.validText, { color: '#22c55e' }]}>Valid mobile number</Text>
          </View>
        ) : formData.introducerAccountNo?.length > 0 ? (
          <View style={styles.hintContainer}>
            <Ionicons name="information-circle" size={14} color={textSecondaryColor} />
            <Text style={[styles.hintText, { color: textSecondaryColor }]}>
              {11 - formData.introducerAccountNo.length} more digit(s) needed
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Introducer Agency Name</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Agency name (optional)" 
            value={formData.introducerAgencyName} 
            onChangeText={v => updateForm('introducerAgencyName', v)} 
          />
        </View>
      </View>

      {/* Info card */}
      <View style={[styles.infoCard, { backgroundColor: primaryColor + '10', borderColor: primaryColor + '30' }]}>
        <Ionicons name="information-circle" size={18} color={primaryColor} />
        <Text style={[styles.infoText, { color: primaryColor }]}>
          Introducer must have a valid mobile wallet number
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formSection: { marginBottom: 24 },
  formSectionTitle: { 
    fontSize: 18, 
    fontWeight: '700', 
    marginBottom: 16, 
    paddingBottom: 8, 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0' 
  },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1, 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    height: 52 
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, paddingVertical: 0 },
  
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
  hintContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    marginLeft: 4,
  },
  hintText: {
    fontSize: 12,
  },
  formattedContainer: {
    marginTop: 6,
    marginLeft: 4,
  },
  formattedText: {
    fontSize: 11,
    fontWeight: '500',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
  },
});