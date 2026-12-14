import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useWorkoutStore } from '../context/WorkoutStoreContext';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

function BarFill({ percent, color, styles }) {
  const clamped = Math.max(0, Math.min(100, percent));
  const fillStyle = useMemo(
    () =>
      StyleSheet.create({
        bar: {
          width: `${clamped}%`,
          backgroundColor: color,
        },
      }),
    [clamped, color],
  );
  return <View style={[styles.barFill, fillStyle.bar]} />;
}

function AnalyticsView() {
  const { theme, liveStats, recentActivity, currentUser } = useWorkoutStore();
  const layout = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme, layout), [theme, layout]);

  const privacyMode = Boolean(currentUser && currentUser.privacyMode);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
      testID="analytics-view">
      <View style={styles.container}>
        <View style={styles.sectionHeadingBlock}>
          <Text style={styles.kicker}>REAL-TIME TELEMETRY</Text>
          <Text style={styles.screenTitle}>Performance Analytics</Text>
          <Text style={styles.screenSubtitle}>
            Live insights recalculated instantaneously from your local vault.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.targetHeader}>
            <View>
              <Text style={styles.cardTitle}>Weekly Set Target</Text>
              <Text style={styles.cardHint}>
                Goal: {currentUser ? currentUser.fitnessGoal : 'Build Strength'}
              </Text>
            </View>
            <Text style={styles.targetPercent} testID="analytics-target-pct">
              {liveStats.weeklyTargetPercent}%
            </Text>
          </View>
          <View style={styles.barTrackLarge}>
            <BarFill
              percent={liveStats.weeklyTargetPercent}
              color={theme.accent}
              styles={styles}
            />
          </View>
          <Text style={styles.targetCaption}>
            {liveStats.totalSets} of {liveStats.weeklySetTarget} sets completed
            toward your target
          </Text>
        </View>

        <View style={styles.kpiRow}>
          <View style={styles.kpiTile}>
            <Text style={styles.kpiLabel}>Total Volume</Text>
            <Text style={styles.kpiValue} testID="analytics-total-volume">
              {liveStats.totalVolume}
            </Text>
            <Text style={styles.kpiUnit}>reps / sec</Text>
          </View>
          <View style={styles.kpiTile}>
            <Text style={styles.kpiLabel}>Session Done</Text>
            <Text style={styles.kpiValue} testID="analytics-completion-rate">
              {liveStats.completionPercent}%
            </Text>
            <Text style={styles.kpiUnit}>
              {liveStats.completedCount}/{liveStats.totalExercises} sets
            </Text>
          </View>
          <View style={styles.kpiTile}>
            <Text style={styles.kpiLabel}>Total Sets</Text>
            <Text style={styles.kpiValue}>{liveStats.totalSets}</Text>
            <Text style={styles.kpiUnit}>logged</Text>
          </View>
        </View>

        <View style={styles.twoColGrid}>
          <View style={[styles.card, styles.gridCard]}>
            <Text style={styles.cardTitle}>Difficulty Mix</Text>
            <Text style={styles.cardHint}>
              Color-coded intensity balance across your logged workouts
            </Text>
            <View style={styles.chartList}>
              {liveStats.difficultyBreakdown.map(row => {
                const palette = theme.difficulty[row.level];
                return (
                  <View key={row.level} style={styles.chartRow}>
                    <View style={styles.chartLabelRow}>
                      <Text style={styles.chartLabel}>{row.level}</Text>
                      <Text style={styles.chartMeta}>
                        {row.count} ({row.setsCount} sets • {row.percent}%)
                      </Text>
                    </View>
                    <View style={styles.barTrack}>
                      <BarFill
                        percent={row.percent}
                        color={palette.bar}
                        styles={styles}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={[styles.card, styles.gridCard]}>
            <Text style={styles.cardTitle}>Category Breakdown</Text>
            <Text style={styles.cardHint}>
              Training focus distribution by logged sets and volume
            </Text>
            <View style={styles.chartList}>
              {liveStats.categoryBreakdown.map(row => (
                <View key={row.category} style={styles.chartRow}>
                  <View style={styles.chartLabelRow}>
                    <Text style={styles.chartLabel}>{row.category}</Text>
                    <Text style={styles.chartMeta}>
                      {row.setsCount} sets • Vol {row.volume}
                    </Text>
                  </View>
                  <View style={styles.barTrack}>
                    <BarFill
                      percent={row.percent}
                      color={theme.editAccent}
                      styles={styles}
                    />
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Top Volume Exercise</Text>
          {liveStats.topVolumeWorkout ? (
            <View style={styles.highlightRow}>
              <View style={styles.highlightLeft}>
                <Text style={styles.highlightName}>
                  {privacyMode
                    ? 'Hidden (Privacy Shield)'
                    : liveStats.topVolumeWorkout.exerciseName}
                </Text>
                <Text style={styles.highlightMeta}>
                  {liveStats.topVolumeWorkout.sets} sets ×{' '}
                  {liveStats.topVolumeWorkout.repsOrSeconds}{' '}
                  {liveStats.topVolumeWorkout.unit} •{' '}
                  {liveStats.topVolumeWorkout.difficulty}
                </Text>
              </View>
              <View style={styles.highlightBadge}>
                <Text style={styles.highlightBadgeValue}>
                  {liveStats.topVolumeWorkout.sets *
                    liveStats.topVolumeWorkout.repsOrSeconds}
                </Text>
                <Text style={styles.highlightBadgeLabel}>VOLUME</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.emptyFeedText}>
              Log your first workout set to unlock live volume highlights.
            </Text>
          )}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Live Session Activity</Text>
          <Text style={styles.cardHint}>
            Real-time audit stream of your edits, sets, and completions
          </Text>
          {recentActivity.length === 0 ? (
            <Text style={styles.emptyFeedText}>
              No mutations yet in this session. Add, update, or check off a
              workout to see live events stream here.
            </Text>
          ) : (
            <View style={styles.activityList}>
              {recentActivity.map(event => (
                <View key={event.id} style={styles.activityRow}>
                  <View style={styles.activityDot} />
                  <View style={styles.activityTextBlock}>
                    <Text style={styles.activityAction}>{event.action}</Text>
                    <Text style={styles.activityDetail} numberOfLines={1}>
                      {privacyMode ? 'Details masked' : event.detail}
                    </Text>
                  </View>
                  <Text style={styles.activityTime}>{event.time}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function createStyles(theme, layout) {
  return StyleSheet.create({
    scrollContent: {
      paddingHorizontal: layout.horizontalPadding,
      paddingTop: 10,
      paddingBottom: 28,
    },
    container: {
      width: '100%',
      maxWidth: layout.contentMaxWidth,
      alignSelf: 'center',
    },
    sectionHeadingBlock: {
      marginBottom: 14,
    },
    kicker: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.4,
      color: theme.accent,
      marginBottom: 3,
    },
    screenTitle: {
      fontSize: 22,
      fontWeight: '900',
      color: theme.textPrimary,
    },
    screenSubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 2,
    },
    card: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 14,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    cardHint: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 2,
    },
    targetHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
    },
    targetPercent: {
      fontSize: 24,
      fontWeight: '900',
      color: theme.accent,
    },
    barTrackLarge: {
      height: 10,
      borderRadius: 999,
      backgroundColor: theme.surfaceSubtle,
      overflow: 'hidden',
      marginBottom: 8,
    },
    targetCaption: {
      fontSize: 12,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    kpiRow: {
      flexDirection: 'row',
      marginHorizontal: -4,
      marginBottom: 14,
    },
    kpiTile: {
      flex: 1,
      backgroundColor: theme.surface,
      borderRadius: 14,
      padding: 12,
      marginHorizontal: 4,
      borderWidth: 1,
      borderColor: theme.border,
    },
    kpiLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textMuted,
      marginBottom: 4,
    },
    kpiValue: {
      fontSize: 22,
      fontWeight: '900',
      color: theme.textPrimary,
    },
    kpiUnit: {
      fontSize: 11,
      color: theme.textSecondary,
      marginTop: 2,
    },
    twoColGrid: {
      flexDirection: layout.isWideLayout ? 'row' : 'column',
      marginHorizontal: layout.isWideLayout ? -6 : 0,
    },
    gridCard: {
      flex: layout.isWideLayout ? 1 : 0,
      marginHorizontal: layout.isWideLayout ? 6 : 0,
    },
    chartList: {
      marginTop: 12,
    },
    chartRow: {
      marginBottom: 12,
    },
    chartLabelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 5,
    },
    chartLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    chartMeta: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    barTrack: {
      height: 8,
      borderRadius: 999,
      backgroundColor: theme.surfaceSubtle,
      overflow: 'hidden',
    },
    barFill: {
      height: '100%',
      borderRadius: 999,
    },
    highlightRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 10,
      backgroundColor: theme.surfaceElevated,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    highlightLeft: {
      flex: 1,
      paddingRight: 10,
    },
    highlightName: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    highlightMeta: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 3,
    },
    highlightBadge: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      alignItems: 'center',
    },
    highlightBadgeValue: {
      fontSize: 18,
      fontWeight: '900',
      color: theme.accent,
    },
    highlightBadgeLabel: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 1,
      color: theme.accent,
    },
    emptyFeedText: {
      marginTop: 10,
      fontSize: 13,
      color: theme.textMuted,
      lineHeight: 19,
    },
    activityList: {
      marginTop: 10,
    },
    activityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    activityDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: theme.accent,
      marginRight: 10,
    },
    activityTextBlock: {
      flex: 1,
      paddingRight: 8,
    },
    activityAction: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    activityDetail: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 1,
    },
    activityTime: {
      fontSize: 11,
      fontWeight: '600',
      color: theme.textMuted,
      fontVariant: ['tabular-nums'],
    },
  });
}

export default AnalyticsView;
