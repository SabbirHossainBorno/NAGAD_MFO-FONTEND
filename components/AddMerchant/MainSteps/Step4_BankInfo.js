// components/AddMerchant/MainSteps/Step4_BankInfo.js
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { bankList, getBankDistricts, getBankBranches } from '../../../constants/MerchantConstants';

export default function Step4_BankInfo({ 
  bankAccounts, setBankAccounts, currentBankAccount, setCurrentBankAccount,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor, showGenericDropdown
}) {
  const [bankDistricts, setBankDistricts] = useState([]);
  const [bankBranches, setBankBranches] = useState([]);

  console.log('🔥 Step4_BankInfo rendered - currentBankAccount:', currentBankAccount);

  // Update districts when bank changes
  useEffect(() => {
    console.log('📌 useEffect triggered - bankName changed:', currentBankAccount.bankName);
    if (currentBankAccount.bankName) {
      const districts = getBankDistricts(currentBankAccount.bankName);
      console.log('🏦 Districts for bank:', districts);
      setBankDistricts(districts);
    } else {
      setBankDistricts([]);
    }
  }, [currentBankAccount.bankName]);

  // Update branches when district changes
  useEffect(() => {
    console.log('📌 useEffect triggered - district changed:', currentBankAccount.bankDistrict);
    if (currentBankAccount.bankName && currentBankAccount.bankDistrict) {
      const branches = getBankBranches(currentBankAccount.bankName, currentBankAccount.bankDistrict);
      console.log('🏦 Branches for district:', branches);
      setBankBranches(branches);
    } else {
      setBankBranches([]);
    }
  }, [currentBankAccount.bankName, currentBankAccount.bankDistrict]);

  const addBankAccount = () => {
    console.log('➕ Adding bank account:', currentBankAccount);
    if (currentBankAccount.bankName && currentBankAccount.accountNo) {
      const newAccount = { ...currentBankAccount, id: Date.now().toString() };
      setBankAccounts([...bankAccounts, newAccount]);
      setCurrentBankAccount({ bankName: '', bankDistrict: '', branchName: '', routingNo: '', accountNo: '', accountName: '' });
      Alert.alert('Success', 'Bank account added successfully!');
    } else {
      Alert.alert('Error', 'Please fill Bank Name and Account Number');
    }
  };

  const removeBankAccount = (id) => {
    console.log('🗑️ Removing bank account:', id);
    setBankAccounts(bankAccounts.filter(acc => acc.id !== id));
  };

  const handleBankSelect = (selected) => {
    console.log('🏦 Bank selected:', selected);
    setCurrentBankAccount(prev => {
      console.log('📝 Previous state:', prev);
      const newState = { ...prev, bankName: selected, bankDistrict: '', branchName: '', routingNo: '' };
      console.log('📝 New state:', newState);
      return newState;
    });
  };

  const handleDistrictSelect = (selected) => {
    console.log('📍 District selected:', selected);
    setCurrentBankAccount(prev => {
      console.log('📝 Previous state:', prev);
      const newState = { ...prev, bankDistrict: selected, branchName: '', routingNo: '' };
      console.log('📝 New state:', newState);
      return newState;
    });
  };

  const handleBranchSelect = (selected) => {
    console.log('🏢 Branch selected:', selected);
    const selectedBranch = bankBranches.find(b => b.branchName === selected);
    console.log('🔍 Found branch object:', selectedBranch);
    setCurrentBankAccount(prev => {
      console.log('📝 Previous state:', prev);
      const newState = { 
        ...prev, 
        branchName: selected,
        routingNo: selectedBranch?.routingNo || ''
      };
      console.log('📝 New state:', newState);
      return newState;
    });
  };

  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Bank Account Information</Text>
      
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Bank Name *</Text>
        <Pressable 
          onPress={() => {
            const bankNames = bankList.map(b => b.bankName);
            console.log('📋 Opening bank dropdown with options:', bankNames);
            showGenericDropdown(bankNames, handleBankSelect);
          }}
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: currentBankAccount.bankName ? textColor : textSecondaryColor }]}>
            {currentBankAccount.bankName || 'Select Bank'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>District/City *</Text>
        <Pressable 
          onPress={() => {
            if (!currentBankAccount.bankName) {
              Alert.alert('Error', 'Please select bank first');
              return;
            }
            if (bankDistricts.length === 0) {
              Alert.alert('Info', 'No district list available. Please enter manually.');
              return;
            }
            console.log('📋 Opening district dropdown with options:', bankDistricts);
            showGenericDropdown(bankDistricts, handleDistrictSelect);
          }}
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: currentBankAccount.bankDistrict ? textColor : textSecondaryColor }]}>
            {currentBankAccount.bankDistrict || 'Select District'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Branch Name *</Text>
        <Pressable 
          onPress={() => {
            if (!currentBankAccount.bankDistrict) {
              Alert.alert('Error', 'Please select district first');
              return;
            }
            if (bankBranches.length === 0) {
              Alert.alert('Info', 'No branch list available. Please enter manually.');
              return;
            }
            const branchNames = bankBranches.map(b => b.branchName);
            console.log('📋 Opening branch dropdown with options:', branchNames);
            showGenericDropdown(branchNames, handleBranchSelect);
          }}
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: currentBankAccount.branchName ? textColor : textSecondaryColor }]}>
            {currentBankAccount.branchName || 'Select Branch'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Routing No. *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Routing number" 
            value={currentBankAccount.routingNo} 
            editable={false}
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
  <Text style={[styles.label, { color: textColor }]}>Bank Account No. *</Text>
  <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
    <TextInput 
      style={[styles.input, { color: textColor }]} 
      placeholderTextColor={textSecondaryColor} 
      placeholder="Account number" 
      value={currentBankAccount.accountNo} 
      onChangeText={v => setCurrentBankAccount({ ...currentBankAccount, accountNo: v })}
      keyboardType="numeric"  // ← ADD THIS LINE
    />
  </View>
</View>

      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Bank Account Name *</Text>
        <View style={[styles.inputWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}>
          <TextInput 
            style={[styles.input, { color: textColor }]} 
            placeholderTextColor={textSecondaryColor} 
            placeholder="Account name" 
            value={currentBankAccount.accountName} 
            onChangeText={v => setCurrentBankAccount({ ...currentBankAccount, accountName: v })} 
          />
        </View>
      </View>

      <Pressable onPress={addBankAccount} style={[styles.addBtn, { backgroundColor: primaryColor }]}>
        <Text style={styles.addBtnText}>+ Add Bank Account</Text>
      </Pressable>

      {bankAccounts.map(acc => (
        <View key={acc.id} style={[styles.listItem, { borderColor: borderColor }]}>
          <Text style={{ color: textColor }}>{acc.bankName} - {acc.accountNo}</Text>
          <Pressable onPress={() => removeBankAccount(acc.id)}>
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
  inputWrapper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52 },
  input: { flex: 1, fontSize: 15, paddingVertical: 0 },
  dropdownWrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, height: 52 },
  dropdownText: { fontSize: 15, flex: 1 },
  addBtn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center', marginTop: 8 },
  addBtnText: { color: '#fff', fontWeight: '600' },
  listItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderWidth: 1, borderRadius: 8, marginTop: 8 },
});