import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User as FirebaseUser, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as fbSignOut, 
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, getDocs, collection, serverTimestamp, query, limit, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import { UserProfile, UserRole, Permission } from '../types';
import { sanitizeData } from '../utils/sanitize';

interface AuthContextType {
  currentUser: FirebaseUser | null;
  userProfile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, pass: string) => Promise<void>;
  signUp: (email: string, pass: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  hasPermission: (permission: Permission) => boolean;
  isOwner: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (unsubscribeProfile) {
        unsubscribeProfile();
        unsubscribeProfile = null;
      }

      if (user) {
        try {
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);

          if (!userSnap.exists()) {
            const usersQuery = query(collection(db, 'users'), limit(1));
            const usersSnap = await getDocs(usersQuery);
            const isFirstUser = usersSnap.empty;

            const newRole: UserRole = isFirstUser ? 'OWNER' : 'CLIENTE';
            const profileData: UserProfile = {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || user.email?.split('@')[0] || 'Jogador',
              role: newRole,
              createdAt: serverTimestamp()
            };

            await setDoc(userRef, sanitizeData(profileData));
          }

          // Real-time listener for user profile so role changes reflect instantly
          unsubscribeProfile = onSnapshot(userRef, (docSnap) => {
            if (docSnap.exists()) {
              setUserProfile(docSnap.data() as UserProfile);
            }
          });
        } catch (err) {
          console.error('Error fetching/creating user profile:', err);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, []);

  const signIn = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
  };

  const signUp = async (email: string, pass: string, name: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email, pass);
    if (credential.user) {
      await updateProfile(credential.user, { displayName: name });
      
      const usersQuery = query(collection(db, 'users'), limit(1));
      const usersSnap = await getDocs(usersQuery);
      const isFirstUser = usersSnap.empty;

      const newRole: UserRole = isFirstUser ? 'OWNER' : 'CLIENTE';
      const profileData: UserProfile = {
        uid: credential.user.uid,
        email: email,
        displayName: name,
        role: newRole,
        createdAt: serverTimestamp()
      };

      await setDoc(doc(db, 'users', credential.user.uid), sanitizeData(profileData), { merge: true });
      setUserProfile(profileData);
    }
  };

  const signOut = async () => {
    await fbSignOut(auth);
    setUserProfile(null);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const isOwner = userProfile?.role === 'OWNER';
  const isAdmin = userProfile ? ['OWNER', 'GERENTE', 'ATENDENTE', 'FINANCEIRO', 'MODERADOR'].includes(userProfile.role) : false;

  const hasPermission = (permission: Permission): boolean => {
    if (!userProfile) return false;
    if (userProfile.role === 'OWNER') return true;
    if (userProfile.customPermissions?.includes(permission)) return true;

    switch (userProfile.role) {
      case 'GERENTE':
        return [
          'products.view', 'products.create', 'products.edit', 'products.delete',
          'orders.view', 'orders.update', 'payments.view', 'payments.approve',
          'customers.view', 'customers.manage', 'reports.view'
        ].includes(permission);
      case 'ATENDENTE':
        return ['orders.view', 'orders.update', 'customers.view'].includes(permission);
      case 'FINANCEIRO':
        return ['payments.view', 'payments.approve', 'reports.view', 'orders.view'].includes(permission);
      case 'MODERADOR':
        return ['customers.view', 'customers.manage', 'orders.view'].includes(permission);
      default:
        return false;
    }
  };

  return (
    <AuthContext.Provider value={{
      currentUser,
      userProfile,
      loading,
      signIn,
      signUp,
      signOut,
      resetPassword,
      hasPermission,
      isOwner,
      isAdmin
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
