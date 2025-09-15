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

// Mock vendors data (shared with admin)
const mockVendors: Vendor[] = [
  {
    id: 'vendor-1',
    name: 'Mama Ama Kitchen',
    phone: '+233241234567',
    location: 'East Legon, Accra',
    email: 'vendor1@example.com',
    isActive: true,
    orderingDeadline: '15:00', // 3:00 PM
    createdAt: '2025-01-01T00:00:00Z',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwa2l0Y2hlbiUyMGFmcmljYW58ZW58MXx8fHwxNzU2NDk0NzU1fDA&ixlib=rb-4.1.0&q=80&w=1080',
    description: 'Authentic Ghanaian home-style cooking with recipes passed down through generations.',
    rating: 4.8,
    preparationTime: 25
  },
  {
    id: 'vendor-2',
    name: 'Kofi\'s Chop Bar',
    phone: '+233244567890',
    location: 'Osu, Accra',
    email: 'vendor2@example.com',
    isActive: true,
    orderingDeadline: '16:00', // 4:00 PM
    createdAt: '2025-01-01T00:00:00Z',
    image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXN0YXVyYW50JTIwZGluaW5nJTIwcm9vbXxlbnwxfHx8fDE3NTY0OTQ3NjB8MA&ixlib=rb-4.1.0&q=80&w=1080',
    description: 'Traditional chop bar serving hearty portions of local favorites at great prices.',
    rating: 4.5,
    preparationTime: 30
  },
  {
    id: 'vendor-3',
    name: 'Auntie Sarah\'s Place',
    phone: '+233201234567',
    location: 'Tema, Accra',
    email: 'vendor3@example.com',
    isActive: false,
    orderingDeadline: '10:30',
    createdAt: '2025-01-15T00:00:00Z',
    description: 'Family-owned restaurant specializing in Northern Ghanaian cuisine.',
    rating: 4.3,
    preparationTime: 35
  }
];

// Auth Context
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: { name: string; email: string; phone: string; password: string }) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Mock users for demo
const mockUsers: Record<string, User & { password: string }> = {
  'customer@example.com': {
    id: '1',
    email: 'customer@example.com',
    name: 'John Doe',
    role: 'customer',
    phone: '+233200123456',
    password: 'password'
  },
  'admin@example.com': {
    id: '2',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    password: 'admin'
  },
  'vendor1@example.com': {
    id: '3',
    email: 'vendor1@example.com',
    name: 'Mama Ama Kitchen',
    role: 'vendor',
    phone: '+233241234567',
    vendorId: 'vendor-1',
    password: 'vendor123'
  },
  'vendor2@example.com': {
    id: '4',
    email: 'vendor2@example.com',
    name: 'Kofi\'s Chop Bar',
    role: 'vendor',
    phone: '+233244567890',
    vendorId: 'vendor-2',
    password: 'vendor123'
  }
};

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored user on mount
    const storedUser = localStorage.getItem('ttchow_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const mockUser = mockUsers[email];
    if (mockUser && mockUser.password === password) {
      const { password: _, ...userWithoutPassword } = mockUser;
      setUser(userWithoutPassword);
      localStorage.setItem('ttchow_user', JSON.stringify(userWithoutPassword));
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const register = async (userData: { name: string; email: string; phone: string; password: string }) => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const { name, email, phone, password } = userData;
    const mockUser = mockUsers[email];
    if (!mockUser) {
      // Add new user to mockUsers
      mockUsers[email] = {
        id: (Object.keys(mockUsers).length + 1).toString(),
        email,
        name,
        role: 'customer',
        phone,
        password
      };
      setUser(mockUsers[email]);
      localStorage.setItem('ttchow_user', JSON.stringify(mockUsers[email]));
      setIsLoading(false);
      return true;
    }
    
    setIsLoading(false);
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ttchow_user');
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

export { useAuth, mockVendors, type Vendor };