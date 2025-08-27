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
import { BlogPost, BlogServiceResult, FIRESTORE_COLLECTIONS } from '../types/firestore';

export class BlogFirestoreService {
  private static instance: BlogFirestoreService;
  
  static getInstance(): BlogFirestoreService {
    if (!BlogFirestoreService.instance) {
      BlogFirestoreService.instance = new BlogFirestoreService();
    }
    return BlogFirestoreService.instance;
  }

  private getCurrentUserId(): string | null {
    return auth.currentUser?.uid || null;
  }

  // Get all blogs for current user
  async getUserBlogs(): Promise<BlogServiceResult<BlogPost[]>> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'User not authenticated' };
      }

      const blogsRef = collection(db, FIRESTORE_COLLECTIONS.BLOGS);
      const q = query(
        blogsRef,
        where('userId', '==', userId),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const blogs: BlogPost[] = [];
      
      querySnapshot.forEach((doc) => {
        blogs.push({ id: doc.id, ...doc.data() } as BlogPost);
      });

      return { success: true, data: blogs };
    } catch (error) {
      console.error('Error getting user blogs:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load blogs'
      };
    }
  }

  // Get all published blogs (for public blog page)
  async getPublishedBlogs(): Promise<BlogServiceResult<BlogPost[]>> {
    try {
      const blogsRef = collection(db, FIRESTORE_COLLECTIONS.BLOGS);
      const q = query(
        blogsRef,
        where('status', '==', 'published'),
        orderBy('createdAt', 'desc')
      );
      
      const querySnapshot = await getDocs(q);
      const blogs: BlogPost[] = [];
      
      querySnapshot.forEach((doc) => {
        blogs.push({ id: doc.id, ...doc.data() } as BlogPost);
      });

      return { success: true, data: blogs };
    } catch (error) {
      console.error('Error getting published blogs:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load published blogs'
      };
    }
  }

  // Get single blog by ID
  async getBlogById(blogId: string): Promise<BlogServiceResult<BlogPost>> {
    try {
      const blogRef = doc(db, FIRESTORE_COLLECTIONS.BLOGS, blogId);
      const blogSnap = await getDoc(blogRef);
      
      if (blogSnap.exists()) {
        const blogData = { id: blogSnap.id, ...blogSnap.data() } as BlogPost;
        return { success: true, data: blogData };
      } else {
        return { success: false, error: 'Blog not found' };
      }
    } catch (error) {
      console.error('Error getting blog by ID:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load blog'
      };
    }
  }

  // Create new blog
  async createBlog(blogData: Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt'>): Promise<BlogServiceResult<string>> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'User not authenticated' };
      }

      // Generate new document ID
      const blogRef = doc(collection(db, FIRESTORE_COLLECTIONS.BLOGS));
      const newBlog = {
        ...blogData,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await setDoc(blogRef, newBlog);
      
      return { success: true, data: blogRef.id };
    } catch (error) {
      console.error('Error creating blog:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create blog'
      };
    }
  }

  // Update existing blog
  async updateBlog(blogId: string, updates: Partial<BlogPost>): Promise<BlogServiceResult<void>> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'User not authenticated' };
      }

      // Verify ownership
      const blogResult = await this.getBlogById(blogId);
      if (!blogResult.success || !blogResult.data) {
        return { success: false, error: 'Blog not found' };
      }

      if (blogResult.data.userId !== userId) {
        return { success: false, error: 'Unauthorized: You can only edit your own blogs' };
      }

      const blogRef = doc(db, FIRESTORE_COLLECTIONS.BLOGS, blogId);
      await updateDoc(blogRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });

      return { success: true };
    } catch (error) {
      console.error('Error updating blog:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update blog'
      };
    }
  }

  // Delete blog
  async deleteBlog(blogId: string): Promise<BlogServiceResult<void>> {
    try {
      const userId = this.getCurrentUserId();
      if (!userId) {
        return { success: false, error: 'User not authenticated' };
      }

      // Verify ownership
      const blogResult = await this.getBlogById(blogId);
      if (!blogResult.success || !blogResult.data) {
        return { success: false, error: 'Blog not found' };
      }

      if (blogResult.data.userId !== userId) {
        return { success: false, error: 'Unauthorized: You can only delete your own blogs' };
      }

      const blogRef = doc(db, FIRESTORE_COLLECTIONS.BLOGS, blogId);
      await deleteDoc(blogRef);

      return { success: true };
    } catch (error) {
      console.error('Error deleting blog:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete blog'
      };
    }
  }

  // Real-time subscription to user's blogs
  subscribeToUserBlogs(callback: (blogs: BlogPost[], error?: string) => void): Unsubscribe {
    const userId = this.getCurrentUserId();
    if (!userId) {
      callback([], 'User not authenticated');
      return () => {};
    }

    const blogsRef = collection(db, FIRESTORE_COLLECTIONS.BLOGS);
    const q = query(
      blogsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q,
      (querySnapshot) => {
        const blogs: BlogPost[] = [];
        querySnapshot.forEach((doc) => {
          blogs.push({ id: doc.id, ...doc.data() } as BlogPost);
        });
        callback(blogs);
      },
      (error) => {
        console.error('Error in blog subscription:', error);
        callback([], error.message);
      }
    );
  }

  // Real-time subscription to published blogs
  subscribeToPublishedBlogs(callback: (blogs: BlogPost[], error?: string) => void): Unsubscribe {
    const blogsRef = collection(db, FIRESTORE_COLLECTIONS.BLOGS);
    const q = query(
      blogsRef,
      where('status', '==', 'published'),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q,
      (querySnapshot) => {
        const blogs: BlogPost[] = [];
        querySnapshot.forEach((doc) => {
          blogs.push({ id: doc.id, ...doc.data() } as BlogPost);
        });
        callback(blogs);
      },
      (error) => {
        console.error('Error in published blogs subscription:', error);
        callback([], error.message);
      }
    );
  }
}

// Export singleton instance
export const blogFirestoreService = BlogFirestoreService.getInstance();

// Migration helper for existing localStorage blog data
export const migrateBlogDataFromLocalStorage = async (): Promise<void> => {
  try {
    const savedBlogs = localStorage.getItem('blogPosts');
    if (savedBlogs) {
      const blogs: BlogPost[] = JSON.parse(savedBlogs);
      
      // Migrate each blog to Firestore
      for (const blog of blogs) {
        if (blog.userId) {
          const blogRef = doc(collection(db, FIRESTORE_COLLECTIONS.BLOGS));
          await setDoc(blogRef, {
            ...blog,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          });
        }
      }
      
      console.log('Blog data migration completed');
      // Optionally remove from localStorage after successful migration
      // localStorage.removeItem('blogPosts');
    }
  } catch (error) {
    console.error('Error migrating blog data:', error);
  }
};
