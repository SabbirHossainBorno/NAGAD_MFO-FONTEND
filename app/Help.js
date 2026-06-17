// app/Help.js - FIXED VERSION
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  TextInput,
  StatusBar,
  Dimensions,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Navbar from "../components/Navbar";
import BottomNavbar from "../components/BottomNavbar";
import { useTheme } from "../constants/ThemeContext";

const { width } = Dimensions.get('window');

const FAQ_ITEMS = [
  {
    id: '1',
    question: 'How do I create a new merchant application?',
    answer: 'Tap the "Add Merchant" button from the Dashboard or Merchant List screen. Fill in the required information step by step, upload necessary documents, and submit for review.',
  },
  {
    id: '2',
    question: 'How long does application review take?',
    answer: 'Application review typically takes 3-5 business days. You will receive a notification once your application is approved or rejected.',
  },
  {
    id: '3',
    question: 'What documents are required for application?',
    answer: 'Required documents include: Trade License, NID copy, Passport size photo, Bank account information, and TIN certificate (if applicable).',
  },
  {
    id: '4',
    question: 'How do I check my application status?',
    answer: 'Go to Merchant List, find your application, and tap on it to view details. The status will be shown as Pending, Approved, Rejected, or Returned.',
  },
  {
    id: '5',
    question: 'What does "Returned" status mean?',
    answer: 'Returned means your application needs corrections. Check the comments, make the required changes, and resubmit for review.',
  },
  {
    id: '6',
    question: 'How do I contact support?',
    answer: 'You can call our helpline at 16483 or email support@nagad.com.bd. Our support team is available 24/7.',
  },
];

const CONTACT_INFO = [
  { icon: 'call-outline', title: 'Helpline', value: '16483', color: '#10B981', action: 'call' },
  { icon: 'mail-outline', title: 'Email', value: 'support@nagad.com.bd', color: '#3B82F6', action: 'email' },
  { icon: 'logo-whatsapp', title: 'WhatsApp', value: '+880 1714 123 456', color: '#25D366', action: 'whatsapp' },
  { icon: 'globe-outline', title: 'Website', value: 'www.nagad.com.bd', color: '#8B5CF6', action: 'web' },
];

export default function Help() {
  const router = useRouter();
  const { theme, isDarkMode } = useTheme();
  const [expandedId, setExpandedId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleContact = (type, value) => {
    if (type === 'call') {
      Linking.openURL(`tel:${value}`);
    } else if (type === 'email') {
      Linking.openURL(`mailto:${value}`);
    } else if (type === 'whatsapp') {
      Linking.openURL(`https://wa.me/${value.replace(/[^0-9]/g, '')}`);
    } else if (type === 'web') {
      Linking.openURL(`https://${value}`);
    }
  };

  const filteredFAQs = FAQ_ITEMS.filter(item =>
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.primary} />
      <Navbar title="Help & Support" showBack />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        {/* Hero Section */}
        <LinearGradient
          colors={[theme.primary, theme.primaryDark]}
          style={styles.heroSection}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="help-circle" size={48} color="#fff" />
          <Text style={styles.heroTitle}>How can we help you?</Text>
          <Text style={styles.heroSubtitle}>Find answers to common questions</Text>
        </LinearGradient>

        {/* Search Bar */}
        <View style={[styles.searchContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <Ionicons name="search-outline" size={20} color={theme.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search questions..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={theme.textSecondary} />
            </Pressable>
          )}
        </View>

        {/* FAQ Section */}
        <View style={styles.faqSection}>
          <View style={styles.sectionHeader}>
            <LinearGradient
              colors={[theme.primary + '20', theme.primaryDark + '10']}
              style={styles.sectionIcon}
            >
              <Ionicons name="chatbubbles-outline" size={18} color={theme.primary} />
            </LinearGradient>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Frequently Asked Questions</Text>
          </View>

          {filteredFAQs.length === 0 ? (
            <View style={[styles.emptyState, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Ionicons name="search-outline" size={48} color={theme.textSecondary} />
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>No results found</Text>
              <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>Try a different search term</Text>
            </View>
          ) : (
            filteredFAQs.map((item, index) => (
              <Pressable
                key={item.id}
                onPress={() => toggleExpand(item.id)}
                style={({ pressed }) => [
                  styles.faqItem,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    transform: [{ scale: pressed ? 0.99 : 1 }],
                  },
                  index > 0 && styles.faqItemMargin,
                ]}
              >
                <View style={styles.faqHeader}>
                  <View style={[styles.faqIcon, { backgroundColor: theme.primary + '10' }]}>
                    <Ionicons name="help-circle-outline" size={20} color={theme.primary} />
                  </View>
                  <Text style={[styles.faqQuestion, { color: theme.text, flex: 1 }]}>
                    {item.question}
                  </Text>
                  <Ionicons
                    name={expandedId === item.id ? 'chevron-up' : 'chevron-down'}
                    size={20}
                    color={theme.textSecondary}
                  />
                </View>
                {expandedId === item.id && (
                  <View style={styles.faqAnswer}>
                    <Text style={[styles.faqAnswerText, { color: theme.textSecondary }]}>
                      {item.answer}
                    </Text>
                  </View>
                )}
              </Pressable>
            ))
          )}
        </View>

        {/* Contact Section */}
        <View style={styles.contactSection}>
          <View style={styles.sectionHeader}>
            <LinearGradient
              colors={[theme.primary + '20', theme.primaryDark + '10']}
              style={styles.sectionIcon}
            >
              <Ionicons name="call-outline" size={18} color={theme.primary} />
            </LinearGradient>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Contact Us</Text>
          </View>

          <View style={styles.contactGrid}>
            {CONTACT_INFO.map((contact, index) => (
              <Pressable
                key={index}
                onPress={() => handleContact(contact.action, contact.value)}
                style={({ pressed }) => [
                  styles.contactCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.border,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
              >
                <LinearGradient
                  colors={[contact.color + '20', contact.color + '10']}
                  style={styles.contactIcon}
                >
                  <Ionicons name={contact.icon} size={24} color={contact.color} />
                </LinearGradient>
                <Text style={[styles.contactTitle, { color: theme.text }]}>{contact.title}</Text>
                <Text style={[styles.contactValue, { color: contact.color }]}>{contact.value}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Office Hours */}
        <View style={[styles.officeCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.officeHeader}>
            <LinearGradient
              colors={[theme.primary + '20', theme.primaryDark + '10']}
              style={styles.officeIcon}
            >
              <Ionicons name="time-outline" size={22} color={theme.primary} />
            </LinearGradient>
            <Text style={[styles.officeTitle, { color: theme.text }]}>Office Hours</Text>
          </View>
          <View style={styles.officeRow}>
            <Text style={[styles.officeDay, { color: theme.textSecondary }]}>Sunday - Thursday</Text>
            <Text style={[styles.officeTime, { color: theme.text }]}>9:00 AM - 6:00 PM</Text>
          </View>
          <View style={styles.officeRow}>
            <Text style={[styles.officeDay, { color: theme.textSecondary }]}>Friday - Saturday</Text>
            <Text style={[styles.officeTime, { color: theme.text }]}>Closed</Text>
          </View>
        </View>
      </ScrollView>

      <BottomNavbar />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingBottom: 30 },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 40,
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginTop: 16,
  },
  heroSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 14, paddingVertical: 0 },
  faqSection: { paddingHorizontal: 16, marginBottom: 24 },
  contactSection: { paddingHorizontal: 16, marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  sectionIcon: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { fontSize: 16, fontWeight: '700' },
  faqItem: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  faqItemMargin: { marginTop: 10 },
  faqHeader: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  faqIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  faqQuestion: { fontSize: 14, fontWeight: '600' },
  faqAnswer: { paddingHorizontal: 14, paddingBottom: 14, paddingTop: 4 },
  faqAnswerText: { fontSize: 13, lineHeight: 20 },
  contactGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  contactCard: {
    flex: 1,
    minWidth: (width - 42) / 2,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 8,
  },
  contactIcon: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center' },
  contactTitle: { fontSize: 12, fontWeight: '500' },
  contactValue: { fontSize: 13, fontWeight: '700' },
  officeCard: { marginHorizontal: 16, borderRadius: 14, borderWidth: 1, padding: 16 },
  officeHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
  officeIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  officeTitle: { fontSize: 15, fontWeight: '700' },
  officeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  officeDay: { fontSize: 13, fontWeight: '500' },
  officeTime: { fontSize: 13, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingVertical: 40, borderRadius: 14, borderWidth: 1, gap: 8 },
  emptyText: { fontSize: 16, fontWeight: '600' },
  emptySubtext: { fontSize: 13 },
});