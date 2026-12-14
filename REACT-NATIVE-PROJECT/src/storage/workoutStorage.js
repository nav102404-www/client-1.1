import AsyncStorage from '@react-native-async-storage/async-storage';

export const WORKOUTS_STORAGE_KEY = '@workout_log_records_v1';
export const DIFFICULTY_LEVELS = ['Easy', 'Moderate', 'Hard'];
export const WORKOUT_CATEGORIES = ['Strength', 'Cardio', 'Core', 'Mobility'];
export const WORKOUT_UNITS = ['reps', 'sec'];

export function getWorkoutsStorageKey(userId) {
  if (typeof userId === 'string' && userId.trim().length > 0) {
    return `${WORKOUTS_STORAGE_KEY}_${userId.trim()}`;
  }
  return WORKOUTS_STORAGE_KEY;
}

export function isValidWorkoutRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    typeof record.id === 'string' &&
    record.id.trim().length > 0 &&
    typeof record.exerciseName === 'string' &&
    record.exerciseName.trim().length > 0 &&
    Number.isInteger(record.sets) &&
    record.sets > 0 &&
    Number.isInteger(record.repsOrSeconds) &&
    record.repsOrSeconds > 0 &&
    DIFFICULTY_LEVELS.includes(record.difficulty)
  );
}

export function normalizeWorkoutRecord(record) {
  return {
    id: record.id.trim(),
    exerciseName: record.exerciseName.trim(),
    sets: record.sets,
    repsOrSeconds: record.repsOrSeconds,
    difficulty: record.difficulty,
    unit: WORKOUT_UNITS.includes(record.unit) ? record.unit : 'reps',
    category: WORKOUT_CATEGORIES.includes(record.category)
      ? record.category
      : 'Strength',
    notes: typeof record.notes === 'string' ? record.notes.trim() : '',
    completed: Boolean(record.completed),
    updatedAt:
      typeof record.updatedAt === 'string' && record.updatedAt.length > 0
        ? record.updatedAt
        : '',
  };
}

export async function loadWorkouts(userId) {
  const storageKey = getWorkoutsStorageKey(userId);
  try {
    const rawValue = await AsyncStorage.getItem(storageKey);
    if (rawValue === null) {
      return [];
    }

    const parsedData = JSON.parse(rawValue);
    if (!Array.isArray(parsedData)) {
      throw new Error('Stored workout data is not in a valid list format.');
    }

    return parsedData
      .filter(isValidWorkoutRecord)
      .map(normalizeWorkoutRecord);
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not load workouts from local storage.${detail}`);
  }
}

export async function saveWorkouts(workouts, userId) {
  if (!Array.isArray(workouts)) {
    throw new Error('Workout list must be an array before saving.');
  }

  const storageKey = getWorkoutsStorageKey(userId);
  try {
    const serializedData = JSON.stringify(workouts);
    await AsyncStorage.setItem(storageKey, serializedData);
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not save workouts to local storage.${detail}`);
  }
}

export async function clearUserWorkouts(userId) {
  const storageKey = getWorkoutsStorageKey(userId);
  try {
    await AsyncStorage.setItem(storageKey, JSON.stringify([]));
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not clear workouts from local storage.${detail}`);
  }
}
