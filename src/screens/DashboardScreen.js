import React from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Header, Card, Button } from '../components';
import {
  colors,
  spacing,
  typography,
  commonStyles,
} from '../theme/theme';

const QUICK_TOPICS = [
  {
    id: 'algebra',
    title: 'Algebra',
    subtitle: 'Linear & quadratic equations',
    tint: 'indigo',
    symbol: 'x²',
    accent: colors.primary,
  },
  {
    id: 'geometry',
    title: 'Geometry',
    subtitle: 'Angles, triangles & proofs',
    tint: 'teal',
    symbol: '△',
    accent: colors.teal,
  },
  {
    id: 'calculus',
    title: 'Calculus',
    subtitle: 'Limits, derivatives & integrals',
    tint: 'purple',
    symbol: '∫',
    accent: colors.purple,
  },
  {
    id: 'statistics',
    title: 'Statistics',
    subtitle: 'Probability & data sets',
    tint: 'amber',
    symbol: 'σ',
    accent: colors.accentDark,
  },
];

/**
 * MathLens Student Dashboard Screen.
 */
export default function DashboardScreen({
  navigation,
  route,
  onLogout,
}) {
  const userName = route?.params?.name || 'Student';

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else if (navigation?.reset) {
      navigation.reset({
        index: 0,
        routes: [{ name: 'Welcome' }],
      });
    } else if (navigation?.navigate) {
      navigation.navigate('Welcome');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header
        title={`Hi, ${userName}`}
        subtitle="Ready for today's math goals?"
        badge="Dashboard"
        variant="primary"
        rightAction={
          <Button
            title="Logout"
            variant="soft"
            size="sm"
            pill
            onPress={handleLogout}
          />
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Card variant="highlight" style={styles.progressCard}>
          <View style={commonStyles.rowBetween}>
            <Text style={typography.h3}>Weekly Progress</Text>
            <View style={commonStyles.badge}>
              <Text style={commonStyles.badgeText}>65% Complete</Text>
            </View>
          </View>
          <Text style={[typography.bodySmall, styles.progressText]}>
            13 of 20 step-by-step practice problems solved this week.
          </Text>
          <View style={commonStyles.progressTrack}>
            <View style={[commonStyles.progressFill, { width: '65%' }]} />
          </View>
        </Card>

        <Text style={[typography.h3, styles.sectionTitle]}>
          Explore Topics
        </Text>

        <View style={styles.topicsGrid}>
          {QUICK_TOPICS.map((topic) => (
            <Card
              key={topic.id}
              tint={topic.tint}
              onPress={() => {}}
              style={styles.topicCard}
            >
              <Text style={[styles.topicSymbol, { color: topic.accent }]}>
                {topic.symbol}
              </Text>
              <Text style={[typography.h3, styles.topicTitle]}>
                {topic.title}
              </Text>
              <Text style={typography.bodySmall}>{topic.subtitle}</Text>
            </Card>
          ))}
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
  progressCard: {
    marginBottom: spacing.lg,
  },
  progressText: {
    marginTop: spacing.xs,
    marginBottom: spacing.md,
  },
  sectionTitle: {
    marginBottom: spacing.md,
  },
  topicsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.itemGap,
  },
  topicCard: {
    width: '48%',
    minHeight: 132,
    justifyContent: 'space-between',
  },
  topicSymbol: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  topicTitle: {
    fontSize: 18,
    marginBottom: spacing.xxs,
  },
});
