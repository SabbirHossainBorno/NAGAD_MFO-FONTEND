// components/AddMerchant/MainSteps/Step9_PermanentAddress.js
import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { divisionDistrictMap, districtThanaMap } from '../../../constants/MerchantConstants';

export default function Step9_PermanentAddress({ 
  formData, updateForm, showGenericDropdown,
  textColor, textSecondaryColor, borderColor, inputBgColor, primaryColor
}) {
  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Permanent Address</Text>
      
      <Pressable 
        style={styles.checkboxWrapper} 
        onPress={() => { 
          const val = !formData.sameAsPresentAddress; 
          updateForm('sameAsPresentAddress', val); 
          if (val) { 
            updateForm('permanentAddress', formData.presentAddress); 
            updateForm('permanentDivision', formData.presentDivision); 
            updateForm('permanentDistrict', formData.presentDistrict); 
            updateForm('permanentThana', formData.presentThana); 
            updateForm('permanentPostCode', formData.presentPostCode); 
          } 
        }}
      >
        <Ionicons name={formData.sameAsPresentAddress ? "checkbox" : "square-outline"} size={22} color={primaryColor} />
        <Text style={[styles.checkboxText, { color: textColor }]}>Same As Present Address</Text>
      </Pressable>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Permanent Address *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Enter permanent address" 
            multiline 
            value={formData.permanentAddress} 
            onChangeText={v => updateForm('permanentAddress', v)} 
            editable={!formData.sameAsPresentAddress} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Division *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(Object.keys(divisionDistrictMap), 'permanentDivision')} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]} 
          disabled={formData.sameAsPresentAddress}
        >
          <Text style={[styles.dropdownText, { color: formData.permanentDivision ? textColor : textSecondaryColor }]}>
            {formData.permanentDivision || 'Select Division'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>District/City *</Text>
        <Pressable 
          onPress={() => { 
            if (formData.permanentDivision) {
              showGenericDropdown(divisionDistrictMap[formData.permanentDivision] || [], 'permanentDistrict');
            } else {
              Alert.alert('Error', 'Please select division first');
            }
          }} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]} 
          disabled={formData.sameAsPresentAddress}
        >
          <Text style={[styles.dropdownText, { color: formData.permanentDistrict ? textColor : textSecondaryColor }]}>
            {formData.permanentDistrict || 'Select District'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Thana/Upazila *</Text>
        <Pressable 
          onPress={() => {
            if (formData.permanentDistrict) {
              const thanas = districtThanaMap[formData.permanentDistrict] || [];
              if (thanas.length > 0) {
                showGenericDropdown(thanas, 'permanentThana');
              } else {
                Alert.alert('Info', 'No thana list available. Please enter manually.');
              }
            } else {
              Alert.alert('Error', 'Please select district first');
            }
          }}
          style={[styles.dropdownWrapper, { borderColor: borderColor }]} 
          disabled={formData.sameAsPresentAddress}
        >
          <Text style={[styles.dropdownText, { color: formData.permanentThana ? textColor : textSecondaryColor }]}>
            {formData.permanentThana || 'Select Thana/Upazila'}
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
            value={formData.permanentPostCode} 
            onChangeText={v => updateForm('permanentPostCode', v)} 
            editable={!formData.sameAsPresentAddress} 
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