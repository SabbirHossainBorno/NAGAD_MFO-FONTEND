//components/AddMerchant/MerchantConfig/WalletServices.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function WalletServices({ primaryColor, textColor }) {
  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: primaryColor }]}>Wallet Services</Text>
      <View style={styles.serviceContainer}>
        <Text style={[styles.serviceText, { color: textColor }]}>• B2M through DSO</Text>
        <Text style={[styles.serviceText, { color: textColor }]}>• Uddokta Cash In</Text>
        <Text style={[styles.serviceText, { color: textColor }]}>• M2M Recharge</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  serviceContainer: { paddingLeft: 8 },
  serviceText: { fontSize: 14, marginBottom: 6 },
});