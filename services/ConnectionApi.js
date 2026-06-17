// services/ConnectionApi.js - COMPLETE UPDATED VERSION WITH CACHING
import AsyncStorage from '@react-native-async-storage/async-storage';
import rateLimiter from './RateLimiter';

const API_BASE_URL = 'http://167.88.38.114:5002/api';

// ============ CLIENT-SIDE CACHING ============
let cachedUnreadCount = null;
let lastUnreadFetch = 0;
const UNREAD_CACHE_DURATION = 30000; // 30 seconds cache

// Helper to make authenticated requests with EID
const makeRequest = async (url, options = {}) => {
  const token = await AsyncStorage.getItem('userToken');
  const eid = await AsyncStorage.getItem('userEID');
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': token ? `Bearer ${token}` : '',
      'X-EID': eid || '',
      'Content-Type': 'application/json',
    },
  });
  return response;
};

const ConnectionApi = {
  // ============ AUTHENTICATION APIS (No rate limiting) ============
  
  login: async (email, password) => {
    try {
      console.log('📡 LOGIN REQUEST:');
      console.log('   Email:', email);
      
      const response = await fetch(`${API_BASE_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });
      
      console.log('📥 LOGIN RESPONSE Status:', response.status);
      const data = await response.json();
      
      if (data.success) {
        console.log('   Token received, storing...');
        await AsyncStorage.setItem('userToken', data.data.token);
        await AsyncStorage.setItem('userData', JSON.stringify(data.data.user));
        
        if (data.data.eid) {
          await AsyncStorage.setItem('userEID', data.data.eid);
        }
        
        // Clear cache on successful login
        cachedUnreadCount = null;
        lastUnreadFetch = 0;
        
        console.log('✅ Login successful');
        return { success: true, user: data.data.user, token: data.data.token, eid: data.data.eid };
      }
      console.log('❌ Login failed:', data.message);
      return { success: false, message: data.message };
    } catch (error) {
      console.error('❌ LOGIN ERROR:', error);
      return { success: false, message: 'Network error. Please check connection.' };
    }
  },

  getCurrentUser: async () => {
    try {
      // Try to get from storage first
      const userData = await AsyncStorage.getItem('userData');
      if (userData) {
        return JSON.parse(userData);
      }
      
      // If not in storage, fetch from API
      const token = await AsyncStorage.getItem('userToken');
      const eid = await AsyncStorage.getItem('userEID');
      
      if (token) {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
            'X-EID': eid || '',
          },
        });
        const data = await response.json();
        if (data.success) {
          await AsyncStorage.setItem('userData', JSON.stringify(data.data));
          return data.data;
        }
      }
      return null;
    } catch (error) {
      console.error('Error getting user:', error);
      return null;
    }
  },

  logout: async () => {
    console.log('🔓 LOGOUT REQUEST STARTED');
    
    try {
      const token = await AsyncStorage.getItem('userToken');
      const eid = await AsyncStorage.getItem('userEID');
      
      if (token) {
        const response = await fetch(`${API_BASE_URL}/users/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-EID': eid || '',
          },
        });
        const data = await response.json();
        console.log('   Backend response:', data.success ? 'Success' : 'Failed');
      }
      
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
      await AsyncStorage.removeItem('userEID');
      
      // Clear cache on logout
      cachedUnreadCount = null;
      lastUnreadFetch = 0;
      
      console.log('✅ LOGOUT COMPLETE');
    } catch (error) {
      console.error('❌ LOGOUT ERROR:', error);
      await AsyncStorage.removeItem('userToken');
      await AsyncStorage.removeItem('userData');
      await AsyncStorage.removeItem('userEID');
    }
  },

  // ============ PROFILE PHOTO UPDATE ============
  
  updateProfilePhoto: async (base64Image) => {
    try {
      console.log('📤 Updating profile photo...');
      const token = await AsyncStorage.getItem('userToken');
      const eid = await AsyncStorage.getItem('userEID');
      
      const response = await fetch(`${API_BASE_URL}/users/profile-photo`, {
        method: 'PUT',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
          'X-EID': eid || '',
        },
        body: JSON.stringify({ profilePhoto: base64Image }),
      });
      
      const data = await response.json();
      console.log('📥 Profile photo update response:', data);
      
      if (data.success) {
        // Update local user data with the new profile photo URL
        const currentUser = await AsyncStorage.getItem('userData');
        if (currentUser) {
          const userData = JSON.parse(currentUser);
          userData.profile_photo_url = data.data.profile_photo_url;
          await AsyncStorage.setItem('userData', JSON.stringify(userData));
          console.log('✅ Local user data updated with new profile photo URL');
        }
      }
      
      return data;
    } catch (error) {
      console.error('❌ Update profile photo error:', error);
      return { success: false, message: error.message };
    }
  },

  // ============ MERCHANT APPLICATION APIS (With Rate Limiting) ============

  createDraft: async (forceNew = false) => {
    return rateLimiter.execute('createDraft', async () => {
      try {
        console.log('📝 Creating new draft application...', forceNew ? '(Force New)' : '');
        const token = await AsyncStorage.getItem('userToken');
        const eid = await AsyncStorage.getItem('userEID');
        
        const response = await fetch(`${API_BASE_URL}/merchants/draft`, {
          method: 'POST',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
            'X-EID': eid || '',
          },
          body: JSON.stringify({ forceNew }),
        });
        const data = await response.json();
        if (data.success) {
          console.log('   Application ID:', data.data.application_id);
        } else {
          console.error('   Error:', data.message);
        }
        return data;
      } catch (error) {
        console.error('❌ Create draft error:', error);
        return { success: false, message: error.message };
      }
    }, 2000);
  },

  saveDraft: async (applicationId, draftData) => {
    return rateLimiter.execute(`saveDraft_${applicationId}`, async () => {
      try {
        console.log(`💾 Saving draft for application: ${applicationId}`);
        const response = await makeRequest(`${API_BASE_URL}/merchants/draft/${applicationId}`, {
          method: 'PUT',
          body: JSON.stringify(draftData),
        });
        const data = await response.json();
        return data;
      } catch (error) {
        console.error('❌ Save draft error:', error);
        return { success: false, message: error.message };
      }
    }, 1000);
  },

  uploadNidFront: async (applicationId, base64Image) => {
    return rateLimiter.execute(`uploadNidFront_${applicationId}`, async () => {
      try {
        console.log(`📤 Uploading NID front for: ${applicationId}`);
        const token = await AsyncStorage.getItem('userToken');
        const eid = await AsyncStorage.getItem('userEID');
        const response = await fetch(`${API_BASE_URL}/merchants/${applicationId}/upload/nid-front`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-EID': eid || '',
          },
          body: JSON.stringify({ image: base64Image }),
        });
        const data = await response.json();
        return data;
      } catch (error) {
        console.error('❌ Upload NID front error:', error);
        return { success: false, message: error.message };
      }
    }, 1500);
  },

  uploadNidBack: async (applicationId, base64Image) => {
    return rateLimiter.execute(`uploadNidBack_${applicationId}`, async () => {
      try {
        console.log(`📤 Uploading NID back for: ${applicationId}`);
        const token = await AsyncStorage.getItem('userToken');
        const eid = await AsyncStorage.getItem('userEID');
        const response = await fetch(`${API_BASE_URL}/merchants/${applicationId}/upload/nid-back`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-EID': eid || '',
          },
          body: JSON.stringify({ image: base64Image }),
        });
        const data = await response.json();
        return data;
      } catch (error) {
        console.error('❌ Upload NID back error:', error);
        return { success: false, message: error.message };
      }
    }, 1500);
  },

  uploadProfilePhoto: async (applicationId, base64Image) => {
    return rateLimiter.execute(`uploadProfilePhoto_${applicationId}`, async () => {
      try {
        console.log(`📤 Uploading profile photo for: ${applicationId}`);
        const token = await AsyncStorage.getItem('userToken');
        const eid = await AsyncStorage.getItem('userEID');
        const response = await fetch(`${API_BASE_URL}/merchants/${applicationId}/upload/profile-photo`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-EID': eid || '',
          },
          body: JSON.stringify({ image: base64Image }),
        });
        const data = await response.json();
        return data;
      } catch (error) {
        console.error('❌ Upload profile photo error:', error);
        return { success: false, message: error.message };
      }
    }, 1500);
  },

  uploadDocument: async (docType, base64Image, fileName, fileType) => {
    return rateLimiter.execute(`uploadDocument_${docType}`, async () => {
      try {
        console.log(`📤 Uploading document, Type: ${docType}`);
        console.log(`   File Name: ${fileName}`);
        
        const token = await AsyncStorage.getItem('userToken');
        const eid = await AsyncStorage.getItem('userEID');
        
        if (!token) {
          console.error('❌ No authentication token found');
          return { success: false, message: 'Not authenticated' };
        }
        
        const response = await fetch(`${API_BASE_URL}/merchants/upload/document`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
            'X-EID': eid || '',
          },
          body: JSON.stringify({ 
            docType: docType, 
            image: base64Image,
            fileName: fileName,
            fileType: fileType
          }),
        });
        
        const data = await response.json();
        if (data.success) {
          console.log('   Document URL:', data.data?.doc_url);
        } else {
          console.error('   Error:', data.message);
        }
        return data;
      } catch (error) {
        console.error('❌ Upload document error:', error);
        return { success: false, message: error.message };
      }
    }, 2000);
  },

  submitApplication: async (applicationId, formData) => {
    return rateLimiter.execute(`submitApplication_${applicationId}`, async () => {
      try {
        console.log(`🚀 Submitting application: ${applicationId}`);
        const response = await makeRequest(`${API_BASE_URL}/merchants/${applicationId}/submit`, {
          method: 'POST',
          body: JSON.stringify(formData),
        });
        const data = await response.json();
        console.log('   Submission result:', data.success ? 'Success' : 'Failed');
        
        if (!data.success && data.errorCode) {
          console.log(`   Error Code: ${data.errorCode}`);
          console.log(`   Error Message: ${data.message}`);
        }
        
        return data;
      } catch (error) {
        console.error('❌ Submit application error:', error);
        return { 
          success: false, 
          message: error.message || 'Network error occurred',
          errorCode: 500
        };
      }
    }, 5000);
  },

  getMyApplications: async (status = null, page = 1, limit = 20) => {
    const cacheKey = `getMyApplications_${status || 'all'}_${page}`;
    return rateLimiter.execute(cacheKey, async () => {
      try {
        console.log(`📋 Fetching applications - Status: ${status || 'all'}, Page: ${page}`);
        let url = `${API_BASE_URL}/merchants?page=${page}&limit=${limit}`;
        if (status) url += `&status=${status}`;
        
        const token = await AsyncStorage.getItem('userToken');
        const eid = await AsyncStorage.getItem('userEID');
        
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'X-EID': eid || '',
            'Content-Type': 'application/json',
          },
        });
        
        const data = await response.json();
        
        if (data.success) {
          console.log(`   Found ${data.data?.applications?.length || 0} applications`);
        }
        return data;
      } catch (error) {
        console.error('❌ Get applications error:', error);
        return { success: false, message: error.message, data: { applications: [] } };
      }
    }, 1000);
  },

  getApplicationById: async (applicationId) => {
    return rateLimiter.execute(`getApplicationById_${applicationId}`, async () => {
      try {
        console.log(`📋 Fetching application details: ${applicationId}`);
        const response = await makeRequest(`${API_BASE_URL}/merchants/${applicationId}`);
        const data = await response.json();
        if (data.success) {
          console.log(`   Status: ${data.data.status}`);
        }
        return data;
      } catch (error) {
        console.error('❌ Get application error:', error);
        return { success: false };
      }
    }, 1000);
  },

  deleteDraft: async (applicationId) => {
    return rateLimiter.execute(`deleteDraft_${applicationId}`, async () => {
      try {
        console.log(`🗑️ Deleting draft: ${applicationId}`);
        const response = await makeRequest(`${API_BASE_URL}/merchants/${applicationId}`, {
          method: 'DELETE',
        });
        const data = await response.json();
        return data;
      } catch (error) {
        console.error('❌ Delete draft error:', error);
        return { success: false, message: error.message };
      }
    }, 1000);
  },

  // ============ NOTIFICATION APIS (With Caching) ============

  getNotifications: async (filter = 'all', limit = 50, offset = 0) => {
    const cacheKey = `getNotifications_${filter}_${limit}_${offset}`;
    return rateLimiter.execute(cacheKey, async () => {
      try {
        console.log(`📋 Fetching notifications - Filter: ${filter}`);
        const response = await makeRequest(
          `${API_BASE_URL}/notifications?filter=${filter}&limit=${limit}&offset=${offset}`
        );
        const data = await response.json();
        return data;
      } catch (error) {
        console.error('❌ Get notifications error:', error);
        return { success: false, data: { notifications: [] } };
      }
    }, 2000);
  },

  getUnreadCount: async () => {
    try {
      // Check cache first to reduce API calls
      const now = Date.now();
      if (cachedUnreadCount !== null && (now - lastUnreadFetch) < UNREAD_CACHE_DURATION) {
        console.log('📋 Returning cached unread count:', cachedUnreadCount);
        return { success: true, unreadCount: cachedUnreadCount };
      }
      
      console.log('📋 Fetching fresh unread count...');
      const response = await makeRequest(`${API_BASE_URL}/notifications/unread-count`);
      const data = await response.json();
      
      if (data.success) {
        cachedUnreadCount = data.data.unreadCount;
        lastUnreadFetch = now;
        console.log('📥 Unread count response:', data);
        return { success: true, unreadCount: cachedUnreadCount };
      }
      
      // If API fails but we have cached value, return it
      if (cachedUnreadCount !== null) {
        console.log('⚠️ API failed, returning cached unread count:', cachedUnreadCount);
        return { success: true, unreadCount: cachedUnreadCount };
      }
      
      return { success: false, unreadCount: 0 };
    } catch (error) {
      console.error('❌ Get unread count error:', error);
      // Return cached value if available
      if (cachedUnreadCount !== null) {
        return { success: true, unreadCount: cachedUnreadCount };
      }
      return { success: false, unreadCount: 0 };
    }
  },

  // Force refresh unread count (use after marking as read)
  refreshUnreadCount: async () => {
    try {
      console.log('📋 Forcing refresh of unread count...');
      const response = await makeRequest(`${API_BASE_URL}/notifications/unread-count`);
      const data = await response.json();
      
      if (data.success) {
        cachedUnreadCount = data.data.unreadCount;
        lastUnreadFetch = Date.now();
        console.log('📥 Unread count refreshed:', data);
        return { success: true, unreadCount: cachedUnreadCount };
      }
      return { success: false, unreadCount: cachedUnreadCount !== null ? cachedUnreadCount : 0 };
    } catch (error) {
      console.error('❌ Refresh unread count error:', error);
      return { success: false, unreadCount: cachedUnreadCount !== null ? cachedUnreadCount : 0 };
    }
  },

  markNotificationAsRead: async (notificationId) => {
    try {
      console.log(`📋 Marking notification as read: ${notificationId}`);
      const response = await makeRequest(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: 'PUT',
      });
      const data = await response.json();
      
      if (data.success) {
        // Invalidate cache and refresh
        cachedUnreadCount = null;
        lastUnreadFetch = 0;
      }
      
      return data;
    } catch (error) {
      console.error('❌ Mark as read error:', error);
      return { success: false };
    }
  },

  markAllNotificationsAsRead: async () => {
    try {
      console.log('📋 Marking all notifications as read');
      const response = await makeRequest(`${API_BASE_URL}/notifications/read-all`, {
        method: 'PUT',
      });
      const data = await response.json();
      
      if (data.success) {
        // Invalidate cache and refresh
        cachedUnreadCount = null;
        lastUnreadFetch = 0;
      }
      
      return data;
    } catch (error) {
      console.error('❌ Mark all as read error:', error);
      return { success: false };
    }
  },

  deleteNotification: async (notificationId) => {
    try {
      console.log(`🗑️ Deleting notification: ${notificationId}`);
      const response = await makeRequest(`${API_BASE_URL}/notifications/${notificationId}`, {
        method: 'DELETE',
      });
      const data = await response.json();
      
      if (data.success) {
        // Invalidate cache
        cachedUnreadCount = null;
        lastUnreadFetch = 0;
      }
      
      return data;
    } catch (error) {
      console.error('❌ Delete notification error:', error);
      return { success: false };
    }
  },
};

export default ConnectionApi;