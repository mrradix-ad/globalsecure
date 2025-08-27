import {
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
  Unsubscribe,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import {
  Settings,
  SearchData,
  AccountLockData,
  OTPData,
  EmailVerificationData,
  FailedLoginAttempt,
  AppDataServiceResult,
  FIRESTORE_COLLECTIONS,
  FIRESTORE_DOCUMENT_IDS
} from '../types/firestore';

export class AppDataFirestoreService {
  private static instance: AppDataFirestoreService;
  
  static getInstance(): AppDataFirestoreService {
    if (!AppDataFirestoreService.instance) {
      AppDataFirestoreService.instance = new AppDataFirestoreService();
    }
    return AppDataFirestoreService.instance;
  }

  private getCurrentUserId(): string | null {
    return auth.currentUser?.uid || null;
  }

  // Settings operations
  async getSettings(): Promise<AppDataServiceResult<Settings>> {
    try {
      const settingsRef = doc(db, FIRESTORE_COLLECTIONS.APP_SETTINGS, FIRESTORE_DOCUMENT_IDS.SITE_SETTINGS);
      const settingsSnap = await getDoc(settingsRef);
      
      if (settingsSnap.exists()) {
        return { success: true, data: settingsSnap.data() as Settings };
      } else {
        // Return default settings if none exist
        const defaultSettings: Settings = {
          siteName: "GLOBAL SECURElayer X",
          siteDescription: "Cybersecurity Training and Services",
          contactEmail: "contact@securelayer.com",
          enableNotifications: true,
          darkMode: false,
          maintenanceMode: false,
          securityLevel: "high",
        };
        return { success: true, data: defaultSettings };
      }
    } catch (error) {
      console.error('Error getting settings:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load settings'
      };
    }
  }

  async updateSettings(settings: Settings): Promise<AppDataServiceResult<void>> {
    try {
      const settingsRef = doc(db, FIRESTORE_COLLECTIONS.APP_SETTINGS, FIRESTORE_DOCUMENT_IDS.SITE_SETTINGS);
      await setDoc(settingsRef, {
        ...settings,
        updatedAt: serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating settings:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save settings'
      };
    }
  }

  // Recent searches operations (user-specific)
  async getRecentSearches(): Promise<AppDataServiceResult<string[]>> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) {
        return { success: true, data: [] }; // Return empty array for non-authenticated users
      }

      const searchRef = doc(db, FIRESTORE_COLLECTIONS.USER_SEARCH_DATA, userId);
      const searchSnap = await getDoc(searchRef);
      
      if (searchSnap.exists()) {
        const searchData = searchSnap.data() as SearchData;
        return { success: true, data: searchData.recentSearches || [] };
      } else {
        return { success: true, data: [] };
      }
    } catch (error) {
      console.error('Error getting recent searches:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load recent searches'
      };
    }
  }

  async addRecentSearch(searchTerm: string): Promise<AppDataServiceResult<void>> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'User not authenticated' };
      }

      const searchRef = doc(db, FIRESTORE_COLLECTIONS.USER_SEARCH_DATA, userId);
      const searchSnap = await getDoc(searchRef);
      
      let recentSearches: string[] = [];
      if (searchSnap.exists()) {
        const searchData = searchSnap.data() as SearchData;
        recentSearches = searchData.recentSearches || [];
      }

      // Add new search and limit to 5 most recent
      const updatedSearches = [
        searchTerm,
        ...recentSearches.filter(s => s !== searchTerm)
      ].slice(0, 5);

      await setDoc(searchRef, {
        userId,
        recentSearches: updatedSearches,
        updatedAt: serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error adding recent search:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to save search'
      };
    }
  }

  // Account lock operations
  async lockAccount(email: string, lockDurationMs: number): Promise<AppDataServiceResult<void>> {
    try {
      const lockRef = doc(db, FIRESTORE_COLLECTIONS.ACCOUNT_LOCKS, email);
      const lockData: AccountLockData = {
        email,
        lockedAt: Date.now(),
        lockedUntil: Date.now() + lockDurationMs,
        updatedAt: serverTimestamp()
      };

      await setDoc(lockRef, lockData);
      return { success: true };
    } catch (error) {
      console.error('Error locking account:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to lock account'
      };
    }
  }

  async isAccountLocked(email: string): Promise<AppDataServiceResult<boolean>> {
    try {
      const lockRef = doc(db, FIRESTORE_COLLECTIONS.ACCOUNT_LOCKS, email);
      const lockSnap = await getDoc(lockRef);
      
      if (!lockSnap.exists()) {
        return { success: true, data: false };
      }

      const lockData = lockSnap.data() as AccountLockData;
      
      // Check if lock has expired
      if (Date.now() > lockData.lockedUntil) {
        // Remove expired lock
        await deleteDoc(lockRef);
        return { success: true, data: false };
      }

      return { success: true, data: true };
    } catch (error) {
      console.error('Error checking account lock:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to check account lock'
      };
    }
  }

  async getRemainingLockTime(email: string): Promise<AppDataServiceResult<number>> {
    try {
      const lockRef = doc(db, FIRESTORE_COLLECTIONS.ACCOUNT_LOCKS, email);
      const lockSnap = await getDoc(lockRef);
      
      if (!lockSnap.exists()) {
        return { success: true, data: 0 };
      }

      const lockData = lockSnap.data() as AccountLockData;
      const remainingTime = Math.max(0, lockData.lockedUntil - Date.now());
      
      return { success: true, data: remainingTime };
    } catch (error) {
      console.error('Error getting remaining lock time:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get lock time'
      };
    }
  }

  // Failed login attempts operations
  async recordFailedLoginAttempt(email: string): Promise<AppDataServiceResult<{ isLocked: boolean; attemptsRemaining: number }>> {
    try {
      const attemptRef = doc(db, FIRESTORE_COLLECTIONS.FAILED_LOGIN_ATTEMPTS, email);
      const attemptSnap = await getDoc(attemptRef);
      
      let count = 1;
      if (attemptSnap.exists()) {
        const attemptData = attemptSnap.data() as FailedLoginAttempt;
        count = attemptData.count + 1;
      }

      await setDoc(attemptRef, {
        email,
        count,
        lastFailedAt: Date.now(),
        updatedAt: serverTimestamp()
      });

      const maxAttempts = 5;
      const attemptsRemaining = Math.max(0, maxAttempts - count);
      const isLocked = count >= maxAttempts;

      if (isLocked) {
        // Lock the account for 24 hours
        await this.lockAccount(email, 24 * 60 * 60 * 1000);
      }

      return { 
        success: true, 
        data: { isLocked, attemptsRemaining } 
      };
    } catch (error) {
      console.error('Error recording failed login attempt:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to record login attempt'
      };
    }
  }

  async resetFailedLoginAttempts(email: string): Promise<AppDataServiceResult<void>> {
    try {
      const attemptRef = doc(db, FIRESTORE_COLLECTIONS.FAILED_LOGIN_ATTEMPTS, email);
      await deleteDoc(attemptRef);
      return { success: true };
    } catch (error) {
      console.error('Error resetting failed login attempts:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to reset login attempts'
      };
    }
  }

  // OTP operations
  async storeOTP(email: string, otp: string, expiresInMs: number, purpose?: string): Promise<AppDataServiceResult<void>> {
    try {
      const otpRef = doc(db, FIRESTORE_COLLECTIONS.OTP_DATA, `${purpose || 'login'}_${email}`);
      const otpData: OTPData = {
        email,
        otp,
        expiresAt: Date.now() + expiresInMs,
        purpose,
        updatedAt: serverTimestamp()
      };

      await setDoc(otpRef, otpData);
      return { success: true };
    } catch (error) {
      console.error('Error storing OTP:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to store OTP'
      };
    }
  }

  async verifyOTP(email: string, otp: string, purpose?: string): Promise<AppDataServiceResult<boolean>> {
    try {
      const otpRef = doc(db, FIRESTORE_COLLECTIONS.OTP_DATA, `${purpose || 'login'}_${email}`);
      const otpSnap = await getDoc(otpRef);
      
      if (!otpSnap.exists()) {
        return { success: true, data: false };
      }

      const otpData = otpSnap.data() as OTPData;
      
      // Check if OTP is expired
      if (Date.now() > otpData.expiresAt) {
        await deleteDoc(otpRef);
        return { success: true, data: false };
      }

      // Verify OTP
      const isValid = otp === otpData.otp;
      
      if (isValid) {
        // Remove OTP after successful verification
        await deleteDoc(otpRef);
      }

      return { success: true, data: isValid };
    } catch (error) {
      console.error('Error verifying OTP:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify OTP'
      };
    }
  }

  // Email verification operations
  async storeEmailVerificationToken(email: string, token: string): Promise<AppDataServiceResult<void>> {
    try {
      const verificationRef = doc(db, FIRESTORE_COLLECTIONS.EMAIL_VERIFICATIONS, email);
      const verificationData: EmailVerificationData = {
        email,
        token,
        expiresAt: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
        updatedAt: serverTimestamp()
      };

      await setDoc(verificationRef, verificationData);
      return { success: true };
    } catch (error) {
      console.error('Error storing email verification token:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to store verification token'
      };
    }
  }

  async verifyEmailToken(email: string, token: string): Promise<AppDataServiceResult<boolean>> {
    try {
      const verificationRef = doc(db, FIRESTORE_COLLECTIONS.EMAIL_VERIFICATIONS, email);
      const verificationSnap = await getDoc(verificationRef);
      
      if (!verificationSnap.exists()) {
        return { success: true, data: false };
      }

      const verificationData = verificationSnap.data() as EmailVerificationData;
      
      // Check if token is expired
      if (Date.now() > verificationData.expiresAt) {
        await deleteDoc(verificationRef);
        return { success: true, data: false };
      }

      // Verify token
      const isValid = token === verificationData.token;
      
      if (isValid) {
        // Mark email as verified and remove verification token
        await this.markEmailAsVerified(email);
        await deleteDoc(verificationRef);
      }

      return { success: true, data: isValid };
    } catch (error) {
      console.error('Error verifying email token:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to verify email token'
      };
    }
  }

  async markEmailAsVerified(email: string): Promise<AppDataServiceResult<void>> {
    try {
      const verifiedRef = doc(db, FIRESTORE_COLLECTIONS.VERIFIED_EMAILS, email);
      await setDoc(verifiedRef, {
        email,
        verifiedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error marking email as verified:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to mark email as verified'
      };
    }
  }

  async isEmailVerified(email: string): Promise<AppDataServiceResult<boolean>> {
    try {
      const verifiedRef = doc(db, FIRESTORE_COLLECTIONS.VERIFIED_EMAILS, email);
      const verifiedSnap = await getDoc(verifiedRef);
      
      return { success: true, data: verifiedSnap.exists() };
    } catch (error) {
      console.error('Error checking email verification:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to check email verification'
      };
    }
  }

  // Real-time subscription to settings
  subscribeToSettings(callback: (settings: Settings, error?: string) => void): Unsubscribe {
    const settingsRef = doc(db, FIRESTORE_COLLECTIONS.APP_SETTINGS, FIRESTORE_DOCUMENT_IDS.SITE_SETTINGS);

    return onSnapshot(settingsRef,
      (doc) => {
        if (doc.exists()) {
          callback(doc.data() as Settings);
        } else {
          // Return default settings
          const defaultSettings: Settings = {
            siteName: "GLOBAL SECURElayer X",
            siteDescription: "Cybersecurity Training and Services",
            contactEmail: "contact@securelayer.com",
            enableNotifications: true,
            darkMode: false,
            maintenanceMode: false,
            securityLevel: "high",
          };
          callback(defaultSettings);
        }
      },
      (error) => {
        console.error('Error in settings subscription:', error);
        callback({} as Settings, error.message);
      }
    );
  }
}

// Export singleton instance
export const appDataFirestoreService = AppDataFirestoreService.getInstance();

// Migration helpers for existing localStorage data
export const migrateAppDataFromLocalStorage = async (): Promise<void> => {
  try {
    // Migrate settings
    const savedSettings = localStorage.getItem('siteSettings');
    if (savedSettings) {
      const settings: Settings = JSON.parse(savedSettings);
      await appDataFirestoreService.updateSettings(settings);
    }

    // Migrate verified emails
    const verifiedEmails = localStorage.getItem('verified_emails');
    if (verifiedEmails) {
      const emails: string[] = JSON.parse(verifiedEmails);
      for (const email of emails) {
        await appDataFirestoreService.markEmailAsVerified(email);
      }
    }

    console.log('App data migration completed');
  } catch (error) {
    console.error('Error migrating app data:', error);
  }
};
