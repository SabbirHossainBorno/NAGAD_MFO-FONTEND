// components/AddMerchant/MainSteps/Step1_AccountInfo.js
import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { organizationTypes } from '../../../constants/MerchantConstants';

export default function Step1_AccountInfo({ 
  formData, updateForm, showGenericDropdown,
  setDatePickerField, setShowDatePicker,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  
  const [transactionNameError, setTransactionNameError] = useState('');
  const [displayNameError, setDisplayNameError] = useState('');
  const [tradeLicenseError, setTradeLicenseError] = useState('');
  const [tradeLicenseExpiryError, setTradeLicenseExpiryError] = useState('');
  const [organizationTinError, setOrganizationTinError] = useState('');
  const [vatRegistrationError, setVatRegistrationError] = useState('');

  console.log('📝 Step1_AccountInfo rendered - Form Data:', {
    merchantTransactionName: formData.merchantTransactionName,
    merchantDisplayNameEn: formData.merchantDisplayNameEn,
    organizationType: formData.organizationType,
    tradeLicenseExpiryDate: formData.tradeLicenseExpiryDate,
    tradeLicenseNo: formData.tradeLicenseNo,
    organizationTin: formData.organizationTin,
    vatRegistrationNo: formData.vatRegistrationNo
  });

  // Function to validate if date is in future
  const isFutureDate = (dateString) => {
    if (!dateString) return false;
    
    const selectedDate = new Date(dateString);
    const today = new Date();
    
    // Reset time to compare only dates
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);
    
    return selectedDate > today;
  };

  const handleDatePress = (fieldName) => {
    console.log(`📅 Date field pressed: ${fieldName}`);
    setDatePickerField(fieldName);
    setShowDatePicker(true);
  };

  const handleTransactionNameChange = (value) => {
    console.log(`📝 Transaction Name changed: ${value}`);
    
    if (value.length > 22) {
      setTransactionNameError('Transaction name cannot exceed 22 characters');
    } else {
      setTransactionNameError('');
    }
    
    updateForm('merchantTransactionName', value);
  };

  const handleDisplayNameChange = (value) => {
    console.log(`📝 Display Name (English) changed: ${value}`);
    
    if (value.length > 50) {
      setDisplayNameError('Display name cannot exceed 50 characters');
    } else {
      setDisplayNameError('');
    }
    
    updateForm('merchantDisplayNameEn', value);
  };

  // Trade License Validation Function
  const validateTradeLicense = (value) => {
    // 1. Required Validation
    if (!value || value.trim() === '') {
      return 'Trade license number is required';
    }

    const trimmedValue = value.trim();
    
    // 2. Length Validation
    if (trimmedValue.length < 5) {
      return 'Trade license must be at least 5 characters';
    }
    
    if (trimmedValue.length > 50) {
      return 'Trade license cannot exceed 50 characters';
    }

    // 3. Pattern Validation
    // Regex: Starts with alphanumeric, then alphanumeric, /, or - for remaining 4-49 chars
    const tradeLicenseRegex = /^[A-Za-z0-9][A-Za-z0-9\/\-]{4,49}$/;
    
    if (!tradeLicenseRegex.test(trimmedValue)) {
      return 'Invalid format. Use letters, numbers, / or - only (no spaces or special characters)';
    }

    return ''; // No error
  };

  const handleTradeLicenseChange = (value) => {
    console.log(`📝 Trade License No changed: ${value}`);
    
    const error = validateTradeLicense(value);
    setTradeLicenseError(error);
    
    updateForm('tradeLicenseNo', value);
  };

  // Organization TIN Validation Function
  const validateOrganizationTin = (value) => {
    // Check if empty (optional field)
    if (!value || value.trim() === '') {
      return ''; // Optional field, no error
    }

    const trimmedValue = value.trim();
    
    // Check if contains spaces
    if (trimmedValue.includes(' ')) {
      return 'TIN number cannot contain spaces';
    }
    
    // Check if contains special characters (only numbers allowed)
    if (!/^\d+$/.test(trimmedValue)) {
      return 'TIN number must contain only numbers (0-9)';
    }
    
    // Check exact length (12 digits)
    if (trimmedValue.length !== 12) {
      return `TIN number must be exactly 12 digits (current: ${trimmedValue.length} digits)`;
    }
    
    return ''; // No error
  };

  const handleOrganizationTinChange = async (value) => {
    console.log(`📝 Organization TIN changed: ${value}`);
    
    // Remove any non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, '');
    
    // Limit to 12 digits
    const limitedValue = numericValue.slice(0, 12);
    
    const error = validateOrganizationTin(limitedValue);
    setOrganizationTinError(error);
    
    updateForm('organizationTin', limitedValue);
    
    // If valid, you could optionally verify with government API
    if (!error && limitedValue.length === 12) {
      console.log('✅ Valid TIN format, ready for verification');
      // Here you can call TIN verification API if needed
      // await verifyTINWithGovernment(limitedValue);
    }
  };

  // VAT Registration / BIN Validation Function
  const validateVatRegistration = (value) => {
    // Check if empty (optional field)
    if (!value || value.trim() === '') {
      return ''; // Optional field, no error
    }

    const trimmedValue = value.trim();
    
    // Check if contains spaces
    if (trimmedValue.includes(' ')) {
      return 'VAT/BIN number cannot contain spaces';
    }
    
    // Check if contains special characters (only numbers allowed)
    if (!/^\d+$/.test(trimmedValue)) {
      return 'VAT/BIN number must contain only numbers (0-9)';
    }
    
    // Check exact length (13 digits)
    if (trimmedValue.length !== 13) {
      return `VAT/BIN number must be exactly 13 digits (current: ${trimmedValue.length} digits)`;
    }
    
    return ''; // No error
  };

  const handleVatRegistrationChange = async (value) => {
    console.log(`📝 VAT Registration No changed: ${value}`);
    
    // Remove any non-numeric characters
    const numericValue = value.replace(/[^0-9]/g, '');
    
    // Limit to 13 digits
    const limitedValue = numericValue.slice(0, 13);
    
    const error = validateVatRegistration(limitedValue);
    setVatRegistrationError(error);
    
    updateForm('vatRegistrationNo', limitedValue);
    
    // If valid, you could optionally verify with government API
    if (!error && limitedValue.length === 13) {
      console.log('✅ Valid VAT/BIN format, ready for verification');
      // Here you can call VAT/BIN verification API if needed
      // await verifyVATWithGovernment(limitedValue);
    }
  };

  // Get expiry date display text with validation status
  const getExpiryDateDisplayText = () => {
    const date = formData.tradeLicenseExpiryDate;
    if (!date) return 'Select expiry date';
    
    const isValid = isFutureDate(date);
    if (!isValid) {
      return `${date} (Expired - Please select future date)`;
    }
    return date;
  };

  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Account Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Merchant Transaction Name *</Text>
        <Pressable style={styles.inputPressable}>
          <View style={[
            styles.inputWrapper, 
            { 
              borderColor: transactionNameError ? '#f44336' : borderColor, 
              backgroundColor: inputBgColor 
            }
          ]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="Enter transaction name (max 22 chars)" 
              value={formData.merchantTransactionName} 
              onChangeText={handleTransactionNameChange}
              maxLength={22}
            />
            {formData.merchantTransactionName?.length > 0 && (
              <Text style={[styles.characterCount, { color: transactionNameError ? '#f44336' : textSecondaryColor }]}>
                {formData.merchantTransactionName.length}/22
              </Text>
            )}
          </View>
        </Pressable>
        {transactionNameError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{transactionNameError}</Text>
          </View>
        ) : (
          <Text style={[styles.hintText, { color: textSecondaryColor }]}>
            Maximum 22 characters allowed
          </Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Merchant Display Name (English) *</Text>
        <Pressable style={styles.inputPressable}>
          <View style={[
            styles.inputWrapper, 
            { 
              borderColor: displayNameError ? '#f44336' : borderColor, 
              backgroundColor: inputBgColor 
            }
          ]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="Enter display name (max 50 chars)" 
              value={formData.merchantDisplayNameEn} 
              onChangeText={handleDisplayNameChange}
              maxLength={50}
            />
            {formData.merchantDisplayNameEn?.length > 0 && (
              <Text style={[styles.characterCount, { color: displayNameError ? '#f44336' : textSecondaryColor }]}>
                {formData.merchantDisplayNameEn.length}/50
              </Text>
            )}
          </View>
        </Pressable>
        {displayNameError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{displayNameError}</Text>
          </View>
        ) : (
          <Text style={[styles.hintText, { color: textSecondaryColor }]}>
            Maximum 50 characters allowed
          </Text>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Merchant Display Name (Bangla)</Text>
        <Pressable style={styles.inputPressable}>
          <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="ব্যবসার নাম বাংলায়" 
              value={formData.merchantDisplayNameBn} 
              onChangeText={v => {
                console.log(`📝 Display Name (Bangla) changed: ${v}`);
                updateForm('merchantDisplayNameBn', v);
              }} 
              maxLength={50}
            />
            {formData.merchantDisplayNameBn?.length > 0 && (
              <Text style={[styles.characterCount, { color: textSecondaryColor }]}>
                {formData.merchantDisplayNameBn.length}/50
              </Text>
            )}
          </View>
        </Pressable>
        <Text style={[styles.hintText, { color: textSecondaryColor }]}>
          Maximum 50 characters allowed
        </Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Type of Organization *</Text>
        <Pressable 
          onPress={() => {
            console.log('📋 Opening Organization Type dropdown');
            showGenericDropdown(organizationTypes, 'organizationType');
          }} 
          style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.organizationType ? textColor : textSecondaryColor }]}>
            {formData.organizationType || 'Select Organization Type'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Trade License No. *</Text>
        <Pressable style={styles.inputPressable}>
          <View style={[
            styles.inputWrapper, 
            { 
              borderColor: tradeLicenseError ? '#f44336' : borderColor, 
              backgroundColor: inputBgColor 
            }
          ]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="e.g., DNCC-2025-12345" 
              value={formData.tradeLicenseNo} 
              onChangeText={handleTradeLicenseChange}
              maxLength={50}
              autoCapitalize="characters"
            />
            {formData.tradeLicenseNo?.length > 0 && (
              <Text style={[styles.characterCount, { color: tradeLicenseError ? '#f44336' : textSecondaryColor }]}>
                {formData.tradeLicenseNo.length}/50
              </Text>
            )}
          </View>
        </Pressable>
        {tradeLicenseError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{tradeLicenseError}</Text>
          </View>
        ) : (
          <View style={styles.hintContainer}>
            <Text style={[styles.hintText, { color: textSecondaryColor }]}>
              Format: Letters, numbers, / or - only (no spaces)
            </Text>
            <Text style={[styles.hintTextSmall, { color: textSecondaryColor }]}>
              Examples: DNCC-2025-12345, TL/DSCC/2024/9988, TRADE-998877
            </Text>
          </View>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Trade License Issuer</Text>
        <Pressable style={styles.inputPressable}>
          <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="Enter issuing authority (e.g., DNCC, DSCC)" 
              value={formData.tradeLicenseIssuer} 
              onChangeText={v => {
                console.log(`📝 Trade License Issuer changed: ${v}`);
                updateForm('tradeLicenseIssuer', v);
              }} 
            />
          </View>
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>
          Trade License Expiry Date {formData.tradeLicenseExpiryDate && !isFutureDate(formData.tradeLicenseExpiryDate) ? '*' : ''}
        </Text>
        <Pressable 
          onPress={() => handleDatePress('tradeLicenseExpiryDate')}
          style={({ pressed }) => [
            styles.inputWrapper, 
            { 
              borderColor: tradeLicenseExpiryError ? '#f44336' : borderColor, 
              backgroundColor: inputBgColor,
              justifyContent: 'space-between',
              opacity: pressed ? 0.8 : 1
            }
          ]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Ionicons name="calendar-outline" size={20} color={tradeLicenseExpiryError ? '#f44336' : primaryColor} style={styles.inputIcon} />
            <Text style={[
              styles.input, 
              { 
                color: formData.tradeLicenseExpiryDate 
                  ? (isFutureDate(formData.tradeLicenseExpiryDate) ? textColor : '#f44336')
                  : textSecondaryColor, 
                flex: 1 
              }
            ]}>
              {getExpiryDateDisplayText()}
            </Text>
          </View>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
        {tradeLicenseExpiryError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{tradeLicenseExpiryError}</Text>
          </View>
        ) : (
          <View style={styles.hintContainer}>
            <Text style={[styles.hintText, { color: textSecondaryColor }]}>
              {formData.tradeLicenseExpiryDate && !isFutureDate(formData.tradeLicenseExpiryDate) 
                ? '⚠️ Expired date detected' 
                : 'Select a future expiry date (optional but recommended)'}
            </Text>
            <Text style={[styles.hintTextSmall, { color: textSecondaryColor }]}>
              {formData.tradeLicenseExpiryDate && !isFutureDate(formData.tradeLicenseExpiryDate)
                ? 'Please select a date that is in the future'
                : 'License must be valid (future date)'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>
          Organization TIN 
          <Text style={[styles.optionalBadge, { color: textSecondaryColor }]}> (Optional)</Text>
        </Text>
        <Pressable style={styles.inputPressable}>
          <View style={[
            styles.inputWrapper, 
            { 
              borderColor: organizationTinError ? '#f44336' : borderColor, 
              backgroundColor: inputBgColor 
            }
          ]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="12-digit TIN number" 
              keyboardType="numeric"
              value={formData.organizationTin} 
              onChangeText={handleOrganizationTinChange}
              maxLength={12}
            />
            {formData.organizationTin?.length > 0 && (
              <Text style={[styles.characterCount, { color: organizationTinError ? '#f44336' : textSecondaryColor }]}>
                {formData.organizationTin.length}/12
              </Text>
            )}
          </View>
        </Pressable>
        {organizationTinError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{organizationTinError}</Text>
          </View>
        ) : (
          <View style={styles.hintContainer}>
            <Text style={[styles.hintText, { color: textSecondaryColor }]}>
              Exactly 12 numeric digits (e.g., 123456789012)
            </Text>
            {formData.organizationTin?.length === 12 && !organizationTinError && (
              <View style={styles.validContainer}>
                <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                <Text style={[styles.validText, { color: '#10B981' }]}>Valid TIN format</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>
          VAT Registration No. / BIN
          <Text style={[styles.optionalBadge, { color: textSecondaryColor }]}> (Optional)</Text>
        </Text>
        <Pressable style={styles.inputPressable}>
          <View style={[
            styles.inputWrapper, 
            { 
              borderColor: vatRegistrationError ? '#f44336' : borderColor, 
              backgroundColor: inputBgColor 
            }
          ]}>
            <TextInput 
              style={[styles.input, { color: textColor }]} 
              placeholderTextColor={textSecondaryColor} 
              placeholder="13-digit VAT/BIN number" 
              keyboardType="numeric"
              value={formData.vatRegistrationNo} 
              onChangeText={handleVatRegistrationChange}
              maxLength={13}
            />
            {formData.vatRegistrationNo?.length > 0 && (
              <Text style={[styles.characterCount, { color: vatRegistrationError ? '#f44336' : textSecondaryColor }]}>
                {formData.vatRegistrationNo.length}/13
              </Text>
            )}
          </View>
        </Pressable>
        {vatRegistrationError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={[styles.errorText, { color: '#f44336' }]}>{vatRegistrationError}</Text>
          </View>
        ) : (
          <View style={styles.hintContainer}>
            <Text style={[styles.hintText, { color: textSecondaryColor }]}>
              Exactly 13 numeric digits (e.g., 1234567890123)
            </Text>
            {formData.vatRegistrationNo?.length === 13 && !vatRegistrationError && (
              <View style={styles.validContainer}>
                <Ionicons name="checkmark-circle" size={12} color="#10B981" />
                <Text style={[styles.validText, { color: '#10B981' }]}>Valid VAT/BIN format</Text>
              </View>
            )}
          </View>
        )}
      </View>

      <View style={styles.inputGroup}>
  <Text style={[styles.label, { color: textColor }]}>Type of Business (Details) *</Text>
  <View style={[styles.textAreaWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
    <TextInput 
      style={[styles.textAreaInput, { color: textColor }]} 
      placeholderTextColor={textSecondaryColor} 
      placeholder="Describe business type in detail" 
      multiline 
      numberOfLines={6} 
      textAlignVertical="top" 
      value={formData.businessTypeDetails} 
      onChangeText={v => {
        console.log(`📝 Business Type Details changed: ${v.substring(0, 50)}...`);
        updateForm('businessTypeDetails', v);
      }} 
      maxLength={500}
      returnKeyType="done"
      blurOnSubmit={true}
    />
    {formData.businessTypeDetails?.length > 0 && (
      <Text style={[styles.characterCountTextArea, { color: textSecondaryColor }]}>
        {formData.businessTypeDetails.length}/500
      </Text>
    )}
  </View>
  <Text style={[styles.hintText, { color: textSecondaryColor }]}>
    Maximum 500 characters allowed
  </Text>
</View>
    </View>
  );
}

const styles = StyleSheet.create({
  formSection: { 
    marginBottom: 24 
  },
  formSectionTitle: { 
    fontSize: 18, 
    fontWeight: '700', 
    marginBottom: 16, 
    paddingBottom: 8, 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0' 
  },
  inputGroup: { 
    marginBottom: 16 
  },
  label: { 
    fontSize: 14, 
    fontWeight: '600', 
    marginBottom: 8,
    marginLeft: 4 
  },
  optionalBadge: {
    fontSize: 12,
    fontWeight: '400',
  },
  inputPressable: {
    width: '100%',
  },
  textAreaPressable: {
    width: '100%',
  },
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1.5, 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    height: 56 
  },
  inputIcon: { 
    marginRight: 12 
  },
  input: { 
    flex: 1, 
    fontSize: 15, 
    paddingVertical: 0,
    fontWeight: '500'
  },
  characterCount: {
    fontSize: 11,
    marginLeft: 8,
  },
  characterCountTextArea: {
    fontSize: 11,
    position: 'absolute',
    bottom: 8,
    right: 12,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
  },
  errorText: {
    fontSize: 12,
    fontWeight: '500',
  },
  hintContainer: {
    marginTop: 6,
  },
  hintText: {
    fontSize: 11,
    marginLeft: 4,
    marginBottom: 2,
  },
  hintTextSmall: {
    fontSize: 10,
    marginLeft: 4,
    opacity: 0.8,
  },
  validContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
    marginTop: 4,
    gap: 4,
  },
  validText: {
    fontSize: 11,
    fontWeight: '500',
  },
  textAreaWrapper: { 
  borderWidth: 1.5, 
  borderRadius: 14, 
  paddingHorizontal: 16, 
  paddingVertical: 12, 
  minHeight: 150,  // Increased from 120
  position: 'relative',
},
textAreaInput: { 
  fontSize: 15, 
  textAlignVertical: 'top', 
  minHeight: 120,  // Increased from 100
  fontWeight: '500',
  paddingBottom: 25,  // Space for character count
},
  dropdownWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    borderWidth: 1.5, 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    height: 56 
  },
  dropdownText: { 
    fontSize: 15, 
    flex: 1,
    fontWeight: '500'
  },
});