import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AnalyticsView from './src/components/AnalyticsView';
import AuthScreen from './src/components/AuthScreen';
import BrandMark from './src/components/BrandMark';
import LandingScreen from './src/components/LandingScreen';
import ProfileView from './src/components/ProfileView';
import RestTimerBar from './src/components/RestTimerBar';
import WorkoutForm from './src/components/WorkoutForm';
import WorkoutItem from './src/components/WorkoutItem';
import {
  WorkoutStoreProvider,
  useWorkoutStore,
} from './src/context/WorkoutStoreContext';
import { useResponsiveLayout } from './src/hooks/useResponsiveLayout';
import { DIFFICULTY_LEVELS } from './src/storage/workoutStorage';

const FILTER_OPTIONS = ['All', ...DIFFICULTY_LEVELS];
const SORT_OPTIONS = [
  { key: 'newest', label: 'Newest' },
  { key: 'hardest', label: 'Hardest' },
  { key: 'sets', label: 'Most Sets' },
  { key: 'az', label: 'A–Z' },
];
const DIFFICULTY_RANK = { Hard: 3, Moderate: 2, Easy: 1 };

function KineticStudioShell() {
  const {
    currentUser,
    isAuthReady,
    theme,
    workouts,
    isLoadingWorkouts,
    isSaving,
    syncStatus,
    feedbackMessage,
    liveStats,
    isTimerRunning,
    togglePrivacyMode,
    toggleThemeMode,
    addWorkout,
    updateWorkout,
    deleteWorkout,
    toggleWorkoutCompleted,
    adjustWorkoutSets,
  } = useWorkoutStore();

  const layout = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme, layout), [theme, layout]);

  const [activeTab, setActiveTab] = useState('workouts');
  const [unauthView, setUnauthView] = useState('landing');
  const [editingWorkout, setEditingWorkout] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const flatListRef = useRef(null);
  const activeUserId = currentUser ? currentUser.id : null;

  useEffect(() => {
    setActiveTab('workouts');
    setEditingWorkout(null);
    setSearchQuery('');
    setDifficultyFilter('All');
    setSortBy('newest');
    if (!activeUserId) {
      setUnauthView('landing');
    }
  }, [activeUserId]);

  const firstName = currentUser
    ? currentUser.fullName.trim().split(/\s+/)[0]
    : '';
  const privacyMode = Boolean(currentUser && currentUser.privacyMode);

  const filteredWorkouts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = workouts.filter(item => {
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) {
        return false;
      }
      if (query.length > 0) {
        const haystack =
          `${item.exerciseName} ${item.category || ''} ${item.difficulty} ${item.notes || ''}`.toLowerCase();
        return haystack.includes(query);
      }
      return true;
    });

    if (sortBy === 'newest') {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      if (sortBy === 'hardest') {
        return (
          (DIFFICULTY_RANK[b.difficulty] || 0) -
          (DIFFICULTY_RANK[a.difficulty] || 0)
        );
      }
      if (sortBy === 'sets') {
        return b.sets - a.sets;
      }
      return a.exerciseName.localeCompare(b.exerciseName);
    });
  }, [difficultyFilter, searchQuery, sortBy, workouts]);

  const hasActiveFilters =
    searchQuery.trim().length > 0 || difficultyFilter !== 'All';

  const handleSaveWorkout = useCallback(
    async workoutInput => {
      if (editingWorkout) {
        const ok = await updateWorkout(editingWorkout.id, workoutInput);
        if (ok) {
          setEditingWorkout(null);
        }
        return ok;
      }
      return addWorkout(workoutInput);
    },
    [addWorkout, editingWorkout, updateWorkout],
  );

  const handleStartEdit = useCallback(workout => {
    setEditingWorkout(workout);
    setActiveTab('workouts');
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const handleCancelEdit = useCallback(() => {
    setEditingWorkout(null);
  }, []);

  const handleDeletePress = useCallback(
    workout => {
      Alert.alert(
        'Delete Workout',
        `Are you sure you want to remove "${workout.exerciseName}"?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              const removed = await deleteWorkout(workout.id);
              if (removed) {
                setEditingWorkout(prev =>
                  prev && prev.id === workout.id ? null : prev,
                );
              }
            },
          },
        ],
        { cancelable: true },
      );
    },
    [deleteWorkout],
  );

  const cycleSort = useCallback(() => {
    setSortBy(prev => {
      const idx = SORT_OPTIONS.findIndex(opt => opt.key === prev);
      return SORT_OPTIONS[(idx + 1) % SORT_OPTIONS.length].key;
    });
  }, []);

  const currentSortLabel = useMemo(() => {
    const found = SORT_OPTIONS.find(opt => opt.key === sortBy);
    return found ? found.label : 'Newest';
  }, [sortBy]);

  const completionBarStyle = useMemo(
    () =>
      StyleSheet.create({
        fill: {
          width: `${liveStats.completionPercent}%`,
        },
      }),
    [liveStats.completionPercent],
  );

  const renderWorkoutItem = useCallback(
    ({ item }) => (
      <WorkoutItem
        workout={item}
        isEditing={Boolean(editingWorkout && editingWorkout.id === item.id)}
        privacyMode={privacyMode}
        isGridItem={layout.numColumns > 1}
        theme={theme}
        onEdit={handleStartEdit}
        onDelete={handleDeletePress}
        onToggleComplete={toggleWorkoutCompleted}
        onAdjustSets={adjustWorkoutSets}
      />
    ),
    [
      adjustWorkoutSets,
      editingWorkout,
      handleDeletePress,
      handleStartEdit,
      layout.numColumns,
      privacyMode,
      theme,
      toggleWorkoutCompleted,
    ],
  );

  if (!isAuthReady) {
    return (
      <SafeAreaView style={styles.splashContainer} edges={['top', 'bottom']}>
        <StatusBar barStyle={theme.statusBarStyle} backgroundColor={theme.bg} />
        <BrandMark theme={theme} size={56} />
        <ActivityIndicator
          size="small"
          color={theme.accent}
          style={styles.splashSpinner}
        />
        <Text style={styles.splashText}>Unlocking Local Vault...</Text>
      </SafeAreaView>
    );
  }

  if (!currentUser) {
    if (unauthView === 'landing') {
      return (
        <LandingScreen onNavigateAuth={nextMode => setUnauthView(nextMode)} />
      );
    }
    return (
      <AuthScreen
        initialMode={unauthView}
        onBackToLanding={() => setUnauthView('landing')}
      />
    );
  }

  const listHeaderElement = (
    <View style={styles.listHeaderInner}>
      <View style={styles.telemetryGrid} testID="summary-header">
        <View style={styles.telemetryTile}>
          <View style={styles.telemetryCard}>
            <Text style={styles.telemetryLabel}>Logged Exercises</Text>
            <Text
              style={styles.telemetryValueAccent}
              testID="summary-total-exercises">
              {liveStats.totalExercises}
            </Text>
          </View>
        </View>
        <View style={styles.telemetryTile}>
          <View style={styles.telemetryCard}>
            <Text style={styles.telemetryLabel}>Total Sets</Text>
            <Text style={styles.telemetryValue} testID="summary-total-sets">
              {liveStats.totalSets}
            </Text>
          </View>
        </View>
        <View style={styles.telemetryTile}>
          <View style={styles.telemetryCard}>
            <Text style={styles.telemetryLabel}>Total Volume</Text>
            <Text style={styles.telemetryValue} testID="summary-total-volume">
              {liveStats.totalVolume}
            </Text>
          </View>
        </View>
        <View style={styles.telemetryTile}>
          <View style={styles.telemetryCard}>
            <Text style={styles.telemetryLabel}>Completed</Text>
            <Text style={styles.telemetryValue} testID="summary-completed-pct">
              {liveStats.completionPercent}%
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeaderRow}>
          <Text style={styles.progressLabel}>Session Completion</Text>
          <Text style={styles.progressValue}>
            {liveStats.completedCount} / {liveStats.totalExercises} done
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, completionBarStyle.fill]} />
        </View>
      </View>

      <RestTimerBar />

      <WorkoutForm
        editingWorkout={editingWorkout}
        onSubmit={handleSaveWorkout}
        onCancelEdit={handleCancelEdit}
        isSaving={isSaving}
        theme={theme}
      />

      <View style={styles.filterPanel}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search exercise, category, or note..."
            placeholderTextColor={theme.placeholder}
            testID="search-workouts-input"
          />
          {searchQuery.length > 0 ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              testID="clear-search-button"
              style={styles.clearSearchBtn}>
              <Text style={styles.clearSearchText}>✕</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={cycleSort}
            testID="sort-workouts-button"
            style={styles.sortButton}>
            <Text style={styles.sortButtonText}>{currentSortLabel}</Text>
          </Pressable>
        </View>

        <View style={styles.filterChipsRow}>
          {FILTER_OPTIONS.map(option => {
            const active = difficultyFilter === option;
            return (
              <Pressable
                key={option}
                onPress={() => setDifficultyFilter(option)}
                testID={`filter-chip-${option}`}
                style={[
                  styles.filterChip,
                  active ? styles.filterChipActive : null,
                ]}>
                <Text
                  style={[
                    styles.filterChipText,
                    active ? styles.filterChipTextActive : null,
                  ]}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Logged Workouts</Text>
        <Text style={styles.sectionCount}>
          {filteredWorkouts.length}{' '}
          {filteredWorkouts.length === 1 ? 'record' : 'records'}
        </Text>
      </View>
    </View>
  );

  const listEmptyElement = isLoadingWorkouts ? (
    <View style={styles.stateCard} testID="loading-state">
      <ActivityIndicator size="small" color={theme.accent} />
      <Text style={styles.loadingText}>Loading your private workouts...</Text>
    </View>
  ) : hasActiveFilters && workouts.length > 0 ? (
    <View style={styles.stateCard} testID="filtered-empty-state">
      <Text style={styles.emptyTitle}>No matching workouts</Text>
      <Text style={styles.emptySubtitle}>
        Try adjusting your search text or difficulty filter.
      </Text>
      <Pressable
        onPress={() => {
          setSearchQuery('');
          setDifficultyFilter('All');
        }}
        testID="reset-filters-button"
        style={styles.resetFilterBtn}>
        <Text style={styles.resetFilterText}>Reset Filters</Text>
      </Pressable>
    </View>
  ) : (
    <View style={styles.stateCard} testID="empty-state">
      <Text style={styles.emptyTitle}>Your Workout Log Is Empty</Text>
      <Text style={styles.emptySubtitle}>
        No workouts logged yet. Add your first set above!
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.statusBarStyle} backgroundColor={theme.bg} />

      <View style={styles.topBar}>
        <View style={styles.topBarInner}>
          <View style={styles.topBarLeft}>
            <BrandMark theme={theme} size={36} />
            <View style={styles.greetingBlock}>
              <Text style={styles.greetingName} numberOfLines={1}>
                {privacyMode ? 'Kinetic Athlete' : `Hi, ${firstName}`}
              </Text>
              <View style={styles.liveRow}>
                <View style={styles.liveDot} />
                <Text style={styles.liveLabel}>LIVE • {syncStatus}</Text>
              </View>
            </View>
          </View>

          <View style={styles.topBarActions}>
            <Pressable
              onPress={togglePrivacyMode}
              accessibilityRole="button"
              accessibilityLabel="Toggle Privacy Shield"
              testID="header-privacy-toggle"
              style={({ pressed }) => [
                styles.headerActionChip,
                privacyMode ? styles.headerActionChipActive : null,
                pressed ? styles.pressed : null,
              ]}>
              <Text
                style={[
                  styles.headerActionText,
                  privacyMode ? styles.headerActionTextActive : null,
                ]}>
                {privacyMode ? 'SHIELD' : 'PRIVACY'}
              </Text>
            </Pressable>

            <Pressable
              onPress={toggleThemeMode}
              accessibilityRole="button"
              accessibilityLabel="Toggle Dark or Light Studio Theme"
              testID="header-theme-toggle"
              style={({ pressed }) => [
                styles.headerActionChip,
                pressed ? styles.pressed : null,
              ]}>
              <Text style={styles.headerActionText}>
                {theme.mode === 'dark' ? 'LIGHT' : 'DARK'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {feedbackMessage ? (
        <View style={styles.feedbackWrapper} pointerEvents="none">
          <View style={styles.feedbackBanner} testID="feedback-banner">
            <Text style={styles.feedbackText} testID="feedback-banner-text">
              {feedbackMessage}
            </Text>
          </View>
        </View>
      ) : null}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {activeTab === 'workouts' ? (
          <FlatList
            key={`workout-grid-${layout.numColumns}`}
            ref={flatListRef}
            data={filteredWorkouts}
            numColumns={layout.numColumns}
            keyExtractor={item => item.id}
            renderItem={renderWorkoutItem}
            ListHeaderComponent={listHeaderElement}
            ListEmptyComponent={listEmptyElement}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={
              layout.numColumns > 1 ? styles.columnWrapper : undefined
            }
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            testID="workout-list"
          />
        ) : activeTab === 'analytics' ? (
          <AnalyticsView />
        ) : (
          <ProfileView />
        )}
      </KeyboardAvoidingView>

      <View style={styles.bottomDock} testID="bottom-dock">
        <View style={styles.bottomDockInner}>
          <Pressable
            onPress={() => setActiveTab('workouts')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'workouts' }}
            testID="nav-tab-workouts"
            style={[
              styles.dockTab,
              activeTab === 'workouts' ? styles.dockTabActive : null,
            ]}>
            <View style={styles.dockTabTitleRow}>
              <Text
                style={[
                  styles.dockTabText,
                  activeTab === 'workouts' ? styles.dockTabTextActive : null,
                ]}>
                Workouts
              </Text>
              <View
                style={[
                  styles.dockBadge,
                  activeTab === 'workouts' ? styles.dockBadgeActive : null,
                ]}>
                <Text
                  style={[
                    styles.dockBadgeText,
                    activeTab === 'workouts'
                      ? styles.dockBadgeTextActive
                      : null,
                  ]}>
                  {liveStats.totalExercises}
                </Text>
              </View>
            </View>
            {isTimerRunning && activeTab !== 'workouts' ? (
              <Text style={styles.dockTimerHint}>Timer active</Text>
            ) : null}
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('analytics')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'analytics' }}
            testID="nav-tab-analytics"
            style={[
              styles.dockTab,
              activeTab === 'analytics' ? styles.dockTabActive : null,
            ]}>
            <Text
              style={[
                styles.dockTabText,
                activeTab === 'analytics' ? styles.dockTabTextActive : null,
              ]}>
              Analytics
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setActiveTab('profile')}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'profile' }}
            testID="nav-tab-profile"
            style={[
              styles.dockTab,
              activeTab === 'profile' ? styles.dockTabActive : null,
            ]}>
            <Text
              style={[
                styles.dockTabText,
                activeTab === 'profile' ? styles.dockTabTextActive : null,
              ]}>
              Profile
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <WorkoutStoreProvider>
        <KineticStudioShell />
      </WorkoutStoreProvider>
    </SafeAreaProvider>
  );
}

function createStyles(theme, layout) {
  return StyleSheet.create({
    flex: { flex: 1 },
    safeArea: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    splashContainer: {
      flex: 1,
      backgroundColor: theme.bg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    splashSpinner: {
      marginTop: 18,
    },
    splashText: {
      marginTop: 10,
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    topBar: {
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      backgroundColor: theme.bg,
      paddingHorizontal: layout.horizontalPadding,
      paddingVertical: 10,
    },
    topBarInner: {
      width: '100%',
      maxWidth: layout.contentMaxWidth,
      alignSelf: 'center',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    topBarLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
      paddingRight: 8,
    },
    greetingBlock: {
      marginLeft: 10,
      flex: 1,
    },
    greetingName: {
      fontSize: layout.isCompact ? 16 : 18,
      fontWeight: '900',
      color: theme.textPrimary,
      letterSpacing: -0.3,
    },
    liveRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 1,
    },
    liveDot: {
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: theme.success,
      marginRight: 5,
    },
    liveLabel: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.7,
      color: theme.textMuted,
    },
    topBarActions: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    headerActionChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surface,
      marginLeft: 6,
    },
    headerActionChipActive: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
    },
    headerActionText: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.6,
      color: theme.textSecondary,
    },
    headerActionTextActive: {
      color: theme.accent,
    },
    feedbackWrapper: {
      position: 'absolute',
      top: 72,
      left: 0,
      right: 0,
      zIndex: 20,
      paddingHorizontal: layout.horizontalPadding,
      alignItems: 'center',
    },
    feedbackBanner: {
      width: '100%',
      maxWidth: layout.contentMaxWidth,
      backgroundColor: theme.surfaceElevated,
      borderColor: theme.success,
      borderWidth: 1.5,
      borderRadius: 11,
      paddingHorizontal: 14,
      paddingVertical: 9,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
      elevation: 6,
    },
    feedbackText: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.success,
    },
    listContent: {
      paddingHorizontal: layout.horizontalPadding,
      paddingTop: 12,
      paddingBottom: 24,
      width: '100%',
      maxWidth: layout.contentMaxWidth + layout.horizontalPadding * 2,
      alignSelf: 'center',
    },
    columnWrapper: {
      marginHorizontal: -5,
    },
    listHeaderInner: {
      width: '100%',
    },
    telemetryGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -4,
      marginBottom: 10,
    },
    telemetryTile: {
      width: layout.isWideLayout ? '25%' : '50%',
      paddingHorizontal: 4,
      marginBottom: 8,
    },
    telemetryCard: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 11,
      borderWidth: 1,
      borderColor: theme.border,
    },
    telemetryLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.textMuted,
      marginBottom: 3,
    },
    telemetryValue: {
      fontSize: 22,
      fontWeight: '900',
      color: theme.textPrimary,
    },
    telemetryValueAccent: {
      fontSize: 22,
      fontWeight: '900',
      color: theme.accent,
    },
    progressCard: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 11,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 12,
    },
    progressHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 7,
    },
    progressLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    progressValue: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.accent,
    },
    progressTrack: {
      height: 6,
      borderRadius: 999,
      backgroundColor: theme.surfaceSubtle,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      borderRadius: 999,
      backgroundColor: theme.accent,
    },
    filterPanel: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 14,
    },
    searchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    searchInput: {
      flex: 1,
      backgroundColor: theme.surfaceSubtle,
      borderColor: theme.border,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      fontSize: 13,
      color: theme.textPrimary,
      minHeight: 40,
    },
    clearSearchBtn: {
      paddingHorizontal: 9,
      paddingVertical: 8,
      marginLeft: 4,
    },
    clearSearchText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.textMuted,
    },
    sortButton: {
      marginLeft: 8,
      paddingHorizontal: 11,
      paddingVertical: 9,
      borderRadius: 10,
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
      borderWidth: 1,
      minHeight: 40,
      justifyContent: 'center',
    },
    sortButtonText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.editAccent,
    },
    filterChipsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    filterChip: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: 7,
      borderRadius: 8,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
      marginHorizontal: 3,
    },
    filterChipActive: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
    },
    filterChipText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    filterChipTextActive: {
      color: theme.accent,
      fontWeight: '800',
    },
    sectionHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
      paddingHorizontal: 2,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.textPrimary,
    },
    sectionCount: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textMuted,
    },
    stateCard: {
      backgroundColor: theme.surface,
      borderRadius: 16,
      paddingVertical: 28,
      paddingHorizontal: 20,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.border,
      borderStyle: 'dashed',
    },
    loadingText: {
      marginTop: 10,
      fontSize: 13,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: theme.textPrimary,
      marginBottom: 6,
    },
    emptySubtitle: {
      fontSize: 13,
      color: theme.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    resetFilterBtn: {
      marginTop: 12,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 9,
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
      borderWidth: 1,
    },
    resetFilterText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.accent,
    },
    bottomDock: {
      backgroundColor: theme.dockBg,
      borderTopWidth: 1,
      borderTopColor: theme.dockBorder,
      paddingHorizontal: layout.horizontalPadding,
      paddingVertical: 8,
    },
    bottomDockInner: {
      width: '100%',
      maxWidth: layout.contentMaxWidth,
      alignSelf: 'center',
      flexDirection: 'row',
    },
    dockTab: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 9,
      borderRadius: 12,
      marginHorizontal: 4,
    },
    dockTabActive: {
      backgroundColor: theme.accentSoft,
      borderWidth: 1,
      borderColor: theme.accentBorder,
    },
    dockTabTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    dockTabText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    dockTabTextActive: {
      color: theme.accent,
      fontWeight: '800',
    },
    dockBadge: {
      marginLeft: 6,
      backgroundColor: theme.surfaceElevated,
      borderRadius: 999,
      paddingHorizontal: 7,
      paddingVertical: 1,
    },
    dockBadgeActive: {
      backgroundColor: theme.accent,
    },
    dockBadgeText: {
      fontSize: 10,
      fontWeight: '900',
      color: theme.textSecondary,
    },
    dockBadgeTextActive: {
      color: theme.accentText,
    },
    dockTimerHint: {
      fontSize: 9,
      fontWeight: '800',
      color: theme.editAccent,
      marginTop: 1,
    },
    pressed: { opacity: 0.78 },
  });
}

export default App;
