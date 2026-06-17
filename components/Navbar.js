// components/Navbar.js - Updated with caching and reduced polling
import { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
  StatusBar,
  Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { useTheme } from "../constants/ThemeContext";
import ConnectionApi from '../services/ConnectionApi';

// ─── Color Palette ────────────────────────────────────────────────────────────
const COLORS = {
  light: {
    gradStart:    '#c0001a',
    gradMid:      '#8b0000',
    gradEnd:      '#5a0000',
    btnBg:        'rgba(255,255,255,0.16)',
    btnBorder:    'rgba(255,255,255,0.28)',
    dotColor:     'rgba(255,255,255,0.85)',
    bottomLine:   ['transparent', 'rgba(255,255,255,0.28)', 'transparent'],
    arcBorder:    'rgba(255,255,255,0.10)',
    shadow:       '#3a0000',
    badgeBg:      '#ffffff',
    badgeBorder:  '#8b0000',
    badgeText:    '#8b0000',
    notifIcon:    '#fff',
    notifBtnBg:   'rgba(255,255,255,0.16)',
    notifBorder:  'rgba(255,255,255,0.28)',
  },
  dark: {
    gradStart:    '#1a0000',
    gradMid:      '#3d0000',
    gradEnd:      '#600000',
    btnBg:        'rgba(255,255,255,0.08)',
    btnBorder:    'rgba(255,100,100,0.18)',
    dotColor:     '#c0001a',
    bottomLine:   ['transparent', 'rgba(192,0,26,0.55)', 'transparent'],
    arcBorder:    'rgba(192,0,26,0.14)',
    shadow:       '#000000',
    badgeBg:      '#ff3333',
    badgeBorder:  '#1a0000',
    badgeText:    '#fff',
    notifIcon:    '#ff8080',
    notifBtnBg:   'rgba(192,0,26,0.22)',
    notifBorder:  'rgba(192,0,26,0.40)',
  },
};

// Cache for unread count
let cachedUnreadCount = null;
let lastFetchTime = 0;
const CACHE_DURATION = 30000; // 30 seconds cache

// ─── Animated Badge ───────────────────────────────────────────────────────────
function Badge({ count, palette }) {
  const scale = useRef(new Animated.Value(0)).current;
  const prevCount = useRef(count);

  useEffect(() => {
    if (count !== prevCount.current) {
      scale.setValue(0.5);
      prevCount.current = count;
    }
    Animated.spring(scale, {
      toValue: count > 0 ? 1 : 0,
      damping: 9,
      stiffness: 240,
      useNativeDriver: true,
    }).start();
  }, [count]);

  if (!count || count === 0) return null;

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          transform: [{ scale }],
          backgroundColor: palette.badgeBg,
          borderColor: palette.badgeBorder,
        },
      ]}
    >
      <Text style={[styles.badgeText, { color: palette.badgeText }]}>
        {count > 9 ? '9+' : count}
      </Text>
    </Animated.View>
  );
}

// ─── Icon Button ──────────────────────────────────────────────────────────────
function IconButton({ onPress, iconName, bg, border, iconColor }) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.85, duration: 70, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, damping: 7, stiffness: 220, useNativeDriver: true }),
    ]).start();
    onPress?.();
  };

  return (
    <Pressable onPress={handlePress} hitSlop={10}>
      <Animated.View
        style={[
          styles.iconBtn,
          { backgroundColor: bg, borderColor: border, transform: [{ scale }] },
        ]}
      >
        <Ionicons name={iconName} size={20} color={iconColor} />
      </Animated.View>
    </Pressable>
  );
}

// ─── Helper to fetch unread count with caching ─────────────────────────────────
async function fetchUnreadCount() {
  const now = Date.now();
  
  // Return cached value if still valid
  if (cachedUnreadCount !== null && (now - lastFetchTime) < CACHE_DURATION) {
    console.log('📋 Using cached unread count:', cachedUnreadCount);
    return cachedUnreadCount;
  }
  
  try {
    const result = await ConnectionApi.getUnreadCount();
    if (result.success) {
      cachedUnreadCount = result.unreadCount;
      lastFetchTime = now;
      console.log('📋 Fetched fresh unread count:', cachedUnreadCount);
      return cachedUnreadCount;
    }
    return cachedUnreadCount !== null ? cachedUnreadCount : 0;
  } catch (error) {
    console.log('⚠️ Failed to fetch unread count, using cached');
    return cachedUnreadCount !== null ? cachedUnreadCount : 0;
  }
}

// ─── Navbar ───────────────────────────────────────────────────────────────────
export default function Navbar({
  title,
  showBack = true,
  transparent = false,
  initialUnreadCount = 0,
}) {
  const router = useRouter();
  const { isDarkMode } = useTheme();
  const p = isDarkMode ? COLORS.dark : COLORS.light;
  
  const [unreadCount, setUnreadCount] = useState(initialUnreadCount);
  const intervalRef = useRef(null);
  const isMounted = useRef(true);
  const isFetching = useRef(false);

  // Initialize cached count
  useEffect(() => {
    if (initialUnreadCount > 0) {
      cachedUnreadCount = initialUnreadCount;
      lastFetchTime = Date.now();
    }
  }, [initialUnreadCount]);

  // Fetch unread count with caching
  const refreshUnreadCount = async () => {
    if (isFetching.current) return;
    isFetching.current = true;
    const count = await fetchUnreadCount();
    if (isMounted.current) {
      setUnreadCount(count);
    }
    isFetching.current = false;
  };

  useEffect(() => {
    isMounted.current = true;
    
    // Initial fetch
    refreshUnreadCount();
    
    // Poll every 60 seconds (much less frequent)
    intervalRef.current = setInterval(refreshUnreadCount, 60000);
    
    return () => {
      isMounted.current = false;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // ── TRANSPARENT MODE ──────────────────────────────────────────────────────
  if (transparent) {
    return (
      <>
        <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
        <LinearGradient
          colors={['rgba(20,0,0,0.75)', 'rgba(10,0,0,0.25)', 'transparent']}
          style={styles.transparentWrap}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
        >
          <View style={styles.row}>
            <View style={styles.side}>
              {showBack && (
                <Pressable
                  onPress={() => router.back()}
                  hitSlop={10}
                  style={({ pressed }) => pressed && { opacity: 0.65 }}
                >
                  <BlurView intensity={24} tint="dark" style={styles.blurBtn}>
                    <Ionicons name="chevron-back" size={20} color="#fff" />
                  </BlurView>
                </Pressable>
              )}
            </View>

            <View style={styles.middle}>
              <Text style={styles.titleText} numberOfLines={1}>{title}</Text>
              <View style={styles.dotRow}>
                <View style={[styles.dot, { width: 16, backgroundColor: 'rgba(255,255,255,0.7)' }]} />
                <View style={[styles.dot, { width: 6,  backgroundColor: 'rgba(255,255,255,0.38)' }]} />
                <View style={[styles.dot, { width: 3,  backgroundColor: 'rgba(255,255,255,0.18)' }]} />
              </View>
            </View>

            <View style={[styles.side, styles.sideRight]}>
              <Pressable
                onPress={() => router.push('/Notifications')}
                hitSlop={10}
                style={({ pressed }) => pressed && { opacity: 0.65 }}
              >
                <View style={{ position: 'relative' }}>
                  <BlurView intensity={24} tint="dark" style={styles.blurBtn}>
                    <Ionicons name="notifications-outline" size={20} color="#fff" />
                  </BlurView>
                  <Badge count={unreadCount} palette={COLORS.light} />
                </View>
              </Pressable>
            </View>
          </View>
        </LinearGradient>
      </>
    );
  }

  // ── SOLID MODE ────────────────────────────────────────────────────────────
  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <LinearGradient
        colors={[p.gradStart, p.gradMid, p.gradEnd]}
        style={[styles.container, { shadowColor: p.shadow }]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View pointerEvents="none" style={styles.arcWrap}>
          <View style={[styles.arc, { borderColor: p.arcBorder }]} />
        </View>

        <View pointerEvents="none" style={styles.arcWrapSm}>
          <View style={[styles.arcSm, { borderColor: p.arcBorder }]} />
        </View>

        <LinearGradient
          colors={p.bottomLine}
          style={styles.bottomLine}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          pointerEvents="none"
        />

        <View style={styles.row}>
          <View style={styles.side}>
            {showBack && (
              <IconButton
                onPress={() => router.back()}
                iconName="chevron-back"
                bg={p.btnBg}
                border={p.btnBorder}
                iconColor="#fff"
              />
            )}
          </View>

          <View style={styles.middle}>
            <Text style={styles.titleText} numberOfLines={1}>{title}</Text>
            <View style={styles.dotRow}>
              <View style={[styles.dot, { width: 20, backgroundColor: p.dotColor, opacity: 0.8 }]} />
              <View style={[styles.dot, { width: 7,  backgroundColor: p.dotColor, opacity: 0.4 }]} />
              <View style={[styles.dot, { width: 3,  backgroundColor: p.dotColor, opacity: 0.2 }]} />
            </View>
          </View>

          <View style={[styles.side, styles.sideRight]}>
            <View style={{ position: 'relative' }}>
              <IconButton
                onPress={() => router.push('/Notifications')}
                iconName="notifications-outline"
                bg={p.notifBtnBg}
                border={p.notifBorder}
                iconColor={p.notifIcon}
              />
              <Badge count={unreadCount} palette={p} />
            </View>
          </View>
        </View>
      </LinearGradient>
    </>
  );
}

const TOP_PAD = Platform.OS === 'ios' ? 52 : (StatusBar.currentHeight ?? 24) + 8;

const styles = StyleSheet.create({
  container: {
    paddingTop: TOP_PAD,
    paddingBottom: 13,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 10,
  },
  transparentWrap: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 100,
    paddingTop: TOP_PAD,
    paddingBottom: 28,
  },
  arcWrap: {
    position: 'absolute',
    top: -58,
    right: -58,
    pointerEvents: 'none',
  },
  arc: {
    width: 155,
    height: 155,
    borderRadius: 78,
    borderWidth: 28,
  },
  arcWrapSm: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    pointerEvents: 'none',
  },
  arcSm: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 16,
  },
  bottomLine: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    height: 1.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 6,
  },
  side: {
    width: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  middle: {
    flex: 1,
    alignItems: 'center',
  },
  titleText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.4,
    textShadowColor: 'rgba(0,0,0,0.35)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 5,
  },
  dotRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 5,
  },
  dot: {
    height: 3,
    borderRadius: 2,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  blurBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    zIndex: 10,
    elevation: 6,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '900',
    lineHeight: 11,
    textAlign: 'center',
  },
});