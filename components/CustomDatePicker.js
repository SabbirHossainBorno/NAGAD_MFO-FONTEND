// components/CustomDatePicker.js - With optional age restriction
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Modal, Pressable, ScrollView,
  Dimensions, TouchableOpacity, Platform
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function CustomDatePicker({ 
  visible, 
  onClose, 
  onDateSelect, 
  theme, 
  isDarkMode,
  minDate = null,
  maxDate = null,
  futureOnly = false,
  minAge = null,  // Optional - only applies when set (e.g., 18 for DOB)
  title = "Select Date"  // Customizable title
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  // Calculate min and max dates based on age restriction (if applied)
  const getMinSelectableDate = () => {
    if (minDate) return new Date(minDate);
    if (minAge) {
      // Minimum date: 100 years ago (oldest allowed)
      const min = new Date();
      min.setFullYear(min.getFullYear() - 100);
      return min;
    }
    return null;
  };
  
  const getMaxSelectableDate = () => {
    if (maxDate) return new Date(maxDate);
    if (futureOnly) return new Date(); // No future dates
    if (minAge) {
      // Maximum date: minAge years ago from today
      const max = new Date();
      max.setFullYear(max.getFullYear() - minAge);
      max.setHours(23, 59, 59, 999);
      return max;
    }
    // If no restrictions, allow dates up to 10 years in future
    const max = new Date();
    max.setFullYear(max.getFullYear() + 10);
    return max;
  };

  const getDaysInMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };
  
  const getFirstDayOfMonth = (date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  // Get years based on context
  const getYears = () => {
    const years = [];
    const currentYear = new Date().getFullYear();
    let startYear, endYear;
    
    if (minAge) {
      // For DOB: Show from 100 years ago to current year
      startYear = currentYear - 100;
      endYear = currentYear;
    } else {
      // For other dates: Show from 50 years ago to 20 years in future
      startYear = currentYear - 50;
      endYear = currentYear + 20;
    }
    
    for (let i = endYear; i >= startYear; i--) {
      years.push(i);
    }
    return years;
  };

  const changeMonth = (increment) => {
    const newDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + increment, 1);
    setCurrentMonth(newDate);
    setSelectedDate(null);
    setErrorMessage('');
  };

  const selectYear = (year) => {
    setCurrentMonth(new Date(year, currentMonth.getMonth(), 1));
    setShowYearPicker(false);
    setSelectedDate(null);
    setErrorMessage('');
  };

  // Validate if date is selectable
  const isDateValid = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check future dates
    if (futureOnly && date <= today) {
      setErrorMessage('Please select a future date');
      return false;
    }
    
    // Check age restriction (if applied)
    if (minAge) {
      let age = today.getFullYear() - date.getFullYear();
      const monthDiff = today.getMonth() - date.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
        age--;
      }
      
      if (age < minAge) {
        setErrorMessage(`You must be at least ${minAge} years old`);
        return false;
      }
      
      if (date > today) {
        setErrorMessage('Date cannot be in the future');
        return false;
      }
    }
    
    // Check custom min/max dates
    if (minDate) {
      const min = new Date(minDate);
      min.setHours(0, 0, 0, 0);
      if (date < min) {
        setErrorMessage(`Date must be after ${minDate}`);
        return false;
      }
    }
    
    if (maxDate) {
      const max = new Date(maxDate);
      max.setHours(0, 0, 0, 0);
      if (date > max) {
        setErrorMessage(`Date must be before ${maxDate}`);
        return false;
      }
    }
    
    setErrorMessage('');
    return true;
  };

  const selectDate = (day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    
    if (isDateValid(date)) {
      setSelectedDate(date);
    }
  };

  const confirmDate = () => {
    if (selectedDate && isDateValid(selectedDate)) {
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;
      console.log('Confirming date:', formattedDate);
      onDateSelect(formattedDate);
      onClose();
    }
  };

  // Check if a specific day is selectable
  const isDaySelectable = (day) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    if (futureOnly && date <= today) return false;
    
    if (minAge) {
      if (date > today) return false;
      
      let age = today.getFullYear() - date.getFullYear();
      const monthDiff = today.getMonth() - date.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
        age--;
      }
      if (age < minAge) return false;
    }
    
    if (minDate) {
      const min = new Date(minDate);
      min.setHours(0, 0, 0, 0);
      if (date < min) return false;
    }
    
    if (maxDate) {
      const max = new Date(maxDate);
      max.setHours(0, 0, 0, 0);
      if (date > max) return false;
    }
    
    return true;
  };

  // Get day style based on selectability
  const getDayStyle = (day, isSelected, isToday) => {
    const selectable = isDaySelectable(day);
    
    if (!selectable) {
      return {
        opacity: 0.3,
        backgroundColor: 'transparent'
      };
    }
    
    if (isSelected) {
      return {
        backgroundColor: theme.primary,
        borderRadius: 25
      };
    }
    
    return {
      backgroundColor: 'transparent'
    };
  };

  // Reset when modal opens
  useEffect(() => {
    if (visible) {
      console.log('Date picker modal opened:', title);
      setCurrentMonth(new Date());
      setSelectedDate(null);
      setShowYearPicker(false);
      setErrorMessage('');
    }
  }, [visible, title]);

  // Navigate to current month/year
  const goToCurrent = () => {
    setCurrentMonth(new Date());
    setSelectedDate(null);
    setErrorMessage('');
  };

  // Get info text based on context
  const getInfoText = () => {
    if (minAge) {
      return `You must be at least ${minAge} years old`;
    }
    if (futureOnly) {
      return 'Only future dates are selectable';
    }
    return null;
  };

  const infoText = getInfoText();

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent={true}
    >
      {/* Full screen blur background - Same as pre-validation success modal */}
      <BlurView 
        intensity={isDarkMode ? 60 : 90}
        tint={isDarkMode ? "light" : "dark"}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Pressable to close modal when tapping outside */}
      <Pressable 
        style={StyleSheet.absoluteFillObject} 
        onPress={onClose} 
      />
      
      <View style={styles.modalContainer}>
        <View style={[styles.datePickerContainer, { backgroundColor: theme.card }]}>
          
          {/* Header */}
          <LinearGradient colors={[theme.primary, theme.primaryDark]} style={styles.header}>
            <Text style={styles.headerTitle}>{title}</Text>
            <Pressable onPress={onClose} style={styles.headerClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </Pressable>
          </LinearGradient>
          
          {/* Month/Year Selector */}
          <View style={[styles.selectorContainer, { borderBottomColor: theme.border }]}>
            <Pressable onPress={() => changeMonth(-1)} style={styles.arrowButton}>
              <Ionicons name="chevron-back" size={24} color={theme.text} />
            </Pressable>
            
            <Pressable onPress={() => setShowYearPicker(!showYearPicker)} style={styles.monthYearButton}>
              <Text style={[styles.monthYearText, { color: theme.text }]}>
                {months[currentMonth.getMonth()]} {currentMonth.getFullYear()}
              </Text>
              <Ionicons name="chevron-down" size={18} color={theme.textSecondary} />
            </Pressable>
            
            <Pressable onPress={() => changeMonth(1)} style={styles.arrowButton}>
              <Ionicons name="chevron-forward" size={24} color={theme.text} />
            </Pressable>
          </View>
          
          {/* Year Picker Modal */}
          {showYearPicker && (
            <View style={[styles.yearPickerContainer, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <View style={styles.yearPickerHeader}>
                <Text style={[styles.yearPickerTitle, { color: theme.text }]}>Select Year</Text>
                <Pressable onPress={goToCurrent}>
                  <Text style={[styles.currentYearButton, { color: theme.primary }]}>Current</Text>
                </Pressable>
              </View>
              <ScrollView showsVerticalScrollIndicator={false}>
                {getYears().map((year) => {
                  const currentYear = new Date().getFullYear();
                  const isDisabled = minAge ? (year > currentYear) : false;
                  
                  return (
                    <Pressable
                      key={year}
                      style={[
                        styles.yearOption, 
                        currentMonth.getFullYear() === year && { backgroundColor: theme.primary + '20' },
                        isDisabled && styles.yearOptionDisabled
                      ]}
                      onPress={() => !isDisabled && selectYear(year)}
                      disabled={isDisabled}
                    >
                      <Text style={[
                        styles.yearOptionText, 
                        { color: isDisabled ? theme.textSecondary : theme.text },
                        currentMonth.getFullYear() === year && { color: theme.primary, fontWeight: 'bold' }
                      ]}>
                        {year}
                      </Text>
                      {isDisabled && (
                        <Text style={[styles.disabledBadge, { color: theme.textSecondary }]}>Future</Text>
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>
          )}
          
          {/* Weekday Headers */}
          <View style={[styles.weekdayContainer, { borderBottomColor: theme.border }]}>
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => (
              <Text key={index} style={[styles.weekdayText, { color: theme.textSecondary }]}>
                {day}
              </Text>
            ))}
          </View>
          
          {/* Calendar Grid */}
          <View style={styles.calendarGrid}>
            {(() => {
              const totalDays = getDaysInMonth(currentMonth);
              const startDay = getFirstDayOfMonth(currentMonth);
              const today = new Date();
              const currentYear = currentMonth.getFullYear();
              const currentMonthIndex = currentMonth.getMonth();
              
              const days = [];
              
              // Add empty cells for days before month starts
              for (let i = 0; i < startDay; i++) {
                days.push(
                  <View key={`empty-${i}`} style={styles.calendarDayEmpty} />
                );
              }
              
              // Add actual days of the month
              for (let i = 1; i <= totalDays; i++) {
                const isSelected = selectedDate && 
                                  selectedDate.getDate() === i && 
                                  selectedDate.getMonth() === currentMonthIndex && 
                                  selectedDate.getFullYear() === currentYear;
                
                const isToday = today.getDate() === i && 
                                today.getMonth() === currentMonthIndex && 
                                today.getFullYear() === currentYear;
                
                const selectable = isDaySelectable(i);
                
                days.push(
                  <Pressable
                    key={i}
                    style={[
                      styles.calendarDay,
                      getDayStyle(i, isSelected, isToday)
                    ]}
                    onPress={() => selectable && selectDate(i)}
                    disabled={!selectable}
                  >
                    <Text style={[
                      styles.calendarDayText,
                      { 
                        color: !selectable 
                          ? theme.textSecondary 
                          : (isSelected ? '#fff' : theme.text)
                      },
                      isToday && !isSelected && selectable && { color: theme.primary, fontWeight: 'bold' }
                    ]}>
                      {i}
                    </Text>
                  </Pressable>
                );
              }
              
              return days;
            })()}
          </View>
          
          {/* Info Message */}
          {infoText && (
            <View style={[styles.infoContainer, { backgroundColor: theme.primary + '10' }]}>
              <Ionicons name="information-circle" size={16} color={theme.primary} />
              <Text style={[styles.infoText, { color: theme.primary }]}>{infoText}</Text>
            </View>
          )}
          
          {/* Error Message */}
          {errorMessage && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={18} color="#f44336" />
              <Text style={[styles.errorText, { color: '#f44336' }]}>{errorMessage}</Text>
            </View>
          )}
          
          {/* Selected Date Display */}
          {selectedDate && !errorMessage && (
            <View style={[styles.selectedDateContainer, { borderTopColor: theme.border }]}>
              <Text style={[styles.selectedDateLabel, { color: theme.textSecondary }]}>Selected Date:</Text>
              <Text style={[styles.selectedDateValue, { color: theme.primary }]}>
                {selectedDate.toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </Text>
            </View>
          )}
          
          {/* Confirm Button */}
          <Pressable 
            onPress={confirmDate} 
            disabled={!selectedDate || !!errorMessage}
            style={[
              styles.confirmButton, 
              { backgroundColor: (selectedDate && !errorMessage) ? theme.primary : theme.border }
            ]}
          >
            <Text style={[
              styles.confirmButtonText, 
              { color: (selectedDate && !errorMessage) ? '#fff' : theme.textSecondary }
            ]}>
              Confirm Date
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  datePickerContainer: {
    width: width - 40,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 15,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  headerClose: {
    padding: 4,
  },
  selectorContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  arrowButton: {
    padding: 8,
    minWidth: 40,
    alignItems: 'center',
  },
  monthYearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  monthYearText: {
    fontSize: 16,
    fontWeight: '600',
  },
  yearPickerContainer: {
    position: 'absolute',
    top: 100,
    left: 20,
    right: 20,
    maxHeight: 250,
    borderRadius: 12,
    borderWidth: 1,
    zIndex: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  yearPickerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  yearPickerTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  currentYearButton: {
    fontSize: 14,
    fontWeight: '600',
  },
  yearOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  yearOptionDisabled: {
    opacity: 0.5,
  },
  yearOptionText: {
    fontSize: 16,
  },
  disabledBadge: {
    fontSize: 12,
  },
  weekdayContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  weekdayText: {
    width: (width - 80) / 7,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
  },
  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 8,
    paddingVertical: 12,
    minHeight: 280,
  },
  calendarDay: {
    width: (width - 80) / 7,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  calendarDayEmpty: {
    width: (width - 80) / 7,
    height: 44,
  },
  calendarDayText: {
    fontSize: 15,
    fontWeight: '500',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 8,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 12,
    fontWeight: '500',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 8,
    paddingVertical: 8,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '500',
  },
  selectedDateContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    borderTopWidth: 1,
    marginHorizontal: 16,
  },
  selectedDateLabel: {
    fontSize: 14,
  },
  selectedDateValue: {
    fontSize: 16,
    fontWeight: '700',
  },
  confirmButton: {
    margin: 16,
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});