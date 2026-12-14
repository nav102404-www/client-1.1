import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

function WorkoutItem({
  workout,
  isEditing = false,
  privacyMode = false,
  isGridItem = false,
  theme,
  onEdit,
  onDelete,
  onToggleComplete,
  onAdjustSets,
}) {
  const difficultyPalette =
    theme.difficulty[workout.difficulty] || theme.difficulty.Easy;
  const styles = useMemo(
    () => createStyles(theme, difficultyPalette, isGridItem),
    [theme, difficultyPalette, isGridItem],
  );

  const setsLabel = workout.sets === 1 ? 'set' : 'sets';
  const unitLabel = workout.unit === 'sec' ? 'sec' : 'reps';
  const totalVolume = workout.sets * workout.repsOrSeconds;

  return (
    <View
      style={[
        styles.card,
        isEditing ? styles.cardEditing : null,
        workout.completed ? styles.cardCompleted : null,
      ]}
      testID={`workout-item-${workout.id}`}>
      <View style={styles.intensitySpine} />

      <View style={styles.cardBody}>
        <View style={styles.topRow}>
          <Pressable
            onPress={() => onToggleComplete && onToggleComplete(workout.id)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: Boolean(workout.completed) }}
            accessibilityLabel={`Mark ${workout.exerciseName} ${
              workout.completed ? 'incomplete' : 'completed'
            }`}
            testID={`complete-workout-${workout.id}`}
            style={({ pressed }) => [
              styles.checkCircle,
              workout.completed ? styles.checkCircleDone : null,
              pressed ? styles.pressedOpacity : null,
            ]}>
            <Text
              style={[
                styles.checkMark,
                workout.completed ? styles.checkMarkDone : null,
              ]}>
              {workout.completed ? '✓' : ''}
            </Text>
          </Pressable>

          <View style={styles.titleBlock}>
            <Text
              style={[
                styles.exerciseName,
                workout.completed ? styles.exerciseNameDone : null,
              ]}
              numberOfLines={2}>
              {workout.exerciseName}
            </Text>
            <View style={styles.subMetaRow}>
              <Text style={styles.categoryTag}>
                {workout.category || 'Strength'}
              </Text>
              {isEditing ? (
                <Text style={styles.editingTag}> • Currently editing</Text>
              ) : null}
            </View>
          </View>

          <View
            style={styles.difficultyBadge}
            testID={`workout-difficulty-${workout.id}`}>
            <Text style={styles.difficultyText}>{workout.difficulty}</Text>
          </View>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricPill}>
            <Text style={styles.metricValue}>
              {workout.sets} {setsLabel} × {workout.repsOrSeconds} {unitLabel}
            </Text>
          </View>
          <View style={styles.volumePill}>
            <Text style={styles.volumeText}>
              Vol {totalVolume} {unitLabel}
            </Text>
          </View>
        </View>

        {workout.notes ? (
          <View style={styles.noteBox}>
            <Text style={styles.noteText} numberOfLines={2}>
              {privacyMode ? 'Note hidden (Privacy Shield active)' : workout.notes}
            </Text>
          </View>
        ) : null}

        <View style={styles.footerRow}>
          <View style={styles.stepperGroup}>
            <Pressable
              onPress={() => onAdjustSets && onAdjustSets(workout.id, -1)}
              disabled={workout.sets <= 1}
              accessibilityRole="button"
              accessibilityLabel={`Decrease sets for ${workout.exerciseName}`}
              testID={`dec-sets-${workout.id}`}
              style={({ pressed }) => [
                styles.stepperButton,
                workout.sets <= 1 ? styles.stepperDisabled : null,
                pressed ? styles.pressedOpacity : null,
              ]}>
              <Text style={styles.stepperSymbol}>−</Text>
            </Pressable>
            <Text style={styles.stepperLabel}>{workout.sets}s</Text>
            <Pressable
              onPress={() => onAdjustSets && onAdjustSets(workout.id, 1)}
              accessibilityRole="button"
              accessibilityLabel={`Increase sets for ${workout.exerciseName}`}
              testID={`inc-sets-${workout.id}`}
              style={({ pressed }) => [
                styles.stepperButton,
                pressed ? styles.pressedOpacity : null,
              ]}>
              <Text style={styles.stepperSymbol}>+</Text>
            </Pressable>
          </View>

          <View style={styles.actionsRow}>
            <Pressable
              onPress={() => onEdit(workout)}
              accessibilityRole="button"
              accessibilityLabel={`Edit ${workout.exerciseName}`}
              testID={`edit-workout-${workout.id}`}
              style={({ pressed }) => [
                styles.actionButton,
                styles.editButton,
                pressed ? styles.pressedOpacity : null,
              ]}>
              <Text style={styles.editButtonText}>Edit</Text>
            </Pressable>

            <Pressable
              onPress={() => onDelete(workout)}
              accessibilityRole="button"
              accessibilityLabel={`Delete ${workout.exerciseName}`}
              testID={`delete-workout-${workout.id}`}
              style={({ pressed }) => [
                styles.actionButton,
                styles.deleteButton,
                pressed ? styles.pressedOpacity : null,
              ]}>
              <Text style={styles.deleteButtonText}>Delete</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

function createStyles(theme, difficultyPalette, isGridItem) {
  return StyleSheet.create({
    card: {
      flex: isGridItem ? 1 : 0,
      flexDirection: 'row',
      backgroundColor: theme.surface,
      borderRadius: 16,
      marginBottom: 12,
      marginHorizontal: isGridItem ? 5 : 0,
      borderWidth: 1,
      borderColor: theme.border,
      overflow: 'hidden',
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.14,
      shadowRadius: 8,
      elevation: 2,
    },
    cardEditing: {
      borderColor: theme.editAccent,
      borderWidth: 1.5,
    },
    cardCompleted: {
      opacity: 0.78,
    },
    intensitySpine: {
      width: 5,
      backgroundColor: difficultyPalette.bar,
    },
    cardBody: {
      flex: 1,
      padding: 14,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      marginBottom: 10,
    },
    checkCircle: {
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 2,
      borderColor: theme.borderStrong,
      backgroundColor: theme.surfaceSubtle,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
      marginTop: 1,
    },
    checkCircleDone: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    checkMark: {
      fontSize: 13,
      fontWeight: '900',
      color: 'transparent',
    },
    checkMarkDone: {
      color: theme.accentText,
    },
    titleBlock: {
      flex: 1,
      paddingRight: 8,
    },
    exerciseName: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    exerciseNameDone: {
      textDecorationLine: 'line-through',
      color: theme.textMuted,
    },
    subMetaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 2,
    },
    categoryTag: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textMuted,
      textTransform: 'uppercase',
      letterSpacing: 0.7,
    },
    editingTag: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.editAccent,
    },
    difficultyBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      backgroundColor: difficultyPalette.bg,
      borderColor: difficultyPalette.border,
    },
    difficultyText: {
      fontSize: 11,
      fontWeight: '800',
      color: difficultyPalette.text,
    },
    metricsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      marginBottom: 10,
    },
    metricPill: {
      backgroundColor: theme.surfaceElevated,
      borderColor: theme.border,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
      marginRight: 8,
      marginBottom: 4,
    },
    metricValue: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    volumePill: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 9,
      paddingVertical: 5,
      marginBottom: 4,
    },
    volumeText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.accent,
    },
    noteBox: {
      backgroundColor: theme.surfaceSubtle,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 6,
      marginBottom: 10,
      borderLeftWidth: 2,
      borderLeftColor: theme.borderStrong,
    },
    noteText: {
      fontSize: 12,
      color: theme.textSecondary,
      fontStyle: 'italic',
    },
    footerRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: 10,
    },
    stepperGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surfaceSubtle,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: 4,
      paddingVertical: 3,
    },
    stepperButton: {
      width: 28,
      height: 28,
      borderRadius: 7,
      backgroundColor: theme.surfaceElevated,
      alignItems: 'center',
      justifyContent: 'center',
    },
    stepperDisabled: {
      opacity: 0.35,
    },
    stepperSymbol: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    stepperLabel: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.textSecondary,
      paddingHorizontal: 8,
      fontVariant: ['tabular-nums'],
    },
    actionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    actionButton: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 9,
      borderWidth: 1,
      minHeight: 36,
      justifyContent: 'center',
      alignItems: 'center',
    },
    editButton: {
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
      marginRight: 8,
    },
    editButtonText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.editAccent,
    },
    deleteButton: {
      backgroundColor: theme.dangerSoft,
      borderColor: theme.dangerBorder,
    },
    deleteButtonText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.danger,
    },
    pressedOpacity: {
      opacity: 0.78,
    },
  });
}

export default WorkoutItem;
