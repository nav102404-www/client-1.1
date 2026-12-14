import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWorkoutStore } from '../context/WorkoutStoreContext';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import { FITNESS_GOALS } from '../storage/authStorage';
import { evaluatePasswordStrength } from '../utils/authCrypto';
import BrandMark from './BrandMark';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_ERRORS = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  form: '',
};

function AuthScreen({ initialMode = 'login', onBackToLanding }) {
  const { theme, localAccountCount, register, login } = useWorkoutStore();
  const layout = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme, layout), [theme, layout]);

  const [mode, setMode] = useState(
    initialMode === 'register' ? 'register' : 'login',
  );

  useEffect(() => {
    setMode(initialMode === 'register' ? 'register' : 'login');
    setErrors(EMPTY_ERRORS);
  }, [initialMode]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState(FITNESS_GOALS[0]);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState(EMPTY_ERRORS);
  const [submitting, setSubmitting] = useState(false);

  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const confirmRef = useRef(null);

  const isRegister = mode === 'register';
  const passwordStrength = useMemo(
    () => evaluatePasswordStrength(password),
    [password],
  );

  const switchMode = nextMode => {
    setMode(nextMode);
    setErrors(EMPTY_ERRORS);
    setPassword('');
    setConfirmPassword('');
  };

  const clearFieldError = field => {
    if (errors[field] || errors.form) {
      setErrors(prev => ({ ...prev, [field]: '', form: '' }));
    }
  };

  const validate = () => {
    const next = { ...EMPTY_ERRORS };
    const trimmedEmail = email.trim().toLowerCase();

    if (isRegister && fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.';
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      next.email = 'Please enter a valid email address.';
    }

    if (password.length < 6) {
      next.password = 'Password must be at least 6 characters.';
    }

    if (isRegister && confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    const hasErrors = Boolean(
      next.fullName || next.email || next.password || next.confirmPassword,
    );
    if (hasErrors) {
      setErrors(next);
      return false;
    }

    setErrors(EMPTY_ERRORS);
    return true;
  };

  const handleSubmit = async () => {
    if (submitting) {
      return;
    }

    if (!validate()) {
      return;
    }

    setSubmitting(true);
    Keyboard.dismiss();

    try {
      if (isRegister) {
        await register({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password,
          fitnessGoal,
        });
      } else {
        await login({
          email: email.trim().toLowerCase(),
          password,
        });
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        form:
          error && error.message
            ? error.message
            : 'Authentication failed. Please try again.',
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const strengthColor =
    passwordStrength.score === 3
      ? theme.success
      : passwordStrength.score === 2
        ? theme.warning
        : theme.danger;

  const strengthStyle = useMemo(
    () =>
      StyleSheet.create({
        fill: {
          width: `${Math.round((passwordStrength.score / 3) * 100)}%`,
          backgroundColor: strengthColor,
        },
        label: {
          color: strengthColor,
        },
      }),
    [passwordStrength.score, strengthColor],
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar
        barStyle={theme.statusBarStyle}
        backgroundColor={theme.bg}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.pageWrapper}>
            <View style={styles.heroColumn}>
              {onBackToLanding ? (
                <Pressable
                  onPress={onBackToLanding}
                  accessibilityRole="button"
                  testID="auth-back-landing"
                  style={styles.backLink}>
                  <Text style={styles.backLinkText}>← Back to Welcome</Text>
                </Pressable>
              ) : null}
              <View style={styles.brandRow}>
                <BrandMark theme={theme} size={46} />
                <View style={styles.brandCopy}>
                  <Text style={styles.brandKicker}>KINETIC STUDIO</Text>
                  <Text style={styles.brandTitle}>Workout Log</Text>
                </View>
              </View>

              <Text style={styles.heroHeadline}>
                Private, offline-first training ledger built for real progress.
              </Text>

              <View style={styles.privacyPillsRow}>
                <View style={styles.privacyBadge}>
                  <Text style={styles.privacyBadgeText}>
                    100% On-Device AsyncStorage
                  </Text>
                </View>
                <View style={styles.privacyBadgeSecondary}>
                  <Text style={styles.privacyBadgeSecondaryText}>
                    Salted SHA-256 Vault
                  </Text>
                </View>
              </View>

              <Text style={styles.vaultStatusText} testID="auth-vault-count">
                {localAccountCount === 0
                  ? 'No local profiles yet — create your private athlete account to start.'
                  : `${localAccountCount} private ${
                      localAccountCount === 1 ? 'profile' : 'profiles'
                    } secured on this device.`}
              </Text>
            </View>

            <View
              style={styles.authCard}
              importantForAutofill="noExcludeDescendants"
              testID="auth-card">
              <View style={styles.segmentedTrack}>
                <Pressable
                  onPress={() => switchMode('login')}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: !isRegister }}
                  testID="auth-tab-login"
                  style={({ pressed }) => [
                    styles.segmentButton,
                    !isRegister ? styles.segmentButtonActive : null,
                    pressed ? styles.pressed : null,
                  ]}>
                  <Text
                    style={[
                      styles.segmentText,
                      !isRegister ? styles.segmentTextActive : null,
                    ]}>
                    Sign In
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => switchMode('register')}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isRegister }}
                  testID="auth-tab-register"
                  style={({ pressed }) => [
                    styles.segmentButton,
                    isRegister ? styles.segmentButtonActive : null,
                    pressed ? styles.pressed : null,
                  ]}>
                  <Text
                    style={[
                      styles.segmentText,
                      isRegister ? styles.segmentTextActive : null,
                    ]}>
                    Create Account
                  </Text>
                </Pressable>
              </View>

              <Text style={styles.cardHeading} testID="auth-heading">
                {isRegister ? 'Create Athlete Account' : 'Sign In to Your Vault'}
              </Text>
              <Text style={styles.cardSubheading}>
                {isRegister
                  ? 'Your workout records are isolated privately to your profile.'
                  : 'Access your personal workouts, analytics, and saved goals.'}
              </Text>

              {errors.form ? (
                <View style={styles.formErrorBox} testID="auth-form-error">
                  <Text style={styles.formErrorText}>{errors.form}</Text>
                </View>
              ) : null}

              {isRegister ? (
                <View style={styles.fieldGroup}>
                  <Text style={styles.label}>Full Name</Text>
                  <TextInput
                    style={[
                      styles.input,
                      errors.fullName ? styles.inputError : null,
                    ]}
                    value={fullName}
                    onChangeText={val => {
                      setFullName(val);
                      clearFieldError('fullName');
                    }}
                    placeholder="e.g., Alex Rivera"
                    placeholderTextColor={theme.placeholder}
                    autoCapitalize="words"
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    testID="auth-input-fullname"
                  />
                  {errors.fullName ? (
                    <Text
                      style={styles.errorText}
                      testID="auth-error-fullname">
                      {errors.fullName}
                    </Text>
                  ) : null}
                </View>
              ) : null}

              <View style={styles.fieldGroup}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  ref={emailRef}
                  style={[styles.input, errors.email ? styles.inputError : null]}
                  value={email}
                  onChangeText={val => {
                    setEmail(val);
                    clearFieldError('email');
                  }}
                  placeholder="athlete@example.com"
                  placeholderTextColor={theme.placeholder}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="off"
                  importantForAutofill="no"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  testID="auth-input-email"
                />
                {errors.email ? (
                  <Text style={styles.errorText} testID="auth-error-email">
                    {errors.email}
                  </Text>
                ) : null}
              </View>

              <View style={styles.fieldGroup}>
                <View style={styles.labelRow}>
                  <Text style={styles.label}>Password</Text>
                  <Pressable
                    onPress={() => setShowPassword(prev => !prev)}
                    testID="auth-toggle-password">
                    <Text style={styles.togglePasswordText}>
                      {showPassword ? 'Hide' : 'Show'}
                    </Text>
                  </Pressable>
                </View>
                <TextInput
                  ref={passwordRef}
                  style={[
                    styles.input,
                    errors.password ? styles.inputError : null,
                  ]}
                  value={password}
                  onChangeText={val => {
                    setPassword(val);
                    clearFieldError('password');
                  }}
                  placeholder="Minimum 6 characters"
                  placeholderTextColor={theme.placeholder}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="off"
                  importantForAutofill="no"
                  returnKeyType={isRegister ? 'next' : 'done'}
                  onSubmitEditing={() =>
                    isRegister ? confirmRef.current?.focus() : handleSubmit()
                  }
                  testID="auth-input-password"
                />

                {isRegister && password.length > 0 ? (
                  <View style={styles.strengthRow}>
                    <View style={styles.strengthTrack}>
                      <View style={[styles.strengthFill, strengthStyle.fill]} />
                    </View>
                    <Text
                      style={[styles.strengthLabel, strengthStyle.label]}
                      testID="auth-password-strength">
                      {passwordStrength.level}
                    </Text>
                  </View>
                ) : null}

                {errors.password ? (
                  <Text style={styles.errorText} testID="auth-error-password">
                    {errors.password}
                  </Text>
                ) : null}
              </View>

              {isRegister ? (
                <>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Confirm Password</Text>
                    <TextInput
                      ref={confirmRef}
                      style={[
                        styles.input,
                        errors.confirmPassword ? styles.inputError : null,
                      ]}
                      value={confirmPassword}
                      onChangeText={val => {
                        setConfirmPassword(val);
                        clearFieldError('confirmPassword');
                      }}
                      placeholder="Re-enter password"
                      placeholderTextColor={theme.placeholder}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoComplete="off"
                      importantForAutofill="no"
                      returnKeyType="done"
                      onSubmitEditing={handleSubmit}
                      testID="auth-input-confirm-password"
                    />
                    {errors.confirmPassword ? (
                      <Text
                        style={styles.errorText}
                        testID="auth-error-confirm-password">
                        {errors.confirmPassword}
                      </Text>
                    ) : null}
                  </View>

                  <View style={styles.fieldGroup}>
                    <Text style={styles.label}>Primary Training Goal</Text>
                    <View style={styles.goalGrid}>
                      {FITNESS_GOALS.map(goal => {
                        const selected = fitnessGoal === goal;
                        return (
                          <Pressable
                            key={goal}
                            onPress={() => setFitnessGoal(goal)}
                            testID={`auth-goal-${goal}`}
                            style={({ pressed }) => [
                              styles.goalChip,
                              selected ? styles.goalChipSelected : null,
                              pressed ? styles.pressed : null,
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
                </>
              ) : null}

              <Pressable
                onPress={handleSubmit}
                disabled={submitting}
                accessibilityRole="button"
                testID="auth-submit-button"
                style={({ pressed }) => [
                  styles.submitButton,
                  submitting ? styles.disabled : null,
                  pressed ? styles.pressed : null,
                ]}>
                <Text style={styles.submitButtonText}>
                  {submitting
                    ? 'Securing Vault...'
                    : isRegister
                      ? 'Create Account & Start'
                      : 'Sign In'}
                </Text>
              </Pressable>

              <View style={styles.switchFooterRow}>
                <Text style={styles.switchFooterLabel}>
                  {isRegister
                    ? 'Already have a local account?'
                    : 'New to Kinetic Studio?'}
                </Text>
                <Pressable
                  onPress={() => switchMode(isRegister ? 'login' : 'register')}
                  testID="auth-footer-switch">
                  <Text style={styles.switchFooterLink}>
                    {isRegister ? 'Sign In' : 'Register'}
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(theme, layout) {
  return StyleSheet.create({
    flex: { flex: 1 },
    safeArea: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: layout.horizontalPadding,
      paddingVertical: 20,
    },
    pageWrapper: {
      width: '100%',
      maxWidth: layout.isWideLayout ? 920 : 460,
      alignSelf: 'center',
      flexDirection: layout.isWideLayout ? 'row' : 'column',
      alignItems: layout.isWideLayout ? 'center' : 'stretch',
    },
    heroColumn: {
      flex: layout.isWideLayout ? 1 : 0,
      marginRight: layout.isWideLayout ? 28 : 0,
      marginBottom: layout.isWideLayout ? 0 : 20,
    },
    backLink: {
      alignSelf: 'flex-start',
      marginBottom: 12,
      paddingVertical: 4,
    },
    backLinkText: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.editAccent,
    },
    brandRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 14,
    },
    brandCopy: {
      marginLeft: 12,
    },
    brandKicker: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 1.8,
      color: theme.accent,
    },
    brandTitle: {
      fontSize: layout.isCompact ? 24 : 28,
      fontWeight: '900',
      color: theme.textPrimary,
      letterSpacing: -0.6,
    },
    heroHeadline: {
      fontSize: layout.isCompact ? 14 : 15,
      lineHeight: 22,
      color: theme.textSecondary,
      marginBottom: 14,
    },
    privacyPillsRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 10,
    },
    privacyBadge: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
      borderWidth: 1,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 5,
      marginRight: 8,
      marginBottom: 6,
    },
    privacyBadgeText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.accent,
    },
    privacyBadgeSecondary: {
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
      borderWidth: 1,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 5,
      marginBottom: 6,
    },
    privacyBadgeSecondaryText: {
      fontSize: 11,
      fontWeight: '700',
      color: theme.editAccent,
    },
    vaultStatusText: {
      fontSize: 12,
      color: theme.textMuted,
      lineHeight: 18,
    },
    authCard: {
      flex: layout.isWideLayout ? 1.15 : 0,
      backgroundColor: theme.surface,
      borderRadius: 20,
      padding: layout.isCompact ? 16 : 20,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: theme.shadowColor,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 16,
      elevation: 4,
    },
    segmentedTrack: {
      flexDirection: 'row',
      backgroundColor: theme.surfaceSubtle,
      borderRadius: 12,
      padding: 4,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: theme.border,
    },
    segmentButton: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 9,
      alignItems: 'center',
      justifyContent: 'center',
    },
    segmentButtonActive: {
      backgroundColor: theme.accent,
    },
    segmentText: {
      fontSize: 13,
      fontWeight: '700',
      color: theme.textSecondary,
    },
    segmentTextActive: {
      color: theme.accentText,
    },
    cardHeading: {
      fontSize: 20,
      fontWeight: '800',
      color: theme.textPrimary,
      marginBottom: 4,
    },
    cardSubheading: {
      fontSize: 13,
      color: theme.textSecondary,
      marginBottom: 16,
      lineHeight: 19,
    },
    formErrorBox: {
      backgroundColor: theme.dangerSoft,
      borderColor: theme.dangerBorder,
      borderWidth: 1,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 14,
    },
    formErrorText: {
      fontSize: 13,
      fontWeight: '600',
      color: theme.danger,
    },
    fieldGroup: {
      marginBottom: 13,
    },
    labelRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 6,
    },
    label: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.textSecondary,
      marginBottom: 6,
      letterSpacing: 0.3,
    },
    togglePasswordText: {
      fontSize: 12,
      fontWeight: '700',
      color: theme.editAccent,
      marginBottom: 6,
    },
    input: {
      backgroundColor: theme.surfaceSubtle,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 11,
      fontSize: 15,
      color: theme.textPrimary,
      minHeight: 46,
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
    strengthRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 7,
    },
    strengthTrack: {
      flex: 1,
      height: 5,
      borderRadius: 999,
      backgroundColor: theme.surfaceElevated,
      overflow: 'hidden',
      marginRight: 10,
    },
    strengthFill: {
      height: '100%',
      borderRadius: 999,
    },
    strengthLabel: {
      fontSize: 11,
      fontWeight: '800',
      minWidth: 44,
      textAlign: 'right',
    },
    goalGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginHorizontal: -4,
    },
    goalChip: {
      paddingHorizontal: 11,
      paddingVertical: 8,
      borderRadius: 10,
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
    submitButton: {
      marginTop: 6,
      backgroundColor: theme.accent,
      borderRadius: 13,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
    },
    submitButtonText: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.accentText,
      letterSpacing: 0.2,
    },
    switchFooterRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 16,
    },
    switchFooterLabel: {
      fontSize: 13,
      color: theme.textSecondary,
      marginRight: 6,
    },
    switchFooterLink: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.accent,
    },
    disabled: { opacity: 0.65 },
    pressed: { opacity: 0.8 },
  });
}

export default AuthScreen;
