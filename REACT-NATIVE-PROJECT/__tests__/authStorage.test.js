import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  SESSION_STORAGE_KEY,
  USERS_STORAGE_KEY,
  changeUserPassword,
  getRegisteredUserCount,
  loginUser,
  logoutUser,
  registerUser,
  restoreSessionUser,
  updateUserProfile,
} from '../src/storage/authStorage';
import { evaluatePasswordStrength, maskEmail } from '../src/utils/authCrypto';

describe('authStorage & authCrypto', () => {
  beforeEach(async () => {
    jest.restoreAllMocks();
    await AsyncStorage.clear();
  });

  test('registerUser hashes password with unique salt, never stores plaintext, and creates active session', async () => {
    const user = await registerUser({
      fullName: 'Alex Rivera',
      email: 'Alex@Example.com',
      password: 'StrongPassword9!',
      fitnessGoal: 'Build Strength',
    });

    expect(user.email).toBe('alex@example.com');
    expect(user.fullName).toBe('Alex Rivera');
    expect(user.passwordHash).toBeUndefined();
    expect(user.passwordSalt).toBeUndefined();

    const rawUsers = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    expect(rawUsers).not.toContain('StrongPassword9!');
    const parsedUsers = JSON.parse(rawUsers);
    expect(parsedUsers).toHaveLength(1);
    expect(parsedUsers[0].passwordHash).toHaveLength(64);
    expect(parsedUsers[0].passwordSalt).toHaveLength(32);

    const session = JSON.parse(await AsyncStorage.getItem(SESSION_STORAGE_KEY));
    expect(session.userId).toBe(user.id);
    expect(await getRegisteredUserCount()).toBe(1);
  });

  test('registerUser rejects duplicate email regardless of casing', async () => {
    await registerUser({
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'Password123',
    });

    await expect(
      registerUser({
        fullName: 'Alex Clone',
        email: 'ALEX@EXAMPLE.COM',
        password: 'Password456',
      }),
    ).rejects.toThrow('already exists');
  });

  test('loginUser verifies salted password hash and rejects wrong credentials', async () => {
    await registerUser({
      fullName: 'Maya Santos',
      email: 'maya@example.com',
      password: 'MySecret99!',
    });
    await logoutUser();

    expect(await restoreSessionUser()).toBeNull();

    await expect(
      loginUser({ email: 'maya@example.com', password: 'WrongPassword' }),
    ).rejects.toThrow('Invalid email or password.');

    await expect(
      loginUser({ email: 'unknown@example.com', password: 'MySecret99!' }),
    ).rejects.toThrow('Invalid email or password.');

    const loggedIn = await loginUser({
      email: 'MAYA@example.com',
      password: 'MySecret99!',
    });
    expect(loggedIn.fullName).toBe('Maya Santos');

    const restored = await restoreSessionUser();
    expect(restored.id).toBe(loggedIn.id);
  });

  test('updateUserProfile and changeUserPassword persist changes cleanly', async () => {
    const user = await registerUser({
      fullName: 'Alex Rivera',
      email: 'alex@example.com',
      password: 'OldPassword1!',
    });

    const updated = await updateUserProfile(user.id, {
      fullName: 'Alex M. Rivera',
      fitnessGoal: 'Endurance',
      weeklySetTarget: 45,
      privacyMode: true,
      themeMode: 'light',
    });

    expect(updated.fullName).toBe('Alex M. Rivera');
    expect(updated.fitnessGoal).toBe('Endurance');
    expect(updated.weeklySetTarget).toBe(45);
    expect(updated.privacyMode).toBe(true);
    expect(updated.themeMode).toBe('light');

    await expect(
      changeUserPassword(user.id, 'WrongOldPass', 'NewPassword9!'),
    ).rejects.toThrow('Current password is incorrect.');

    await changeUserPassword(user.id, 'OldPassword1!', 'NewPassword9!');
    await logoutUser();

    await expect(
      loginUser({ email: 'alex@example.com', password: 'OldPassword1!' }),
    ).rejects.toThrow('Invalid email or password.');

    const signedIn = await loginUser({
      email: 'alex@example.com',
      password: 'NewPassword9!',
    });
    expect(signedIn.fullName).toBe('Alex M. Rivera');
  });

  test('evaluatePasswordStrength and maskEmail behave accurately', () => {
    expect(evaluatePasswordStrength('abc').level).toBe('Weak');
    expect(evaluatePasswordStrength('abc1234').level).toBe('Fair');
    expect(evaluatePasswordStrength('Kinetic#2026!').level).toBe('Strong');
    expect(maskEmail('alexrivera@example.com')).toMatch(
      /^al•+@example\.com$/,
    );
  });
});
