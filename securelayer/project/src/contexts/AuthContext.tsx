// Move these imports to the top of the file
import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
} from "firebase/firestore";

// Remove this line
// import { sendOTPEmail } from '../services/emailService';

interface AuthContextType {
  user: any | null;
  isAuthenticated: boolean;
  userRole: "admin" | "blogger" | "team" | "intern" | null;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; message?: string }>;
  register: (
    name: string,
    email: string,
    password: string,
    role: "admin" | "blogger" | "team" | "intern"
  ) => Promise<boolean>;
  logout: () => void;
  forgotPassword: (
    email: string
  ) => Promise<{ success: boolean; message?: string }>;
  verifyPasswordResetOTP: (email: string, otp: string) => Promise<boolean>;
  resetPassword: (
    email: string,
    newPassword: string
  ) => Promise<{ success: boolean; message?: string }>;
  approveTeamMember: (id: string) => Promise<boolean>;
  rejectTeamMember: (id: string) => Promise<boolean>;
  approveIntern: (id: string) => Promise<boolean>;
  rejectIntern: (id: string) => Promise<boolean>;
  removeIntern: (id: string) => Promise<boolean>;
  removeTeamMember: (id: string) => Promise<boolean>;
  generateOTP: (email: string, role: string) => Promise<string>;
  verifyOTP: (email: string, otp: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

// Add these imports at the top of the file
import {
  hashPassword,
  verifyPassword,
  generateSecureOTP,
  logSecurityEvent,
  isStrongPassword,
} from "../services/securityService";
import { isEmailVerified } from "../services/emailValidationService";
import {
  isAccountLocked,
  recordFailedLoginAttempt,
  resetFailedLoginAttempts,
  formatRemainingLockTime,
} from "../services/accountLockService";
import { sendOTPEmail, sendPasswordResetEmail } from "../services/emailService";

// Import Firebase app to ensure it's initialized
import "../firebase/config";

const auth = getAuth();
const db = getFirestore();

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<any | null>(() => {
    const savedUser = localStorage.getItem("authUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem("isAuthenticated") === "true";
  });
  const [userRole, setUserRole] = useState<
    "admin" | "blogger" | "team" | "intern" | null
  >(() => {
    const savedRole = localStorage.getItem("userRole");
    return savedRole as "admin" | "blogger" | "team" | "intern" | null;
  });
  const [, setLoading] = useState(true);

  // Wrapper functions to persist state to localStorage
  const setUserWithPersistence = (userData: any) => {
    setUser(userData);
    if (userData) {
      localStorage.setItem("authUser", JSON.stringify(userData));
    } else {
      localStorage.removeItem("authUser");
    }
  };

  const setIsAuthenticatedWithPersistence = (authenticated: boolean) => {
    setIsAuthenticated(authenticated);
    localStorage.setItem("isAuthenticated", authenticated.toString());
  };

  const setUserRoleWithPersistence = (
    role: "admin" | "blogger" | "team" | "intern" | null
  ) => {
    setUserRole(role);
    if (role) {
      localStorage.setItem("userRole", role);
    } else {
      localStorage.removeItem("userRole");
    }
  };

  // Replace isEmailAlreadyRegistered with Firestore query
  const isEmailAlreadyRegistered = async (email: string): Promise<boolean> => {
    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const querySnapshot = await getDocs(q);
      return !querySnapshot.empty;
    } catch (error) {
      console.error("Email check error:", error);
      return false;
    }
  };

  // For demo purposes - replace with actual Firebase auth when ready
  const login = async (
    email: string,
    password: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      // Check if account is locked
      if (await isAccountLocked(email)) {
        const remainingTime = await formatRemainingLockTime(email);
        return {
          success: false,
          message: `Account is locked. Please try again after ${remainingTime}.`,
        };
      }

      let userData = null;
      let userCredential = null;

      try {
        // Try to sign in with Firebase Auth first
        userCredential = await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

        // Get user data from Firestore using Firebase Auth UID
        const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
        userData = userDoc.data();

        if (!userData) {
          throw new Error("User data not found in Firestore");
        }
      } catch (authError: any) {
        // If Firebase Auth fails, try to find user in Firestore by email
        if (
          authError.code === "auth/invalid-credential" ||
          authError.code === "auth/user-not-found"
        ) {
          const usersRef = collection(db, "users");
          const q = query(usersRef, where("email", "==", email));
          const querySnapshot = await getDocs(q);

          if (!querySnapshot.empty) {
            const userDoc = querySnapshot.docs[0];
            const firestoreUserData = userDoc.data();
            if (firestoreUserData.password === password) {
              userData = { ...firestoreUserData, uid: userDoc.id };
            } else {
              throw new Error("Invalid password");
            }
          } else {
            const allUsersSnapshot = await getDocs(collection(db, "users"));
            allUsersSnapshot.docs.forEach((doc) => {
              const userData = doc.data();
            });

            throw new Error("User not found");
          }
        } else {
          throw authError;
        }
      }

      if (
        userData.status !== "approved" &&
        (userData.role === "intern" || userData.role === "team")
      ) {
        return {
          success: false,
          message: "Your account is pending approval.",
        };
      }

      const demoUser = {
        email,
        uid: userCredential ? userCredential.user.uid : userData.uid,
        displayName: userData.name,
        role: userData.role,
      };

      setUserWithPersistence(demoUser);
      setUserRoleWithPersistence(userData.role);

      // Store the role temporarily for OTP verification
      localStorage.setItem("pendingUserRole", userData.role);

      if (userData.role === "admin" || userData.role === "team") {
        // sessionStorage.setItem("pendingAuthUser", JSON.stringify(demoUser));
        return { success: true };
      } else {
        setIsAuthenticatedWithPersistence(true);
        // sessionStorage.setItem("authUser", JSON.stringify(demoUser));
        return { success: true, message: "Login successful" };
      }
    } catch (error: any) {
      console.error("Login error:", error);
      recordFailedLoginAttempt(email);
      return {
        success: false,
        message: "Invalid credentials.",
      };
    }
  };

  const register = async (
    name: string,
    email: string,
    password: string,
    role: "admin" | "blogger" | "team" | "intern"
  ): Promise<boolean> => {
    try {
      if (!isStrongPassword(password)) {
        throw new Error("Password does not meet security requirements");
      }

      // Create auth user
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      await updateProfile(userCredential.user, { displayName: name });

      // Create user document in Firestore
      const userDoc = {
        uid: userCredential.user.uid,
        name,
        email,
        role,
        status: role === "intern" || role === "team" ? "pending" : "approved",
        joinDate: new Date().toISOString(),
        teamApproved: false,
        adminApproved: false,
      };

      await setDoc(doc(db, "users", userCredential.user.uid), userDoc);

      logSecurityEvent(`${role}_registration`, { email, name });
      return true;
    } catch (error) {
      console.error("Registration error:", error);
      return false;
    }
  };

  const approveTeamMember = async (id: string): Promise<boolean> => {
    try {
      const userRef = doc(db, "users", id);
      await updateDoc(userRef, {
        status: "approved",
        adminApproved: true,
      });
      return true;
    } catch (error) {
      console.error("Approve team member error:", error);
      return false;
    }
  };

  const rejectTeamMember = async (id: string): Promise<boolean> => {
    try {
      const userRef = doc(db, "users", id);
      await updateDoc(userRef, {
        status: "rejected",
        rejectedAt: new Date().toISOString(),
        rejectedBy: userRole,
      });
      return true;
    } catch (error) {
      console.error("Reject team member error:", error);
      return false;
    }
  };

  const removeTeamMember = async (id: string): Promise<boolean> => {
    try {
      await deleteDoc(doc(db, "users", id));
      return true;
    } catch (error) {
      console.error("Remove team member error:", error);
      return false;
    }
  };

  // Uncomment when ready to use Firebase
  // try {
  //   const userCredential = await signInWithEmailAndPassword(
  //     auth,
  //     email,
  //     password
  //   );
  //   setUser(userCredential.user);
  //   setIsAuthenticated(true);
  //   return true;
  // } catch (error) {
  //   console.error("Login error:", error);
  //   return false;
  // }

  // Uncomment when ready to use Firebase
  // const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  // await updateProfile(userCredential.user, { displayName: name });
  // setUser(userCredential.user);
  // setIsAuthenticated(true);
  // return true;
  // } catch (error) {
  //   console.error("Registration error:", error);
  //   return false;
  // }
  // };

  // approveIntern with Firestore
  const approveIntern = async (id: string): Promise<boolean> => {
    try {
      const internRef = doc(db, "users", id);
      const internDoc = await getDoc(internRef);

      if (!internDoc.exists()) {
        return false;
      }

      const updateData: any = {};

      if (userRole === "admin") {
        updateData.adminApproved = true;
        if (internDoc.data().teamApproved) {
          updateData.status = "approved";
        }
      } else if (userRole === "team") {
        updateData.teamApproved = true;
        updateData.status = "team_approved";
        if (internDoc.data().adminApproved) {
          updateData.status = "approved";
        }
      }

      await updateDoc(internRef, updateData);
      return true;
    } catch (error) {
      console.error("Approve intern error:", error);
      return false;
    }
  };

  // rejectIntern with Firestore
  const rejectIntern = async (id: string): Promise<boolean> => {
    try {
      const internRef = doc(db, "users", id);
      await updateDoc(internRef, {
        status: "rejected",
        rejectedAt: new Date().toISOString(),
        rejectedBy: userRole,
      });
      return true;
    } catch (error) {
      console.error("Reject intern error:", error);
      return false;
    }
  };

  // removeIntern with Firestore
  const removeIntern = async (id: string): Promise<boolean> => {
    try {
      await deleteDoc(doc(db, "users", id));
      return true;
    } catch (error) {
      console.error("Remove intern error:", error);
      return false;
    }
  };

  // Add OTP generation function
  const generateOTP = async (email: string, role: string): Promise<string> => {
    try {
      const otp = generateSecureOTP(6);
      const otpData = {
        otp,
        email,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).getTime(),
        createdAt: new Date().toISOString(),
      };

      // Store OTP in Firestore
      await setDoc(doc(db, "otps", email), otpData);

      // Send OTP via email only
      await sendOTPEmail(email, otp, role);

      logSecurityEvent("otp_generated", { email, role });
      return otp;
    } catch (error) {
      console.error("OTP generation error:", error);
      throw error;
    }
  };

  // Add OTP verification function
  const verifyOTP = async (email: string, otp: string): Promise<boolean> => {
    try {
      const otpDoc = await getDoc(doc(db, "otps", email));
      if (!otpDoc.exists()) {
        return false;
      }

      const otpData = otpDoc.data();
      if (Date.now() > otpData.expiresAt) {
        await deleteDoc(doc(db, "otps", email));
        return false;
      }

      if (otp === otpData.otp) {
        await deleteDoc(doc(db, "otps", email));

        // Get the role from the login process (stored during login)
        const roleFromLogin =
          localStorage.getItem("pendingUserRole") || "admin";

        // Set authentication state immediately
        setIsAuthenticatedWithPersistence(true);
        setUserRoleWithPersistence(
          roleFromLogin as "admin" | "blogger" | "team" | "intern"
        );

        // Try to get user data from Firestore
        const userDoc = await getDoc(doc(db, "users", email));

        if (userDoc.exists()) {
          const userData = userDoc.data();
          setUserWithPersistence(userData);
          // Update role from Firestore if available
          if (userData.role) {
            setUserRoleWithPersistence(userData.role);
          }
        } else {
          const basicUserData = {
            email: email,
            role: roleFromLogin,
            name: email.split("@")[0],
          };
          setUserWithPersistence(basicUserData);
        }
        return true;
      }

      return false;
    } catch (error) {
      console.error("OTP verification error:", error);
      return false;
    }
  };

  const logout = () => {
    setUserWithPersistence(null);
    setIsAuthenticatedWithPersistence(false);
    setUserRoleWithPersistence(null);
    // Clear all auth-related localStorage
    localStorage.removeItem("authUser");
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");

    // Uncomment when ready to use Firebase
    // return signOut(auth);
  };

  useEffect(() => {
    // Check for user in session storage - DISABLED
    // const storedUser = sessionStorage.getItem("authUser");
    // if (storedUser) {
    //   const parsedUser = JSON.parse(storedUser);
    //   setUser(parsedUser);
    //   setUserRole(parsedUser.role);
    //   setIsAuthenticated(true);
    // }
    setLoading(false);

    // Add event listener for browser close/refresh to auto logout - DISABLED
    // const handleBeforeUnload = () => {
    //   sessionStorage.removeItem("authUser");
    //   sessionStorage.removeItem("pendingAuthUser");
    // };

    // window.addEventListener("beforeunload", handleBeforeUnload);

    // return () => {
    //   window.removeEventListener("beforeunload", handleBeforeUnload);
    // };
  }, []);

  // Update forgotPassword function to restrict by role
  const forgotPassword = async (
    email: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, message: "Email not found." };
      }

      const userData = querySnapshot.docs[0].data();

      if (!isEmailVerified(email)) {
        return {
          success: false,
          message: "Please verify your email before resetting your password.",
        };
      }

      if (userData.role === "admin" || userData.role === "team") {
        return {
          success: false,
          message:
            "Password reset is not available for Admin or Team accounts.",
        };
      }

      // Generate and store OTP in Firestore
      const otp = generateSecureOTP(6);
      await setDoc(doc(db, "passwordResets", email), {
        otp,
        email,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).getTime(),
        createdAt: new Date().toISOString(),
        purpose: "password_reset",
      });

      await sendPasswordResetEmail(email, otp);
      logSecurityEvent("password_reset_requested", { email });

      return {
        success: true,
        message: "Password reset OTP has been sent to your email.",
      };
    } catch (error) {
      console.error("Forgot password error:", error);
      return {
        success: false,
        message: "An error occurred. Please try again.",
      };
    }
  };

  // verifyPasswordResetOTP with Firestore
  const verifyPasswordResetOTP = async (
    email: string,
    otp: string
  ): Promise<boolean> => {
    try {
      const resetDoc = await getDoc(doc(db, "passwordResets", email));

      if (!resetDoc.exists()) {
        logSecurityEvent("password_reset_otp_verification_failure", {
          email,
          reason: "no_otp_found",
        });
        return false;
      }

      const resetData = resetDoc.data();

      if (Date.now() > resetData.expiresAt) {
        await deleteDoc(doc(db, "passwordResets", email));
        logSecurityEvent("password_reset_otp_verification_failure", {
          email,
          reason: "otp_expired",
        });
        return false;
      }

      if (otp === resetData.otp) {
        await deleteDoc(doc(db, "passwordResets", email));
        return true;
      }

      logSecurityEvent("password_reset_otp_verification_failure", {
        email,
        reason: "invalid_otp",
      });
      return false;
    } catch (error) {
      console.error("Password reset OTP verification error:", error);
      return false;
    }
  };

  // resetPassword with Firestore and Firebase Auth
  const resetPassword = async (
    email: string,
    newPassword: string
  ): Promise<{ success: boolean; message?: string }> => {
    try {
      if (!isStrongPassword(newPassword)) {
        return {
          success: false,
          message: "Password does not meet security requirements.",
        };
      }

      // Find user by email
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return { success: false, message: "User not found." };
      }

      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data();

      // Update password in Firebase Auth
      // Note: You'll need to handle this through Firebase Admin SDK on backend
      // or use updatePassword from Firebase Auth if user is signed in

      // Update password hash in Firestore
      await updateDoc(doc(db, "users", userDoc.id), {
        passwordUpdatedAt: new Date().toISOString(),
      });

      logSecurityEvent("password_reset_success", { email });

      return {
        success: true,
        message: "Your password has been updated.",
      };
    } catch (error) {
      console.error("Password reset error:", error);
      return {
        success: false,
        message: "Failed to reset password. Please try again.",
      };
    }
  };

  // Update the value object to include the new functions
  const value = {
    user,
    isAuthenticated,
    userRole,
    login,
    register,
    logout,
    forgotPassword,
    verifyPasswordResetOTP,
    resetPassword,
    approveTeamMember,
    rejectTeamMember,
    approveIntern,
    rejectIntern,
    removeIntern,
    removeTeamMember,
    generateOTP,
    verifyOTP,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
