// services/ImageStorageService.js
import * as FileSystem from 'expo-file-system/legacy';

const DRAFTS_IMAGE_DIR = `${FileSystem.documentDirectory}draft_images/`;

// Ensure the directory exists
const ensureDirectory = async () => {
  try {
    const dirInfo = await FileSystem.getInfoAsync(DRAFTS_IMAGE_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(DRAFTS_IMAGE_DIR, { intermediates: true });
      console.log('📁 Created draft images directory');
    }
  } catch (error) {
    console.error('❌ Error ensuring directory:', error);
  }
};

// Save image to file system and return reference
export const saveImage = async (draftId, imageKey, base64Image) => {
  try {
    if (!base64Image) return null;
    
    await ensureDirectory();
    
    // Extract just the base64 data (remove data:image/xxx;base64, prefix)
    let imageData = base64Image;
    let mimeType = 'image/jpeg';
    
    const matches = base64Image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (matches && matches.length === 3) {
      mimeType = matches[1];
      imageData = matches[2];
    }
    
    const extension = mimeType.includes('png') ? 'png' : 'jpg';
    const fileName = `${draftId}_${imageKey}.${extension}`;
    const filePath = `${DRAFTS_IMAGE_DIR}${fileName}`;
    
    await FileSystem.writeAsStringAsync(filePath, imageData, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    console.log(`✅ Image saved: ${fileName} (${(imageData.length / 1024).toFixed(2)} KB)`);
    return filePath;
  } catch (error) {
    console.error(`❌ Error saving image ${imageKey}:`, error);
    return null;
  }
};

// Load image from file system and return base64
export const loadImage = async (filePath) => {
  try {
    if (!filePath) return null;
    
    const fileInfo = await FileSystem.getInfoAsync(filePath);
    if (!fileInfo.exists) {
      console.log(`⚠️ Image file not found: ${filePath}`);
      return null;
    }
    
    const base64Data = await FileSystem.readAsStringAsync(filePath, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    // Determine mime type from extension
    const extension = filePath.split('.').pop();
    const mimeType = extension === 'png' ? 'image/png' : 'image/jpeg';
    
    console.log(`📸 Image loaded: ${filePath.split('/').pop()} (${(base64Data.length / 1024).toFixed(2)} KB)`);
    return `data:${mimeType};base64,${base64Data}`;
  } catch (error) {
    console.error('❌ Error loading image:', error);
    return null;
  }
};

// Delete single image file
export const deleteImage = async (filePath) => {
  try {
    if (!filePath) return;
    
    const fileInfo = await FileSystem.getInfoAsync(filePath);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(filePath);
      console.log(`🗑️ Deleted image: ${filePath.split('/').pop()}`);
    }
  } catch (error) {
    console.error('❌ Error deleting image:', error);
  }
};

// Delete all images for a draft
export const deleteDraftImages = async (draftId) => {
  try {
    const dirInfo = await FileSystem.getInfoAsync(DRAFTS_IMAGE_DIR);
    if (!dirInfo.exists) return;
    
    const files = await FileSystem.readDirectoryAsync(DRAFTS_IMAGE_DIR);
    const draftFiles = files.filter(f => f.startsWith(draftId));
    
    for (const file of draftFiles) {
      await FileSystem.deleteAsync(`${DRAFTS_IMAGE_DIR}${file}`);
      console.log(`🗑️ Deleted: ${file}`);
    }
    
    if (draftFiles.length > 0) {
      console.log(`✅ Deleted ${draftFiles.length} images for draft ${draftId}`);
    }
  } catch (error) {
    console.error('❌ Error deleting draft images:', error);
  }
};

// Clean up all draft images (for maintenance)
export const cleanupAllDraftImages = async () => {
  try {
    const dirInfo = await FileSystem.getInfoAsync(DRAFTS_IMAGE_DIR);
    if (dirInfo.exists) {
      await FileSystem.deleteAsync(DRAFTS_IMAGE_DIR);
      console.log('🗑️ Deleted all draft images directory');
    }
  } catch (error) {
    console.error('❌ Error cleaning up draft images:', error);
  }
};

// Get storage info (for debugging)
export const getStorageInfo = async () => {
  try {
    const dirInfo = await FileSystem.getInfoAsync(DRAFTS_IMAGE_DIR);
    if (!dirInfo.exists) {
      return { exists: false, size: 0, files: [] };
    }
    
    const files = await FileSystem.readDirectoryAsync(DRAFTS_IMAGE_DIR);
    let totalSize = 0;
    
    for (const file of files) {
      const fileInfo = await FileSystem.getInfoAsync(`${DRAFTS_IMAGE_DIR}${file}`);
      if (fileInfo.exists) {
        totalSize += fileInfo.size;
      }
    }
    
    return {
      exists: true,
      fileCount: files.length,
      totalSize: (totalSize / (1024 * 1024)).toFixed(2),
      files: files
    };
  } catch (error) {
    console.error('Error getting storage info:', error);
    return null;
  }
};