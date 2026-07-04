import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, SafeAreaView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { cache } from '../services/storage';
import { DailyQuest, NotificationItem } from '../types/api';
import { Shield, Flame, Zap, Award, Bell, RefreshCw } from 'lucide-react-native';

export default function HomeScreen({ navigation }: any) {
  const { user, refreshProfile } = useAuth();
  const [quests, setQuests] = useState<DailyQuest[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      await refreshProfile();
      const [q, n] = await Promise.all([api.dailyQuests(), api.notifications()]);
      setQuests(q);
      setNotifications(n);
      // Cache local data
      await cache.saveQuests(q);
    } catch (e) {
      console.warn('Failed to load online data, reading from local cache.', e);
      // Fallback to cache
      const cachedQuests = await cache.getQuests();
      setQuests(cachedQuests);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData(true);
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00f0ff" />
        <Text style={styles.loadingText}>SYNCHRONIZING WITH SYSTEM...</Text>
      </View>
    );
  }

  const xpPercent = user ? Math.min(100, Math.round((user.xp / user.nextLevelXp) * 100)) : 0;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#00f0ff" />
        }
      >
        {/* Hunter Status Banner */}
        <View style={styles.banner}>
          <View style={styles.bannerHeader}>
            <View>
              <Text style={styles.rankLabel}>CURRENT RANK: {user?.rank}</Text>
              <Text style={styles.levelText}>Level {user?.level} Hunter</Text>
              <Text style={styles.username}>{user?.username}</Text>
            </View>
            <View style={styles.rankBadge}>
              <Text style={styles.rankBadgeText}>{user?.rank}</Text>
            </View>
          </View>
          
          <View style={styles.xpContainer}>
            <View style={styles.xpRow}>
              <Text style={styles.xpLabel}>EXP</Text>
              <Text style={styles.xpValue}>{user?.xp}/{user?.nextLevelXp}</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${xpPercent}%` }]} />
            </View>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Flame size={24} color="#f59e0b" />
            <Text style={styles.statVal}>{user?.currentStreak ?? 0}d</Text>
            <Text style={styles.statLbl}>STREAK</Text>
          </View>

          <View style={styles.statCard}>
            <Zap size={24} color="#00f0ff" />
            <Text style={styles.statVal}>{user?.statPoints ?? 0}</Text>
            <Text style={styles.statLbl}>STAT POINTS</Text>
          </View>

          <View style={styles.statCard}>
            <Shield size={24} color="#10b981" />
            <Text style={styles.statVal}>{user?.coins ?? 0}</Text>
            <Text style={styles.statLbl}>COINS</Text>
          </View>

          <View style={styles.statCard}>
            <Award size={24} color="#a855f7" />
            <Text style={styles.statVal}>
              {quests.filter(q => q.claimed).length}
            </Text>
            <Text style={styles.statLbl}>CLEARED</Text>
          </View>
        </View>

        {/* Daily Quests Preview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TODAY'S ACTIVE QUESTS</Text>
          {quests.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No quests generated yet.</Text>
            </View>
          ) : (
            quests.map(quest => (
              <View key={quest.attemptId} style={styles.questRow}>
                <View style={styles.questMeta}>
                  <Text style={styles.questTitle}>{quest.title}</Text>
                  <Text style={styles.questSubtitle}>
                    {quest.type === 'WATER_INTAKE' 
                      ? `${quest.completedSets}/${quest.totalSets} cups` 
                      : quest.totalSets > 1 
                        ? `${quest.completedSets}/${quest.totalSets} sets`
                        : 'Single Trial'}
                  </Text>
                </View>
                <View style={quest.claimed ? styles.badgeCleared : styles.badgeActive}>
                  <Text style={quest.claimed ? styles.badgeClearedText : styles.badgeActiveText}>
                    {quest.claimed ? 'CLEARED' : 'ACTIVE'}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Alerts / Log */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>SYSTEM ALERTS</Text>
          {notifications.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No alerts. Complete tasks to awaken system responses.</Text>
            </View>
          ) : (
            notifications.slice(0, 3).map(item => (
              <View key={item.id} style={styles.alertCard}>
                <View style={styles.alertHeader}>
                  <Bell size={16} color="#a855f7" style={{ marginRight: 6 }} />
                  <Text style={styles.alertTitle}>{item.title}</Text>
                </View>
                <Text style={styles.alertBody}>{item.message}</Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0b0914',
  },
  scrollContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0b0914',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#00f0ff',
    fontWeight: 'bold',
    marginTop: 16,
    fontSize: 12,
    letterSpacing: 2,
  },
  banner: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  bannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  rankLabel: {
    color: '#00f0ff',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  levelText: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 4,
  },
  username: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 14,
    marginTop: 2,
  },
  rankBadge: {
    width: 60,
    height: 60,
    borderRadius: 6,
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankBadgeText: {
    color: '#00f0ff',
    fontSize: 28,
    fontWeight: '900',
  },
  xpContainer: {
    marginTop: 8,
  },
  xpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  xpLabel: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    fontWeight: 'bold',
  },
  xpValue: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#00f0ff',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statCard: {
    width: '48%',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  statVal: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '900',
    marginVertical: 4,
  },
  statLbl: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    color: '#a855f7',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 10,
  },
  emptyCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 13,
  },
  questRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  questMeta: {
    flex: 1,
  },
  questTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  questSubtitle: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    marginTop: 2,
  },
  badgeActive: {
    backgroundColor: 'rgba(168, 85, 247, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.3)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeActiveText: {
    color: '#a855f7',
    fontSize: 10,
    fontWeight: 'bold',
  },
  badgeCleared: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.3)',
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeClearedText: {
    color: '#10b981',
    fontSize: 10,
    fontWeight: 'bold',
  },
  alertCard: {
    backgroundColor: 'rgba(168, 85, 247, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.15)',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  alertTitle: {
    color: '#a855f7',
    fontSize: 13,
    fontWeight: 'bold',
  },
  alertBody: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    lineHeight: 16,
  },
});
