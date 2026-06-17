// components/DebugRateLimiter.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import rateLimiter from '../services/RateLimiter';

export default function DebugRateLimiter({ visible, onClose }) {
  const [calls, setCalls] = useState([]);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!visible) return;
    
    const interval = setInterval(() => {
      // Get all rate limiter keys
      const callsMap = rateLimiter.calls;
      const callsArray = Array.from(callsMap.entries()).map(([key, timestamp]) => ({
        key,
        timestamp: new Date(timestamp).toLocaleTimeString(),
        timeAgo: Math.floor((Date.now() - timestamp) / 1000) + 's ago'
      }));
      setCalls(callsArray);
    }, 500);
    
    return () => clearInterval(interval);
  }, [visible, refresh]);

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>Rate Limiter Debug</Text>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeText}>✕</Text>
          </Pressable>
        </View>
        
        <ScrollView style={styles.content}>
          <View style={styles.statsRow}>
            <Text style={styles.statsText}>Total Rate Limited Calls: {calls.length}</Text>
            <Pressable 
              onPress={() => rateLimiter.clear()}
              style={styles.clearBtn}
            >
              <Text style={styles.clearBtnText}>Clear All</Text>
            </Pressable>
          </View>
          
          {calls.length === 0 ? (
            <Text style={styles.emptyText}>No rate limited calls yet</Text>
          ) : (
            calls.map((call, index) => (
              <View key={index} style={styles.callItem}>
                <Text style={styles.callKey}>{call.key}</Text>
                <Text style={styles.callTime}>{call.timestamp}</Text>
                <Text style={styles.callAgo}>{call.timeAgo}</Text>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  container: {
    width: '90%',
    maxHeight: '80%',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#c0001a',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  statsText: {
    fontSize: 14,
    fontWeight: '600',
  },
  clearBtn: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  clearBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    padding: 20,
  },
  callItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  callKey: {
    flex: 2,
    fontSize: 12,
    fontWeight: '500',
  },
  callTime: {
    flex: 1,
    fontSize: 11,
    color: '#666',
  },
  callAgo: {
    flex: 1,
    fontSize: 11,
    color: '#999',
    textAlign: 'right',
  },
});