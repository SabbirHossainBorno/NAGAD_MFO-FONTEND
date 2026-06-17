// components/AddMerchant/MainSteps/Step2_RegisteredAddress.js
import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { divisionDistrictMap, districtThanaMap } from '../../../constants/MerchantConstants';

export default function Step2_RegisteredAddress({ 
  formData, updateForm, showGenericDropdown,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Registered Address</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Address *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Enter address" 
            multiline 
            value={formData.registeredAddress} 
            onChangeText={v => updateForm('registeredAddress', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Division *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(Object.keys(divisionDistrictMap), 'registeredDivision')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.registeredDivision ? textColor : textSecondaryColor }]}>
            {formData.registeredDivision || 'Select Division'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>District/City *</Text>
        <Pressable 
          onPress={() => { 
            if (formData.registeredDivision) {
              showGenericDropdown(divisionDistrictMap[formData.registeredDivision] || [], 'registeredDistrict');
            } else {
              Alert.alert('Error', 'Please select division first');
            }
          }} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.registeredDistrict ? textColor : textSecondaryColor }]}>
            {formData.registeredDistrict || 'Select District'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Thana/Upazila *</Text>
        <Pressable 
          onPress={() => {
            if (formData.registeredDistrict) {
              const thanas = districtThanaMap[formData.registeredDistrict] || [];
              if (thanas.length > 0) {
                showGenericDropdown(thanas, 'registeredThana');
              } else {
                Alert.alert('Info', 'No thana list available. Please enter manually.');
              }
            } else {
              Alert.alert('Error', 'Please select district first');
            }
          }}
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.registeredThana ? textColor : textSecondaryColor }]}>
            {formData.registeredThana || 'Select Thana/Upazila'}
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
            value={formData.registeredPostCode} 
            onChangeText={v => updateForm('registeredPostCode', v)} 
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
});