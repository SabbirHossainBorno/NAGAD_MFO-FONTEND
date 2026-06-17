// components/AddMerchant/MainSteps/Step12_MerchantConfig.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { merchantTypeOptions, aggregatorOptions } from '../../../constants/MerchantConstants';
import PaymentServiceCapabilities from '../MerchantConfig/PaymentServiceCapabilities';
import QRMerchantPayDetails from '../MerchantConfig/QRMerchantPayDetails';
import SettlementServiceCapabilities from '../MerchantConfig/SettlementServiceCapabilities';
import BankSettlementDetails from '../MerchantConfig/BankSettlementDetails';

export default function Step12_MerchantConfig({ 
  formData, updateForm, bankAccounts, showGenericDropdown,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor
}) {
  const [selectedPaymentServices, setSelectedPaymentServices] = useState([]);
  const [selectedSettlements, setSelectedSettlements] = useState([]);
  const [showBankSettlement, setShowBankSettlement] = useState(false);

  const isBigMerchant = formData.merchantType === 'Big Merchant';

  // Load saved selections from formData when component mounts or formData changes
  useEffect(() => {
    console.log('🔄 Step12_MerchantConfig - Loading saved selections from formData');
    console.log('📋 formData.selectedPaymentServices:', formData.selectedPaymentServices);
    console.log('📋 formData.selectedSettlements:', formData.selectedSettlements);
    console.log('📋 formData.showBankSettlement:', formData.showBankSettlement);
    
    // Load saved payment services
    if (formData.selectedPaymentServices && Array.isArray(formData.selectedPaymentServices)) {
      console.log('📋 Loading saved payment services:', formData.selectedPaymentServices);
      setSelectedPaymentServices(formData.selectedPaymentServices);
    }
    
    // Load saved settlements
    if (formData.selectedSettlements && Array.isArray(formData.selectedSettlements)) {
      console.log('📋 Loading saved settlements:', formData.selectedSettlements);
      setSelectedSettlements(formData.selectedSettlements);
      // Check if bank settlement is selected
      if (formData.selectedSettlements.includes('Bank Settlement')) {
        setShowBankSettlement(true);
      }
    }
    
    // FIX: Load saved showBankSettlement state from formData
    if (formData.showBankSettlement !== undefined && formData.showBankSettlement !== null) {
      console.log('📋 Loading saved showBankSettlement state:', formData.showBankSettlement);
      setShowBankSettlement(formData.showBankSettlement);
    }
  }, [formData.selectedPaymentServices, formData.selectedSettlements, formData.showBankSettlement]);

  // Save selections to formData whenever they change
  const updatePaymentServices = (services) => {
    console.log('💾 Saving payment services:', services);
    setSelectedPaymentServices(services);
    updateForm('selectedPaymentServices', services);
  };

  const updateSettlements = (settlements) => {
    console.log('💾 Saving settlements:', settlements);
    setSelectedSettlements(settlements);
    updateForm('selectedSettlements', settlements);
  };

  const handleBankSettlementSelect = (show) => {
    console.log('💾 Saving showBankSettlement:', show);
    setShowBankSettlement(show);
    updateForm('showBankSettlement', show);
  };

  console.log('🏪 Step12_MerchantConfig rendered - Merchant Type:', formData.merchantType);
  console.log('📋 Current selections - Payment Services:', selectedPaymentServices);
  console.log('📋 Current selections - Settlements:', selectedSettlements);
  console.log('📋 Current showBankSettlement:', showBankSettlement);

  return (
    <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.formSection}>
        <Text style={[styles.formSectionTitle, { color: textColor }]}>Merchant Category & Type</Text>
        
        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Merchant Category</Text>
          <Pressable 
            onPress={() => showGenericDropdown(['Individual'], 'merchantCategory')} 
            style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
          >
            <Text style={[styles.dropdownText, { color: formData.merchantCategory ? textColor : textSecondaryColor }]}>
              {formData.merchantCategory || 'Auto Select - Individual'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
          </Pressable>
        </View>

        <View style={styles.inputGroup}>
          <Text style={[styles.label, { color: textColor }]}>Merchant Type</Text>
          <Pressable 
            onPress={() => showGenericDropdown(merchantTypeOptions, 'merchantType')} 
            style={[styles.dropdownWrapper, { borderColor: borderColor, backgroundColor: inputBgColor }]}
          >
            <Text style={[styles.dropdownText, { color: formData.merchantType ? textColor : textSecondaryColor }]}>
              {formData.merchantType || 'Select Merchant Type'}
            </Text>
            <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
          </Pressable>
        </View>

        {isBigMerchant && (
          <View style={styles.bigMerchantSection}>
            {/* Payment Service Provisioning Header */}
            <View style={styles.sectionHeaderContainer}>
              <Text style={[styles.sectionHeader, { color: primaryColor }]}>Payment Service Provisioning</Text>
              <View style={[styles.sectionDivider, { backgroundColor: borderColor }]} />
            </View>
            
            <PaymentServiceCapabilities 
              selectedServices={selectedPaymentServices}
              setSelectedServices={updatePaymentServices}
              primaryColor={primaryColor}
              textColor={textColor}
              borderColor={borderColor}
            />

            {selectedPaymentServices.includes('QR/Merchant Pay') && (
              <QRMerchantPayDetails 
                formData={formData}
                updateForm={updateForm}
                showGenericDropdown={showGenericDropdown}
                primaryColor={primaryColor}
                textColor={textColor}
                textSecondaryColor={textSecondaryColor}
                borderColor={borderColor}
                inputBgColor={inputBgColor}
              />
            )}

            {/* Settlement Service Provisioning Header */}
            <View style={styles.sectionHeaderContainer}>
              <Text style={[styles.sectionHeader, { color: primaryColor }]}>Settlement Service Provisioning</Text>
              <View style={[styles.sectionDivider, { backgroundColor: borderColor }]} />
            </View>
            
            <SettlementServiceCapabilities 
              selectedSettlements={selectedSettlements}
              setSelectedSettlements={updateSettlements}
              onBankSettlementSelect={handleBankSettlementSelect}
              primaryColor={primaryColor}
              textColor={textColor}
              borderColor={borderColor}
            />

            {showBankSettlement && (
              <BankSettlementDetails 
                formData={formData}
                updateForm={updateForm}
                bankAccounts={bankAccounts}
                showGenericDropdown={showGenericDropdown}
                primaryColor={primaryColor}
                textColor={textColor}
                textSecondaryColor={textSecondaryColor}
                borderColor={borderColor}
                inputBgColor={inputBgColor}
                initialShowAutoSettlement={formData.showAutoSettlement || false}
              />
            )}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  formSection: { marginBottom: 24 },
  formSectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8, marginLeft: 4 },
  dropdownWrapper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, height: 56 },
  dropdownText: { fontSize: 15, flex: 1, fontWeight: '500' },
  bigMerchantSection: { 
    marginTop: 16 
  },
  sectionHeaderContainer: {
    marginBottom: 16,
    marginTop: 8,
  },
  sectionHeader: {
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
});