// components/AddMerchant/MerchantConfig/QRMerchantPayDetails.js
import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { businessCategories, categoryCodesList } from '../../../constants/MerchantConstants';

export default function QRMerchantPayDetails({ 
  formData, updateForm, showGenericDropdown,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  return (
    <View style={styles.container}>
      {/* Section Header with Divider */}
      <View style={styles.sectionHeaderContainer}>
        <Text style={[styles.sectionTitle, { color: primaryColor }]}>QR/Merchant Pay Additional Info</Text>
        <View style={[styles.sectionDivider, { backgroundColor: borderColor }]} />
      </View>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Merchant Business Category *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(businessCategories, 'merchantBusinessCategory')}
          style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.merchantBusinessCategory ? textColor : textSecondaryColor }]}>
            {formData.merchantBusinessCategory || 'Select Business Category'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Category Code *</Text>
        <Pressable 
          onPress={() => showGenericDropdown(categoryCodesList, 'categoryCode')}
          style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
        >
          <Text style={[styles.dropdownText, { color: formData.categoryCode ? textColor : textSecondaryColor }]}>
            {formData.categoryCode || 'Select Category Code'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Shop Name *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Enter shop name" 
            value={formData.shopName} 
            onChangeText={v => updateForm('shopName', v)} 
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    marginBottom: 20, 
    marginTop: 16,
    paddingHorizontal: 4,
  },
  sectionHeaderContainer: {
    marginBottom: 20,
  },
  sectionTitle: { 
    fontSize: 16, 
    fontWeight: '700', 
    marginBottom: 8,
  },
  sectionDivider: {
    height: 2,
    width: '100%',
    borderRadius: 1,
    opacity: 0.5,
  },
  inputGroup: { 
    marginBottom: 16 
  },
  label: { 
    fontSize: 14, 
    fontWeight: '600', 
    marginBottom: 8,
    marginLeft: 4,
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
    fontWeight: '500',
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
    paddingVertical: 0,
    fontWeight: '500',
  },
});