// components/AddMerchant/MainSteps/Step11_Documents.js
import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator, Alert, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { documentTypes } from '../../../constants/MerchantConstants';
import ConnectionApi from '../../../services/ConnectionApi';

const { width } = Dimensions.get('window');

export default function Step11_Documents({ 
  selectedDocType, setSelectedDocType, uploadedDocs, setUploadedDocs, uploadingDoc, setUploadingDoc,
  showGenericDropdown, removeDocument, updateDocType,
  primaryColor, textColor, textSecondaryColor, borderColor, inputBgColor,
  applicationId
}) {
  
  console.log('📄 Step11_Documents rendered - State:', {
    selectedDocType,
    uploadedDocsCount: uploadedDocs.length,
    uploadingDoc,
    hasApplicationId: !!applicationId
  });

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  // Get file icon based on mime type
  const getFileIcon = (mimeType, fileName) => {
    if (mimeType?.startsWith('image/')) {
      return 'image-outline';
    }
    if (mimeType === 'application/pdf') {
      return 'document-text-outline';
    }
    const ext = fileName?.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return 'document-text-outline';
      case 'doc':
      case 'docx': return 'document-text-outline';
      case 'xls':
      case 'xlsx': return 'grid-outline';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif': return 'image-outline';
      default: return 'document-outline';
    }
  };

  // Get file color based on type
  const getFileColor = (mimeType, fileName) => {
    if (mimeType?.startsWith('image/')) return '#2196F3';
    if (mimeType === 'application/pdf') return '#f44336';
    const ext = fileName?.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'pdf': return '#f44336';
      case 'doc':
      case 'docx': return '#2E7D32';
      case 'xls':
      case 'xlsx': return '#1B5E20';
      default: return primaryColor;
    }
  };

  // Truncate filename
  const truncateFileName = (name, maxLength = 25) => {
    if (!name) return '';
    if (name.length <= maxLength) return name;
    const ext = name.split('.').pop();
    const nameWithoutExt = name.slice(0, name.length - ext.length - 1);
    const truncated = nameWithoutExt.slice(0, maxLength - 10) + '...' + nameWithoutExt.slice(-5);
    return `${truncated}.${ext}`;
  };

  const fileToBase64 = async (uri) => {
    console.log('🔄 Converting file to base64:', uri);
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      console.log('✅ File converted to base64, length:', base64.length);
      return base64;
    } catch (error) {
      console.error('❌ Base64 conversion error:', error);
      throw error;
    }
  };

  const uploadDocument = async () => {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║           📤 UPLOAD DOCUMENT STARTED                         ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    
    if (!selectedDocType) {
      console.log('❌ No document type selected');
      Alert.alert('Error', 'Please select document type first');
      return;
    }
    
    try {
      setUploadingDoc(true);
      console.log('📂 Opening document picker...');
      
      const result = await DocumentPicker.getDocumentAsync({ 
        type: ['image/*', 'application/pdf'], 
        copyToCacheDirectory: true 
      });
      
      console.log('📂 Document picker result:', {
        canceled: result.canceled,
        hasAssets: !!result.assets,
        assetCount: result.assets?.length || 0
      });
      
      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        console.log('📄 Selected file details:', {
          name: file.name,
          size: file.size,
          mimeType: file.mimeType,
          uri: file.uri
        });
        
        if (file.size > 5 * 1024 * 1024) {
          console.log('❌ File too large:', file.size, 'bytes');
          Alert.alert('Error', 'File size exceeds 5MB limit');
          setUploadingDoc(false);
          return;
        }
        
        console.log('🔄 Converting file to base64...');
        const base64Data = await fileToBase64(file.uri);
        const mimeType = file.mimeType || 'application/octet-stream';
        const base64Image = `data:${mimeType};base64,${base64Data}`;
        
        console.log('📤 Uploading to backend...');
        console.log('   File name:', file.name);
        console.log('   Document type:', selectedDocType);
        
        const uploadResult = await ConnectionApi.uploadDocument(
          selectedDocType,
          base64Image,
          file.name,
          file.mimeType
        );
        
        console.log('📥 Upload response:', {
          success: uploadResult.success,
          hasData: !!uploadResult.data,
          message: uploadResult.message
        });
        
        if (uploadResult.success && uploadResult.data) {
          const newDoc = {
            id: uploadResult.data.doc_id || Date.now().toString(),
            name: file.name,
            uri: uploadResult.data.doc_url,
            mimeType: file.mimeType,
            type: selectedDocType,
            size: file.size
          };
          
          console.log('✅ Document uploaded successfully:', {
            doc_id: newDoc.id,
            doc_name: newDoc.name,
            doc_url: newDoc.uri,
            size: newDoc.size
          });
          
          setUploadedDocs(prev => [...prev, newDoc]);
          Alert.alert('Success', `${selectedDocType} uploaded successfully!`);
          setSelectedDocType('');
        } else {
          console.error('❌ Upload failed:', uploadResult.message);
          Alert.alert('Error', uploadResult.message || 'Failed to upload document');
        }
      } else {
        console.log('📂 Document selection canceled');
      }
    } catch (err) { 
      console.error('❌ Document upload error:', err);
      Alert.alert('Error', 'Failed to upload document: ' + (err.message || 'Unknown error')); 
    } finally { 
      setUploadingDoc(false);
      console.log('╔════════════════════════════════════════════════════════════╗');
      console.log('║           📤 UPLOAD DOCUMENT COMPLETED                      ║');
      console.log('╚════════════════════════════════════════════════════════════╝\n');
    }
  };

  const handleRemoveDocument = (docId) => {
    Alert.alert(
      'Remove Document',
      'Are you sure you want to remove this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: () => {
            console.log('🗑️ Removing document:', docId);
            removeDocument(docId);
          }
        }
      ]
    );
  };

  const handleUpdateDocType = (docId, newType) => {
    console.log('📝 Updating document type:', { docId, newType });
    updateDocType(docId, newType);
  };

  // Responsive column widths based on screen size
  const isSmallScreen = width < 380;
  const nameWidth = isSmallScreen ? '32%' : '38%';
  const typeWidth = isSmallScreen ? '28%' : '32%';
  const sizeWidth = isSmallScreen ? '20%' : '18%';
  const actionWidth = isSmallScreen ? '14%' : '14%';

  return (
    <View style={styles.formSection}>
      <Text style={[styles.formSectionTitle, { color: textColor }]}>Documents</Text>
      
      {/* Document Type Selection */}
      <View style={styles.inputGroup}>
        <Text style={[styles.label, { color: textColor }]}>Select Document Type *</Text>
        <Pressable 
          onPress={() => { 
            console.log('📋 Opening document type dropdown');
            showGenericDropdown(documentTypes, 'documentType'); 
          }} 
          style={[styles.dropdownWrapper, { borderColor: borderColor }]}
        >
          <Text style={[styles.dropdownText, { color: selectedDocType ? textColor : textSecondaryColor }]}>
            {selectedDocType || 'Choose document type'}
          </Text>
          <Ionicons name="chevron-down" size={20} color={textSecondaryColor} />
        </Pressable>
      </View>

      {/* Upload Button */}
      <Pressable 
        onPress={uploadDocument} 
        disabled={uploadingDoc}
        style={({ pressed }) => [
          styles.uploadBtn, 
          { borderColor: primaryColor, opacity: pressed ? 0.7 : 1, backgroundColor: uploadingDoc ? borderColor + '30' : 'transparent' }
        ]}
      >
        {uploadingDoc ? (
          <ActivityIndicator size="small" color={primaryColor} />
        ) : (
          <>
            <Ionicons name="cloud-upload-outline" size={28} color={primaryColor} />
            <Text style={[styles.uploadBtnText, { color: primaryColor }]}>Upload Document</Text>
          </>
        )}
      </Pressable>

      <Text style={[styles.uploadHint, { color: textSecondaryColor }]}>Max. upload size: 5MB</Text>
      <Text style={[styles.uploadHint, { color: textSecondaryColor, marginTop: 4 }]}>Supported formats: PDF, JPG, PNG</Text>
      
      {/* Documents Table */}
      <Text style={[styles.sectionSubtitle, { color: textColor, marginTop: 24 }]}>
        Uploaded Documents ({uploadedDocs.length})
      </Text>
      
      {uploadedDocs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={48} color={textSecondaryColor} />
          <Text style={[styles.emptyText, { color: textSecondaryColor }]}>No documents uploaded yet</Text>
          <Text style={[styles.emptySubText, { color: textSecondaryColor }]}>
            Tap the button above to upload documents
          </Text>
        </View>
      ) : (
        <View style={styles.tableContainer}>
          {/* Table Header */}
          <View style={[styles.tableHeader, { backgroundColor: borderColor + '20', borderBottomColor: borderColor }]}>
            <Text style={[styles.headerCell, { width: nameWidth, color: textColor }]}>Document</Text>
            <Text style={[styles.headerCell, { width: typeWidth, color: textColor, textAlign: 'center' }]}>Type</Text>
            <Text style={[styles.headerCell, { width: sizeWidth, color: textColor, textAlign: 'center' }]}>Size</Text>
            <Text style={[styles.headerCell, { width: actionWidth, color: textColor, textAlign: 'center' }]}>Action</Text>
          </View>
          
          {/* Table Rows */}
          {uploadedDocs.map((doc, index) => {
            const fileColor = getFileColor(doc.mimeType, doc.name);
            const fileIcon = getFileIcon(doc.mimeType, doc.name);
            
            return (
              <View key={doc.id} style={[styles.tableRow, { borderBottomColor: borderColor }]}>
                {/* Document Name with Icon */}
                <View style={[styles.rowCell, { width: nameWidth, gap: 10 }]}>
                  <View style={[styles.fileIconContainer, { backgroundColor: fileColor + '15' }]}>
                    <Ionicons name={fileIcon} size={16} color={fileColor} />
                  </View>
                  <Text style={[styles.fileName, { color: textColor }]} numberOfLines={2}>
                    {truncateFileName(doc.name, isSmallScreen ? 20 : 25)}
                  </Text>
                </View>
                
                {/* Document Type */}
                <View style={[styles.rowCell, { width: typeWidth, justifyContent: 'center' }]}>
                  <Pressable 
                    onPress={() => { 
                      console.log(`📋 Changing type for document ${index + 1}:`, doc.id);
                      showGenericDropdown(documentTypes, `docType_${doc.id}`);
                    }}
                    style={styles.typeButton}
                  >
                    <Text style={[styles.typeText, { color: doc.type ? primaryColor : textSecondaryColor }]} numberOfLines={1}>
                      {doc.type || 'Select'}
                    </Text>
                    <Ionicons name="chevron-down" size={14} color={primaryColor} />
                  </Pressable>
                </View>
                
                {/* File Size */}
                <View style={[styles.rowCell, { width: sizeWidth, justifyContent: 'center' }]}>
                  <Text style={[styles.sizeText, { color: textSecondaryColor, textAlign: 'center' }]}>
                    {formatFileSize(doc.size)}
                  </Text>
                </View>
                
                {/* Action Buttons */}
                <View style={[styles.rowCell, { width: actionWidth, justifyContent: 'center' }]}>
                  <Pressable 
                    onPress={() => handleRemoveDocument(doc.id)}
                    style={({ pressed }) => [styles.actionButton, pressed && styles.actionButtonPressed]}
                  >
                    <Ionicons name="trash-outline" size={18} color="#f44336" />
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>
      )}
      
      {/* Info Card */}
      <View style={[styles.infoCard, { backgroundColor: primaryColor + '10', borderColor: primaryColor + '30', marginTop: 20 }]}>
        <Ionicons name="information-circle" size={18} color={primaryColor} />
        <Text style={[styles.infoText, { color: primaryColor }]}>
          Upload all required documents. Maximum file size is 5MB per document.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  formSection: { marginBottom: 24 },
  formSectionTitle: { 
    fontSize: 18, 
    fontWeight: '700', 
    marginBottom: 16, 
    paddingBottom: 8, 
    borderBottomWidth: 1, 
    borderBottomColor: '#e0e0e0' 
  },
  sectionSubtitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 12,
    marginTop: 8,
  },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  dropdownWrapper: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    borderWidth: 1.5, 
    borderRadius: 14, 
    paddingHorizontal: 16, 
    height: 56 
  },
  dropdownText: { fontSize: 15, flex: 1, fontWeight: '500' },
  
  uploadBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderWidth: 1.5, 
    borderStyle: 'dashed', 
    borderRadius: 14, 
    paddingVertical: 20, 
    gap: 12 
  },
  uploadBtnText: { fontWeight: '600', fontSize: 14 },
  uploadHint: { fontSize: 11, textAlign: 'center' },
  
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '500',
  },
  emptySubText: {
    fontSize: 12,
    textAlign: 'center',
  },
  
  tableContainer: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginTop: 8,
  },
  
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  headerCell: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 0.5,
    alignItems: 'center',
  },
  rowCell: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  fileIconContainer: {
    width: 28,
    height: 28,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  fileName: {
    fontSize: 10,
    fontWeight: '500',
    flex: 1,
    lineHeight: 16,
  },
  
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(0,0,0,0.03)',
  },
  typeText: {
    fontSize: 10,
    fontWeight: '500',
  },
  
  sizeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  
  actionButton: {
    padding: 6,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonPressed: {
    opacity: 0.7,
    backgroundColor: 'rgba(244, 67, 54, 0.1)',
  },
  
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 20,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 17,
  },
});