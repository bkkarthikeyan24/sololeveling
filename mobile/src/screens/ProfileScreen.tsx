import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { api, getServerUrl, setServerUrl } from '../services/api';
import { Achievement } from '../types/api';
import { User, LogOut, Settings, Award, Plus } from 'lucide-react-native';

export default function ProfileScreen() {
  const { user, setUser, logout, refreshProfile } = useAuth();
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [serverUrlInput, setServerUrlInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [updatingStat, setUpdatingStat] = useState<string | null>(null);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      await refreshProfile();
      const [ach, url] = await Promise.all([api.achievements(), getServerUrl()]);
      setAchievements(ach);
      setServerUrlInput(url);
    } catch (e) {
      console.warn('Failed to load profile details from API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, []);

  const handleSpendStat = async (stat: string) => {
    if ((user?.statPoints ?? 0) <= 0) {
      Alert.alert('No Points Available', 'Complete daily quests or level up to earn attribute points.');
      return;
    }
    setUpdatingStat(stat);
    try {
      const updatedUser = await api.spendStat(stat);
      setUser(updatedUser);
      Alert.alert('Attribute Increased!', `${stat.toUpperCase()} increased by 1 point.`);
    } catch (e) {
      Alert.alert('Error', 'Failed to allocate point.');
    } finally {
      setUpdatingStat(null);
    }
  };

  const handleSaveUrl = async () => {
    if (!serverUrlInput) return;
    try {
      await setServerUrl(serverUrlInput);
      Alert.alert('Settings Updated', 'Server URL has been configured successfully.');
    } catch (e) {
      Alert.alert('Error', 'Failed to save address.');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00f0ff" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Profile Card Header */}
        <View style={styles.avatarCard}>
          <View style={styles.avatarCircle}>
            <User size={48} color="#00f0ff" />
          </View>
          <Text style={styles.username}>{user?.username}</Text>
          <Text style={styles.joined}>Joined: {user ? new Date(user.joinedAt).toLocaleDateString() : ''}</Text>
          
          <View style={styles.statsBadgeRow}>
            <View style={styles.badge}>
              <Text style={styles.badgeLbl}>LEVEL</Text>
              <Text style={styles.badgeVal}>{user?.level}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeLbl}>RANK</Text>
              <Text style={styles.badgeVal}>{user?.rank}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeLbl}>COINS</Text>
              <Text style={styles.badgeVal}>{user?.coins}</Text>
            </View>
          </View>
        </View>

        {/* Attribute Stats Allocation */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>STATISTICS / ATTRIBUTES</Text>
          <Text style={styles.pointsLabel}>Available Points: {user?.statPoints ?? 0}</Text>

          {user && Object.entries(user.stats).map(([stat, val]) => (
            <View key={stat} style={styles.statRow}>
              <Text style={styles.statName}>{stat.toUpperCase()}</Text>
              <View style={styles.statValueContainer}>
                <Text style={styles.statVal}>{val}</Text>
                {(user.statPoints ?? 0) > 0 && (
                  <TouchableOpacity 
                    style={styles.plusBtn}
                    onPress={() => handleSpendStat(stat)}
                    disabled={updatingStat !== null}
                  >
                    {updatingStat === stat ? (
                      <ActivityIndicator size="small" color="#0b0914" />
                    ) : (
                      <Plus size={16} color="#0b0914" />
                    )}
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ))}
        </View>

        {/* Achievements list */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>UNLOCKED ACHIEVEMENTS</Text>
          {achievements.filter(a => a.unlocked).length === 0 ? (
            <Text style={styles.noAchievements}>No achievements unlocked yet.</Text>
          ) : (
            achievements.filter(a => a.unlocked).map(ach => (
              <View key={ach.id} style={styles.achievementRow}>
                <Award size={18} color="#10b981" style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.achName}>{ach.name}</Text>
                  <Text style={styles.achDesc}>{ach.description}</Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* Settings Area */}
        <View style={styles.card}>
          <View style={styles.settingsHeader}>
            <Settings size={18} color="#a855f7" style={{ marginRight: 6 }} />
            <Text style={styles.cardTitle}>SYSTEM CONFIGURATION</Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>BACKEND SERVER ENDPOINT</Text>
            <TextInput
              style={styles.input}
              value={serverUrlInput}
              onChangeText={setServerUrlInput}
              placeholder="e.g. http://192.168.1.100:8080"
              placeholderTextColor="rgba(255, 255, 255, 0.3)"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveUrl}>
              <Text style={styles.saveBtnText}>APPLY SERVER ADDRESS</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
            <LogOut size={16} color="#ef4444" style={{ marginRight: 8 }} />
            <Text style={styles.logoutBtnText}>TERMINATE SYSTEM SESSION</Text>
          </TouchableOpacity>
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
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0b0914',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarCard: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 8,
    padding: 20,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(0, 240, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  username: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '900',
  },
  joined: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 16,
  },
  statsBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: 16,
  },
  badge: {
    flex: 1,
    alignItems: 'center',
  },
  badgeLbl: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  badgeVal: {
    color: '#00f0ff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 4,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    color: '#a855f7',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 12,
  },
  pointsLabel: {
    color: '#00f0ff',
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  statName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  statVal: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  statValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  plusBtn: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: '#00f0ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  noAchievements: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 13,
  },
  achievementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  achName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  achDesc: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    marginTop: 2,
  },
  settingsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 14,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00f0ff',
    borderRadius: 4,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#00f0ff',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ef4444',
    borderRadius: 6,
    paddingVertical: 12,
    marginTop: 8,
  },
  logoutBtnText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
});
