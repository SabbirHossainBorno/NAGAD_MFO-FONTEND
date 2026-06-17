//components/AddMerchant/MerchantConfig/SettlementServiceCapabilities.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { settlementServicesList } from '../../../constants/MerchantConstants';

export default function SettlementServiceCapabilities({ 
  selectedSettlements, setSelectedSettlements, onBankSettlementSelect,
  primaryColor, textColor, borderColor 
}) {
  const toggleSettlement = (service) => {
    if (selectedSettlements.includes(service)) {
      setSelectedSettlements(selectedSettlements.filter(s => s !== service));
      if (service === 'Bank Settlement') onBankSettlementSelect(false);
    } else {
      setSelectedSettlements([...selectedSettlements, service]);
      if (service === 'Bank Settlement') onBankSettlementSelect(true);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: textColor }]}>Select Capabilities</Text>
      {settlementServicesList.map((service) => (
        <TouchableOpacity
          key={service}
          style={[styles.serviceItem, { borderBottomColor: borderColor }]}
          onPress={() => toggleSettlement(service)}
        >
          <View style={styles.checkbox}>
            {selectedSettlements.includes(service) ? (
              <Ionicons name="checkbox" size={20} color={primaryColor} />
            ) : (
              <Ionicons name="square-outline" size={20} color={borderColor} />
            )}
          </View>
          <Text style={[styles.serviceText, { color: textColor }]}>{service}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  serviceItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 0.5 },
  checkbox: { width: 30, alignItems: 'center' },
  serviceText: { fontSize: 14, marginLeft: 8 },
});