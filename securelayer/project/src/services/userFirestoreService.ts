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
  Unsubscribe
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';
import { UserData, UserServiceResult, FIRESTORE_COLLECTIONS } from '../types/firestore';

export class UserFirestoreService {
  private static instance: UserFirestoreService;
  
  static getInstance(): UserFirestoreService {
    if (!UserFirestoreService.instance) {
      UserFirestoreService.instance = new UserFirestoreService();
    }
    return UserFirestoreService.instance;
  }

  private getCurrentUserId(): string | null {
    return auth.currentUser?.uid || null;
  }

  // Get users by role
  async getUsersByRole(role: string): Promise<UserServiceResult<UserData[]>> {
    try {
      const usersRef = collection(db, FIRESTORE_COLLECTIONS.USERS);
      // Simplified query without orderBy to avoid index requirement
      const q = query(
        usersRef,
        where('role', '==', role)
      );

      const querySnapshot = await getDocs(q);
      const users: UserData[] = [];

      querySnapshot.forEach((doc) => {
        users.push({ id: doc.id, ...doc.data() } as UserData);
      });

      // Sort in memory instead of in Firestore query
      users.sort((a, b) => {
        const aDate = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bDate = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bDate - aDate; // Descending order
      });

      return { success: true, data: users };
    } catch (error) {
      console.error(`Error getting users by role ${role}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load users'
      };
    }
  }

  // Get user by email
  async getUserByEmail(email: string): Promise<UserServiceResult<UserData>> {
    try {
      const usersRef = collection(db, FIRESTORE_COLLECTIONS.USERS);
      const q = query(usersRef, where('email', '==', email));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        const userData = { id: userDoc.id, ...userDoc.data() } as UserData;
        return { success: true, data: userData };
      } else {
        return { success: false, error: 'User not found' };
      }
    } catch (error) {
      console.error('Error getting user by email:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to find user'
      };
    }
  }

  // Create new user
  async createUser(userData: Omit<UserData, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserServiceResult<string>> {
    try {
      // Check if user already exists
      const existingUser = await this.getUserByEmail(userData.email);
      if (existingUser.success) {
        return { success: false, error: 'User with this email already exists' };
      }

      const userRef = doc(collection(db, FIRESTORE_COLLECTIONS.USERS));
      const newUser = {
        ...userData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(userRef, newUser);
      
      return { success: true, data: userRef.id };
    } catch (error) {
      console.error('Error creating user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create user'
      };
    }
  }

  // Update user
  async updateUser(userId: string, updates: Partial<UserData>): Promise<UserServiceResult<void>> {
    try {
      const userRef = doc(db, FIRESTORE_COLLECTIONS.USERS, userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update user'
      };
    }
  }

  // Delete user
  async deleteUser(userId: string): Promise<UserServiceResult<void>> {
    try {
      const userRef = doc(db, FIRESTORE_COLLECTIONS.USERS, userId);
      await deleteDoc(userRef);

      return { success: true };
    } catch (error) {
      console.error('Error deleting user:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete user'
      };
    }
  }

  // Approve team member
  async approveTeamMember(userId: string): Promise<UserServiceResult<void>> {
    return this.updateUser(userId, { status: 'approved' });
  }

  // Reject team member
  async rejectTeamMember(userId: string): Promise<UserServiceResult<void>> {
    return this.updateUser(userId, { status: 'rejected' });
  }

  // Approve intern (with admin/team approval logic)
  async approveIntern(userId: string, approverRole: 'admin' | 'team'): Promise<UserServiceResult<void>> {
    try {
      const userResult = await this.getUserById(userId);
      if (!userResult.success || !userResult.data) {
        return { success: false, error: 'Intern not found' };
      }

      const updates: Partial<UserData> = {};
      
      if (approverRole === 'admin') {
        updates.adminApproved = true;
      } else if (approverRole === 'team') {
        updates.teamApproved = true;
      }

      // Check if both approvals are now complete
      const currentUser = userResult.data;
      const willBeFullyApproved = 
        (approverRole === 'admin' ? true : currentUser.adminApproved) &&
        (approverRole === 'team' ? true : currentUser.teamApproved);

      if (willBeFullyApproved) {
        updates.status = 'approved';
      }

      return this.updateUser(userId, updates);
    } catch (error) {
      console.error('Error approving intern:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to approve intern'
      };
    }
  }

  // Reject intern
  async rejectIntern(userId: string): Promise<UserServiceResult<void>> {
    return this.updateUser(userId, { status: 'rejected' });
  }

  // Get user by ID
  async getUserById(userId: string): Promise<UserServiceResult<UserData>> {
    try {
      const userRef = doc(db, FIRESTORE_COLLECTIONS.USERS, userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = { id: userSnap.id, ...userSnap.data() } as UserData;
        return { success: true, data: userData };
      } else {
        return { success: false, error: 'User not found' };
      }
    } catch (error) {
      console.error('Error getting user by ID:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load user'
      };
    }
  }

  // Check if email is already registered
  async isEmailRegistered(email: string): Promise<boolean> {
    const result = await this.getUserByEmail(email);
    return result.success;
  }

  // Real-time subscription to users by role
  subscribeToUsersByRole(role: string, callback: (users: UserData[], error?: string) => void): Unsubscribe {
    const usersRef = collection(db, FIRESTORE_COLLECTIONS.USERS);
    const q = query(
      usersRef,
      where('role', '==', role),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q,
      (querySnapshot) => {
        const users: UserData[] = [];
        querySnapshot.forEach((doc) => {
          users.push({ id: doc.id, ...doc.data() } as UserData);
        });
        callback(users);
      },
      (error) => {
        console.error(`Error in users subscription for role ${role}:`, error);
        callback([], error.message);
      }
    );
  }

  // Update last login time
  async updateLastLogin(userId: string): Promise<UserServiceResult<void>> {
    return this.updateUser(userId, { 
      lastLogin: new Date().toISOString() 
    });
  }
}

// Export singleton instance
export const userFirestoreService = UserFirestoreService.getInstance();

// Migration helper for existing localStorage user data
export const migrateUserDataFromLocalStorage = async (): Promise<void> => {
  try {
    const userTypes = ['admins', 'bloggers', 'teamMembers', 'interns', 'users'];
    
    for (const userType of userTypes) {
      const savedUsers = localStorage.getItem(userType);
      if (savedUsers) {
        const users: any[] = JSON.parse(savedUsers);
        
        for (const user of users) {
          // Map localStorage user structure to Firestore structure
          const userData: Omit<UserData, 'id' | 'createdAt' | 'updatedAt'> = {
            name: user.name,
            email: user.email,
            role: user.role || userType.slice(0, -1), // Remove 's' from plural
            status: user.status || 'active',
            joinDate: user.joinDate || new Date().toISOString().split('T')[0],
            lastLogin: user.lastLogin,
            password: user.password,
            teamApproved: user.teamApproved,
            adminApproved: user.adminApproved
          };

          await userFirestoreService.createUser(userData);
        }
      }
    }
    
    console.log('User data migration completed');
  } catch (error) {
    console.error('Error migrating user data:', error);
  }
};
