// components/AddMerchant/MerchantConfig/BankSettlementDetails.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { settlementPeriods, hourOptions } from '../../../constants/MerchantConstants';

// Generate minute options at 15-minute intervals
const generateMinuteOptions = () => {
  const minutes = [];
  for (let i = 0; i < 60; i += 15) {
    const minuteStr = i.toString().padStart(2, '0');
    minutes.push(minuteStr);
  }
  return minutes;
};

const minuteOptions = generateMinuteOptions();

export default function BankSettlementDetails({ 
  formData, updateForm, bankAccounts, showGenericDropdown,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor,
  initialShowAutoSettlement = false
}) {
  // Initialize state directly from props without useEffect
  const [showAutoSettlement, setShowAutoSettlement] = useState(
    formData.showAutoSettlement !== undefined ? formData.showAutoSettlement : initialShowAutoSettlement
  );
  const [rateError, setRateError] = useState('');

  // Only sync to parent when user actually toggles the switch (not on every render)
  const handleToggleAutoSettlement = (value) => {
    setShowAutoSettlement(value);
    updateForm('showAutoSettlement', value);
  };

  const validateSettlementRate = (value) => {
    let cleaned = value.replace(/[^0-9.]/g, '');
    const decimalCount = (cleaned.match(/\./g) || []).length;
    if (decimalCount > 1) {
      cleaned = cleaned.slice(0, cleaned.lastIndexOf('.'));
    }
    if (cleaned.includes('.')) {
      const parts = cleaned.split('.');
      if (parts[1] && parts[1].length > 2) {
        cleaned = parts[0] + '.' + parts[1].slice(0, 2);
      }
    }
    const numValue = parseFloat(cleaned);
    if (numValue > 2) {
      cleaned = '2';
      setRateError('Settlement rate cannot exceed 2%');
    } else if (numValue < 0) {
      cleaned = '0';
      setRateError('Settlement rate cannot be negative');
    } else {
      setRateError('');
    }
    updateForm('settlementRate', cleaned);
  };

  const handleRateBlur = () => {
    if (formData.settlementRate && formData.settlementRate !== '') {
      const numValue = parseFloat(formData.settlementRate);
      if (isNaN(numValue)) {
        setRateError('Please enter a valid number');
        updateForm('settlementRate', '');
      } else if (numValue < 0) {
        setRateError('Settlement rate cannot be negative');
        updateForm('settlementRate', '0');
      } else if (numValue > 2) {
        setRateError('Settlement rate cannot exceed 2%');
        updateForm('settlementRate', '2');
      } else {
        setRateError('');
      }
    }
  };

  const handleRangeChange = (v) => {
    let cleaned = v.replace(/[^0-9]/g, '');
    if (cleaned !== '') {
      const num = parseInt(cleaned);
      if (num > 999) cleaned = '999';
      if (num < 1 && cleaned !== '') cleaned = '1';
    }
    updateForm('settlementRange', cleaned);
  };

  // Format display for minute options
  const getMinuteDisplay = (minute) => {
    if (!minute) return 'Select Minute';
    return `${minute}:00`;
  };

  return (
    <View style={styles.container}>
      {/* Settlement Rate */}
      <View style={styles.rateContainer}>
        <Text style={[styles.label, { color: textColor }]}>Settlement Rate *</Text>
        <View style={[
          styles.rateInputWrapper, 
          { borderColor: rateError ? '#f44336' : borderColor, backgroundColor: inputBgColor }
        ]}>
          <TextInput 
            style={[styles.rateInput, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Enter charge (0% - 2%)" 
            keyboardType="decimal-pad"
            value={formData.settlementRate} 
            onChangeText={validateSettlementRate}
            onBlur={handleRateBlur}
            maxLength={5}
          />
          <Text style={[styles.rateUnit, { color: textSecondaryColor }]}>%</Text>
        </View>
        {rateError ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle" size={14} color="#f44336" />
            <Text style={styles.errorText}>{rateError}</Text>
          </View>
        ) : (
          <Text style={[styles.hintText, { color: textSecondaryColor }]}>
            Enter settlement rate between 0% and 2%
          </Text>
        )}
      </View>

      {/* Auto Settlement Switch */}
      <View style={styles.autoSettlementContainer}>
        <Text style={[styles.label, { color: textColor }]}>Auto Settlement</Text>
        <Switch
          value={showAutoSettlement}
          onValueChange={handleToggleAutoSettlement}
          trackColor={{ false: borderColor, true: primaryColor }}
          thumbColor={showAutoSettlement ? '#fff' : '#f4f3f4'}
        />
      </View>

      {/* Auto Settlement Details */}
      {showAutoSettlement && (
        <View style={styles.autoSettlementDetails}>
          <Text style={[styles.subTitle, { color: primaryColor }]}>Auto Settlement Information</Text>
          
          {/* Period */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Period *</Text>
            <Pressable 
              onPress={() => showGenericDropdown(settlementPeriods, 'settlementPeriod')}
              style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
            >
              <Text style={[styles.dropdownText, { color: formData.settlementPeriod ? textColor : textSecondaryColor }]}>
                {formData.settlementPeriod || 'Select Period'}
              </Text>
              <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
            </Pressable>
          </View>

          {/* Range (conditional) */}
          {formData.settlementPeriod === 'Manual' && (
            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: textColor }]}>Range *</Text>
              <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
                <TextInput 
                  style={[styles.input, { color: textColor }]} 
                  placeholderTextColor={textSecondaryColor} 
                  placeholder="1-999" 
                  keyboardType="numeric"
                  value={formData.settlementRange} 
                  onChangeText={handleRangeChange}
                />
              </View>
              <Text style={[styles.hintText, { color: textSecondaryColor }]}>
                Enter range between 1 and 999
              </Text>
            </View>
          )}

          {/* Hour & Minute Row with 15-minute intervals */}
          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <Text style={[styles.label, { color: textColor }]}>Hour *</Text>
              <Pressable 
                onPress={() => showGenericDropdown(hourOptions, 'settlementHour')}
                style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
              >
                <Text style={[styles.dropdownText, { color: formData.settlementHour ? textColor : textSecondaryColor }]}>
                  {formData.settlementHour ? `${formData.settlementHour}:00` : 'Select Hour'}
                </Text>
                <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
              </Pressable>
            </View>
            <View style={styles.spacer} />
            <View style={styles.halfWidth}>
              <Text style={[styles.label, { color: textColor }]}>Minute *</Text>
              <Pressable 
                onPress={() => showGenericDropdown(minuteOptions, 'settlementMinute')}
                style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
              >
                <Text style={[styles.dropdownText, { color: formData.settlementMinute ? textColor : textSecondaryColor }]}>
                  {getMinuteDisplay(formData.settlementMinute)}
                </Text>
                <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
              </Pressable>
            </View>
          </View>

          {/* Minute interval info text */}
          <Text style={[styles.intervalHint, { color: textSecondaryColor }]}>
            Minutes available at 00, 15, 30, 45 (15-minute intervals)
          </Text>

          {/* Auto Settlement Bank */}
          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: textColor }]}>Auto Settlement Bank *</Text>
            <Pressable 
              onPress={() => {
                if (bankAccounts.length === 0) {
                  Alert.alert('No Banks', 'Please add a bank account first in Bank Information step');
                  return;
                }
                showGenericDropdown(bankAccounts.map(b => `${b.bankName} - ${b.accountNo}`), 'autoSettlementBank');
              }}
              style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
            >
              <Text style={[styles.dropdownText, { color: formData.autoSettlementBank ? textColor : textSecondaryColor }]}>
                {formData.autoSettlementBank || (bankAccounts.length === 0 ? 'No banks available' : 'Select Bank')}
              </Text>
              <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
            </Pressable>
            {bankAccounts.length === 0 && (
              <Text style={[styles.warningText, { color: '#f44336' }]}>
                Please add a bank account in Bank Information step
              </Text>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    marginBottom: 20, 
    marginTop: 16, 
    padding: 16, 
    borderWidth: 1, 
    borderRadius: 16, 
    borderColor: '#e0e0e0' 
  },
  rateContainer: { 
    marginBottom: 20 
  },
  rateInputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1.5, 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    height: 56 
  },
  rateInput: { 
    flex: 1, 
    fontSize: 16, 
    paddingVertical: 0, 
    fontWeight: '500' 
  },
  rateUnit: { 
    fontSize: 16, 
    marginLeft: 8, 
    fontWeight: '600' 
  },
  
  autoSettlementContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 10, 
    paddingHorizontal: 4 
  },
  autoSettlementDetails: { 
    paddingTop: 20, 
    borderTopWidth: 1, 
    borderTopColor: '#e0e0e0' 
  },
  subTitle: { 
    fontSize: 16, 
    fontWeight: '700', 
    marginBottom: 20 
  },
  
  inputGroup: { 
    marginBottom: 20 
  },
  label: { 
    fontSize: 14, 
    fontWeight: '600', 
    marginBottom: 8, 
    marginLeft: 4 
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
  
  inputWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    borderWidth: 1.5, 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    height: 56 
  },
  input: { 
    flex: 1, 
    fontSize: 15, 
    paddingVertical: 0 
  },
  
  rowContainer: { 
    flexDirection: 'row', 
    alignItems: 'flex-start', 
    marginBottom: 20 
  },
  halfWidth: { 
    flex: 1 
  },
  spacer: { 
    width: 16 
  },
  
  intervalHint: {
    fontSize: 11,
    marginTop: -12,
    marginBottom: 20,
    marginLeft: 4,
    fontStyle: 'italic',
  },
  
  errorContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 8, 
    gap: 6 
  },
  errorText: { 
    color: '#f44336', 
    fontSize: 12, 
    fontWeight: '500' 
  },
  hintText: { 
    fontSize: 11, 
    marginTop: 6, 
    marginLeft: 4 
  },
  warningText: { 
    fontSize: 11, 
    marginTop: 6, 
    color: '#f44336', 
    marginLeft: 4 
  },
});