import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { DailyQuest } from '../types/api';
import { Code, CheckCircle, Terminal, HelpCircle } from 'lucide-react-native';

interface PracticeChallenge {
  id: string;
  topic: string;
  difficulty: 'E-Rank' | 'D-Rank' | 'C-Rank' | 'B-Rank' | 'A-Rank' | 'S-Rank';
  minLevel: number;
  prompt: string;
  answer: string;
}

const practiceChallenges: PracticeChallenge[] = [
  {
    id: 'p1',
    topic: 'Debugging (JavaScript)',
    difficulty: 'E-Rank',
    minLevel: 1,
    prompt: 'Fix this code. How do you declare a constant variable in JS? ____ x = 10;',
    answer: 'const',
  },
  {
    id: 'p2',
    topic: 'Logic',
    difficulty: 'E-Rank',
    minLevel: 1,
    prompt: 'If x = true and y = false, what is the value of (x && !y)?',
    answer: 'true',
  },
  {
    id: 'p3',
    topic: 'SQL Query',
    difficulty: 'D-Rank',
    minLevel: 5,
    prompt: 'What keyword sorts SQL results: SELECT * FROM quests ____ BY xp;',
    answer: 'order',
  },
  {
    id: 'p4',
    topic: 'Java Object-Oriented',
    difficulty: 'C-Rank',
    minLevel: 10,
    prompt: 'Which keyword refers to the current object instance in Java?',
    answer: 'this',
  },
  {
    id: 'p5',
    topic: 'Data Structures',
    difficulty: 'B-Rank',
    minLevel: 15,
    prompt: 'What is the Big-O time complexity of pushing an item to a Stack?',
    answer: 'O(1)',
  },
];

export default function CodingScreen() {
  const { user, setUser } = useAuth();
  const [codingQuest, setCodingQuest] = useState<DailyQuest | null>(null);
  const [loading, setLoading] = useState(true);
  const [evaluating, setEvaluating] = useState(false);
  const [answerInput, setAnswerInput] = useState('');
  
  // Practice states
  const [practiceIndex, setPracticeIndex] = useState(0);
  const [practiceInput, setPracticeInput] = useState('');
  const [practiceCleared, setPracticeCleared] = useState(false);

  const userLevel = user?.level ?? 1;

  const fetchCodingQuest = async () => {
    setLoading(true);
    try {
      const q = await api.dailyQuests();
      const code = q.find(quest => quest.type === 'CODING');
      if (code) {
        setCodingQuest(code);
      }
    } catch (e) {
      console.warn('Failed to load coding daily quest.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCodingQuest();
  }, []);

  const handleEvaluate = async () => {
    if (!codingQuest) return;
    if (!answerInput) {
      Alert.alert('Empty Answer', 'Please enter a solution before validating.');
      return;
    }
    
    setEvaluating(true);
    try {
      const result = await api.submitCoding(codingQuest.attemptId, answerInput);
      setUser(result.user);
      Alert.alert(
        result.levelUp ? '★ LEVEL UP ★' : 'Quest Cleared',
        `Correct answer! Your coding trial is complete.\n+${codingQuest.xpReward} XP\n+${codingQuest.coinReward} coins`
      );
      fetchCodingQuest();
    } catch (e) {
      Alert.alert('Evaluation Failed', e instanceof Error ? e.message : 'Incorrect answer.');
    } finally {
      setEvaluating(false);
    }
  };

  const handleEvaluatePractice = () => {
    const challenge = practiceChallenges[practiceIndex];
    if (practiceInput.trim().toLowerCase() === challenge.answer.trim().toLowerCase()) {
      setPracticeCleared(true);
      Alert.alert('Trial Cleared!', 'Excellent logic. You earned +10 mock XP!');
    } else {
      Alert.alert('Error', 'Incorrect output. Analyze your syntax.');
    }
  };

  const handleNextPractice = () => {
    setPracticeInput('');
    setPracticeCleared(false);
    // Find next practice challenge the user is eligible for
    const nextIndex = (practiceIndex + 1) % practiceChallenges.length;
    setPracticeIndex(nextIndex);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#00f0ff" />
      </View>
    );
  }

  const currentPractice = practiceChallenges[practiceIndex];
  const isLevelEligible = userLevel >= currentPractice.minLevel;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Code size={36} color="#00f0ff" />
          <Text style={styles.title}>Coding Gate</Text>
          <Text style={styles.subtitle}>LOGIC AND COMPILER TRIALS</Text>
        </View>

        {/* Daily Coding Trial */}
        {codingQuest && (
          <View style={styles.card}>
            <View style={styles.badgeRow}>
              <Text style={styles.badgeTitle}>DAILY CHALLENGE</Text>
              <View style={styles.redDot} />
            </View>
            <Text style={styles.topic}>{codingQuest.instructions}</Text>
            <Text style={styles.prompt}>{codingQuest.prompt}</Text>

            {!codingQuest.claimed ? (
              <View style={styles.inputContainer}>
                <TextInput
                  style={styles.input}
                  placeholder="Enter answer string..."
                  placeholderTextColor="rgba(255, 255, 255, 0.3)"
                  value={answerInput}
                  onChangeText={setAnswerInput}
                  autoCapitalize="none"
                />
                <TouchableOpacity 
                  style={styles.actionBtn}
                  onPress={handleEvaluate}
                  disabled={evaluating}
                >
                  {evaluating ? (
                    <ActivityIndicator color="#0b0914" />
                  ) : (
                    <Text style={styles.actionBtnText}>EVALUATE SOLUTION</Text>
                  )}
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.clearedBadge}>
                <CheckCircle size={18} color="#10b981" style={{ marginRight: 6 }} />
                <Text style={styles.clearedText}>Daily trial successfully uploaded</Text>
              </View>
            )}
          </View>
        )}

        {/* Training Ground section */}
        <View style={styles.card}>
          <View style={styles.badgeRow}>
            <Text style={styles.badgeTitlePractice}>TRAINING GROUND</Text>
            <Text style={styles.difficulty}>{currentPractice.difficulty}</Text>
          </View>
          <Text style={styles.topic}>{currentPractice.topic}</Text>
          
          {isLevelEligible ? (
            <>
              <Text style={styles.prompt}>{currentPractice.prompt}</Text>
              
              {!practiceCleared ? (
                <View style={styles.inputContainer}>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter output..."
                    placeholderTextColor="rgba(255, 255, 255, 0.3)"
                    value={practiceInput}
                    onChangeText={setPracticeInput}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity 
                    style={styles.actionBtnPractice}
                    onPress={handleEvaluatePractice}
                  >
                    <Text style={styles.actionBtnText}>SUBMIT LOGIC</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.practiceClearedRow}>
                  <Text style={styles.clearedPracticeText}>CORRECT ANSWER</Text>
                  <TouchableOpacity style={styles.nextBtn} onPress={handleNextPractice}>
                    <Text style={styles.nextBtnText}>NEXT TRIAL</Text>
                  </TouchableOpacity>
                </View>
              )}
            </>
          ) : (
            <View style={styles.lockedContainer}>
              <Terminal size={32} color="rgba(255,255,255,0.2)" />
              <Text style={styles.lockedText}>LOCKED: REQUIRE LEVEL {currentPractice.minLevel}</Text>
              <TouchableOpacity style={styles.nextBtn} onPress={handleNextPractice}>
                <Text style={styles.nextBtnText}>SKIP TRIAL</Text>
              </TouchableOpacity>
            </View>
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
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ef4444',
  },
  badgeTitle: {
    color: '#ef4444',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  badgeTitlePractice: {
    color: '#00f0ff',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  difficulty: {
    color: '#a855f7',
    fontSize: 11,
    fontWeight: 'bold',
  },
  topic: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 8,
  },
  prompt: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 13,
    lineHeight: 18,
    backgroundColor: 'rgba(0,0,0,0.2)',
    padding: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    marginBottom: 16,
  },
  inputContainer: {
    width: '100%',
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
    marginBottom: 12,
  },
  actionBtn: {
    backgroundColor: '#00f0ff',
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionBtnPractice: {
    backgroundColor: '#a855f7',
    borderRadius: 4,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#0b0914',
    fontWeight: '900',
    fontSize: 13,
    letterSpacing: 1.5,
  },
  clearedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderWidth: 1,
    borderRadius: 4,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  clearedText: {
    color: '#10b981',
    fontWeight: 'bold',
    fontSize: 12,
  },
  practiceClearedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  clearedPracticeText: {
    color: '#10b981',
    fontWeight: 'bold',
    fontSize: 13,
  },
  nextBtn: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  nextBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  lockedContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  lockedText: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 12,
    fontWeight: 'bold',
    marginVertical: 10,
    letterSpacing: 1,
  },
});
