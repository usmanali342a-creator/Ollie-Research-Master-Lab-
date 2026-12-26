import React, { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../lib/firebase";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  level: number;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signUp: (email: string, pass: string, displayName?: string) => Promise<User>;
  login: (email: string, pass: string) => Promise<User>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  reloadUser: () => Promise<void>;
  loginWithGoogle: () => Promise<User>;
  updateUserProfileData: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync user profile from Firestore
  const fetchOrCreateProfile = async (firebaseUser: User): Promise<UserProfile> => {
    const userRef = doc(db, "users", firebaseUser.uid);
    const snap = await getDoc(userRef);

    if (snap.exists()) {
      const data = snap.data() as UserProfile;
      setUserProfile(data);
      return data;
    } else {
      const newProfile: UserProfile = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || "",
        displayName: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Scholar Researcher",
        role: "Scholar",
        level: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await setDoc(userRef, newProfile);
      setUserProfile(newProfile);
      return newProfile;
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          await fetchOrCreateProfile(currentUser);
        } catch (err) {
          console.error("Error fetching user profile from Firestore:", err);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signUp = async (email: string, pass: string, displayName?: string): Promise<User> => {
    const credential = await createUserWithEmailAndPassword(auth, email, pass);
    const createdUser = credential.user;

    if (displayName) {
      await updateProfile(createdUser, { displayName });
    }

    // Automatically send verification email upon sign-up
    try {
      await sendEmailVerification(createdUser);
    } catch (emailErr) {
      console.error("Error sending verification email on signup:", emailErr);
    }

    const newProfile: UserProfile = {
      uid: createdUser.uid,
      email: createdUser.email || email,
      displayName: displayName || createdUser.email?.split("@")[0] || "Scholar Researcher",
      role: "Scholar",
      level: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, "users", createdUser.uid), newProfile);
      setUserProfile(newProfile);
    } catch (err) {
      console.error("Error writing user profile to Firestore:", err);
    }

    return createdUser;
  };

  const login = async (email: string, pass: string): Promise<User> => {
    const credential = await signInWithEmailAndPassword(auth, email, pass);
    await fetchOrCreateProfile(credential.user);
    return credential.user;
  };

  const logout = async (): Promise<void> => {
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
  };

  const resetPassword = async (email: string): Promise<void> => {
    await sendPasswordResetEmail(auth, email);
  };

  const resendVerificationEmail = async (): Promise<void> => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
    } else {
      throw new Error("No user is currently signed in.");
    }
  };

  const reloadUser = async (): Promise<void> => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser });
    }
  };

  const loginWithGoogle = async (): Promise<User> => {
    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(auth, provider);
    await fetchOrCreateProfile(credential.user);
    return credential.user;
  };

  const updateUserProfileData = async (data: Partial<UserProfile>): Promise<void> => {
    if (!user) return;
    const userRef = doc(db, "users", user.uid);
    const updated = { ...data, updatedAt: new Date().toISOString() };
    await updateDoc(userRef, updated);
    setUserProfile((prev) => (prev ? { ...prev, ...updated } : null));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userProfile,
        loading,
        signUp,
        login,
        logout,
        resetPassword,
        resendVerificationEmail,
        reloadUser,
        loginWithGoogle,
        updateUserProfileData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
