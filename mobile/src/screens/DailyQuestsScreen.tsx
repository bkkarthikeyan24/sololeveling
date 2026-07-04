import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DailyQuest } from '../types/api';
import { ScrollText, Award, RefreshCw, CheckCircle2 } from 'lucide-react-native';

export default function DailyQuestsScreen() {
  const { setUser } = useAuth();
  const [quests, setQuests] = useState<DailyQuest[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [localProgress, setLocalProgress] = useState<Record<number, number>>({});

  const fetchQuests = async () => {
    setLoading(true);
    try {
      const q = await api.dailyQuests();
      setQuests(q);
      
      // Initialize local progress counters
      const prog: Record<number, number> = {};
      q.forEach(quest => {
        prog[quest.attemptId] = quest.completedSets;
      });
      setLocalProgress(prog);
    } catch (e) {
      Alert.alert('Error', 'Failed to fetch today\'s quests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuests();
  }, []);

  const handleDrinkWater = (attemptId: number) => {
    const quest = quests.find(q => q.attemptId === attemptId);
    if (!quest) return;
    
    const current = localProgress[attemptId] ?? 0;
    if (current < quest.totalSets) {
      setLocalProgress(prev => ({
        ...prev,
        [attemptId]: current + 1
      }));
    }
  };

  const isQuestReady = (quest: DailyQuest) => {
    if (quest.claimed) return true;
    
    if (quest.type === 'WATER_INTAKE') {
      return (localProgress[quest.attemptId] ?? 0) >= quest.totalSets;
    }
    if (quest.type === 'EXERCISE') {
      return (localProgress[quest.attemptId] ?? 0) >= quest.totalSets;
    }
    if (quest.type === 'CODING' || quest.type === 'READING') {
      return !!answers[quest.attemptId];
    }
    // Meditation and Walking can be completed with a button
    return (localProgress[quest.attemptId] ?? 0) >= quest.totalSets;
  };

  const allQuestsReady = quests.length > 0 && quests.every(isQuestReady);

  const handleClaimAll = async () => {
    if (!allQuestsReady) {
      Alert.alert('System Error', 'You must complete all daily quests before claiming rewards.');
      return;
    }
    
    setClaiming(true);
    try {
      let finalUser = null;
      let levelUp = false;
      const achievements: string[] = [];

      // Claim each quest sequentially
      for (const quest of quests) {
        if (quest.claimed) continue;
        
        let result;
        if (quest.type === 'WATER_INTAKE') {
          // Send all water increments to backend
          const remaining = quest.totalSets - quest.completedSets;
          for (let i = 0; i < remaining; i++) {
            result = await api.recordWaterIntake(quest.attemptId);
          }
        } else if (quest.type === 'EXERCISE') {
          const remaining = quest.totalSets - quest.completedSets;
          for (let i = 0; i < remaining; i++) {
            result = await api.completeExerciseSet(quest.attemptId);
          }
        } else if (quest.type === 'CODING') {
          result = await api.submitCoding(quest.attemptId, answers[quest.attemptId]);
        } else if (quest.type === 'READING') {
          result = await api.submitReading(quest.attemptId, answers[quest.attemptId]);
        } else if (quest.type === 'MEDITATION') {
          result = await api.finishMeditation(quest.attemptId);
        } else if (quest.type === 'WALKING') {
          result = await api.completeWalking(quest.attemptId);
        }
        
        if (result) {
          finalUser = result.user;
          if (result.levelUp) levelUp = true;
          if (result.unlockedAchievements) {
            achievements.push(...result.unlockedAchievements);
          }
        }
      }

      if (finalUser) {
        setUser(finalUser);
      }

      Alert.alert(
        levelUp ? '★ LEVEL UP ★' : 'Quest Cleared',
        `Successfully claimed reward!${levelUp ? '\nYour hunter rank and level have increased!' : ''}${achievements.length > 0 ? `\n\nUnlocked Achievements: ${achievements.join(', ')}` : ''}`
      );
      
      fetchQuests();
    } catch (e) {
      Alert.alert('Verification Failed', e instanceof Error ? e.message : 'Failed to submit answers.');
    } finally {
      setClaiming(false);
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
        <View style={styles.header}>
          <ScrollText size={32} color="#00f0ff" />
          <Text style={styles.title}>Daily Registry</Text>
          <Text style={styles.subtitle}>COMPLETE ALL TRIALS FOR RE-AWAKENING REWARDS</Text>
        </View>

        <View style={styles.questsList}>
          {quests.map(quest => {
            const isReady = isQuestReady(quest);
            return (
              <View key={quest.attemptId} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.questTitle}>{quest.title}</Text>
                  {isReady ? (
                    <CheckCircle2 size={20} color="#10b981" />
                  ) : (
                    <View style={styles.dot} />
                  )}
                </View>
                
                <Text style={styles.instructions}>{quest.instructions}</Text>
                
                {/* Specific controls based on type */}
                {quest.type === 'WATER_INTAKE' && !quest.claimed && (
                  <View style={styles.controlRow}>
                    <Text style={styles.progressText}>
                      Cups: {localProgress[quest.attemptId] ?? 0} / {quest.totalSets}
                    </Text>
                    <TouchableOpacity 
                      style={styles.actionBtn}
                      onPress={() => handleDrinkWater(quest.attemptId)}
                      disabled={(localProgress[quest.attemptId] ?? 0) >= quest.totalSets}
                    >
                      <Text style={styles.actionBtnText}>DRINK CUP</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {quest.type === 'WALKING' && !quest.claimed && (
                  <View style={styles.controlRow}>
                    <Text style={styles.progressText}>Target Walk Trial</Text>
                    <TouchableOpacity 
                      style={styles.actionBtn}
                      onPress={() => setLocalProgress(prev => ({ ...prev, [quest.attemptId]: 1 }))}
                    >
                      <Text style={styles.actionBtnText}>COMPLETE WALK</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {(quest.type === 'CODING' || quest.type === 'READING') && !quest.claimed && (
                  <View style={styles.inputContainer}>
                    {quest.quizQuestion && <Text style={styles.questionText}>{quest.quizQuestion}</Text>}
                    <TextInput
                      style={styles.input}
                      placeholder={quest.type === 'CODING' ? 'Enter answer code' : 'Enter quiz answer'}
                      placeholderTextColor="rgba(255, 255, 255, 0.3)"
                      value={answers[quest.attemptId] ?? ''}
                      onChangeText={val => setAnswers(prev => ({ ...prev, [quest.attemptId]: val }))}
                      autoCapitalize="none"
                    />
                  </View>
                )}

                {quest.claimed && (
                  <Text style={styles.claimedText}>Reward Claimed (+{quest.xpReward} XP)</Text>
                )}
              </View>
            );
          })}
        </View>

        <TouchableOpacity 
          style={[styles.claimButton, !allQuestsReady && styles.claimButtonDisabled]}
          onPress={handleClaimAll}
          disabled={!allQuestsReady || claiming}
        >
          {claiming ? (
            <ActivityIndicator color="#0b0914" />
          ) : (
            <>
              <Award size={20} color="#0b0914" style={{ marginRight: 8 }} />
              <Text style={styles.claimButtonText}>CLAIM ALL QUEST XP</Text>
            </>
          )}
        </TouchableOpacity>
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
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    marginTop: 8,
  },
  subtitle: {
    color: '#a855f7',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 4,
  },
  questsList: {
    marginBottom: 24,
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  questTitle: {
    color: '#00f0ff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#a855f7',
  },
  instructions: {
    color: '#ffffff',
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    borderTopWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    paddingTop: 12,
  },
  progressText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 13,
    fontWeight: 'bold',
  },
  actionBtn: {
    backgroundColor: 'rgba(0, 240, 255, 0.1)',
    borderWidth: 1,
    borderColor: '#00f0ff',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionBtnText: {
    color: '#00f0ff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  inputContainer: {
    marginTop: 12,
  },
  questionText: {
    color: '#a855f7',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#ffffff',
    fontSize: 13,
  },
  claimedText: {
    color: '#10b981',
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 12,
  },
  claimButton: {
    backgroundColor: '#00f0ff',
    borderRadius: 6,
    paddingVertical: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00f0ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  claimButtonDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    shadowOpacity: 0,
    elevation: 0,
  },
  claimButtonText: {
    color: '#0b0914',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
});
