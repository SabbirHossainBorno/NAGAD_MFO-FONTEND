// components/AddMerchant/MainSteps/Step10_Identification.js
import React, { useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { idTypeOptions } from '../../../constants/MerchantConstants';

export default function Step10_Identification({ 
  formData, updateForm, showGenericDropdown,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  // Auto-select National ID and set NID number on component mount
  useEffect(() => {
    if (formData.nidNumber && !formData.idType) {
      updateForm('idType', 'National ID');
    }
    if (formData.nidNumber && !formData.idNumber) {
      updateForm('idNumber', formData.nidNumber);
    }
  }, []);

  const isNationalId = formData.idType === 'National ID';

  // Handle TIN input - allow only numbers
  const handleTINChange = (text) => {
    const numbersOnly = text.replace(/[^0-9]/g, '');
    updateForm('tinNumber', numbersOnly);
  };

  // Handle ID Number input based on type
  const handleIDNumberChange = (text) => {
    if (isNationalId) return; // Can't edit if auto-filled from NID
    
    // For National ID (if manually entered), allow only numbers
    if (formData.idType === 'National ID') {
      const numbersOnly = text.replace(/[^0-9]/g, '');
      updateForm('idNumber', numbersOnly);
    } else {
      // For other ID types (Passport, etc.), allow alphanumeric
      updateForm('idNumber', text);
    }
  };

  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Identification Info.</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>ID Type *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(idTypeOptions, 'idType')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.idType ? textColor : textSecondaryColor }]}>
            {formData.idType || 'Select ID Type'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>ID Number *</Text>
        <View style={[
          styles.inputWrapper, 
          { 
            borderColor: isNationalId && formData.idNumber ? '#22c55e' : borderColor, 
            backgroundColor: isNationalId ? '#22c55e10' : inputBgColor 
          }
        ]}>
          {isNationalId && (
            <Ionicons name="card-outline" size={20} color="#22c55e" style={styles.inputIcon} />
          )}
          <TextInput 
            style={[styles.input, { color: isNationalId ? '#22c55e' : textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="ID number" 
            value={formData.idNumber} 
            onChangeText={handleIDNumberChange}
            editable={!isNationalId}
            keyboardType={formData.idType === 'National ID' ? 'numeric' : 'default'}
          />
          {isNationalId && formData.idNumber && (
            <Ionicons name="checkmark-circle" size={20} color="#22c55e" />
          )}
        </View>
        {isNationalId && formData.idNumber && (
          <View style={styles.autoFillContainer}>
            <Ionicons name="information-circle" size={14} color="#22c55e" />
            <Text style={[styles.autoFillHint, { color: '#22c55e' }]}>
              Auto-filled from NID verification
            </Text>
          </View>
        )}
      </View>

      {/* Validity Date - Hidden for National ID */}
      {!isNationalId && (
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Validity Date</Text>
          <Pressable 
            onPress={() => {}} 
            style={[styles.inputWrapper, { borderColor: borderColor, justifyContent: 'space-between' }]}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
              <Ionicons name="calendar-outline" size={20} color={primaryColor} style={styles.inputIcon} />
              <Text style={[styles.input, { color: formData.idValidityDate ? textColor : textSecondaryColor, flex: 1 }]}>
                {formData.idValidityDate || 'YYYY-MM-DD'}
              </Text>
            </View>
            <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
          </Pressable>
        </View>
      )}

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>TIN (Personal)</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <Ionicons name="document-text-outline" size={20} color={primaryColor} style={styles.inputIcon} />
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="TIN number (e.g., 123456789)" 
            value={formData.tinNumber} 
            onChangeText={handleTINChange}
            keyboardType="numeric"
          />
          {formData.tinNumber && formData.tinNumber.length > 0 && (
            <Ionicons name="checkmark-circle" size={18} color="#22c55e" />
          )}
        </View>
        <Text style={[styles.hintText, { color: textSecondaryColor }]}>
          Enter only numbers (e.g., 123456789012)
        </Text>
      </View>

      {/* Info Card */}
      <View style={[styles.infoCard, { backgroundColor: primaryColor + '10', borderColor: primaryColor + '30' }]}>
        <Ionicons name="information-circle" size={18} color={primaryColor} />
        <Text style={[styles.infoText, { color: primaryColor }]}>
          {isNationalId 
            ? 'NID number has been auto-filled from your verified NID. For other ID types, please enter the valid ID number.'
            : 'For National ID, only numbers are allowed. For Passport or other IDs, alphanumeric characters are accepted.'}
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
  dropdownWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    borderWidth: 1, 
    borderRadius: 12, 
    paddingHorizontal: 14, 
    height: 52 
  },
  dropdownText: { fontSize: 15, flex: 1 },
  
  autoFillContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
    marginLeft: 4,
  },
  autoFillHint: { 
    fontSize: 11, 
    fontStyle: 'italic',
  },
  
  hintText: {
    fontSize: 11,
    marginTop: 6,
    marginLeft: 4,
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