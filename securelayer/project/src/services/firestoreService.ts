import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  writeBatch,
  onSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { db, auth } from '../firebase/config';

// Types for Firestore operations
export interface FirestoreResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface LoadingState {
  isLoading: boolean;
  error?: string;
}

// Generic Firestore service class
export class FirestoreService {
  private static instance: FirestoreService;
  
  static getInstance(): FirestoreService {
    if (!FirestoreService.instance) {
      FirestoreService.instance = new FirestoreService();
    }
    return FirestoreService.instance;
  }

  // Get current user ID for user-specific operations
  private getCurrentUserId(): string | null {
    return auth.currentUser?.uid || null;
  }

  // Generic document operations
  async getDocument<T>(collectionName: string, documentId: string): Promise<FirestoreResult<T>> {
    try {
      const docRef = doc(db, collectionName, documentId);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return {
          success: true,
          data: { id: docSnap.id, ...docSnap.data() } as T
        };
      } else {
        return {
          success: false,
          error: 'Document not found'
        };
      }
    } catch (error) {
      console.error(`Error getting document from ${collectionName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async setDocument<T>(collectionName: string, documentId: string, data: T): Promise<FirestoreResult<void>> {
    try {
      const docRef = doc(db, collectionName, documentId);
      await setDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
      
      return { success: true };
    } catch (error) {
      console.error(`Error setting document in ${collectionName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async updateDocument<T>(collectionName: string, documentId: string, data: Partial<T>): Promise<FirestoreResult<void>> {
    try {
      const docRef = doc(db, collectionName, documentId);
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
      
      return { success: true };
    } catch (error) {
      console.error(`Error updating document in ${collectionName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  async deleteDocument(collectionName: string, documentId: string): Promise<FirestoreResult<void>> {
    try {
      const docRef = doc(db, collectionName, documentId);
      await deleteDoc(docRef);
      
      return { success: true };
    } catch (error) {
      console.error(`Error deleting document from ${collectionName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  // Collection operations
  async getCollection<T>(collectionName: string, queryConstraints?: any[]): Promise<FirestoreResult<T[]>> {
    try {
      const collectionRef = collection(db, collectionName);
      const q = queryConstraints ? query(collectionRef, ...queryConstraints) : collectionRef;
      const querySnapshot = await getDocs(q);
      
      const documents: T[] = [];
      querySnapshot.forEach((doc) => {
        documents.push({ id: doc.id, ...doc.data() } as T);
      });
      
      return {
        success: true,
        data: documents
      };
    } catch (error) {
      console.error(`Error getting collection ${collectionName}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  // User-specific operations
  async getUserDocument<T>(collectionName: string, documentId?: string): Promise<FirestoreResult<T>> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      return {
        success: false,
        error: 'User not authenticated'
      };
    }

    const docId = documentId || userId;
    return this.getDocument<T>(`users/${userId}/${collectionName}`, docId);
  }

  async setUserDocument<T>(collectionName: string, data: T, documentId?: string): Promise<FirestoreResult<void>> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      return {
        success: false,
        error: 'User not authenticated'
      };
    }

    const docId = documentId || userId;
    return this.setDocument(`users/${userId}/${collectionName}`, docId, data);
  }

  async getUserCollection<T>(collectionName: string, queryConstraints?: any[]): Promise<FirestoreResult<T[]>> {
    const userId = this.getCurrentUserId();
    if (!userId) {
      return {
        success: false,
        error: 'User not authenticated'
      };
    }

    return this.getCollection<T>(`users/${userId}/${collectionName}`, queryConstraints);
  }

  // Real-time listeners
  subscribeToDocument<T>(
    collectionName: string, 
    documentId: string, 
    callback: (data: T | null, error?: string) => void
  ): Unsubscribe {
    const docRef = doc(db, collectionName, documentId);
    
    return onSnapshot(docRef, 
      (doc) => {
        if (doc.exists()) {
          callback({ id: doc.id, ...doc.data() } as T);
        } else {
          callback(null);
        }
      },
      (error) => {
        console.error(`Error listening to document ${collectionName}/${documentId}:`, error);
        callback(null, error.message);
      }
    );
  }

  subscribeToCollection<T>(
    collectionName: string, 
    callback: (data: T[], error?: string) => void,
    queryConstraints?: any[]
  ): Unsubscribe {
    const collectionRef = collection(db, collectionName);
    const q = queryConstraints ? query(collectionRef, ...queryConstraints) : collectionRef;
    
    return onSnapshot(q,
      (querySnapshot) => {
        const documents: T[] = [];
        querySnapshot.forEach((doc) => {
          documents.push({ id: doc.id, ...doc.data() } as T);
        });
        callback(documents);
      },
      (error) => {
        console.error(`Error listening to collection ${collectionName}:`, error);
        callback([], error.message);
      }
    );
  }

  // Batch operations for better performance
  async batchWrite(operations: Array<{
    type: 'set' | 'update' | 'delete';
    collectionName: string;
    documentId: string;
    data?: any;
  }>): Promise<FirestoreResult<void>> {
    try {
      const batch = writeBatch(db);
      
      operations.forEach(({ type, collectionName, documentId, data }) => {
        const docRef = doc(db, collectionName, documentId);
        
        switch (type) {
          case 'set':
            batch.set(docRef, { ...data, updatedAt: serverTimestamp() });
            break;
          case 'update':
            batch.update(docRef, { ...data, updatedAt: serverTimestamp() });
            break;
          case 'delete':
            batch.delete(docRef);
            break;
        }
      });
      
      await batch.commit();
      return { success: true };
    } catch (error) {
      console.error('Error in batch write:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }
}

// Export singleton instance
export const firestoreService = FirestoreService.getInstance();

// Utility functions for common localStorage replacement patterns
export const migrateFromLocalStorage = async (
  localStorageKey: string,
  firestoreCollection: string,
  firestoreDocumentId: string
): Promise<void> => {
  try {
    const localData = localStorage.getItem(localStorageKey);
    if (localData) {
      const parsedData = JSON.parse(localData);
      await firestoreService.setDocument(firestoreCollection, firestoreDocumentId, parsedData);
      // Optionally remove from localStorage after successful migration
      // localStorage.removeItem(localStorageKey);
    }
  } catch (error) {
    console.error(`Error migrating ${localStorageKey} to Firestore:`, error);
  }
};
