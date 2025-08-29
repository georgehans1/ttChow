'use client';
import { useState, useEffect, createContext, useContext } from 'react';
import { Toaster } from './components/ui/sonner';
import { LoginPage } from './components/LoginPage';
import { CustomerDashboard } from './components/CustomerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Button } from './components/ui/button';
import { TtChowLogo } from './components/TtChowLogo';
import { LogOut, User, Clock } from 'lucide-react';
import { Badge } from './components/ui/badge';

// Mock user types
interface User {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
}

// Auth Context
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  canPlaceOrders: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// Mock users for demo
const mockUsers: Record<string, User & { password: string }> = {
  'customer@example.com': {
    id: '1',
    email: 'customer@example.com',
    name: 'John Doe',
    role: 'customer',
    password: 'password'
  },
  'admin@example.com': {
    id: '2',
    email: 'admin@example.com',
    name: 'Admin User',
    role: 'admin',
    password: 'admin'
  }
};

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [canPlaceOrders, setCanPlaceOrders] = useState(true);

  useEffect(() => {
    // Check for stored user on mount
    const storedUser = localStorage.getItem('ttchow_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);

    // Check ordering deadline (11 AM)
    const checkOrderingDeadline = () => {
      const now = new Date();
      const currentHour = now.getHours();
      setCanPlaceOrders(currentHour < 11);
    };

    checkOrderingDeadline();
    
    // Update every minute to check the deadline
    const interval = setInterval(checkOrderingDeadline, 60000);
    
    return () => clearInterval(interval);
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

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ttchow_user');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, canPlaceOrders }}>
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
  const { user, logout, canPlaceOrders } = useAuth();

  if (!user) return null;

  const now = new Date();
  const currentTime = now.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true 
  });

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <TtChowLogo size="md" />
          <span className="text-sm text-gray-500 capitalize">{user.role} Portal</span>
          {user.role === 'customer' && (
            <div className="flex items-center space-x-2">
              <Badge variant={canPlaceOrders ? "default" : "destructive"} className="flex items-center space-x-1">
                <Clock className="h-3 w-3" />
                <span>{canPlaceOrders ? "Ordering Open" : "Ordering Closed"}</span>
              </Badge>
              <span className="text-xs text-gray-400">{currentTime}</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            <User className="h-4 w-4" />
            <span>{user.name}</span>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={logout}
            className="flex items-center space-x-2"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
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
        {user.role === 'admin' ? <AdminDashboard /> : <CustomerDashboard />}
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

export { useAuth };