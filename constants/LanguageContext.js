// contexts/LanguageContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const LanguageContext = createContext();

export const translations = {
  en: {
    // Common
    back: "Back",
    notifications: "Notifications",
    settings: "Settings",
    logout: "Logout",
    
    // Splash
    nagadMFO: "NAGAD MFO",
    letsBegin: "Let's Begin",
    
    // Login
    login: "Login",
    email: "Email",
    password: "Password",
    forgotPassword: "Forgot Password?",
    loginButton: "Login",
    
    // Dashboard
    dashboard: "Dashboard",
    welcome: "Welcome to NAGAD MFO",
    quickStats: "Quick Stats",
    recentActivity: "Recent Activity",
    totalUsers: "Total Users",
    activeLoans: "Active Loans",
    totalRevenue: "Total Revenue",
    
    // Profile
    profile: "Profile",
    personalInfo: "Personal Information",
    fullName: "Full Name",
    phoneNumber: "Phone Number",
    emailAddress: "Email Address",
    memberSince: "Member Since",
    editProfile: "Edit Profile",
    
    // Settings
    appearance: "Appearance",
    darkMode: "Dark Mode",
    lightMode: "Light Mode",
    language: "Language",
    english: "English",
    bangla: "বাংলা",
    about: "About",
    version: "Version",
    
    // Notifications
    noNotifications: "No notifications yet",
    notificationMessage: "You're all caught up!",
    
    // More Menu
    moreOptions: "More Options",
  },
  bn: {
    // Common
    back: "পিছনে",
    notifications: "বিজ্ঞপ্তি",
    settings: "সেটিংস",
    logout: "লগআউট",
    
    // Splash
    nagadMFO: "ন্যাগেড এমএফও",
    letsBegin: "শুরু করা যাক",
    
    // Login
    login: "লগইন",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    forgotPassword: "পাসওয়ার্ড ভুলে গেছেন?",
    loginButton: "লগইন",
    
    // Dashboard
    dashboard: "ড্যাশবোর্ড",
    welcome: "ন্যাগেড এমএফও-তে স্বাগতম",
    quickStats: "দ্রুত পরিসংখ্যান",
    recentActivity: "সাম্প্রতিক কার্যকলাপ",
    totalUsers: "মোট ব্যবহারকারী",
    activeLoans: "সক্রিয় ঋণ",
    totalRevenue: "মোট আয়",
    
    // Profile
    profile: "প্রোফাইল",
    personalInfo: "ব্যক্তিগত তথ্য",
    fullName: "পূর্ণ নাম",
    phoneNumber: "ফোন নম্বর",
    emailAddress: "ইমেইল ঠিকানা",
    memberSince: "সদস্য থেকে",
    editProfile: "প্রোফাইল সম্পাদনা করুন",
    
    // Settings
    appearance: "চেহারা",
    darkMode: "ডার্ক মোড",
    lightMode: "লাইট মোড",
    language: "ভাষা",
    english: "ইংরেজি",
    bangla: "বাংলা",
    about: "সম্পর্কে",
    version: "সংস্করণ",
    
    // Notifications
    noNotifications: "কোনো বিজ্ঞপ্তি নেই",
    notificationMessage: "আপনি সব আপডেট পড়েছেন!",
    
    // More Menu
    moreOptions: "আরও বিকল্প",
  }
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('en');
  const [t, setT] = useState(translations.en);

  useEffect(() => {
    loadLanguage();
  }, []);

  useEffect(() => {
    setT(translations[language]);
    AsyncStorage.setItem('language', language);
  }, [language]);

  const loadLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('language');
      if (savedLanguage) {
        setLanguage(savedLanguage);
      }
    } catch (error) {
      console.error('Error loading language:', error);
    }
  };

  const changeLanguage = (lang) => {
    setLanguage(lang);
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};