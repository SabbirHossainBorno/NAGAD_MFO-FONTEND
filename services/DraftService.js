// services/DraftService.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const DRAFTS_LIST_KEY = 'merchant_drafts_list';
const DRAFT_PREFIX = 'merchant_draft_';

export const DraftService = {
  async saveDraft(draftId, formData, preValidationData, currentStep, bankAccounts, nominees, uploadedDocs, stepSavedStatus) {
    try {
      console.log('╔════════════════════════════════════════════════════════════╗');
      console.log('║           💾 DRAFT SERVICE - SAVE DRAFT                     ║');
      console.log('╚════════════════════════════════════════════════════════════╝');
      console.log(`📋 Draft ID: ${draftId}`);
      console.log(`📋 Current Step: ${currentStep}`);
      
      // Log image data
      console.log('\n📸 IMAGE DATA BEING SAVED:');
      console.log(`   profilePhoto exists: ${!!formData?.profilePhoto}`);
      console.log(`   profilePhoto isBase64: ${formData?.profilePhoto?.startsWith('data:image')}`);
      console.log(`   profilePhoto length: ${formData?.profilePhoto?.length || 0}`);
      console.log(`   nidFrontImage exists: ${!!formData?.nidFrontImage}`);
      console.log(`   nidBackImage exists: ${!!formData?.nidBackImage}`);
      
      const draftData = {
        id: draftId,
        formData: formData || {},
        preValidationData: preValidationData || {},
        currentStep: currentStep || 1,
        bankAccounts: bankAccounts || [],
        nominees: nominees || [],
        uploadedDocs: uploadedDocs || [],
        stepSavedStatus: stepSavedStatus || {},
        lastEdited: new Date().toISOString(),
        businessName: preValidationData?.merchantDisplayNameEn || formData?.merchantDisplayNameEn || 'Unnamed Business',
        ownerName: preValidationData?.applicantName || formData?.applicantName || 'Not specified',
        progress: Math.round(((currentStep || 1) / 13) * 100),
      };
      
      const jsonString = JSON.stringify(draftData);
      const sizeInKB = (jsonString.length / 1024).toFixed(2);
      console.log(`\n📦 Draft size: ${sizeInKB} KB`);
      
      await AsyncStorage.setItem(`${DRAFT_PREFIX}${draftId}`, jsonString);
      console.log(`\n✅ Draft saved successfully to: ${DRAFT_PREFIX}${draftId}`);
      
      const draftsList = await this.getDraftsList();
      const existingIndex = draftsList.findIndex(d => d.id === draftId);
      const draftListItem = {
        id: draftId,
        businessName: draftData.businessName,
        ownerName: draftData.ownerName,
        lastEdited: draftData.lastEdited,
        progress: draftData.progress,
        currentStep: draftData.currentStep,
      };
      
      if (existingIndex >= 0) {
        draftsList[existingIndex] = draftListItem;
      } else {
        draftsList.push(draftListItem);
      }
      
      await AsyncStorage.setItem(DRAFTS_LIST_KEY, JSON.stringify(draftsList));
      console.log('╔════════════════════════════════════════════════════════════╗');
      console.log('║           ✅ DRAFT SAVE COMPLETED                          ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');
      
      return draftId;
    } catch (error) {
      console.error('❌ Error saving draft:', error);
      return null;
    }
  },

  async getDraftsList() {
    try {
      const draftsList = await AsyncStorage.getItem(DRAFTS_LIST_KEY);
      const parsed = draftsList ? JSON.parse(draftsList) : [];
      console.log(`📋 Retrieved ${parsed.length} drafts from list`);
      return parsed;
    } catch (error) {
      console.error('❌ Error getting drafts list:', error);
      return [];
    }
  },

  async loadDraft(draftId) {
    try {
      console.log('╔════════════════════════════════════════════════════════════╗');
      console.log('║           📥 DRAFT SERVICE - LOAD DRAFT                     ║');
      console.log('╚════════════════════════════════════════════════════════════╝');
      console.log(`📋 Loading draft: ${draftId}`);
      
      const draft = await AsyncStorage.getItem(`${DRAFT_PREFIX}${draftId}`);
      if (draft) {
        const parsed = JSON.parse(draft);
        console.log('\n📸 LOADED IMAGE DATA:');
        console.log(`   profilePhoto exists: ${!!parsed.formData?.profilePhoto}`);
        console.log(`   profilePhoto isBase64: ${parsed.formData?.profilePhoto?.startsWith('data:image')}`);
        console.log(`   profilePhoto length: ${parsed.formData?.profilePhoto?.length || 0}`);
        
        console.log('\n✅ Draft loaded successfully:');
        console.log(`   ID: ${parsed.id}`);
        console.log(`   Business Name: ${parsed.businessName}`);
        console.log(`   Current Step: ${parsed.currentStep}`);
        console.log(`   Progress: ${parsed.progress}%`);
        console.log('╔════════════════════════════════════════════════════════════╗');
        console.log('║           ✅ DRAFT LOAD COMPLETED                          ║');
        console.log('╚════════════════════════════════════════════════════════════╝\n');
        
        return parsed;
      }
      console.log('❌ No draft found for ID:', draftId);
      return null;
    } catch (error) {
      console.error('❌ Error loading draft:', error);
      return null;
    }
  },

  async deleteDraft(draftId) {
    try {
      console.log(`🗑️ Deleting draft: ${draftId}`);
      await AsyncStorage.removeItem(`${DRAFT_PREFIX}${draftId}`);
      const draftsList = await this.getDraftsList();
      const filteredList = draftsList.filter(d => d.id !== draftId);
      await AsyncStorage.setItem(DRAFTS_LIST_KEY, JSON.stringify(filteredList));
      console.log(`✅ Draft ${draftId} deleted successfully`);
      return true;
    } catch (error) {
      console.error('❌ Error deleting draft:', error);
      return false;
    }
  },

  async clearAllDrafts() {
    try {
      console.log('🗑️ Clearing all drafts');
      const draftsList = await this.getDraftsList();
      for (const draft of draftsList) {
        await AsyncStorage.removeItem(`${DRAFT_PREFIX}${draft.id}`);
      }
      await AsyncStorage.removeItem(DRAFTS_LIST_KEY);
      console.log('✅ All drafts cleared');
      return true;
    } catch (error) {
      console.error('❌ Error clearing drafts:', error);
      return false;
    }
  },
};