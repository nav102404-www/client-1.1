import React, { useMemo } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useWorkoutStore } from '../context/WorkoutStoreContext';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import BrandMark from './BrandMark';

const HIGHLIGHTS = [
  {
    code: '01',
    title: 'Private Local Vault',
    description:
      'Salted SHA-256 accounts & isolated per-user AsyncStorage on your device.',
  },
  {
    code: '02',
    title: 'Real-Time Studio',
    description:
      'Instant set steppers, live countdown rest timer, and fast search/filter.',
  },
  {
    code: '03',
    title: 'Live Performance Insights',
    description:
      'Difficulty mix, category volume, and weekly set target tracking.',
  },
];

function LandingScreen({ onNavigateAuth }) {
  const { theme, localAccountCount } = useWorkoutStore();
  const layout = useResponsiveLayout();
  const styles = useMemo(() => createStyles(theme, layout), [theme, layout]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <StatusBar barStyle={theme.statusBarStyle} backgroundColor={theme.bg} />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        testID="landing-screen">
        <View style={styles.container}>
          <View style={styles.heroColumn}>
            <View style={styles.brandBadgeRow}>
              <BrandMark theme={theme} size={64} />
              <View style={styles.brandCopy}>
                <Text style={styles.kicker}>KINETIC STUDIO</Text>
                <Text style={styles.title}>Workout Log</Text>
              </View>
            </View>

            <Text style={styles.headline}>
              Every rep logged. Every goal private.
            </Text>
            <Text style={styles.subtitle}>
              A focused, offline-first training ledger designed to track sets,
              monitor volume in real time, and protect your personal progress on
              your device.
            </Text>

            <View style={styles.pillRow}>
              <View style={styles.pill}>
                <Text style={styles.pillText}>100% Offline • AsyncStorage</Text>
              </View>
              <View style={styles.pillSecondary}>
                <Text style={styles.pillSecondaryText}>
                  {localAccountCount === 0
                    ? 'Ready for First Profile'
                    : `${localAccountCount} Local ${
                        localAccountCount === 1 ? 'Profile' : 'Profiles'
                      }`}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.actionColumn}>
            <View style={styles.featuresCard}>
              {HIGHLIGHTS.map((item, index) => (
                <View
                  key={item.code}
                  style={[
                    styles.featureRow,
                    index === HIGHLIGHTS.length - 1
                      ? styles.featureRowLast
                      : null,
                  ]}>
                  <View style={styles.codeBadge}>
                    <Text style={styles.codeText}>{item.code}</Text>
                  </View>
                  <View style={styles.featureCopy}>
                    <Text style={styles.featureTitle}>{item.title}</Text>
                    <Text style={styles.featureDesc}>{item.description}</Text>
                  </View>
                </View>
              ))}
            </View>

            <Pressable
              onPress={() => onNavigateAuth('register')}
              accessibilityRole="button"
              accessibilityLabel="Get Started and Create Account"
              testID="landing-get-started-button"
              style={({ pressed }) => [
                styles.primaryButton,
                pressed ? styles.pressed : null,
              ]}>
              <Text style={styles.primaryButtonText}>Get Started</Text>
            </Pressable>

            <Pressable
              onPress={() => onNavigateAuth('login')}
              accessibilityRole="button"
              accessibilityLabel="Sign In to Existing Account"
              testID="landing-sign-in-button"
              style={({ pressed }) => [
                styles.secondaryButton,
                pressed ? styles.pressed : null,
              ]}>
              <Text style={styles.secondaryButtonText}>
                I Already Have an Account — Sign In
              </Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function createStyles(theme, layout) {
  return StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: theme.bg,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      paddingHorizontal: layout.horizontalPadding,
      paddingVertical: 24,
    },
    container: {
      width: '100%',
      maxWidth: layout.isWideLayout ? 900 : 460,
      alignSelf: 'center',
      flexDirection: layout.isWideLayout ? 'row' : 'column',
      alignItems: layout.isWideLayout ? 'center' : 'stretch',
    },
    heroColumn: {
      flex: layout.isWideLayout ? 1 : 0,
      marginRight: layout.isWideLayout ? 28 : 0,
      marginBottom: layout.isWideLayout ? 0 : 22,
    },
    actionColumn: {
      flex: layout.isWideLayout ? 1.05 : 0,
    },
    brandBadgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 18,
    },
    brandCopy: {
      marginLeft: 14,
    },
    kicker: {
      fontSize: 11,
      fontWeight: '800',
      letterSpacing: 2,
      color: theme.accent,
      marginBottom: 2,
    },
    title: {
      fontSize: layout.isCompact ? 28 : 32,
      fontWeight: '900',
      color: theme.textPrimary,
      letterSpacing: -0.7,
    },
    headline: {
      fontSize: layout.isCompact ? 21 : 24,
      fontWeight: '800',
      color: theme.textPrimary,
      lineHeight: 30,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      lineHeight: 21,
      color: theme.textSecondary,
      marginBottom: 16,
    },
    pillRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    pill: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accentBorder,
      borderWidth: 1,
      borderRadius: 999,
      paddingHorizontal: 11,
      paddingVertical: 5,
      marginRight: 8,
      marginBottom: 6,
    },
    pillText: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.accent,
    },
    pillSecondary: {
      backgroundColor: theme.editSoft,
      borderColor: theme.editBorder,
      borderWidth: 1,
      borderRadius: 999,
      paddingHorizontal: 11,
      paddingVertical: 5,
      marginBottom: 6,
    },
    pillSecondaryText: {
      fontSize: 11,
      fontWeight: '800',
      color: theme.editAccent,
    },
    featuresCard: {
      backgroundColor: theme.surface,
      borderRadius: 18,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
    },
    featureRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      paddingBottom: 12,
      marginBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    featureRowLast: {
      paddingBottom: 0,
      marginBottom: 0,
      borderBottomWidth: 0,
    },
    codeBadge: {
      width: 32,
      height: 32,
      borderRadius: 9,
      backgroundColor: theme.surfaceElevated,
      borderWidth: 1,
      borderColor: theme.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
      marginTop: 1,
    },
    codeText: {
      fontSize: 11,
      fontWeight: '900',
      color: theme.accent,
    },
    featureCopy: {
      flex: 1,
    },
    featureTitle: {
      fontSize: 14,
      fontWeight: '800',
      color: theme.textPrimary,
      marginBottom: 2,
    },
    featureDesc: {
      fontSize: 12,
      color: theme.textSecondary,
      lineHeight: 18,
    },
    primaryButton: {
      backgroundColor: theme.accent,
      borderRadius: 14,
      paddingVertical: 15,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
      minHeight: 50,
    },
    primaryButtonText: {
      fontSize: 16,
      fontWeight: '900',
      color: theme.accentText,
      letterSpacing: 0.2,
    },
    secondaryButton: {
      backgroundColor: theme.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.borderStrong,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
    },
    secondaryButtonText: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.textPrimary,
    },
    pressed: { opacity: 0.8 },
  });
}

export default LandingScreen;
