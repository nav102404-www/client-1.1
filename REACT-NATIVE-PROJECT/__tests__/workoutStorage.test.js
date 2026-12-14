import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  WORKOUTS_STORAGE_KEY,
  clearUserWorkouts,
  getWorkoutsStorageKey,
  isValidWorkoutRecord,
  loadWorkouts,
  saveWorkouts,
} from '../src/storage/workoutStorage';

describe('workoutStorage', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  test('loadWorkouts returns an empty array when AsyncStorage has no data', async () => {
    const records = await loadWorkouts();
    expect(records).toEqual([]);
  });

  test('saveWorkouts and loadWorkouts persist and parse structured JSON records', async () => {
    const sampleRecords = [
      {
        id: '1001',
        exerciseName: 'Push-ups',
        sets: 3,
        repsOrSeconds: 15,
        difficulty: 'Easy',
      },
      {
        id: '1002',
        exerciseName: 'Forearm Plank',
        sets: 3,
        repsOrSeconds: 60,
        difficulty: 'Hard',
        unit: 'sec',
        category: 'Core',
        notes: 'Keep core braced',
        completed: true,
        updatedAt: '2026-12-14T07:00:00.000Z',
      },
    ];

    const setItemSpy = jest.spyOn(AsyncStorage, 'setItem');
    await saveWorkouts(sampleRecords);

    expect(setItemSpy).toHaveBeenCalledWith(
      WORKOUTS_STORAGE_KEY,
      JSON.stringify(sampleRecords),
    );

    const loaded = await loadWorkouts();
    expect(loaded).toHaveLength(2);
    expect(loaded[0]).toMatchObject({
      id: '1001',
      exerciseName: 'Push-ups',
      sets: 3,
      repsOrSeconds: 15,
      difficulty: 'Easy',
      unit: 'reps',
      category: 'Strength',
      completed: false,
    });
    expect(loaded[1]).toMatchObject({
      id: '1002',
      unit: 'sec',
      category: 'Core',
      notes: 'Keep core braced',
      completed: true,
    });
  });

  test('isolates workouts strictly per userId key and supports clearUserWorkouts', async () => {
    const userARecords = [
      {
        id: 'a1',
        exerciseName: 'Push-ups',
        sets: 3,
        repsOrSeconds: 15,
        difficulty: 'Easy',
      },
    ];
    const userBRecords = [
      {
        id: 'b1',
        exerciseName: 'Forearm Plank',
        sets: 4,
        repsOrSeconds: 60,
        difficulty: 'Hard',
      },
    ];

    await saveWorkouts(userARecords, 'usr_A');
    await saveWorkouts(userBRecords, 'usr_B');

    expect(getWorkoutsStorageKey('usr_A')).toBe('@workout_log_records_v1_usr_A');
    expect(getWorkoutsStorageKey('usr_B')).toBe('@workout_log_records_v1_usr_B');

    const loadedA = await loadWorkouts('usr_A');
    const loadedB = await loadWorkouts('usr_B');

    expect(loadedA).toHaveLength(1);
    expect(loadedA[0].exerciseName).toBe('Push-ups');
    expect(loadedB).toHaveLength(1);
    expect(loadedB[0].exerciseName).toBe('Forearm Plank');

    await clearUserWorkouts('usr_A');
    expect(await loadWorkouts('usr_A')).toEqual([]);
    expect(await loadWorkouts('usr_B')).toHaveLength(1);
  });

  test('loadWorkouts filters out malformed items inside a valid array', async () => {
    const mixedPayload = [
      {
        id: '2001',
        exerciseName: 'Bodyweight Squats',
        sets: 4,
        repsOrSeconds: 20,
        difficulty: 'Moderate',
      },
      {
        id: '',
        exerciseName: 'Invalid ID',
        sets: 3,
        repsOrSeconds: 10,
        difficulty: 'Easy',
      },
      {
        id: '2002',
        exerciseName: 'Negative Sets',
        sets: 0,
        repsOrSeconds: 10,
        difficulty: 'Easy',
      },
    ];

    await AsyncStorage.setItem(
      WORKOUTS_STORAGE_KEY,
      JSON.stringify(mixedPayload),
    );

    const loaded = await loadWorkouts();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].id).toBe('2001');
  });

  test('loadWorkouts throws descriptive error when stored JSON is corrupted', async () => {
    await AsyncStorage.setItem(WORKOUTS_STORAGE_KEY, '{invalid-json');
    await expect(loadWorkouts()).rejects.toThrow(
      'Could not load workouts from local storage.',
    );
  });

  test('loadWorkouts throws descriptive error when AsyncStorage.getItem rejects', async () => {
    jest
      .spyOn(AsyncStorage, 'getItem')
      .mockRejectedValueOnce(new Error('Disk read failed'));

    await expect(loadWorkouts()).rejects.toThrow('Disk read failed');
  });

  test('saveWorkouts throws descriptive error when AsyncStorage.setItem rejects', async () => {
    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('Storage quota exceeded'));

    await expect(saveWorkouts([])).rejects.toThrow('Storage quota exceeded');
  });

  test('isValidWorkoutRecord enforces positive integers and allowed difficulty values', () => {
    expect(
      isValidWorkoutRecord({
        id: '1',
        exerciseName: 'Jumping Jacks',
        sets: 2,
        repsOrSeconds: 45,
        difficulty: 'Easy',
      }),
    ).toBe(true);

    expect(
      isValidWorkoutRecord({
        id: '1',
        exerciseName: 'Jumping Jacks',
        sets: 2.5,
        repsOrSeconds: 45,
        difficulty: 'Easy',
      }),
    ).toBe(false);

    expect(
      isValidWorkoutRecord({
        id: '1',
        exerciseName: 'Jumping Jacks',
        sets: 2,
        repsOrSeconds: 45,
        difficulty: 'Extreme',
      }),
    ).toBe(false);
  });
});
