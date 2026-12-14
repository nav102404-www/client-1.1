import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert, AppState } from 'react-native';
import {
  changeUserPassword,
  getRegisteredUserCount,
  loginUser,
  logoutUser,
  registerUser,
  restoreSessionUser,
  updateUserProfile,
} from '../storage/authStorage';
import {
  DIFFICULTY_LEVELS,
  WORKOUT_CATEGORIES,
  clearUserWorkouts,
  getWorkoutsStorageKey,
  loadWorkouts,
  saveWorkouts,
} from '../storage/workoutStorage';
import { getTheme } from '../theme/designTokens';

const WorkoutStoreContext = createContext(null);

function generateUniqueWorkoutId(existingWorkouts) {
  let candidate = Date.now().toString();
  while (existingWorkouts.some(item => item.id === candidate)) {
    candidate = String(Number(candidate) + 1);
  }
  return candidate;
}

function formatShortTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

export function WorkoutStoreProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [localAccountCount, setLocalAccountCount] = useState(0);

  const [workouts, setWorkouts] = useState([]);
  const [isLoadingWorkouts, setIsLoadingWorkouts] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState('');
  const [syncStatus, setSyncStatus] = useState('Local Vault Ready');

  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackTone, setFeedbackTone] = useState('success');
  const [recentActivity, setRecentActivity] = useState([]);

  // Cross-tab live Rest Timer state
  const [restTotalSeconds, setRestTotalSeconds] = useState(60);
  const [restSecondsLeft, setRestSecondsLeft] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const theme = useMemo(
    () => getTheme(currentUser ? currentUser.themeMode : 'dark'),
    [currentUser],
  );

  const pushActivity = useCallback((action, detail) => {
    const entry = {
      id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      action,
      detail,
      time: formatShortTime(new Date()),
    };
    setRecentActivity(prev => [entry, ...prev].slice(0, 12));
  }, []);

  const showFeedback = useCallback((message, tone = 'success') => {
    setFeedbackTone(tone);
    setFeedbackMessage(message);
  }, []);

  // Auto-dismiss transient toast banner
  useEffect(() => {
    if (!feedbackMessage) {
      return undefined;
    }
    const timer = setTimeout(() => {
      setFeedbackMessage('');
    }, 3200);
    return () => {
      clearTimeout(timer);
    };
  }, [feedbackMessage]);

  // Real-time 1-second Rest Timer tick
  useEffect(() => {
    if (!isTimerRunning) {
      return undefined;
    }

    const interval = setInterval(() => {
      setRestSecondsLeft(prev => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          setFeedbackTone('success');
          setFeedbackMessage('Rest complete — ready for your next set!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, [isTimerRunning]);

  // Restore active local session on startup
  useEffect(() => {
    let isMounted = true;

    async function bootstrapAuth() {
      try {
        const [sessionUser, accountCount] = await Promise.all([
          restoreSessionUser(),
          getRegisteredUserCount(),
        ]);
        if (isMounted) {
          setCurrentUser(sessionUser);
          setLocalAccountCount(accountCount);
        }
      } catch (error) {
        if (isMounted) {
          Alert.alert(
            'Storage Error',
            error && error.message
              ? error.message
              : 'Unable to read local account storage.',
          );
        }
      } finally {
        if (isMounted) {
          setIsAuthReady(true);
        }
      }
    }

    bootstrapAuth();
    return () => {
      isMounted = false;
    };
  }, []);

  // Load isolated per-user workouts whenever authenticated user changes
  const refreshUserWorkouts = useCallback(async userId => {
    if (!userId) {
      setWorkouts([]);
      setIsLoadingWorkouts(false);
      return;
    }

    setIsLoadingWorkouts(true);
    try {
      const saved = await loadWorkouts(userId);
      setWorkouts(saved);
      setSyncStatus('Synced locally');
    } catch (error) {
      setSyncStatus('Storage error');
      Alert.alert(
        'Storage Error',
        error && error.message
          ? error.message
          : 'Failed to load your saved workouts.',
      );
    } finally {
      setIsLoadingWorkouts(false);
    }
  }, []);

  useEffect(() => {
    if (!currentUser) {
      setWorkouts([]);
      setRecentActivity([]);
      setIsTimerRunning(false);
      setRestSecondsLeft(0);
      return;
    }
    refreshUserWorkouts(currentUser.id);
  }, [currentUser, refreshUserWorkouts]);

  // Real-time AppState foreground verification
  useEffect(() => {
    if (!currentUser) {
      return undefined;
    }
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        loadWorkouts(currentUser.id)
          .then(latest => {
            setWorkouts(latest);
            setSyncStatus('Synced locally');
          })
          .catch(() => {});
      }
    });

    return () => {
      if (subscription && typeof subscription.remove === 'function') {
        subscription.remove();
      }
    };
  }, [currentUser]);

  // Auth actions
  const register = useCallback(async payload => {
    const newUser = await registerUser(payload);
    const count = await getRegisteredUserCount();
    setLocalAccountCount(count);
    setCurrentUser(newUser);
    setRecentActivity([]);
    showFeedback(`Welcome, ${newUser.fullName.split(' ')[0]}! Account created.`);
    return newUser;
  }, [showFeedback]);

  const login = useCallback(async payload => {
    const user = await loginUser(payload);
    setCurrentUser(user);
    setRecentActivity([]);
    showFeedback(`Welcome back, ${user.fullName.split(' ')[0]}!`);
    return user;
  }, [showFeedback]);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
      const count = await getRegisteredUserCount();
      setLocalAccountCount(count);
      setCurrentUser(null);
      setWorkouts([]);
      setRecentActivity([]);
      setIsTimerRunning(false);
      setRestSecondsLeft(0);
      setFeedbackMessage('');
    } catch (error) {
      Alert.alert(
        'Storage Error',
        error && error.message ? error.message : 'Unable to sign out.',
      );
    }
  }, []);

  const updateProfile = useCallback(
    async updates => {
      if (!currentUser) {
        return false;
      }
      setIsSaving(true);
      try {
        const updated = await updateUserProfile(currentUser.id, updates);
        setCurrentUser(updated);
        setLastSavedAt(formatShortTime(new Date()));
        showFeedback('Profile preferences saved!');
        return true;
      } catch (error) {
        Alert.alert(
          'Profile Error',
          error && error.message
            ? error.message
            : 'Unable to update profile settings.',
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [currentUser, showFeedback],
  );

  const changePassword = useCallback(
    async (currentPassword, newPassword) => {
      if (!currentUser) {
        return false;
      }
      setIsSaving(true);
      try {
        await changeUserPassword(currentUser.id, currentPassword, newPassword);
        showFeedback('Password updated securely!');
        return true;
      } finally {
        setIsSaving(false);
      }
    },
    [currentUser, showFeedback],
  );

  const togglePrivacyMode = useCallback(async () => {
    if (!currentUser) {
      return;
    }
    const nextPrivacy = !currentUser.privacyMode;
    try {
      const updated = await updateUserProfile(currentUser.id, {
        privacyMode: nextPrivacy,
      });
      setCurrentUser(updated);
      showFeedback(
        nextPrivacy ? 'Privacy Shield enabled.' : 'Privacy Shield disabled.',
      );
    } catch (error) {
      Alert.alert(
        'Storage Error',
        error && error.message
          ? error.message
          : 'Could not update privacy mode.',
      );
    }
  }, [currentUser, showFeedback]);

  const toggleThemeMode = useCallback(async () => {
    if (!currentUser) {
      return;
    }
    const nextTheme = currentUser.themeMode === 'dark' ? 'light' : 'dark';
    try {
      const updated = await updateUserProfile(currentUser.id, {
        themeMode: nextTheme,
      });
      setCurrentUser(updated);
    } catch (error) {
      Alert.alert(
        'Storage Error',
        error && error.message
          ? error.message
          : 'Could not save theme preference.',
      );
    }
  }, [currentUser]);

  // Workout CRUD actions (all immutable + persist-first)
  const addWorkout = useCallback(
    async workoutInput => {
      if (!currentUser) {
        return false;
      }
      setIsSaving(true);
      setSyncStatus('Saving...');
      try {
        const nowIso = new Date().toISOString();
        const newRecord = {
          id: generateUniqueWorkoutId(workouts),
          exerciseName: workoutInput.exerciseName,
          sets: workoutInput.sets,
          repsOrSeconds: workoutInput.repsOrSeconds,
          difficulty: workoutInput.difficulty,
          unit: workoutInput.unit || 'reps',
          category: workoutInput.category || 'Strength',
          notes: workoutInput.notes || '',
          completed: false,
          updatedAt: nowIso,
        };

        const nextWorkouts = [newRecord, ...workouts];
        await saveWorkouts(nextWorkouts, currentUser.id);
        setWorkouts(nextWorkouts);
        setLastSavedAt(formatShortTime(new Date()));
        setSyncStatus('Synced locally');
        showFeedback('Workout added!');
        pushActivity(
          'Added',
          `${newRecord.exerciseName} (${newRecord.sets} × ${newRecord.repsOrSeconds} ${newRecord.unit})`,
        );
        return true;
      } catch (error) {
        setSyncStatus('Save failed');
        Alert.alert(
          'Storage Error',
          error && error.message
            ? error.message
            : 'Failed to save your workout locally.',
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [currentUser, pushActivity, showFeedback, workouts],
  );

  const updateWorkout = useCallback(
    async (workoutId, workoutInput) => {
      if (!currentUser) {
        return false;
      }
      setIsSaving(true);
      setSyncStatus('Saving...');
      try {
        const nowIso = new Date().toISOString();
        const nextWorkouts = workouts.map(item =>
          item.id === workoutId
            ? {
                ...item,
                exerciseName: workoutInput.exerciseName,
                sets: workoutInput.sets,
                repsOrSeconds: workoutInput.repsOrSeconds,
                difficulty: workoutInput.difficulty,
                unit: workoutInput.unit || item.unit || 'reps',
                category: workoutInput.category || item.category || 'Strength',
                notes:
                  workoutInput.notes !== undefined
                    ? workoutInput.notes
                    : item.notes,
                updatedAt: nowIso,
              }
            : item,
        );

        await saveWorkouts(nextWorkouts, currentUser.id);
        setWorkouts(nextWorkouts);
        setLastSavedAt(formatShortTime(new Date()));
        setSyncStatus('Synced locally');
        showFeedback('Workout updated!');
        pushActivity(
          'Updated',
          `${workoutInput.exerciseName} (${workoutInput.sets} × ${workoutInput.repsOrSeconds})`,
        );
        return true;
      } catch (error) {
        setSyncStatus('Save failed');
        Alert.alert(
          'Storage Error',
          error && error.message
            ? error.message
            : 'Failed to update workout locally.',
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [currentUser, pushActivity, showFeedback, workouts],
  );

  const deleteWorkout = useCallback(
    async workoutId => {
      if (!currentUser) {
        return false;
      }
      setIsSaving(true);
      setSyncStatus('Saving...');
      try {
        const removed = workouts.find(item => item.id === workoutId);
        const nextWorkouts = workouts.filter(item => item.id !== workoutId);
        await saveWorkouts(nextWorkouts, currentUser.id);
        setWorkouts(nextWorkouts);
        setLastSavedAt(formatShortTime(new Date()));
        setSyncStatus('Synced locally');
        showFeedback('Workout deleted.');
        if (removed) {
          pushActivity('Deleted', removed.exerciseName);
        }
        return true;
      } catch (error) {
        setSyncStatus('Save failed');
        Alert.alert(
          'Storage Error',
          error && error.message
            ? error.message
            : 'Failed to delete workout from local storage.',
        );
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [currentUser, pushActivity, showFeedback, workouts],
  );

  const toggleWorkoutCompleted = useCallback(
    async workoutId => {
      if (!currentUser) {
        return;
      }
      try {
        const target = workouts.find(item => item.id === workoutId);
        if (!target) {
          return;
        }
        const nextCompleted = !target.completed;
        const nextWorkouts = workouts.map(item =>
          item.id === workoutId
            ? {
                ...item,
                completed: nextCompleted,
                updatedAt: new Date().toISOString(),
              }
            : item,
        );
        await saveWorkouts(nextWorkouts, currentUser.id);
        setWorkouts(nextWorkouts);
        setLastSavedAt(formatShortTime(new Date()));
        setSyncStatus('Synced locally');
        pushActivity(
          nextCompleted ? 'Completed' : 'Reopened',
          target.exerciseName,
        );
      } catch (error) {
        Alert.alert(
          'Storage Error',
          error && error.message
            ? error.message
            : 'Could not save completion update.',
        );
      }
    },
    [currentUser, pushActivity, workouts],
  );

  const adjustWorkoutSets = useCallback(
    async (workoutId, delta) => {
      if (!currentUser) {
        return;
      }
      const target = workouts.find(item => item.id === workoutId);
      if (!target) {
        return;
      }
      const nextSets = target.sets + delta;
      if (nextSets < 1 || nextSets > 99) {
        return;
      }
      try {
        const nextWorkouts = workouts.map(item =>
          item.id === workoutId
            ? {
                ...item,
                sets: nextSets,
                updatedAt: new Date().toISOString(),
              }
            : item,
        );
        await saveWorkouts(nextWorkouts, currentUser.id);
        setWorkouts(nextWorkouts);
        setLastSavedAt(formatShortTime(new Date()));
        setSyncStatus('Synced locally');
        pushActivity(
          delta > 0 ? '+1 Set' : '-1 Set',
          `${target.exerciseName} → ${nextSets} sets`,
        );
      } catch (error) {
        Alert.alert(
          'Storage Error',
          error && error.message
            ? error.message
            : 'Could not adjust set count locally.',
        );
      }
    },
    [currentUser, pushActivity, workouts],
  );

  const clearAllMyWorkouts = useCallback(async () => {
    if (!currentUser) {
      return false;
    }
    setIsSaving(true);
    try {
      await clearUserWorkouts(currentUser.id);
      setWorkouts([]);
      setLastSavedAt(formatShortTime(new Date()));
      setSyncStatus('Synced locally');
      showFeedback('All workouts cleared from your vault.');
      pushActivity('Vault Cleared', 'Reset local workout log');
      return true;
    } catch (error) {
      Alert.alert(
        'Storage Error',
        error && error.message
          ? error.message
          : 'Failed to clear your local workouts.',
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [currentUser, pushActivity, showFeedback]);

  // Rest timer controls
  const startRestTimer = useCallback(seconds => {
    setRestTotalSeconds(seconds);
    setRestSecondsLeft(seconds);
    setIsTimerRunning(true);
  }, []);

  const toggleRestTimer = useCallback(() => {
    setIsTimerRunning(prev => {
      if (!prev && restSecondsLeft === 0) {
        setRestSecondsLeft(restTotalSeconds);
        return true;
      }
      return !prev;
    });
  }, [restSecondsLeft, restTotalSeconds]);

  const resetRestTimer = useCallback(() => {
    setIsTimerRunning(false);
    setRestSecondsLeft(0);
  }, []);

  // Real-time derived telemetry & analytics
  const liveStats = useMemo(() => {
    const totalExercises = workouts.length;
    const totalSets = workouts.reduce((sum, item) => sum + item.sets, 0);
    const totalVolume = workouts.reduce(
      (sum, item) => sum + item.sets * item.repsOrSeconds,
      0,
    );
    const completedCount = workouts.filter(item => item.completed).length;
    const completionPercent =
      totalExercises > 0
        ? Math.round((completedCount / totalExercises) * 100)
        : 0;

    const difficultyBreakdown = DIFFICULTY_LEVELS.map(level => {
      const matching = workouts.filter(item => item.difficulty === level);
      const count = matching.length;
      const setsCount = matching.reduce((sum, item) => sum + item.sets, 0);
      const percent =
        totalExercises > 0 ? Math.round((count / totalExercises) * 100) : 0;
      return { level, count, setsCount, percent };
    });

    const categoryBreakdown = WORKOUT_CATEGORIES.map(category => {
      const matching = workouts.filter(
        item => (item.category || 'Strength') === category,
      );
      const count = matching.length;
      const setsCount = matching.reduce((sum, item) => sum + item.sets, 0);
      const volume = matching.reduce(
        (sum, item) => sum + item.sets * item.repsOrSeconds,
        0,
      );
      const percent =
        totalSets > 0 ? Math.round((setsCount / totalSets) * 100) : 0;
      return { category, count, setsCount, volume, percent };
    });

    const topVolumeWorkout =
      workouts.length > 0
        ? workouts.reduce((best, current) =>
            current.sets * current.repsOrSeconds >
            best.sets * best.repsOrSeconds
              ? current
              : best,
          )
        : null;

    const weeklySetTarget = currentUser ? currentUser.weeklySetTarget : 30;
    const weeklyTargetPercent = Math.min(
      100,
      Math.round((totalSets / Math.max(1, weeklySetTarget)) * 100),
    );

    return {
      totalExercises,
      totalSets,
      totalVolume,
      completedCount,
      completionPercent,
      difficultyBreakdown,
      categoryBreakdown,
      topVolumeWorkout,
      weeklySetTarget,
      weeklyTargetPercent,
    };
  }, [currentUser, workouts]);

  const storageKeyLabel = currentUser
    ? getWorkoutsStorageKey(currentUser.id)
    : '';

  const value = useMemo(
    () => ({
      currentUser,
      isAuthReady,
      localAccountCount,
      theme,
      workouts,
      isLoadingWorkouts,
      isSaving,
      lastSavedAt,
      syncStatus,
      storageKeyLabel,
      feedbackMessage,
      feedbackTone,
      recentActivity,
      liveStats,
      restTotalSeconds,
      restSecondsLeft,
      isTimerRunning,
      register,
      login,
      logout,
      updateProfile,
      changePassword,
      togglePrivacyMode,
      toggleThemeMode,
      addWorkout,
      updateWorkout,
      deleteWorkout,
      toggleWorkoutCompleted,
      adjustWorkoutSets,
      clearAllMyWorkouts,
      startRestTimer,
      toggleRestTimer,
      resetRestTimer,
    }),
    [
      currentUser,
      isAuthReady,
      localAccountCount,
      theme,
      workouts,
      isLoadingWorkouts,
      isSaving,
      lastSavedAt,
      syncStatus,
      storageKeyLabel,
      feedbackMessage,
      feedbackTone,
      recentActivity,
      liveStats,
      restTotalSeconds,
      restSecondsLeft,
      isTimerRunning,
      register,
      login,
      logout,
      updateProfile,
      changePassword,
      togglePrivacyMode,
      toggleThemeMode,
      addWorkout,
      updateWorkout,
      deleteWorkout,
      toggleWorkoutCompleted,
      adjustWorkoutSets,
      clearAllMyWorkouts,
      startRestTimer,
      toggleRestTimer,
      resetRestTimer,
    ],
  );

  return (
    <WorkoutStoreContext.Provider value={value}>
      {children}
    </WorkoutStoreContext.Provider>
  );
}

export function useWorkoutStore() {
  const ctx = useContext(WorkoutStoreContext);
  if (!ctx) {
    throw new Error('useWorkoutStore must be used inside WorkoutStoreProvider');
  }
  return ctx;
}
