import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  DIFFICULTY_LEVELS,
  WORKOUT_CATEGORIES,
  WORKOUT_UNITS,
} from '../storage/workoutStorage';

const DEFAULT_DIFFICULTY = 'Easy';
const DEFAULT_UNIT = 'reps';
const DEFAULT_CATEGORY = 'Strength';

const EMPTY_ERRORS = {
  exerciseName: '',
  sets: '',
  repsOrSeconds: '',
};

const POSITIVE_INTEGER_REGEX = /^\d+$/;

function WorkoutForm({
  editingWorkout,
  onSubmit,
  onCancelEdit,
  isSaving = false,
  theme,
}) {
  const styles = useMemo(() => createStyles(theme), [theme]);

  const [exerciseName, setExerciseName] = useState('');
  const [sets, setSets] = useState('');
  const [repsOrSeconds, setRepsOrSeconds] = useState('');
  const [difficulty, setDifficulty] = useState(DEFAULT_DIFFICULTY);
  const [unit, setUnit] = useState(DEFAULT_UNIT);
  const [category, setCategory] = useState(DEFAULT_CATEGORY);
  const [notes, setNotes] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [errors, setErrors] = useState(EMPTY_ERRORS);

  const setsInputRef = useRef(null);
  const repsInputRef = useRef(null);

  const isEditing = Boolean(editingWorkout);

  useEffect(() => {
    if (editingWorkout) {
      setExerciseName(editingWorkout.exerciseName);
      setSets(String(editingWorkout.sets));
      setRepsOrSeconds(String(editingWorkout.repsOrSeconds));
      setDifficulty(editingWorkout.difficulty);
      setUnit(editingWorkout.unit || DEFAULT_UNIT);
      setCategory(editingWorkout.category || DEFAULT_CATEGORY);
      setNotes(editingWorkout.notes || '');
      setShowAdvanced(
        Boolean(
          editingWorkout.notes ||
            (editingWorkout.category &&
              editingWorkout.category !== DEFAULT_CATEGORY),
        ),
      );
      setErrors(EMPTY_ERRORS);
    } else {
      setExerciseName('');
      setSets('');
      setRepsOrSeconds('');
      setDifficulty(DEFAULT_DIFFICULTY);
      setUnit(DEFAULT_UNIT);
      setCategory(DEFAULT_CATEGORY);
      setNotes('');
      setShowAdvanced(false);
      setErrors(EMPTY_ERRORS);
    }
  }, [editingWorkout]);

  const resetForm = () => {
    setExerciseName('');
    setSets('');
    setRepsOrSeconds('');
    setDifficulty(DEFAULT_DIFFICULTY);
    setUnit(DEFAULT_UNIT);
    setCategory(DEFAULT_CATEGORY);
    setNotes('');
    setShowAdvanced(false);
    setErrors(EMPTY_ERRORS);
  };

  const handleExerciseNameChange = value => {
    setExerciseName(value);
    if (errors.exerciseName) {
      setErrors(prev => ({ ...prev, exerciseName: '' }));
    }
  };

  const handleSetsChange = value => {
    setSets(value);
    if (errors.sets) {
      setErrors(prev => ({ ...prev, sets: '' }));
    }
  };

  const handleRepsOrSecondsChange = value => {
    setRepsOrSeconds(value);
    if (errors.repsOrSeconds) {
      setErrors(prev => ({ ...prev, repsOrSeconds: '' }));
    }
  };

  const validateForm = () => {
    const nextErrors = { ...EMPTY_ERRORS };
    const trimmedName = exerciseName.trim();
    const trimmedSets = sets.trim();
    const trimmedReps = repsOrSeconds.trim();

    if (trimmedName.length === 0) {
      nextErrors.exerciseName = 'Exercise name is required.';
    }

    const parsedSets = POSITIVE_INTEGER_REGEX.test(trimmedSets)
      ? Number.parseInt(trimmedSets, 10)
      : NaN;
    if (!Number.isInteger(parsedSets) || parsedSets <= 0) {
      nextErrors.sets = 'Sets must be greater than 0';
    }

    const parsedReps = POSITIVE_INTEGER_REGEX.test(trimmedReps)
      ? Number.parseInt(trimmedReps, 10)
      : NaN;
    if (!Number.isInteger(parsedReps) || parsedReps <= 0) {
      nextErrors.repsOrSeconds = 'Reps/Seconds must be greater than 0';
    }

    const hasError = Boolean(
      nextErrors.exerciseName || nextErrors.sets || nextErrors.repsOrSeconds,
    );

    if (hasError) {
      setErrors(nextErrors);
      return null;
    }

    setErrors(EMPTY_ERRORS);
    return {
      exerciseName: trimmedName,
      sets: parsedSets,
      repsOrSeconds: parsedReps,
      difficulty,
      unit,
      category,
      notes: notes.trim(),
    };
  };

  const handleSubmit = async () => {
    if (isSaving) {
      return;
    }

    const validatedWorkout = validateForm();
    if (!validatedWorkout) {
      return;
    }

    const didSave = await onSubmit(validatedWorkout);
    if (didSave) {
      resetForm();
      Keyboard.dismiss();
    }
  };

  const handleCancel = () => {
    resetForm();
    Keyboard.dismiss();
    onCancelEdit();
  };

  return (
    <View
      style={[styles.card, isEditing ? styles.cardEditing : null]}
      testID="workout-form">
      <View style={styles.formHeaderRow}>
        <View>
          <Text style={styles.formKicker}>
            {isEditing ? 'MODIFY RECORD' : 'LOG SET'}
          </Text>
          <Text style={styles.formTitle} testID="workout-form-title">
            {isEditing ? 'Edit Workout' : 'Add Workout'}
          </Text>
        </View>
        <View
          style={[
            styles.modeBadge,
            isEditing ? styles.modeBadgeEdit : styles.modeBadgeAdd,
          ]}>
          <Text
            style={[
              styles.modeBadgeText,
              isEditing ? styles.modeBadgeTextEdit : styles.modeBadgeTextAdd,
            ]}>
            {isEditing ? 'EDITING' : 'NEW SET'}
          </Text>
        </View>
      </View>

      {isEditing ? (
        <View style={styles.editingBanner}>
          <Text style={styles.editingBannerText} numberOfLines={1}>
            Updating: {editingWorkout.exerciseName}
          </Text>
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Exercise Name</Text>
        <TextInput
          style={[styles.input, errors.exerciseName ? styles.inputError : null]}
          value={exerciseName}
          onChangeText={handleExerciseNameChange}
          placeholder="e.g., Push-ups, Forearm Plank"
          placeholderTextColor={theme.placeholder}
          autoCapitalize="words"
          returnKeyType="next"
          maxLength={60}
          editable={!isSaving}
          onSubmitEditing={() => setsInputRef.current?.focus()}
          accessibilityLabel="Exercise Name"
          testID="input-exercise-name"
        />
        {errors.exerciseName ? (
          <Text style={styles.errorText} testID="error-exercise-name">
            {errors.exerciseName}
          </Text>
        ) : null}
      </View>

      <View style={styles.numberRow}>
        <View style={styles.numberColumnLeft}>
          <Text style={styles.label}>Sets</Text>
          <TextInput
            ref={setsInputRef}
            style={[styles.input, errors.sets ? styles.inputError : null]}
            value={sets}
            onChangeText={handleSetsChange}
            placeholder="e.g., 3"
            placeholderTextColor={theme.placeholder}
            keyboardType="number-pad"
            returnKeyType="next"
            maxLength={4}
            editable={!isSaving}
            onSubmitEditing={() => repsInputRef.current?.focus()}
            accessibilityLabel="Sets"
            testID="input-sets"
          />
          {errors.sets ? (
            <Text style={styles.errorText} testID="error-sets">
              {errors.sets}
            </Text>
          ) : null}
        </View>

        <View style={styles.numberColumnRight}>
          <View style={styles.repsHeaderRow}>
            <Text style={styles.label}>Reps / Seconds</Text>
            <View style={styles.unitToggle}>
              {WORKOUT_UNITS.map(itemUnit => {
                const selected = unit === itemUnit;
                return (
                  <Pressable
                    key={itemUnit}
                    onPress={() => setUnit(itemUnit)}
                    testID={`unit-pill-${itemUnit}`}
                    style={[
                      styles.unitChip,
                      selected ? styles.unitChipSelected : null,
                    ]}>
                    <Text
                      style={[
                        styles.unitChipText,
                        selected ? styles.unitChipTextSelected : null,
                      ]}>
                      {itemUnit}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <TextInput
            ref={repsInputRef}
            style={[
              styles.input,
              errors.repsOrSeconds ? styles.inputError : null,
            ]}
            value={repsOrSeconds}
            onChangeText={handleRepsOrSecondsChange}
            placeholder={unit === 'sec' ? 'e.g., 60' : 'e.g., 15'}
            placeholderTextColor={theme.placeholder}
            keyboardType="number-pad"
            returnKeyType="done"
            maxLength={5}
            editable={!isSaving}
            onSubmitEditing={handleSubmit}
            accessibilityLabel="Reps or Seconds"
            testID="input-reps-or-seconds"
          />
          {errors.repsOrSeconds ? (
            <Text style={styles.errorText} testID="error-reps-or-seconds">
              {errors.repsOrSeconds}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Difficulty</Text>
        <View style={styles.pillRow} accessibilityRole="radiogroup">
          {DIFFICULTY_LEVELS.map(level => {
            const isSelected = difficulty === level;
            const pillStyle =
              level === 'Easy'
                ? styles.pillEasyActive
                : level === 'Moderate'
                  ? styles.pillModerateActive
                  : styles.pillHardActive;
            const pillTextStyle =
              level === 'Easy'
                ? styles.pillEasyText
                : level === 'Moderate'
                  ? styles.pillModerateText
                  : styles.pillHardText;

            return (
              <Pressable
                key={level}
                onPress={() => setDifficulty(level)}
                disabled={isSaving}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected }}
                accessibilityLabel={`Difficulty ${level}`}
                testID={`difficulty-pill-${level}`}
                style={({ pressed }) => [
                  styles.pill,
                  isSelected ? pillStyle : null,
                  pressed ? styles.pressedOpacity : null,
                ]}>
                <Text
                  style={[
                    styles.pillText,
                    isSelected ? pillTextStyle : null,
                  ]}>
                  {level}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <Pressable
        onPress={() => setShowAdvanced(prev => !prev)}
        testID="toggle-advanced-details"
        style={styles.advancedToggle}>
        <Text style={styles.advancedToggleText}>
          {showAdvanced
            ? '− Hide Category & Coach Note'
            : `+ Category (${category}) & Optional Coach Note`}
        </Text>
      </Pressable>

      {showAdvanced ? (
        <View style={styles.advancedSection}>
          <Text style={styles.label}>Muscle / Training Category</Text>
          <View style={styles.categoryRow}>
            {WORKOUT_CATEGORIES.map(cat => {
              const selected = category === cat;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  testID={`category-pill-${cat}`}
                  style={[
                    styles.categoryPill,
                    selected ? styles.categoryPillSelected : null,
                  ]}>
                  <Text
                    style={[
                      styles.categoryPillText,
                      selected ? styles.categoryPillTextSelected : null,
                    ]}>
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.notesField}>
            <Text style={styles.label}>Coach Note (Optional)</Text>
            <TextInput
              style={styles.input}
              value={notes}
              onChangeText={setNotes}
              placeholder="e.g., Slow eccentric tempo, 2s pause"
              placeholderTextColor={theme.placeholder}
              maxLength={100}
              editable={!isSaving}
              testID="input-notes"
            />
          </View>
        </View>
      ) : null}

      <View style={styles.buttonRow}>
        {isEditing ? (
          <Pressable
            onPress={handleCancel}
            disabled={isSaving}
            accessibilityRole="button"
            accessibilityLabel="Cancel editing workout"
            testID="cancel-edit-button"
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed ? styles.pressedOpacity : null,
            ]}>
            <Text style={styles.secondaryButtonText}>Cancel</Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={handleSubmit}
          disabled={isSaving}
          accessibilityRole="button"
          accessibilityLabel={isEditing ? 'Update Workout' : 'Add Workout'}
          testID="submit-workout-button"
          style={({ pressed }) => [
            styles.primaryButton,
            isEditing ? styles.primaryButtonEdit : styles.primaryButtonAdd,
            isSaving ? styles.buttonDisabled : null,
            pressed ? styles.pressedOpacity : null,
          ]}>
          <Text
            style={[
              styles.primaryButtonText,
              isEditing
                ? styles.primaryButtonTextEdit
                : styles.primaryButtonTextAdd,
            ]}>
            {isSaving
              ? 'Saving...'
              : isEditing
                ? 'Update Workout'
                : 'Add Workout'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
    card: {
      backgroundColor: theme.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.16,
      shadowRadius: 12,
      elevation: 3,
      marginBottom: 16,
    },
    cardEditing: {
      borderColor: theme.editAccent,
      borderWidth: 1.5,
    },
    formHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
    },
    formKicker: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 1.3,
      color: theme.textMuted,
      marginBottom: 2,
    },
    formTitle: {
      fontSize: 19,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    modeBadge: {
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
      borderWidth: 1,
    },
    modeBadgeAdd: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
    },
    modeBadgeEdit: {
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
    },
    modeBadgeText: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.8,
    },
    modeBadgeTextAdd: {
      color: theme.accent,
    },
    modeBadgeTextEdit: {
      color: theme.editAccent,
    },
    editingBanner: {
      backgroundColor: theme.editSoft,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.editBorder,
    },
    editingBannerText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.editAccent,
    },
    fieldGroup: {
      marginBottom: 12,
    },
    numberRow: {
      flexDirection: 'row',
      marginBottom: 12,
    },
    numberColumnLeft: {
      flex: 0.82,
      marginRight: 6,
    },
    numberColumnRight: {
      flex: 1.18,
      marginLeft: 6,
    },
    repsHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    unitToggle: {
      flexDirection: 'row',
      backgroundColor: theme.surfaceSubtle,
      borderRadius: 7,
      padding: 2,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 5,
    },
    unitChip: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 5,
    },
    unitChipSelected: {
      backgroundColor: theme.accent,
    },
    unitChipText: {
      fontSize: 10,
      fontWeight: '700',
      color: theme.textMuted,
    },
    unitChipTextSelected: {
      color: theme.accentText,
    },
    label: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      marginBottom: 6,
      letterSpacing: 0.2,
    },
    input: {
      backgroundColor: theme.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 11,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 15,
      color: theme.textPrimary,
      minHeight: 44,
    },
    inputError: {
      borderColor: theme.danger,
      backgroundColor: theme.dangerSoft,
    },
    errorText: {
      marginTop: 5,
      fontSize: 12,
      fontWeight: '600',
      color: theme.danger,
    },
    pillRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    pill: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: 11,
      borderWidth: 1.5,
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
      marginHorizontal: 3,
      minHeight: 42,
    },
    pillEasyActive: {
      backgroundColor: theme.difficulty.Easy.bg,
      borderColor: theme.difficulty.Easy.border,
    },
    pillModerateActive: {
      backgroundColor: theme.difficulty.Moderate.bg,
      borderColor: theme.difficulty.Moderate.border,
    },
    pillHardActive: {
      backgroundColor: theme.difficulty.Hard.bg,
      borderColor: theme.difficulty.Hard.border,
    },
    pillText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    pillEasyText: {
      color: theme.difficulty.Easy.text,
    },
    pillModerateText: {
      color: theme.difficulty.Moderate.text,
    },
    pillHardText: {
      color: theme.difficulty.Hard.text,
    },
    advancedToggle: {
      paddingVertical: 6,
      marginBottom: 8,
    },
    advancedToggleText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.editAccent,
    },
    advancedSection: {
      backgroundColor: theme.surfaceElevated,
      borderRadius: 12,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 12,
    },
    categoryRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -3,
      marginBottom: 10,
    },
    categoryPill: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
      margin: 3,
    },
    categoryPillSelected: {
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
    },
    categoryPillText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    categoryPillTextSelected: {
      color: theme.editAccent,
      fontWeight: '800',
    },
    notesField: {
      marginTop: 2,
    },
    buttonRow: {
      flexDirection: 'row',
      marginTop: 4,
    },
    primaryButton: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 13,
      borderRadius: 12,
      minHeight: 46,
    },
    primaryButtonAdd: {
      backgroundColor: theme.accent,
    },
    primaryButtonEdit: {
      backgroundColor: theme.editAccent,
    },
    primaryButtonText: {
      fontSize: 15,
      fontWeight: '800',
      letterSpacing: 0.2,
    },
    primaryButtonTextAdd: {
      color: theme.accentText,
    },
    primaryButtonTextEdit: {
      color: theme.editText,
    },
    secondaryButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 13,
      paddingHorizontal: 18,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.borderStrong,
      backgroundColor: theme.surfaceSubtle,
      marginRight: 10,
      minHeight: 46,
    },
    secondaryButtonText: {
      color: theme.textSecondary,
      fontSize: 14,
      fontWeight: '700',
    },
    buttonDisabled: {
      opacity: 0.65,
    },
    pressedOpacity: {
      opacity: 0.8,
    },
  });
}

export default WorkoutForm;
