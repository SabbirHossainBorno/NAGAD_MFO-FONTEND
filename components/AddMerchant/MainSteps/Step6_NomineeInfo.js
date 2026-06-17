//components/AddMerchant/MainSteps/Step6_NomineeInfo.js
import React from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function Step6_NomineeInfo({ 
  nominees, setNominees, currentNominee, setCurrentNominee,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  const addNominee = () => {
    if (currentNominee.name) {
      setNominees([...nominees, { ...currentNominee, id: Date.now().toString() }]);
      setCurrentNominee({ name: '', address: '', relation: '', percentage: '' });
      Alert.alert('Success', 'Nominee added successfully!');
    } else {
      Alert.alert('Error', 'Please fill Nominee Name');
    }
  };

  const removeNominee = (id) => {
    setNominees(nominees.filter(nom => nom.id !== id));
  };

  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Nominee Info</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Nominee Name</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Nominee name" 
            value={currentNominee.name} 
            onChangeText={v => setCurrentNominee({ ...currentNominee, name: v })} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Percentage Reserved</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Percentage (%)" 
            keyboardType="numeric"
            value={currentNominee.percentage} 
            onChangeText={v => setCurrentNominee({ ...currentNominee, percentage: v })} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Nominee Address</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Address" 
            multiline 
            value={currentNominee.address} 
            onChangeText={v => setCurrentNominee({ ...currentNominee, address: v })} 
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Relation with Nominee</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Relation" 
            value={currentNominee.relation} 
            onChangeText={v => setCurrentNominee({ ...currentNominee, relation: v })} 
          />
        </View>
      </View>

      <Pressable onPress={addNominee} style={[styles.addBtn, { backgroundColor: primaryColor }]}>
        <Text style={styles.addBtnText}>+ Add Nominee</Text>
      </Pressable>

      {nominees.map(nom => (
        <View key={nom.id} style={[styles.listItem, { borderColor: borderColor }]}>
          <Text style={{ color: textColor }}>{nom.name} - {nom.percentage}%</Text>
          <Pressable onPress={() => removeNominee(nom.id)}>
            <Ionicons name="trash-outline" size={20} color="#f44336" />
          </Pressable>
        </View>
      ))}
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
  addBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  addBtnText: { color: '#fff', fontWeight: '600' },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderWidth: 1, borderRadius: 8, marginTop: 8 },
});