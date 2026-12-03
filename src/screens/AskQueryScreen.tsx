import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useApp } from '../context/AppContext';
import { Card } from '../components/Card';
import { answerUrduVehicleQuery } from '../services/telemetryService';
import { QueryAnswer } from '../types';
import { CARD_SHADOW, COLORS, RADII } from '../theme/theme';

const QUICK_PROMPTS = [
  'آج کتنا چلی',
  'آج کہاں کہاں گئی',
  'گاڑی کہاں ہے',
  'انجن آن ہے',
  'کتنی رفتار تھی',
  'کتنی دیر کھڑی رہی',
  'کل کہاں گئی تھی',
  'بیٹری کیسی ہے',
];

export const AskQueryScreen: React.FC = () => {
  const navigation = useNavigation();
  const { selectedVehicle, unitSettings } = useApp();

  const [queryText, setQueryText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [answers, setAnswers] = useState<QueryAnswer[]>([]);

  const executeQuery = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const answer = answerUrduVehicleQuery(trimmed, selectedVehicle, unitSettings);
    setAnswers((prev) => [answer, ...prev]);
    setQueryText('');
  };

  const handleVoicePress = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    setIsListening(true);
    // Interactive simulated voice recognition hook (replace with native speech-to-text in dev build)
    setTimeout(() => {
      setIsListening(false);
      const sampleVoicePrompt = 'گاڑی کہاں ہے';
      setQueryText(sampleVoicePrompt);
      executeQuery(sampleVoicePrompt);
    }, 1100);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back"
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>پوچھیں</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Search / Voice Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            value={queryText}
            onChangeText={setQueryText}
            placeholder="گاڑی کے بارے میں پوچھیں..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.textInput}
            returnKeyType="send"
            onSubmitEditing={() => executeQuery(queryText)}
          />
          {queryText.trim().length > 0 && (
            <TouchableOpacity
              style={styles.sendBtn}
              onPress={() => executeQuery(queryText)}
            >
              <Ionicons name="send" size={16} color={COLORS.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.micBtn, isListening && styles.micBtnListening]}
            onPress={handleVoicePress}
          >
            {isListening ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Ionicons name="mic" size={20} color={COLORS.white} />
            )}
          </TouchableOpacity>
        </View>

        {isListening && (
          <View style={styles.listeningBanner}>
            <Ionicons name="radio" size={16} color={COLORS.primary} />
            <Text style={styles.listeningText}>
              سن رہے ہیں... اردو یا انگریزی میں بولیں
            </Text>
          </View>
        )}

        {/* Quick Prompts Section */}
        <Text style={styles.sectionPromptLabel}>یہ پوچھ سکتے ہیں</Text>

        <View style={styles.chipsWrap}>
          {QUICK_PROMPTS.map((prompt) => (
            <TouchableOpacity
              key={prompt}
              style={styles.promptChip}
              onPress={() => executeQuery(prompt)}
            >
              <Text style={styles.promptChipText}>{prompt}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Live Vehicle Answer Cards */}
        {answers.length > 0 && (
          <View style={styles.answersList}>
            {answers.map((ans) => (
              <Card key={ans.id} style={styles.answerCard}>
                <View style={styles.answerQRow}>
                  <View style={styles.qBadge}>
                    <Ionicons name="chatbubble-ellipses" size={14} color={COLORS.primary} />
                  </View>
                  <Text style={styles.answerQuestion}>{ans.question}</Text>
                </View>

                <Text style={styles.urduAnswer}>{ans.urduAnswer}</Text>
                <Text style={styles.englishSummary}>{ans.englishSummary}</Text>

                {ans.metrics && ans.metrics.length > 0 && (
                  <View style={styles.metricsRow}>
                    {ans.metrics.map((m) => (
                      <View key={m.label} style={styles.metricPill}>
                        <Text style={styles.metricLabel}>{m.label}</Text>
                        <Text style={styles.metricValue}>{m.value}</Text>
                      </View>
                    ))}
                  </View>
                )}
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSpacer: {
    width: 40,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    gap: 8,
    ...CARD_SHADOW,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
    textAlign: 'right',
    paddingVertical: 4,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtn: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnListening: {
    backgroundColor: '#991B1B',
  },
  listeningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    backgroundColor: COLORS.primarySoft,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: 10,
    gap: 8,
  },
  listeningText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  sectionPromptLabel: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'right',
    marginTop: 18,
    marginBottom: 12,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 10,
  },
  promptChip: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.divider,
    ...CARD_SHADOW,
  },
  promptChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  answersList: {
    marginTop: 22,
    gap: 12,
  },
  answerCard: {
    gap: 8,
  },
  answerQRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  qBadge: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerQuestion: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  urduAnswer: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'right',
    lineHeight: 25,
  },
  englishSummary: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
  },
  metricPill: {
    backgroundColor: COLORS.background,
    borderRadius: RADII.badge,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  metricLabel: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  metricValue: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 1,
  },
});
