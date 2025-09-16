"use client";
import { VendorDashboard } from './components/VendorDashboard';
import { useState, useEffect, createContext, useContext } from 'react';
import { Toaster } from './components/ui/sonner';
import { LoginPage } from './components/LoginPage';
import { CustomerDashboard } from './components/CustomerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Button } from './components/ui/button';
import { TtChowLogo } from './components/TtChowLogo';
import { LogOut, User } from 'lucide-react';
import { auth, db } from './lib/firebase';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, User as FirebaseUser } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Mock user types
interface User {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin' | 'vendor';
  phone?: string;
  vendorId?: string; // For vendors, this is their own vendor ID
}

// Add Vendor interface
interface Vendor {
  id: string;
  name: string;
  phone: string;
  location: string;
  email: string;
  isActive: boolean;
  orderingDeadline: string; // Time like "11:00"
  createdAt: string;
  image?: string;
  description?: string;
  rating?: number;
  preparationTime?: number;
}

// Auth Context
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: { name: string; email: string; phone: string; password: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function fetchUserProfile(firebaseUser: FirebaseUser): Promise<User | null> {
  try {
    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
    if (userDoc.exists()) {
      const data = userDoc.data() as any;
      return {
        id: firebaseUser.uid,
        email: data.email || firebaseUser.email || '',
        name: data.name || firebaseUser.displayName || '',
        role: data.role as User['role'],
        phone: data.phone,
        vendorId: data.vendorId,
      };
    }
    return null;
  } catch {
    return null;
  }
}

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        let profile = await fetchUserProfile(firebaseUser);
        // If profile missing (e.g., user created via Console), create a default customer profile
        if (!profile) {
          const fallbackProfile: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email || '',
            name: firebaseUser.displayName || 'Customer',
            role: 'customer',
          };
          try {
            await setDoc(doc(db, 'users', firebaseUser.uid), {
              id: fallbackProfile.id,
              email: fallbackProfile.email,
              name: fallbackProfile.name,
              role: fallbackProfile.role,
              createdAt: new Date().toISOString(),
            }, { merge: true });
            profile = fallbackProfile;
          } catch {
            // ignore, remain null
          }
        }
        setUser(profile);
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const creds = await signInWithEmailAndPassword(auth, email, password);
      let profile = await fetchUserProfile(creds.user);
      if (!profile) {
        // Create default customer profile if none
        const fallbackProfile: User = {
          id: creds.user.uid,
          email: creds.user.email || email,
          name: creds.user.displayName || 'Customer',
          role: 'customer',
        };
        await setDoc(doc(db, 'users', creds.user.uid), {
          id: fallbackProfile.id,
          email: fallbackProfile.email,
          name: fallbackProfile.name,
          role: fallbackProfile.role,
          createdAt: new Date().toISOString(),
        }, { merge: true });
        profile = fallbackProfile;
      }
      setUser(profile);
      setIsLoading(false);
      return true;
    } catch {
      setIsLoading(false);
      return false;
    }
  };

  const register = async (userData: { name: string; email: string; phone: string; password: string }) => {
    setIsLoading(true);
    try {
      const creds = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
      const profile: User = {
        id: creds.user.uid,
        email: userData.email,
        name: userData.name,
        role: 'customer',
        phone: userData.phone,
      };
      await setDoc(doc(db, 'users', creds.user.uid), {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        role: profile.role,
        phone: profile.phone || null,
        createdAt: new Date().toISOString(),
      });
      setUser(profile);
      setIsLoading(false);
      return true;
    } catch {
      setIsLoading(false);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

function Header() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const now = new Date();
  const currentTime = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true 
  });

  return (
    <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2 sm:space-x-4 min-w-0 flex-1">
          <TtChowLogo size="sm" />
          <span className="hidden sm:inline text-sm text-gray-500 capitalize">{user.role} Portal</span>
          {user.role === 'customer' && (
            <div className="flex items-center space-x-1 sm:space-x-2 min-w-0">
              <span className="hidden md:inline text-xs text-gray-400">{currentTime}</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-2 sm:space-x-4 flex-shrink-0">
          <div className="hidden sm:flex items-center space-x-2 text-sm">
            <User className="h-4 w-4" />
            <span className="max-w-[120px] truncate">{user.name}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={logout}
            className="flex items-center space-x-1 sm:space-x-2"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

function AppContent() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main>
        {user.role === 'admin' ? <AdminDashboard /> : 
         user.role === 'vendor' ? <VendorDashboard /> : 
         <CustomerDashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen">
        <AppContent />
        <Toaster />
      </div>
    </AuthProvider>
  );
}

export { useAuth, type Vendor, AuthProvider, Header };