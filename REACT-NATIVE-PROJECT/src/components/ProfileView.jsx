import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useWorkoutStore } from '../context/WorkoutStoreContext';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { FITNESS_GOALS } from '../storage/authStorage';
import { evaluatePasswordStrength, maskEmail } from '../utils/authCrypto';

function getInitials(name) {
  const parts = String(name || 'A')
    .trim()
    .split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return parts[0].slice(0, 2).toUpperCase();
}

function ProfileView() {
  const {
    currentUser,
    theme,
    liveStats,
    storageKeyLabel,
    lastSavedAt,
    syncStatus,
    isSaving,
    updateProfile,
    changePassword,
    togglePrivacyMode,
    toggleThemeMode,
    clearAllMyWorkouts,
    logout,
  } = useWorkoutStore();

  const layout = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme, layout), [theme, layout]);

  const [fullName, setFullName] = useState(
    currentUser ? currentUser.fullName : '',
  );
  const [fitnessGoal, setFitnessGoal] = useState(
    currentUser ? currentUser.fitnessGoal : FITNESS_GOALS[0],
  );
  const [weeklyTarget, setWeeklyTarget] = useState(
    currentUser ? String(currentUser.weeklySetTarget) : '30',
  );
  const [profileError, setProfileError] = useState('');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (currentUser) {
      setFullName(currentUser.fullName);
      setFitnessGoal(currentUser.fitnessGoal);
      setWeeklyTarget(String(currentUser.weeklySetTarget));
    }
  }, [currentUser]);

  const newPassStrength = useMemo(
    () => evaluatePasswordStrength(newPassword),
    [newPassword],
  );

  if (!currentUser) {
    return null;
  }

  const displayedEmail = currentUser.privacyMode
    ? maskEmail(currentUser.email)
    : currentUser.email;

  const memberDate = currentUser.createdAt
    ? currentUser.createdAt.slice(0, 10)
    : 'Today';

  const handleSaveProfile = async () => {
    const trimmedName = fullName.trim();
    const parsedTarget = /^\d+$/.test(weeklyTarget.trim())
      ? Number.parseInt(weeklyTarget.trim(), 10)
      : NaN;

    if (trimmedName.length < 2) {
      setProfileError('Full name must be at least 2 characters.');
      return;
    }
    if (!Number.isInteger(parsedTarget) || parsedTarget < 1 || parsedTarget > 500) {
      setProfileError('Weekly set target must be a whole number from 1 to 500.');
      return;
    }

    setProfileError('');
    await updateProfile({
      fullName: trimmedName,
      fitnessGoal,
      weeklySetTarget: parsedTarget,
    });
  };

  const handleChangePassword = async () => {
    if (!currentPassword) {
      setPasswordError('Enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordError('');
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (error) {
      setPasswordError(
        error && error.message ? error.message : 'Unable to update password.',
      );
    }
  };

  const handleClearVault = () => {
    Alert.alert(
      'Clear All Workouts',
      'Remove every workout record from your private local vault? Your account will remain intact.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear Vault',
          style: 'destructive',
          onPress: () => {
            clearAllMyWorkouts();
          },
        },
      ],
      { cancelable: true },
    );
  };

  const handleLogoutPress = () => {
    Alert.alert(
      'Sign Out',
      'Sign out of this athlete profile? Your saved workouts remain safely stored in AsyncStorage for your next login.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            logout();
          },
        },
      ],
      { cancelable: true },
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      testID="profile-view">
      <View style={styles.container}>
        <View style={styles.identityCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {getInitials(currentUser.fullName)}
            </Text>
          </View>
          <View style={styles.identityCopy}>
            <Text style={styles.identityName} testID="profile-display-name">
              {currentUser.fullName}
            </Text>
            <Text style={styles.identityEmail} testID="profile-display-email">
              {displayedEmail}
            </Text>
            <View style={styles.identityBadgesRow}>
              <View style={styles.goalPill}>
                <Text style={styles.goalPillText}>
                  {currentUser.privacyMode ? 'Goal Masked' : currentUser.fitnessGoal}
                </Text>
              </View>
              <Text style={styles.memberSince}>Member since {memberDate}</Text>
            </View>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Privacy & Appearance</Text>
          <View style={styles.switchRow}>
            <View style={styles.switchCopy}>
              <Text style={styles.switchTitle}>Privacy Shield</Text>
              <Text style={styles.switchSubtitle}>
                Masks email, goals, and workout notes for shoulder-surfing
                protection
              </Text>
            </View>
            <Pressable
              onPress={togglePrivacyMode}
              testID="profile-privacy-toggle"
              style={[
                styles.toggleChip,
                currentUser.privacyMode ? styles.toggleChipActive : null,
              ]}>
              <Text
                style={[
                  styles.toggleChipText,
                  currentUser.privacyMode ? styles.toggleChipTextActive : null,
                ]}>
                {currentUser.privacyMode ? 'ON' : 'OFF'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.switchRowLast}>
            <View style={styles.switchCopy}>
              <Text style={styles.switchTitle}>Studio Appearance</Text>
              <Text style={styles.switchSubtitle}>
                Switch between Obsidian Dark Studio and Light Editorial Mode
              </Text>
            </View>
            <Pressable
              onPress={toggleThemeMode}
              testID="profile-theme-toggle"
              style={[styles.toggleChip, styles.toggleChipTheme]}>
              <Text style={styles.toggleChipThemeText}>
                {currentUser.themeMode === 'dark' ? 'DARK' : 'LIGHT'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Edit Athlete Information</Text>
          {profileError ? (
            <Text style={styles.errorText}>{profileError}</Text>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={val => {
                setFullName(val);
                setProfileError('');
              }}
              placeholder="Your name"
              placeholderTextColor={theme.placeholder}
              testID="profile-input-name"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Weekly Set Target</Text>
            <TextInput
              style={styles.input}
              value={weeklyTarget}
              onChangeText={val => {
                setWeeklyTarget(val);
                setProfileError('');
              }}
              keyboardType="number-pad"
              maxLength={3}
              placeholder="e.g., 30"
              placeholderTextColor={theme.placeholder}
              testID="profile-input-target"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Fitness Goal</Text>
            <View style={styles.goalGrid}>
              {FITNESS_GOALS.map(goal => {
                const selected = fitnessGoal === goal;
                return (
                  <Pressable
                    key={goal}
                    onPress={() => setFitnessGoal(goal)}
                    style={[
                      styles.goalChip,
                      selected ? styles.goalChipSelected : null,
                    ]}>
                    <Text
                      style={[
                        styles.goalChipText,
                        selected ? styles.goalChipTextSelected : null,
                      ]}>
                      {goal}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={handleSaveProfile}
            disabled={isSaving}
            testID="profile-save-button"
            style={({ pressed }) => [
              styles.primaryButton,
              pressed ? styles.pressed : null,
            ]}>
            <Text style={styles.primaryButtonText}>Save Profile Changes</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Security & Password</Text>
          <Text style={styles.cardHint}>
            Credentials are stored locally as per-user salted SHA-256 hashes.
          </Text>
          {passwordError ? (
            <Text style={styles.errorText} testID="profile-password-error">
              {passwordError}
            </Text>
          ) : null}

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Current Password</Text>
            <TextInput
              style={styles.input}
              value={currentPassword}
              onChangeText={val => {
                setCurrentPassword(val);
                setPasswordError('');
              }}
              secureTextEntry
              autoComplete="off"
              importantForAutofill="no"
              placeholder="Enter current password"
              placeholderTextColor={theme.placeholder}
              testID="profile-current-password"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>
              New Password{' '}
              {newPassStrength.level ? `(${newPassStrength.level})` : ''}
            </Text>
            <TextInput
              style={styles.input}
              value={newPassword}
              onChangeText={val => {
                setNewPassword(val);
                setPasswordError('');
              }}
              secureTextEntry
              autoComplete="off"
              importantForAutofill="no"
              placeholder="Minimum 6 characters"
              placeholderTextColor={theme.placeholder}
              testID="profile-new-password"
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirm New Password</Text>
            <TextInput
              style={styles.input}
              value={confirmNewPassword}
              onChangeText={val => {
                setConfirmNewPassword(val);
                setPasswordError('');
              }}
              secureTextEntry
              autoComplete="off"
              importantForAutofill="no"
              placeholder="Re-enter new password"
              placeholderTextColor={theme.placeholder}
              testID="profile-confirm-password"
            />
          </View>

          <Pressable
            onPress={handleChangePassword}
            disabled={isSaving}
            testID="profile-update-password-button"
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed ? styles.pressed : null,
            ]}>
            <Text style={styles.secondaryButtonText}>Update Password</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Private AsyncStorage Vault</Text>
          <View style={styles.vaultRow}>
            <Text style={styles.vaultLabel}>Isolated Storage Key</Text>
            <Text style={styles.vaultValue} numberOfLines={1}>
              {storageKeyLabel}
            </Text>
          </View>
          <View style={styles.vaultRow}>
            <Text style={styles.vaultLabel}>Persisted Workouts</Text>
            <Text style={styles.vaultValue}>{liveStats.totalExercises}</Text>
          </View>
          <View style={styles.vaultRow}>
            <Text style={styles.vaultLabel}>Sync Status</Text>
            <Text style={styles.vaultValue}>
              {syncStatus}
              {lastSavedAt ? ` (${lastSavedAt})` : ''}
            </Text>
          </View>

          <View style={styles.dangerActionsRow}>
            <Pressable
              onPress={handleClearVault}
              testID="profile-clear-workouts"
              style={({ pressed }) => [
                styles.outlineDangerButton,
                pressed ? styles.pressed : null,
              ]}>
              <Text style={styles.outlineDangerText}>Clear My Workouts</Text>
            </Pressable>

            <Pressable
              onPress={handleLogoutPress}
              testID="profile-logout-button"
              style={({ pressed }) => [
                styles.logoutButton,
                pressed ? styles.pressed : null,
              ]}>
              <Text style={styles.logoutButtonText}>Sign Out</Text>
            </Pressable>
          </View>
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
      paddingBottom: 32,
    },
    container: {
      width: '100%',
      maxWidth: layout.contentMaxWidth,
      alignSelf: 'center',
    },
    identityCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 14,
    },
    avatarCircle: {
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: theme.accent,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
    },
    avatarText: {
      fontSize: 21,
      fontWeight: '900',
      color: theme.accentText,
    },
    identityCopy: {
      flex: 1,
    },
    identityName: {
      fontSize: 19,
      fontWeight: '900',
      color: theme.textPrimary,
    },
    identityEmail: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 2,
    },
    identityBadgesRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      marginTop: 7,
    },
    goalPill: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
      borderWidth: 1,
      borderRadius: 999,
      paddingHorizontal: 9,
      paddingVertical: 3,
      marginRight: 8,
    },
    goalPillText: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.accent,
    },
    memberSince: {
      fontSize: 11,
      color: theme.textMuted,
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
      fontSize: 16,
      fontWeight: '800',
      color: theme.textPrimary,
      marginBottom: 8,
    },
    cardHint: {
      fontSize: 12,
      color: theme.textMuted,
      marginBottom: 10,
    },
    switchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    switchRowLast: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 10,
    },
    switchCopy: {
      flex: 1,
      paddingRight: 12,
    },
    switchTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    switchSubtitle: {
      fontSize: 12,
      color: theme.textSecondary,
      marginTop: 2,
      lineHeight: 17,
    },
    toggleChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.borderStrong,
      backgroundColor: theme.surfaceSubtle,
      minWidth: 66,
      alignItems: 'center',
    },
    toggleChipActive: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    toggleChipText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.textSecondary,
    },
    toggleChipTextActive: {
      color: theme.accentText,
    },
    toggleChipTheme: {
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
    },
    toggleChipThemeText: {
      fontSize: 12,
      fontWeight: '800',
      color: theme.editAccent,
    },
    fieldGroup: {
      marginBottom: 12,
    },
    label: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      marginBottom: 6,
    },
    input: {
      backgroundColor: theme.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 11,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
      color: theme.textPrimary,
      minHeight: 44,
    },
    errorText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.danger,
      marginBottom: 10,
    },
    goalGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -4,
    },
    goalChip: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 9,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surfaceSubtle,
      margin: 4,
    },
    goalChipSelected: {
      borderColor: theme.accentBorder,
      backgroundColor: theme.accentSoft,
    },
    goalChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: theme.textSecondary,
    },
    goalChipTextSelected: {
      color: theme.accent,
      fontWeight: '800',
    },
    primaryButton: {
      backgroundColor: theme.accent,
      borderRadius: 12,
      paddingVertical: 13,
      alignItems: 'center',
      justifyContent: 'center',
    },
    primaryButtonText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.accentText,
    },
    secondaryButton: {
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
      borderWidth: 1,
      borderRadius: 12,
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    secondaryButtonText: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.editAccent,
    },
    vaultRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    vaultLabel: {
      fontSize: 12,
      color: theme.textSecondary,
      marginRight: 10,
    },
    vaultValue: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textPrimary,
      flexShrink: 1,
      textAlign: 'right',
    },
    dangerActionsRow: {
      flexDirection: 'row',
      marginTop: 14,
    },
    outlineDangerButton: {
      flex: 1,
      borderRadius: 11,
      borderWidth: 1,
      borderColor: theme.dangerBorder,
      backgroundColor: theme.dangerSoft,
      paddingVertical: 12,
      alignItems: 'center',
      marginRight: 8,
    },
    outlineDangerText: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.danger,
    },
    logoutButton: {
      flex: 0.85,
      borderRadius: 11,
      backgroundColor: theme.danger,
      paddingVertical: 12,
      alignItems: 'center',
    },
    logoutButtonText: {
      fontSize: 13,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    pressed: { opacity: 0.78 },
  });
}

export default ProfileView;
