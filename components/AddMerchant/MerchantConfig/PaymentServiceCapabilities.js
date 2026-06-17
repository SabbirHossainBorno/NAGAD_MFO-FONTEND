//components/AddMerchant/MerchantConfig/PaymentServiceCapabilities.js
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { paymentServicesList } from '../../../constants/MerchantConstants';

export default function PaymentServiceCapabilities({ selectedServices, setSelectedServices, primaryColor, textColor, borderColor }) {
  const toggleService = (service) => {
    if (selectedServices.includes(service)) {
      setSelectedServices(selectedServices.filter(s => s !== service));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: textColor }]}>Select Capabilities</Text>
      <View style={styles.gridContainer}>
        {paymentServicesList.map((service) => (
          <TouchableOpacity
            key={service}
            style={[
              styles.serviceItem,
              { borderColor: borderColor },
              selectedServices.includes(service) && { backgroundColor: primaryColor + '20', borderColor: primaryColor }
            ]}
            onPress={() => toggleService(service)}
          >
            <View style={styles.checkbox}>
              {selectedServices.includes(service) ? (
                <Ionicons name="checkbox" size={20} color={primaryColor} />
              ) : (
                <Ionicons name="square-outline" size={20} color={borderColor} />
              )}
            </View>
            <Text style={[styles.serviceText, { color: textColor }]}>{service}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  title: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  serviceItem: { flexDirection: 'row', alignItems: 'center', width: '50%', paddingVertical: 8, paddingRight: 8, borderBottomWidth: 0.5 },
  checkbox: { width: 24, alignItems: 'center' },
  serviceText: { fontSize: 13, marginLeft: 4, flex: 1 },
});