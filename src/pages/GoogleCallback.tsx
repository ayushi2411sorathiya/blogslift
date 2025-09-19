import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { exchangeCodeForToken, getGoogleUserInfo } from '@/lib/googleAuth';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { showSuccessToast } from '@/utils/toastUtils';

const GoogleCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { loginWithGoogle } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleGoogleCallback = async () => {
      try {
        const code = searchParams.get('code');
        const error = searchParams.get('error');
        const state = searchParams.get('state');

        if (error) {
          setStatus('error');
          setErrorMessage('Google authentication was cancelled or failed');
          return;
        }

        if (!code) {
          setStatus('error');
          setErrorMessage('No authorization code received from Google');
          return;
        }

        // Exchange code for access token
        const tokenResponse = await exchangeCodeForToken(code);
        
        if (!tokenResponse.access_token) {
          throw new Error('No access token received from Google');
        }

        // Get user info from Google
        const userInfo = await getGoogleUserInfo(tokenResponse.access_token);
        
        // Login with Google token
        await loginWithGoogle(tokenResponse.access_token);
        
        setStatus('success');
        // Don't show success toast here as it's already shown in loginWithGoogle
        
        // Redirect to home page after a short delay
        setTimeout(() => {
          navigate('/');
        }, 2000);

      } catch (error) {
        console.error('Google callback error:', error);
        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Authentication failed');
      }
    };

    handleGoogleCallback();
  }, [searchParams, loginWithGoogle, navigate]);

  const handleRetry = () => {
    setStatus('loading');
    setErrorMessage('');
    // Redirect back to login page
    navigate('/login');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Completing Google Sign-In
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Please wait while we complete your authentication...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Successfully Authenticated!
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            You have been successfully logged in with Google. Redirecting to home page...
          </p>
          <Button onClick={handleGoHome} className="btn-primary">
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center max-w-md mx-auto px-4">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            Authentication Failed
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-4">
            {errorMessage}
          </p>
          <div className="space-y-3">
            <Button onClick={handleRetry} className="btn-primary w-full">
              Try Again
            </Button>
            <Button onClick={handleGoHome} variant="outline" className="w-full">
              Go to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default GoogleCallback;
