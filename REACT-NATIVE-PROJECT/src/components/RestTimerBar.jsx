import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useWorkoutStore } from '../context/WorkoutStoreContext';

const PRESETS = [30, 60, 90];

function formatClock(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function RestTimerBar() {
  const {
    theme,
    restTotalSeconds,
    restSecondsLeft,
    isTimerRunning,
    startRestTimer,
    toggleRestTimer,
    resetRestTimer,
  } = useWorkoutStore();

  const progressRatio =
    restTotalSeconds > 0
      ? Math.max(0, Math.min(1, restSecondsLeft / restTotalSeconds))
      : 0;

  const styles = useMemo(
    () => createStyles(theme, progressRatio),
    [theme, progressRatio],
  );

  return (
    <View style={styles.container} testID="rest-timer-bar">
      <View style={styles.topRow}>
        <View style={styles.leftInfo}>
          <Text style={styles.kicker}>REST TIMER</Text>
          <Text style={styles.clock} testID="rest-timer-clock">
            {formatClock(restSecondsLeft)}
          </Text>
        </View>

        <View style={styles.controlsRow}>
          {PRESETS.map(seconds => {
            const isSelected =
              restTotalSeconds === seconds && restSecondsLeft > 0;
            return (
              <Pressable
                key={seconds}
                onPress={() => startRestTimer(seconds)}
                testID={`rest-preset-${seconds}`}
                style={({ pressed }) => [
                  styles.presetPill,
                  isSelected ? styles.presetPillActive : null,
                  pressed ? styles.pressed : null,
                ]}>
                <Text
                  style={[
                    styles.presetText,
                    isSelected ? styles.presetTextActive : null,
                  ]}>
                  {seconds}s
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={toggleRestTimer}
            testID="rest-timer-toggle"
            style={({ pressed }) => [
              styles.actionPill,
              isTimerRunning ? styles.actionPillActive : null,
              pressed ? styles.pressed : null,
            ]}>
            <Text
              style={[
                styles.actionText,
                isTimerRunning ? styles.actionTextActive : null,
              ]}>
              {isTimerRunning ? 'Pause' : 'Start'}
            </Text>
          </Pressable>

          <Pressable
            onPress={resetRestTimer}
            disabled={restSecondsLeft === 0}
            testID="rest-timer-reset"
            style={({ pressed }) => [
              styles.resetPill,
              restSecondsLeft === 0 ? styles.resetPillDisabled : null,
              pressed ? styles.pressed : null,
            ]}>
            <Text style={styles.resetText}>Reset</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View style={styles.progressFill} />
      </View>
    </View>
  );
}

function createStyles(theme, progressRatio) {
  return StyleSheet.create({
    container: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 14,
    },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    leftInfo: {
      flexDirection: 'row',
      alignItems: 'baseline',
      marginRight: 8,
    },
    kicker: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.2,
      color: theme.textMuted,
      marginRight: 8,
    },
    clock: {
      fontSize: 18,
      fontWeight: '900',
      color: theme.textPrimary,
      fontVariant: ['tabular-nums'],
    },
    controlsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
    },
    presetPill: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
      marginRight: 5,
    },
    presetPillActive: {
      borderColor: theme.editBorder,
      backgroundColor: theme.editSoft,
    },
    presetText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    presetTextActive: {
      color: theme.editAccent,
    },
    actionPill: {
      paddingHorizontal: 11,
      paddingVertical: 5,
      borderRadius: 8,
      backgroundColor: theme.accent,
      marginRight: 5,
    },
    actionPillActive: {
      backgroundColor: theme.warning,
    },
    actionText: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.accentText,
    },
    actionTextActive: {
      color: '#0B0F14',
    },
    resetPill: {
      paddingHorizontal: 9,
      paddingVertical: 5,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
    },
    resetPillDisabled: {
      opacity: 0.4,
    },
    resetText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    progressTrack: {
      height: 4,
      borderRadius: 999,
      backgroundColor: theme.surfaceSubtle,
      overflow: 'hidden',
      marginTop: 9,
    },
    progressFill: {
      height: '100%',
      width: `${Math.round(progressRatio * 100)}%`,
      backgroundColor: theme.editAccent,
      borderRadius: 999,
    },
    pressed: { opacity: 0.78 },
  });
}

export default RestTimerBar;
