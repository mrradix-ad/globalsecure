import { logSecurityEvent } from './securityService';
import { appDataFirestoreService } from './appDataFirestoreService';

// Maximum number of failed login attempts before locking the account
const MAX_FAILED_ATTEMPTS = 5;

// Lock duration in milliseconds (24 hours)
const LOCK_DURATION_MS = 24 * 60 * 60 * 1000;

/**
 * Records a failed login attempt for a user
 */
export const recordFailedLoginAttempt = async (email: string): Promise<{ isLocked: boolean; attemptsRemaining: number }> => {
  try {
    // Check if user is already locked
    const lockResult = await appDataFirestoreService.isAccountLocked(email);
    if (lockResult.success && lockResult.data) {
      return { isLocked: true, attemptsRemaining: 0 };
    }

    // Record failed login attempt in Firestore
    const result = await appDataFirestoreService.recordFailedLoginAttempt(email);
    if (result.success && result.data) {
      // Log security event
      logSecurityEvent('failed_login_attempt', {
        email,
        attemptCount: MAX_FAILED_ATTEMPTS - result.data.attemptsRemaining,
        timestamp: new Date().toISOString()
      });

      return result.data;
    } else {
      console.error('Failed to record login attempt:', result.error);
      return { isLocked: false, attemptsRemaining: MAX_FAILED_ATTEMPTS };
    }
  } catch (error) {
    console.error('Error recording failed login attempt:', error);
    return { isLocked: false, attemptsRemaining: MAX_FAILED_ATTEMPTS };
  }
};

/**
 * Locks a user account
 */
export const lockAccount = async (email: string): Promise<void> => {
  try {
    const result = await appDataFirestoreService.lockAccount(email, LOCK_DURATION_MS);
    if (result.success) {
      // Log security event
      logSecurityEvent('account_locked', {
        email,
        lockedAt: new Date().toISOString(),
        lockedUntil: new Date(Date.now() + LOCK_DURATION_MS).toISOString()
      });
    } else {
      console.error('Failed to lock account:', result.error);
    }
  } catch (error) {
    console.error('Error locking account:', error);
  }
};

/**
 * Checks if a user account is locked
 */
export const isAccountLocked = async (email: string): Promise<boolean> => {
  try {
    const result = await appDataFirestoreService.isAccountLocked(email);
    return result.success ? (result.data || false) : false;
  } catch (error) {
    console.error('Error checking account lock:', error);
    return false;
  }
};

/**
 * Gets the remaining lock time in milliseconds
 */
export const getRemainingLockTime = async (email: string): Promise<number> => {
  try {
    const result = await appDataFirestoreService.getRemainingLockTime(email);
    return result.success ? (result.data || 0) : 0;
  } catch (error) {
    console.error('Error getting remaining lock time:', error);
    return 0;
  }
};

/**
 * Formats the remaining lock time into a human-readable string
 */
export const formatRemainingLockTime = async (email: string): Promise<string> => {
  const remainingMs = await getRemainingLockTime(email);

  if (remainingMs <= 0) {
    return 'Account is not locked';
  }

  // Convert to hours and minutes
  const hours = Math.floor(remainingMs / (60 * 60 * 1000));
  const minutes = Math.floor((remainingMs % (60 * 60 * 1000)) / (60 * 1000));

  return `${hours}h ${minutes}m remaining`;
};

/**
 * Resets failed login attempts after successful login
 */
export const resetFailedLoginAttempts = async (email: string): Promise<void> => {
  try {
    const result = await appDataFirestoreService.resetFailedLoginAttempts(email);
    if (!result.success) {
      console.error('Failed to reset login attempts:', result.error);
    }
  } catch (error) {
    console.error('Error resetting failed login attempts:', error);
  }
};