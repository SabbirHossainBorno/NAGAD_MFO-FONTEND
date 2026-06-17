// components/AddMerchant/MainSteps/Step3_BusinessAddress.js
import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { divisionDistrictMap, districtThanaMap } from '../../../constants/MerchantConstants';

export default function Step3_BusinessAddress({ 
  formData, updateForm, showGenericDropdown,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Business Address</Text>
      
      <Pressable 
        style={styles.checkboxWrapper} 
        onPress={() => { 
          const val = !formData.sameAsRegisteredAddress; 
          updateForm('sameAsRegisteredAddress', val); 
          if (val) { 
            updateForm('officeAddress', formData.registeredAddress); 
            updateForm('officeDivision', formData.registeredDivision); 
            updateForm('officeDistrict', formData.registeredDistrict); 
            updateForm('officeThana', formData.registeredThana); 
            updateForm('officePostCode', formData.registeredPostCode); 
          } 
        }}
      >
        <Ionicons name={formData.sameAsRegisteredAddress ? "checkbox" : "square-outline"} size={22} color={primaryColor} />
        <Text style={[styles.checkboxText, { color: textColor }]}>Same As Registered Address</Text>
      </Pressable>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Office Address *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Enter office address" 
            multiline 
            value={formData.officeAddress} 
            onChangeText={v => updateForm('officeAddress', v)} 
            editable={!formData.sameAsRegisteredAddress} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Division *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(Object.keys(divisionDistrictMap), 'officeDivision')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]} 
          disabled={formData.sameAsRegisteredAddress}
        >
          <Text style={[styles.dropdownText, { color: formData.officeDivision ? textColor : textSecondaryColor }]}>
            {formData.officeDivision || 'Select Division'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>District/City *</Text>
        <Pressable 
          onPress={() => { 
            if (formData.officeDivision) {
              showGenericDropdown(divisionDistrictMap[formData.officeDivision] || [], 'officeDistrict');
            } else {
              Alert.alert('Error', 'Please select division first');
            }
          }} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]} 
          disabled={formData.sameAsRegisteredAddress}
        >
          <Text style={[styles.dropdownText, { color: formData.officeDistrict ? textColor : textSecondaryColor }]}>
            {formData.officeDistrict || 'Select District'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Thana/Upazila *</Text>
        <Pressable 
          onPress={() => {
            if (formData.officeDistrict) {
              const thanas = districtThanaMap[formData.officeDistrict] || [];
              if (thanas.length > 0) {
                showGenericDropdown(thanas, 'officeThana');
              } else {
                Alert.alert('Info', 'No thana list available. Please enter manually.');
              }
            } else {
              Alert.alert('Error', 'Please select district first');
            }
          }}
          style={[styles.dropdownWrapper, { borderColor: borderColor }]} 
          disabled={formData.sameAsRegisteredAddress}
        >
          <Text style={[styles.dropdownText, { color: formData.officeThana ? textColor : textSecondaryColor }]}>
            {formData.officeThana || 'Select Thana/Upazila'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Post Code *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Enter post code" 
            keyboardType="numeric"
            value={formData.officePostCode} 
            onChangeText={v => updateForm('officePostCode', v)} 
            editable={!formData.sameAsRegisteredAddress} 
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formSection: { marginBottom: 24 },
  formSectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, minHeight: 52 },
  input: { flex: 1, fontSize: 15, paddingVertical: 0 },
  dropdownWrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52 },
  dropdownText: { fontSize: 15, flex: 1 },
  checkboxWrapper: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  checkboxText: { fontSize: 14, fontWeight: '500' },
});