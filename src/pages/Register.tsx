
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { useSecuritySettings } from '@/hooks/useSecuritySettings';
import { useDeviceInfo } from '@/hooks/useDeviceInfo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { showErrorToast, showInfoToast, showSuccessToast } from '@/utils/toastUtils';
import { Gift, Copy, Check, AlertCircle } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register } = useAuth();
  const { isRegistrationEnabled } = useSecuritySettings();
  const { deviceInfo, isLoading: deviceInfoLoading } = useDeviceInfo();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState(searchParams.get('ref') || '');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name || !email || !phoneNumber || !password || !confirmPassword) {
      showErrorToast('Please fill in all fields');
      return;
    }
    
    if (password !== confirmPassword) {
      showErrorToast('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      showErrorToast('Password must be at least 6 characters');
      return;
    }
    
    setIsLoading(true);
    
    try {
      // Wait for device info to be collected if still loading
      if (deviceInfoLoading) {
        showInfoToast('Collecting device information...');
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
      await register(name, email, password, referralCode || undefined, phoneNumber);
      navigate('/');
    } catch (error) {
      console.error('Registration error:', error);
      // Error toast is handled in the register function
    } finally {
      setIsLoading(false);
    }
  };

  const copyReferralLink = () => {
    const referralLink = `${window.location.origin}/register?ref=${referralCode}`;
    navigator.clipboard.writeText(referralLink);
    setCopied(true);
    showSuccessToast('Referral link copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  // Redirect if registration is disabled
  useEffect(() => {
    if (!isRegistrationEnabled) {
      showErrorToast('User registration is currently disabled by administrator.');
      navigate('/login');
    }
  }, [isRegistrationEnabled, navigate]);

  if (!isRegistrationEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-card rounded-2xl shadow-xl p-8 animate-fade-in">
            <div className="text-center">
              <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
              <h2 className="text-2xl font-bold text-red-600">Registration Disabled</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                User registration is currently disabled by administrator.
              </p>
              <Button 
                onClick={() => navigate('/login')} 
                className="mt-4"
              >
                Back to Login
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-card rounded-2xl shadow-xl p-8 animate-fade-in">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gradient">Create an Account</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Join our community of writers and readers
            </p>
          </div>
          
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="+1234567890"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                required
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="referral-code">
                Referral Code <span className="text-xs text-muted-foreground">(Optional)</span>
              </Label>
              <Input
                id="referral-code"
                type="text"
                placeholder="Enter referral code"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                className="w-full"
              />
              {referralCode && (
                <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                  <Gift className="h-4 w-4" />
                  <span>You'll get +1 coin when you register with this code!</span>
                </div>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full btn-primary mt-2"
              disabled={isLoading}
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
          
          <p className="mt-8 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>
          </p>
          
          <p className="mt-4 text-center text-xs text-muted-foreground">
            By registering, you agree to our{' '}
            <Link to="/page/terms" className="hover:underline">
              Terms of Service
            </Link>{' '}
            and{' '}
            <Link to="/page/privacy" className="hover:underline">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
