import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DailyQuest } from '../types/api';
import { Dumbbell, Play, Pause, RotateCcw, CheckCircle } from 'lucide-react-native';

export default function WorkoutScreen() {
  const { user, setUser } = useAuth();
  const [exerciseQuest, setExerciseQuest] = useState<DailyQuest | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Timer State
  const [timeLeft, setTimeLeft] = useState(0);
  const [timerActive, setTimerActive] = useState(false);
  const [isResting, setIsResting] = useState(false);
  const [currentSet, setCurrentSet] = useState(1);
  const [workoutComplete, setWorkoutComplete] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const timerRef = useRef<any>(null);

  // Dynamic values based on user level
  const userLevel = user?.level ?? 1;
  const tier = Math.min(8, 1 + Math.floor(userLevel / 5));
  const totalSets = 2 + Math.min(4, tier);
  const reps = 8 + tier * 2;
  const workDuration = 20 + tier * 10;
  const restDuration = 15 + tier * 5;

  const fetchWorkoutQuest = async () => {
    setLoading(true);
    try {
      const q = await api.dailyQuests();
      const ex = q.find(quest => quest.type === 'EXERCISE');
      if (ex) {
        setExerciseQuest(ex);
        setCurrentSet(ex.completedSets + 1);
        if (ex.claimed) {
          setWorkoutComplete(true);
        }
      }
    } catch (e) {
      console.warn('Failed to load workout quests from API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkoutQuest();
  }, []);

  useEffect(() => {
    if (timerActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && timerActive) {
      handleTimerComplete();
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerActive, timeLeft]);

  const handleTimerComplete = () => {
    setTimerActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (!isResting) {
      // Completed active work, trigger rest period
      setIsResting(true);
      setTimeLeft(restDuration);
      setTimerActive(true);
    } else {
      // Completed rest period, move to next set
      setIsResting(false);
      if (currentSet < totalSets) {
        setCurrentSet(prev => prev + 1);
        setTimeLeft(workDuration);
      } else {
        setWorkoutComplete(true);
        Alert.alert('Workout Cleared!', 'You have completed all sets. Claim your rewards now!');
      }
    }
  };

  const handleStart = () => {
    if (timeLeft === 0) {
      setTimeLeft(isResting ? restDuration : workDuration);
    }
    setTimerActive(true);
  };

  const handlePause = () => {
    setTimerActive(false);
  };

  const handleReset = () => {
    setTimerActive(false);
    setTimeLeft(isResting ? restDuration : workDuration);
  };

  const handleCompleteSet = () => {
    // Manually force set completion / skip timer
    handleTimerComplete();
  };

  const handleClaimXp = async () => {
    if (!exerciseQuest) return;
    setClaiming(true);
    try {
      let result;
      // Complete remaining sets sequentially on backend
      const remaining = totalSets - exerciseQuest.completedSets;
      for (let i = 0; i < remaining; i++) {
        result = await api.completeExerciseSet(exerciseQuest.attemptId);
      }
      
      if (result) {
        setUser(result.user);
        Alert.alert(
          result.levelUp ? '★ LEVEL UP ★' : 'Cleared!',
          `Workout rewards successfully claimed!\n+${exerciseQuest.xpReward} XP\n+${exerciseQuest.coinReward} coins`
        );
      }
      fetchWorkoutQuest();
    } catch (e) {
      Alert.alert('Error', 'Failed to submit workout completion.');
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

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${mins}:${s}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Dumbbell size={36} color="#00f0ff" />
          <Text style={styles.title}>Strength Training</Text>
          <Text style={styles.subtitle}>LEVEL {userLevel} HUNTER CHALLENGE</Text>
        </View>

        {/* Exercises List Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>DAILY ROUTINE</Text>
          <Text style={styles.setsTotal}>Target: {totalSets} Sets</Text>
          
          <View style={styles.exerciseItem}>
            <Text style={styles.exerciseName}>1. Push-Ups</Text>
            <Text style={styles.exerciseDetails}>{reps} Reps per set</Text>
          </View>
          <View style={styles.exerciseItem}>
            <Text style={styles.exerciseName}>2. Squats</Text>
            <Text style={styles.exerciseDetails}>{reps} Reps per set</Text>
          </View>
          <View style={styles.exerciseItem}>
            <Text style={styles.exerciseName}>3. Plank / Core Raises</Text>
            <Text style={styles.exerciseDetails}>{reps} Reps / 30s per set</Text>
          </View>
        </View>

        {/* Timer Card */}
        {!workoutComplete && (
          <View style={styles.timerCard}>
            <Text style={styles.timerLabel}>
              {isResting ? 'REST PERIOD' : `SET ${currentSet} OF ${totalSets}`}
            </Text>
            <Text style={[styles.timerText, isResting && { color: '#a855f7' }]}>
              {formatTime(timeLeft === 0 ? (isResting ? restDuration : workDuration) : timeLeft)}
            </Text>

            <View style={styles.timerControls}>
              <TouchableOpacity style={styles.controlBtn} onPress={handleReset}>
                <RotateCcw size={22} color="#ffffff" />
              </TouchableOpacity>

              {timerActive ? (
                <TouchableOpacity style={[styles.controlBtn, styles.playBtn]} onPress={handlePause}>
                  <Pause size={28} color="#0b0914" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity style={[styles.controlBtn, styles.playBtn]} onPress={handleStart}>
                  <Play size={28} color="#0b0914" style={{ marginLeft: 4 }} />
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.controlBtn} onPress={handleCompleteSet}>
                <CheckCircle size={22} color="#00f0ff" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {workoutComplete && (
          <View style={styles.clearedCard}>
            <CheckCircle size={48} color="#10b981" />
            <Text style={styles.clearedText}>WORKOUT STAGE COMPLETED</Text>
            <Text style={styles.clearedSub}>All sets successfully finished.</Text>
          </View>
        )}

        {/* Action Button */}
        {exerciseQuest && !exerciseQuest.claimed && (
          <TouchableOpacity 
            style={[styles.claimBtn, !workoutComplete && styles.claimBtnDisabled]}
            disabled={!workoutComplete || claiming}
            onPress={handleClaimXp}
          >
            {claiming ? (
              <ActivityIndicator color="#0b0914" />
            ) : (
              <Text style={styles.claimBtnText}>FINISH & CLAIM XP</Text>
            )}
          </TouchableOpacity>
        )}

        {exerciseQuest?.claimed && (
          <View style={styles.claimedBadge}>
            <Text style={styles.claimedBadgeText}>DAILY WORKOUT COMPLETED & CLAIMED</Text>
          </View>
        )}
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
    marginBottom: 4,
  },
  setsTotal: {
    color: '#00f0ff',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  exerciseItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  exerciseName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  exerciseDetails: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 13,
    marginTop: 2,
  },
  timerCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderWidth: 1,
    borderColor: 'rgba(0, 240, 255, 0.2)',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  timerLabel: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 3,
  },
  timerText: {
    color: '#00f0ff',
    fontSize: 48,
    fontWeight: '900',
    marginVertical: 12,
  },
  timerControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '60%',
    marginTop: 8,
  },
  controlBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playBtn: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#00f0ff',
  },
  clearedCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 8,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  clearedText: {
    color: '#10b981',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginTop: 12,
  },
  clearedSub: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    marginTop: 4,
  },
  claimBtn: {
    backgroundColor: '#00f0ff',
    borderRadius: 6,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#00f0ff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  claimBtnDisabled: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    shadowOpacity: 0,
    elevation: 0,
  },
  claimBtnText: {
    color: '#0b0914',
    fontWeight: '900',
    fontSize: 16,
    letterSpacing: 2,
  },
  claimedBadge: {
    borderWidth: 1,
    borderColor: '#10b981',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderRadius: 6,
    paddingVertical: 14,
    alignItems: 'center',
  },
  claimedBadgeText: {
    color: '#10b981',
    fontWeight: 'bold',
    fontSize: 12,
    letterSpacing: 1,
  },
});
