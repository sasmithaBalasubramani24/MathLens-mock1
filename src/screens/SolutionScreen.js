import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Header, Card, Button, Loading } from '../components';
import { solveMathProblem } from '../services/solverService';
import {
  colors,
  spacing,
  typography,
  radius,
  commonStyles,
} from '../theme/theme';

const DIFFICULTY_TINTS = {
  easy: { bg: colors.successSoft, text: colors.success },
  medium: { bg: colors.accentSoft, text: colors.accentDark },
  hard: { bg: colors.secondarySoft, text: colors.secondaryDark },
};

/**
 * SolutionScreen: Displays numbered solving steps, simple explanations,
 * highlighted formulas/expressions, and a highlighted final answer card.
 */
export default function SolutionScreen({
  navigation,
  route,
  problem: propProblem,
}) {
  const incomingProblem = propProblem || route?.params?.problem || null;
  const incomingQuestion =
    route?.params?.question || incomingProblem?.question || '';

  const hasPrecomputedSolution =
    Array.isArray(incomingProblem?.solutions) &&
    incomingProblem.solutions.length > 0 &&
    Boolean(incomingProblem?.finalAnswer);

  const [solutionData, setSolutionData] = useState(
    hasPrecomputedSolution ? incomingProblem : null
  );
  const [loading, setLoading] = useState(!hasPrecomputedSolution);
  const [error, setError] = useState('');

  const loadSolution = useCallback(async () => {
    if (!incomingQuestion) {
      setError('No math question was provided to solve.');
      setLoading(false);
      return;
    }

    setError('');
    setLoading(true);
    try {
      const result = await solveMathProblem(
        incomingProblem || incomingQuestion
      );
      setSolutionData(result);
    } catch (err) {
      setError(
        err?.message || 'Unable to solve this problem right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, [incomingProblem, incomingQuestion]);

  useEffect(() => {
    if (!hasPrecomputedSolution) {
      loadSolution();
    }
  }, [hasPrecomputedSolution, loadSolution]);

  const handleBack = () => {
    if (navigation?.goBack) {
      navigation.goBack();
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Step-by-Step Solution"
          badge="Solving"
          onBackPress={handleBack}
        />
        <Loading fullScreen message="Working through each step..." />
      </SafeAreaView>
    );
  }

  if (error || !solutionData) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Header
          title="Step-by-Step Solution"
          badge="Error"
          onBackPress={handleBack}
        />
        <View style={styles.errorContainer}>
          <Card variant="elevated" style={styles.errorCard}>
            <Text style={styles.errorEmoji}>⚠️</Text>
            <Text style={[typography.h3, styles.errorTitle]}>
              Could Not Solve Problem
            </Text>
            <Text style={[typography.bodySmall, styles.errorMessage]}>
              {error || 'Something went wrong.'}
            </Text>
            <Button
              title="Try Again"
              variant="primary"
              size="md"
              pill
              fullWidth
              onPress={loadSolution}
              style={styles.retryButton}
            />
            <Button
              title="Go Back"
              variant="outline"
              size="md"
              pill
              fullWidth
              onPress={handleBack}
            />
          </Card>
        </View>
      </SafeAreaView>
    );
  }

  const topicColor =
    colors.categories[solutionData.topic] || colors.primary;
  const difficultyStyle =
    DIFFICULTY_TINTS[solutionData.difficulty] || DIFFICULTY_TINTS.medium;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title="Step-by-Step Solution"
        subtitle="Follow each step to master the method"
        badge="Solved"
        variant="primary"
        onBackPress={handleBack}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Question Card */}
        <Card variant="elevated" style={styles.questionCard}>
          <View style={[commonStyles.rowBetween, styles.metaRow]}>
            <View
              style={[
                commonStyles.badge,
                { backgroundColor: colors.primarySoft },
              ]}
            >
              <Text
                style={[
                  commonStyles.badgeText,
                  { color: topicColor, textTransform: 'capitalize' },
                ]}
              >
                {solutionData.topic}
              </Text>
            </View>

            <View
              style={[
                commonStyles.badge,
                { backgroundColor: difficultyStyle.bg },
              ]}
            >
              <Text
                style={[
                  commonStyles.badgeText,
                  { color: difficultyStyle.text, textTransform: 'capitalize' },
                ]}
              >
                {solutionData.difficulty}
              </Text>
            </View>
          </View>

          <Text style={typography.label}>Question</Text>
          <Text style={[typography.h3, styles.questionText]}>
            {solutionData.question}
          </Text>
        </Card>

        {/* Numbered Solving Steps */}
        <Text style={[typography.h3, styles.sectionTitle]}>
          Solving Steps
        </Text>

        {solutionData.solutions.map((step, index) => (
          <Card
            key={`step-${step.stepNumber || index + 1}`}
            variant="default"
            style={styles.stepCard}
          >
            <View style={styles.stepHeader}>
              <View style={styles.stepNumberBadge}>
                <Text style={styles.stepNumberText}>
                  {step.stepNumber || index + 1}
                </Text>
              </View>
              <Text style={[typography.h3, styles.stepTitle]}>
                {step.title}
              </Text>
            </View>

            <Text style={[typography.bodySmall, styles.stepExplanation]}>
              {step.explanation}
            </Text>

            {step.expression ? (
              <View style={styles.formulaBox}>
                <Text style={typography.label}>Formula / Work</Text>
                <Text style={[typography.math, styles.formulaText]}>
                  {step.expression}
                </Text>
              </View>
            ) : null}
          </Card>
        ))}

        {/* Highlighted Final Answer */}
        <Card variant="default" style={styles.finalAnswerCard}>
          <View style={[commonStyles.rowBetween, styles.finalHeader]}>
            <Text style={[typography.label, styles.finalLabel]}>
              Final Answer
            </Text>
            <View style={styles.solvedPill}>
              <Text style={styles.solvedPillText}>✓ Verified</Text>
            </View>
          </View>
          <Text style={[typography.h2, styles.finalAnswerText]}>
            {solutionData.finalAnswer}
          </Text>
        </Card>

        {/* Bottom Actions */}
        <View style={styles.actionsRow}>
          <Button
            title="Scan Another"
            variant="outline"
            size="lg"
            pill
            onPress={() => navigation?.navigate?.('ScanProblem')}
            style={styles.actionHalf}
          />
          <Button
            title="Dashboard"
            variant="primary"
            size="lg"
            pill
            onPress={() => navigation?.navigate?.('Dashboard')}
            style={styles.actionHalf}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.screenPadding,
    paddingBottom: spacing.xl,
  },
  questionCard: {
    marginBottom: spacing.lg,
  },
  metaRow: {
    marginBottom: spacing.sm,
  },
  questionText: {
    marginTop: spacing.xs,
    lineHeight: 28,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  stepCard: {
    marginBottom: spacing.md,
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  stepNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm + 2,
  },
  stepNumberText: {
    color: colors.textInverse,
    fontSize: 15,
    fontWeight: '800',
  },
  stepTitle: {
    flex: 1,
    fontSize: 17,
  },
  stepExplanation: {
    color: colors.textSecondary,
    lineHeight: 21,
  },
  formulaBox: {
    marginTop: spacing.sm + 2,
    backgroundColor: colors.primarySoft,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.md,
  },
  formulaText: {
    marginTop: spacing.xxs,
    color: colors.primaryDark,
  },
  finalAnswerCard: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
    backgroundColor: colors.successSoft,
    borderWidth: 2,
    borderColor: colors.success,
  },
  finalHeader: {
    marginBottom: spacing.xs,
  },
  finalLabel: {
    color: colors.success,
  },
  solvedPill: {
    backgroundColor: colors.success,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xxs + 1,
    borderRadius: radius.pill,
  },
  solvedPillText: {
    color: colors.textInverse,
    fontSize: 11,
    fontWeight: '700',
  },
  finalAnswerText: {
    color: colors.textPrimary,
    marginTop: spacing.xxs,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.itemGap,
  },
  actionHalf: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.screenPadding,
  },
  errorCard: {
    alignItems: 'center',
  },
  errorEmoji: {
    fontSize: 36,
    marginBottom: spacing.sm,
  },
  errorTitle: {
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  errorMessage: {
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  retryButton: {
    marginBottom: spacing.sm,
  },
});
