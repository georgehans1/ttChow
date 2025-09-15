"use client";
import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Alert, AlertDescription } from './ui/alert';
import { TtChowLogo } from './TtChowLogo';
import { useAuth } from '../App';
import { toast } from 'sonner';

export function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const { login, register, isLoading } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      if (!email || !password) {
        setError('Please fill in all fields');
        return;
      }

      try {
        const success = await login(email, password);
        if (success) {
          toast.success('Successfully logged in!');
        } else {
          setError('Invalid email or password');
        }
      } catch (err) {
        setError('Login failed. Please try again.');
      }
    } else {
      if (!name || !email || !phone || !password) {
        setError('Please fill in all fields');
        return;
      }

      try {
        const success = await register({ name, email, phone, password });
        if (success) {
          toast.success('Account created successfully!');
        } else {
          setError('Account already exists with this email');
        }
      } catch (err) {
        setError('Registration failed. Please try again.');
      }
    }
  };

  const fillDemoCredentials = (role: 'customer' | 'admin' | 'vendor') => {
    if (role === 'customer') {
      setEmail('customer@example.com');
      setPassword('password');
    } else if (role === 'admin') {
      setEmail('admin@example.com');
      setPassword('admin');
    } else {
      setEmail('vendor1@example.com');
      setPassword('vendor123');
    }
    setIsLogin(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            <TtChowLogo size="lg" />
          </div>
          <p className="text-gray-600 mt-2">Welcome to Ghana's favorite food ordering platform</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{isLogin ? 'Welcome Back' : 'Create Account'}</CardTitle>
            <CardDescription>
              {isLogin ? 'Enter your credentials to access your account' : 'Enter your details to create a new account'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    disabled={isLoading}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  disabled={isLoading}
                />
              </div>

              {!isLogin && (
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter your phone number"
                    disabled={isLoading}
                  />
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  disabled={isLoading}
                />
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (isLogin ? 'Signing in...' : 'Creating account...') : (isLogin ? 'Sign In' : 'Create Account')}
              </Button>
            </form>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setError('');
                  setEmail('');
                  setPassword('');
                  setName('');
                  setPhone('');
                }}
                className="text-sm text-blue-600 hover:text-blue-800"
                disabled={isLoading}
              >
                {isLogin ? 'Need an account? Register here' : 'Already have an account? Sign in'}
              </button>
            </div>

            {isLogin && (
              <div className="mt-6 space-y-3">
                <p className="text-sm text-gray-500 text-center">Demo Accounts:</p>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoCredentials('customer')}
                    disabled={isLoading}
                  >
                    Customer
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoCredentials('vendor')}
                    disabled={isLoading}
                  >
                    Vendor
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fillDemoCredentials('admin')}
                    disabled={isLoading}
                  >
                    Admin
                  </Button>
                </div>
                <p className="text-xs text-gray-400 text-center">
                  Click the buttons above to auto-fill demo credentials
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}