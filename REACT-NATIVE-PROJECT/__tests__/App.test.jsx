import React from 'react';
import { Alert } from 'react-native';
import ReactTestRenderer from 'react-test-renderer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';
import { getWorkoutsStorageKey } from '../src/storage/workoutStorage';
import { SESSION_STORAGE_KEY } from '../src/storage/authStorage';

const SAMPLE_WORKOUTS = [
  {
    exerciseName: 'Push-ups',
    sets: '3',
    repsOrSeconds: '15',
    difficulty: 'Easy',
  },
  {
    exerciseName: 'Bodyweight Squats',
    sets: '4',
    repsOrSeconds: '20',
    difficulty: 'Moderate',
  },
  {
    exerciseName: 'Forearm Plank',
    sets: '3',
    repsOrSeconds: '60',
    difficulty: 'Hard',
  },
  {
    exerciseName: 'Dumbbell Bicep Curls',
    sets: '3',
    repsOrSeconds: '12',
    difficulty: 'Moderate',
  },
  {
    exerciseName: 'Jumping Jacks',
    sets: '2',
    repsOrSeconds: '45',
    difficulty: 'Easy',
  },
];

function getNodeText(node) {
  const { children } = node.props;
  if (Array.isArray(children)) {
    return children.join('');
  }
  return String(children);
}

async function flushMicrotasks() {
  await ReactTestRenderer.act(async () => {
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function mountApp() {
  let renderer;
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<App />);
  });
  await flushMicrotasks();
  return renderer;
}

async function registerThroughUi(renderer, { fullName, email, password }) {
  const { root } = renderer;

  const getStartedBtns = root.findAllByProps({
    testID: 'landing-get-started-button',
  });
  if (getStartedBtns.length > 0) {
    await ReactTestRenderer.act(async () => {
      getStartedBtns[0].props.onPress();
    });
  } else {
    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'auth-tab-register' }).props.onPress();
    });
  }

  await ReactTestRenderer.act(async () => {
    root
      .findByProps({ testID: 'auth-input-fullname' })
      .props.onChangeText(fullName);
    root.findByProps({ testID: 'auth-input-email' }).props.onChangeText(email);
    root
      .findByProps({ testID: 'auth-input-password' })
      .props.onChangeText(password);
    root
      .findByProps({ testID: 'auth-input-confirm-password' })
      .props.onChangeText(password);
  });

  await ReactTestRenderer.act(async () => {
    await root.findByProps({ testID: 'auth-submit-button' }).props.onPress();
  });
  await flushMicrotasks();
}

async function fillAndSubmitWorkout(renderer, workout) {
  const { root } = renderer;

  await ReactTestRenderer.act(async () => {
    root
      .findByProps({ testID: 'input-exercise-name' })
      .props.onChangeText(workout.exerciseName);
    root.findByProps({ testID: 'input-sets' }).props.onChangeText(workout.sets);
    root
      .findByProps({ testID: 'input-reps-or-seconds' })
      .props.onChangeText(workout.repsOrSeconds);
    root
      .findByProps({ testID: `difficulty-pill-${workout.difficulty}` })
      .props.onPress();
  });

  await ReactTestRenderer.act(async () => {
    await root.findByProps({ testID: 'submit-workout-button' }).props.onPress();
  });
  await flushMicrotasks();
}

describe('Kinetic Studio WorkoutLog End-to-End Flow', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  test('renders LandingScreen when signed out, navigates to Register/Sign In, validates registration, and opens empty workout vault', async () => {
    const renderer = await mountApp();
    const { root } = renderer;

    expect(root.findByProps({ testID: 'landing-screen' })).toBeTruthy();

    // Test Sign In navigation & Back to Welcome
    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'landing-sign-in-button' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'auth-card' })).toBeTruthy();
    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'auth-back-landing' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'landing-screen' })).toBeTruthy();

    // Navigate to Register via Get Started
    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'landing-get-started-button' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'auth-card' })).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      await root.findByProps({ testID: 'auth-submit-button' }).props.onPress();
    });

    expect(
      getNodeText(root.findByProps({ testID: 'auth-error-fullname' })),
    ).toContain('at least 2 characters');
    expect(
      getNodeText(root.findByProps({ testID: 'auth-error-email' })),
    ).toContain('valid email');

    await registerThroughUi(renderer, {
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123!',
    });

    expect(root.findByProps({ testID: 'empty-state' })).toBeTruthy();
    expect(
      getNodeText(root.findByProps({ testID: 'summary-total-exercises' })),
    ).toBe('0');
    expect(
      getNodeText(root.findByProps({ testID: 'summary-total-sets' })),
    ).toBe('0');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('validates workout form inputs without writing to AsyncStorage', async () => {
    const renderer = await mountApp();
    await registerThroughUi(renderer, {
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123!',
    });

    const setItemSpy = jest.spyOn(AsyncStorage, 'setItem');
    const { root } = renderer;

    await ReactTestRenderer.act(async () => {
      root
        .findByProps({ testID: 'input-exercise-name' })
        .props.onChangeText('   ');
      root.findByProps({ testID: 'input-sets' }).props.onChangeText('0');
      root
        .findByProps({ testID: 'input-reps-or-seconds' })
        .props.onChangeText('-5');
    });

    await ReactTestRenderer.act(async () => {
      await root
        .findByProps({ testID: 'submit-workout-button' })
        .props.onPress();
    });

    expect(
      getNodeText(root.findByProps({ testID: 'error-exercise-name' })),
    ).toBe('Exercise name is required.');
    expect(getNodeText(root.findByProps({ testID: 'error-sets' }))).toBe(
      'Sets must be greater than 0',
    );
    expect(
      getNodeText(root.findByProps({ testID: 'error-reps-or-seconds' })),
    ).toBe('Reps/Seconds must be greater than 0');
    expect(setItemSpy).not.toHaveBeenCalled();

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });

  test('executes full CRUD, real-time filtering/stepper/completion/analytics, persistence on reopen, and strict multi-user isolation', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const renderer = await mountApp();

    await registerThroughUi(renderer, {
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123!',
    });

    const sessionA = JSON.parse(
      await AsyncStorage.getItem(SESSION_STORAGE_KEY),
    );
    const keyUserA = getWorkoutsStorageKey(sessionA.userId);

    for (const workout of SAMPLE_WORKOUTS) {
      await fillAndSubmitWorkout(renderer, workout);
    }

    const { root } = renderer;
    expect(
      getNodeText(root.findByProps({ testID: 'summary-total-exercises' })),
    ).toBe('5');
    expect(
      getNodeText(root.findByProps({ testID: 'summary-total-sets' })),
    ).toBe('15');
    expect(
      getNodeText(root.findByProps({ testID: 'feedback-banner-text' })),
    ).toBe('Workout added!');

    const savedA = JSON.parse(await AsyncStorage.getItem(keyUserA));
    expect(savedA).toHaveLength(5);

    // Real-time completion check + quick +1 set stepper
    const pushups = savedA.find(item => item.exerciseName === 'Push-ups');
    await ReactTestRenderer.act(async () => {
      await root
        .findByProps({ testID: `complete-workout-${pushups.id}` })
        .props.onPress();
    });
    await flushMicrotasks();

    expect(
      getNodeText(root.findByProps({ testID: 'summary-completed-pct' })),
    ).toBe('20%');

    await ReactTestRenderer.act(async () => {
      await root
        .findByProps({ testID: `inc-sets-${pushups.id}` })
        .props.onPress();
    });
    await flushMicrotasks();

    expect(
      getNodeText(root.findByProps({ testID: 'summary-total-sets' })),
    ).toBe('16');

    // Real-time Analytics tab reflects live volume & completion
    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'nav-tab-analytics' }).props.onPress();
    });
    expect(root.findByProps({ testID: 'analytics-view' })).toBeTruthy();
    expect(
      getNodeText(root.findByProps({ testID: 'analytics-completion-rate' })),
    ).toBe('20%');

    // Back to Workouts tab, test real-time search & filter
    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'nav-tab-workouts' }).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'filter-chip-Hard' }).props.onPress();
    });
    expect(
      root.findAllByProps({ testID: `workout-item-${pushups.id}` }),
    ).toHaveLength(0);

    await ReactTestRenderer.act(async () => {
      root.findByProps({ testID: 'filter-chip-All' }).props.onPress();
    });

    // Update Push-ups preserving original ID
    await ReactTestRenderer.act(async () => {
      root
        .findByProps({ testID: `edit-workout-${pushups.id}` })
        .props.onPress();
    });
    expect(
      getNodeText(root.findByProps({ testID: 'workout-form-title' })),
    ).toBe('Edit Workout');

    await ReactTestRenderer.act(async () => {
      root
        .findByProps({ testID: 'input-exercise-name' })
        .props.onChangeText('Incline Push-ups');
      root.findByProps({ testID: 'input-sets' }).props.onChangeText('5');
    });
    await ReactTestRenderer.act(async () => {
      await root
        .findByProps({ testID: 'submit-workout-button' })
        .props.onPress();
    });
    await flushMicrotasks();

    const savedAfterUpdate = JSON.parse(await AsyncStorage.getItem(keyUserA));
    const updatedPushups = savedAfterUpdate.find(
      item => item.id === pushups.id,
    );
    expect(updatedPushups.exerciseName).toBe('Incline Push-ups');
    expect(updatedPushups.sets).toBe(5);

    // Delete Forearm Plank: Cancel then Confirm
    const plank = savedAfterUpdate.find(
      item => item.exerciseName === 'Forearm Plank',
    );
    await ReactTestRenderer.act(async () => {
      root
        .findByProps({ testID: `delete-workout-${plank.id}` })
        .props.onPress();
    });
    expect(alertSpy).toHaveBeenCalledWith(
      'Delete Workout',
      'Are you sure you want to remove "Forearm Plank"?',
      expect.any(Array),
      { cancelable: true },
    );
    const deleteButtons = alertSpy.mock.calls[0][2];
    expect(JSON.parse(await AsyncStorage.getItem(keyUserA))).toHaveLength(5);

    await ReactTestRenderer.act(async () => {
      await deleteButtons[1].onPress();
    });
    await flushMicrotasks();
    expect(JSON.parse(await AsyncStorage.getItem(keyUserA))).toHaveLength(4);

    // Simulate closing and reopening the app: User A stays logged in with 4 persisted workouts
    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });

    const reopened = await mountApp();
    expect(
      getNodeText(
        reopened.root.findByProps({ testID: 'summary-total-exercises' }),
      ),
    ).toBe('4');

    // Test Profile Privacy Shield & Sign Out -> Register User B -> Verify Isolation
    await ReactTestRenderer.act(async () => {
      reopened.root.findByProps({ testID: 'nav-tab-profile' }).props.onPress();
    });
    await ReactTestRenderer.act(async () => {
      await reopened.root
        .findByProps({ testID: 'profile-privacy-toggle' })
        .props.onPress();
    });
    await flushMicrotasks();

    expect(
      getNodeText(
        reopened.root.findByProps({ testID: 'profile-display-email' }),
      ),
    ).toMatch(/^al•+@example\.com$/);

    await ReactTestRenderer.act(async () => {
      reopened.root
        .findByProps({ testID: 'profile-logout-button' })
        .props.onPress();
    });
    const logoutCall = alertSpy.mock.calls[alertSpy.mock.calls.length - 1];
    await ReactTestRenderer.act(async () => {
      await logoutCall[2][1].onPress();
    });
    await flushMicrotasks();

    expect(reopened.root.findByProps({ testID: 'landing-screen' })).toBeTruthy();

    // Register User B and verify User B cannot see User A's workouts
    await registerThroughUi(reopened, {
      fullName: 'Maya Santos',
      email: 'maya@example.com',
      password: 'MayaPassword1!',
    });

    expect(
      getNodeText(
        reopened.root.findByProps({ testID: 'summary-total-exercises' }),
      ),
    ).toBe('0');
    expect(reopened.root.findByProps({ testID: 'empty-state' })).toBeTruthy();

    await ReactTestRenderer.act(async () => {
      reopened.unmount();
    });
  });

  test('displays Alert.alert when AsyncStorage write fails', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const renderer = await mountApp();

    await registerThroughUi(renderer, {
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123!',
    });

    jest
      .spyOn(AsyncStorage, 'setItem')
      .mockRejectedValueOnce(new Error('Disk full'));

    await fillAndSubmitWorkout(renderer, SAMPLE_WORKOUTS[0]);

    expect(alertSpy).toHaveBeenCalledWith(
      'Storage Error',
      expect.stringContaining('Disk full'),
    );
    expect(
      getNodeText(
        renderer.root.findByProps({ testID: 'summary-total-exercises' }),
      ),
    ).toBe('0');

    await ReactTestRenderer.act(async () => {
      renderer.unmount();
    });
  });
});
