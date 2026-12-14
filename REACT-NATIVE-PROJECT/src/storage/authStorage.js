import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  generateSalt,
  hashPassword,
  verifyPassword,
} from '../utils/authCrypto';

export const USERS_STORAGE_KEY = '@workout_log_users_v1';
export const SESSION_STORAGE_KEY = '@workout_log_session_v1';

export const FITNESS_GOALS = [
  'Build Strength',
  'Fat Loss',
  'Endurance',
  'General Fitness',
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeUserForState(user) {
  if (!user || typeof user !== 'object') {
    return null;
  }

  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    fitnessGoal: FITNESS_GOALS.includes(user.fitnessGoal)
      ? user.fitnessGoal
      : FITNESS_GOALS[0],
    weeklySetTarget:
      Number.isInteger(user.weeklySetTarget) && user.weeklySetTarget > 0
        ? user.weeklySetTarget
        : 30,
    privacyMode: Boolean(user.privacyMode),
    themeMode: user.themeMode === 'light' ? 'light' : 'dark',
    createdAt: user.createdAt || new Date().toISOString(),
  };
}

export async function loadUsers() {
  try {
    const raw = await AsyncStorage.getItem(USERS_STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Stored account registry is corrupted.');
    }
    return parsed.filter(
      item =>
        item &&
        typeof item === 'object' &&
        typeof item.id === 'string' &&
        typeof item.email === 'string' &&
        typeof item.passwordHash === 'string' &&
        typeof item.passwordSalt === 'string',
    );
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not load local accounts.${detail}`);
  }
}

async function saveUsers(users) {
  try {
    await AsyncStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not save local accounts.${detail}`);
  }
}

export async function getRegisteredUserCount() {
  const users = await loadUsers();
  return users.length;
}

export async function restoreSessionUser() {
  try {
    const sessionRaw = await AsyncStorage.getItem(SESSION_STORAGE_KEY);
    if (sessionRaw === null) {
      return null;
    }
    const session = JSON.parse(sessionRaw);
    if (!session || typeof session.userId !== 'string') {
      return null;
    }
    const users = await loadUsers();
    const matched = users.find(user => user.id === session.userId);
    if (!matched) {
      await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
      return null;
    }
    return sanitizeUserForState(matched);
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not restore user session.${detail}`);
  }
}

async function persistActiveSession(userId) {
  try {
    const payload = {
      userId,
      signedInAt: new Date().toISOString(),
    };
    await AsyncStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not persist active session.${detail}`);
  }
}

export async function registerUser({
  fullName,
  email,
  password,
  fitnessGoal = FITNESS_GOALS[0],
}) {
  const trimmedName = String(fullName || '').trim();
  const normalizedEmail = String(email || '')
    .trim()
    .toLowerCase();
  const rawPassword = String(password || '');

  if (trimmedName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (!EMAIL_REGEX.test(normalizedEmail)) {
    throw new Error('Please enter a valid email address.');
  }
  if (rawPassword.length < 6) {
    throw new Error('Password must be at least 6 characters.');
  }

  const existingUsers = await loadUsers();
  const duplicate = existingUsers.some(
    user => user.email.toLowerCase() === normalizedEmail,
  );
  if (duplicate) {
    throw new Error('An account with this email already exists on this device.');
  }

  let candidateId = `usr_${Date.now()}`;
  while (existingUsers.some(user => user.id === candidateId)) {
    candidateId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  }

  const passwordSalt = generateSalt();
  const passwordHash = hashPassword(rawPassword, passwordSalt);

  const newUserRecord = {
    id: candidateId,
    fullName: trimmedName,
    email: normalizedEmail,
    passwordSalt,
    passwordHash,
    fitnessGoal: FITNESS_GOALS.includes(fitnessGoal)
      ? fitnessGoal
      : FITNESS_GOALS[0],
    weeklySetTarget: 30,
    privacyMode: false,
    themeMode: 'dark',
    createdAt: new Date().toISOString(),
  };

  const nextUsers = [newUserRecord, ...existingUsers];
  await saveUsers(nextUsers);
  await persistActiveSession(newUserRecord.id);

  return sanitizeUserForState(newUserRecord);
}

export async function loginUser({ email, password }) {
  const normalizedEmail = String(email || '')
    .trim()
    .toLowerCase();
  const rawPassword = String(password || '');

  if (!EMAIL_REGEX.test(normalizedEmail) || rawPassword.length === 0) {
    throw new Error('Please enter your email and password.');
  }

  const users = await loadUsers();
  const matched = users.find(
    user => user.email.toLowerCase() === normalizedEmail,
  );

  if (
    !matched ||
    !verifyPassword(rawPassword, matched.passwordSalt, matched.passwordHash)
  ) {
    throw new Error('Invalid email or password.');
  }

  await persistActiveSession(matched.id);
  return sanitizeUserForState(matched);
}

export async function logoutUser() {
  try {
    await AsyncStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (error) {
    const detail = error && error.message ? ` ${error.message}` : '';
    throw new Error(`Could not sign out cleanly.${detail}`);
  }
}

export async function updateUserProfile(userId, updates) {
  const users = await loadUsers();
  const targetIndex = users.findIndex(user => user.id === userId);
  if (targetIndex === -1) {
    throw new Error('Account not found on device.');
  }

  const current = users[targetIndex];
  const nextFullName =
    updates.fullName !== undefined
      ? String(updates.fullName).trim()
      : current.fullName;

  if (nextFullName.length < 2) {
    throw new Error('Full name must be at least 2 characters.');
  }

  const nextTarget =
    updates.weeklySetTarget !== undefined
      ? Number(updates.weeklySetTarget)
      : current.weeklySetTarget;

  if (!Number.isInteger(nextTarget) || nextTarget <= 0 || nextTarget > 500) {
    throw new Error('Weekly set target must be a whole number from 1 to 500.');
  }

  const updatedUser = {
    ...current,
    fullName: nextFullName,
    fitnessGoal:
      updates.fitnessGoal && FITNESS_GOALS.includes(updates.fitnessGoal)
        ? updates.fitnessGoal
        : current.fitnessGoal,
    weeklySetTarget: nextTarget,
    privacyMode:
      updates.privacyMode !== undefined
        ? Boolean(updates.privacyMode)
        : Boolean(current.privacyMode),
    themeMode:
      updates.themeMode === 'light' || updates.themeMode === 'dark'
        ? updates.themeMode
        : current.themeMode || 'dark',
  };

  const nextUsers = users.map(user =>
    user.id === userId ? updatedUser : user,
  );
  await saveUsers(nextUsers);

  return sanitizeUserForState(updatedUser);
}

export async function changeUserPassword(userId, currentPassword, newPassword) {
  const nextPass = String(newPassword || '');
  if (nextPass.length < 6) {
    throw new Error('New password must be at least 6 characters.');
  }

  const users = await loadUsers();
  const matched = users.find(user => user.id === userId);
  if (!matched) {
    throw new Error('Account not found on device.');
  }

  if (
    !verifyPassword(
      String(currentPassword || ''),
      matched.passwordSalt,
      matched.passwordHash,
    )
  ) {
    throw new Error('Current password is incorrect.');
  }

  const nextSalt = generateSalt();
  const nextHash = hashPassword(nextPass, nextSalt);

  const nextUsers = users.map(user =>
    user.id === userId
      ? {
          ...user,
          passwordSalt: nextSalt,
          passwordHash: nextHash,
        }
      : user,
  );
  await saveUsers(nextUsers);
}
