// components/BottomNavbar.js
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../constants/ThemeContext';

const NAV_ITEMS = [
  { name: 'Home',  icon: 'home-outline',          activeIcon: 'home',          route: '/Dashboard'    },
  { name: 'List',  icon: 'list-outline',           activeIcon: 'list',          route: '/MerchantList' },
  { name: 'Add',   icon: 'add',                    activeIcon: 'add',           route: '/AddMerchant', isSpecial: true },
  { name: 'Draft', icon: 'document-text-outline',  activeIcon: 'document-text', route: '/Drafts'       },
  { name: 'Menu',  icon: 'menu-outline',           activeIcon: 'menu',          route: '/More'         },
];

// ─── Pulsing ring for Add button ─────────────────────────────────────────────
function PulseRing({ color }) {
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulse = (anim, delay) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1600,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    pulse(ring1, 0);
    pulse(ring2, 700);
  }, []);

  const ringStyle = (anim) => ({
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: color,
    transform: [
      {
        scale: anim.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.75],
        }),
      },
    ],
    opacity: anim.interpolate({
      inputRange: [0, 0.3, 1],
      outputRange: [0.8, 0.5, 0],
    }),
  });

  return (
    <>
      <Animated.View pointerEvents="none" style={ringStyle(ring1)} />
      <Animated.View pointerEvents="none" style={ringStyle(ring2)} />
    </>
  );
}

// ─── Regular nav item ─────────────────────────────────────────────────────────
function NavItem({ item, active, isDarkMode, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const dotWidth = useRef(new Animated.Value(active ? 16 : 0)).current;

  useEffect(() => {
    Animated.spring(dotWidth, {
      toValue: active ? 16 : 0,
      damping: 12,
      stiffness: 180,
      useNativeDriver: false,
    }).start();
  }, [active]);

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.82, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, damping: 8, stiffness: 200, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  const activeColor  = isDarkMode ? '#ff4444' : '#c0001a';
  const inactiveColor = isDarkMode ? 'rgba(255,255,255,0.32)' : 'rgba(0,0,0,0.28)';
  const iconColor    = active ? activeColor : inactiveColor;
  const labelColor   = active ? activeColor : inactiveColor;

  return (
    <Pressable onPress={handlePress} style={styles.item} hitSlop={6}>
      <Animated.View style={{ transform: [{ scale }], alignItems: 'center' }}>
        <Ionicons
          name={active ? item.activeIcon : item.icon}
          size={22}
          color={iconColor}
        />
        <Text style={[styles.label, { color: labelColor, fontWeight: active ? '700' : '500' }]}>
          {item.name}
        </Text>
        {/* Active indicator dot */}
        <Animated.View
          style={[
            styles.activeDot,
            { width: dotWidth, backgroundColor: activeColor },
          ]}
        />
      </Animated.View>
    </Pressable>
  );
}

// ─── Special Add button ───────────────────────────────────────────────────────
function AddButton({ isDarkMode, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.88, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, damping: 7, stiffness: 200, useNativeDriver: true }),
    ]).start();
    onPress();
  };

  const ringColor = isDarkMode ? 'rgba(192,0,26,0.75)' : 'rgba(192,0,26,0.55)';
  const labelColor = isDarkMode ? '#ff6b6b' : '#c0001a';

  return (
    <Pressable onPress={handlePress} style={styles.addWrap} hitSlop={6}>
      <Animated.View style={{ transform: [{ scale }], alignItems: 'center' }}>
        <View style={styles.addOuter}>
          {/* Pulse rings */}
          <PulseRing color={ringColor} />
          {/* Button */}
          <View style={styles.addBtn}>
            <Ionicons name="add" size={28} color="#fff" />
          </View>
        </View>
        <Text style={[styles.addLabel, { color: labelColor }]}>Add</Text>
      </Animated.View>
    </Pressable>
  );
}

// ─── Main BottomNavbar ────────────────────────────────────────────────────────
export default function BottomNavbar() {
  const router   = useRouter();
  const pathname = usePathname();
  const { isDarkMode } = useTheme();

  const isActive = (route) => pathname === route;

  const barBg     = isDarkMode ? 'rgba(14,0,0,0.97)' : 'rgba(255,255,255,0.98)';
  const barBorder = isDarkMode ? 'rgba(255,80,80,0.12)' : 'rgba(0,0,0,0.08)';
  const shadowColor = isDarkMode ? '#000' : '#7a0000';

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: barBg,
          borderTopColor: barBorder,
          shadowColor,
        },
      ]}
    >
      {NAV_ITEMS.map((item) => {
        if (item.isSpecial) {
          return (
            <AddButton
              key={item.name}
              isDarkMode={isDarkMode}
              onPress={() => router.push(item.route)}
            />
          );
        }
        return (
          <NavItem
            key={item.name}
            item={item}
            active={isActive(item.route)}
            isDarkMode={isDarkMode}
            onPress={() => router.push(item.route)}
          />
        );
      })}
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 24 : 10,
    borderTopWidth: 1,
    // Shadow
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 20,
  },

  // Regular item
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  label: {
    fontSize: 10,
    marginTop: 3,
    letterSpacing: 0.2,
  },
  activeDot: {
    height: 3,
    borderRadius: 2,
    marginTop: 4,
  },

  // Add button
  addWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -24,
  },
  addOuter: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#c0001a',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#7a0000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 10,
    elevation: 8,
    // subtle inner gradient feel via a slightly lighter top
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  addLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 6,
    letterSpacing: 0.2,
  },
});