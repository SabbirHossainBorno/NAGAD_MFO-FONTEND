// components/AddMerchant/MainSteps/Step8_PresentAddress.js
import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { divisionDistrictMap, districtThanaMap } from '../../../constants/MerchantConstants';

export default function Step8_PresentAddress({ 
  formData, updateForm, showGenericDropdown,
  textColor, textSecondaryColor, borderColor, inputBgColor, primaryColor
}) {
  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Present Address</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Present Address *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Enter address" 
            multiline 
            value={formData.presentAddress} 
            onChangeText={v => updateForm('presentAddress', v)} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Division *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(Object.keys(divisionDistrictMap), 'presentDivision')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.presentDivision ? textColor : textSecondaryColor }]}>
            {formData.presentDivision || 'Select Division'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>District/City *</Text>
        <Pressable 
          onPress={() => { 
            if (formData.presentDivision) {
              showGenericDropdown(divisionDistrictMap[formData.presentDivision] || [], 'presentDistrict');
            } else {
              Alert.alert('Error', 'Please select division first');
            }
          }} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.presentDistrict ? textColor : textSecondaryColor }]}>
            {formData.presentDistrict || 'Select District'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Thana/Upazila *</Text>
        <Pressable 
          onPress={() => {
            if (formData.presentDistrict) {
              const thanas = districtThanaMap[formData.presentDistrict] || [];
              if (thanas.length > 0) {
                showGenericDropdown(thanas, 'presentThana');
              } else {
                Alert.alert('Info', 'No thana list available. Please enter manually.');
              }
            } else {
              Alert.alert('Error', 'Please select district first');
            }
          }}
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.presentThana ? textColor : textSecondaryColor }]}>
            {formData.presentThana || 'Select Thana/Upazila'}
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
            value={formData.presentPostCode} 
            onChangeText={v => updateForm('presentPostCode', v)} 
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