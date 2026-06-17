//components/AddMerchant/MerchantConfig/RechargeOptions.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { rechargeOptionsList } from '../../../constants/MerchantConstants';

export default function RechargeOptions({ selectedOptions, setSelectedOptions, primaryColor, textColor, borderColor }) {
  const toggleOption = (option) => {
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter(o => o !== option));
    } else {
      setSelectedOptions([...selectedOptions, option]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: textColor }]}>Select Recharge Options ( Wallet Services )</Text>
      {rechargeOptionsList.map((option) => (
        <TouchableOpacity
          key={option}
          style={[styles.optionItem, { borderBottomColor: borderColor }]}
          onPress={() => toggleOption(option)}
        >
          <View style={styles.checkbox}>
            {selectedOptions.includes(option) ? (
              <Ionicons name="checkbox" size={20} color={primaryColor} />
            ) : (
              <Ionicons name="square-outline" size={20} color={borderColor} />
            )}
          </View>
          <Text style={[styles.optionText, { color: textColor }]}>{option}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  subtitle: { fontSize: 14, marginBottom: 12 },
  optionItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5 },
  checkbox: { width: 30, alignItems: 'center' },
  optionText: { fontSize: 14, marginLeft: 8 },
});