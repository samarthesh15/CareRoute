import React, { useState } from 'react';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { auth } from '../firebase';
import { Activity, ShieldAlert, KeyRound, Chrome } from 'lucide-react';

interface AuthScreenProps {
  onLoginSuccess: (mockUser?: any) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegistering) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onLoginSuccess();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("Email/Password sign-in is currently disabled in your Firebase project. To enable it: 1. Go to your Firebase Console. 2. Under 'Authentication' -> 'Sign-in method', enable 'Email/Password'. Alternatively, click 'Bypass Firebase Auth (Simulated Mode)' below to access the full system instantly!");
      } else if (err.code === 'auth/invalid-credential') {
        setError("Invalid credentials. Please verify your email and password, click 'Register' if you don't have an account yet, or use the 'Bypass Firebase Auth (Simulated Mode)' button below to login instantly.");
      } else {
        setError(err.message || 'Authentication failed. Please try again.');
      }
    } finally {
      styleTimer();
    }
  };

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      onLoginSuccess();
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/operation-not-allowed') {
        setError("Google Sign-In is currently disabled in your Firebase project. Enable 'Google' under Authentication -> Sign-in method in your Firebase Console. Or click 'Bypass Firebase Auth (Simulated Mode)' below to skip setup!");
      } else {
        setError(err.message || 'Google Sign-In failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSandboxBypass = () => {
    setError('');
    onLoginSuccess({
      uid: 'sandbox-admin-bypass',
      email: 'sandbox-admin@careroute.org',
      displayName: 'Sandbox Administrator'
    });
  };

  const styleTimer = () => {
    setTimeout(() => {
      setLoading(false);
    }, 500);
  };

  const triggerQuickDemoLogin = async () => {
    setError('');
    setLoading(true);
    const demoEmail = 'admin@careroute.org';
    const demoPass = 'admin123';

    try {
      // Try signing in
      await signInWithEmailAndPassword(auth, demoEmail, demoPass);
      onLoginSuccess();
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError("Email/Password sign-in is disabled in your Firebase project. To use 'Demo Quick Login', go to the Firebase Console -> Authentication -> Sign-in method, and enable 'Email/Password'. Or click 'Bypass Firebase Auth (Simulated Mode)' below to run locally!");
        setLoading(false);
        return;
      }
      // If user doesn't exist, create it
      try {
        await createUserWithEmailAndPassword(auth, demoEmail, demoPass);
        onLoginSuccess();
      } catch (regErr: any) {
        if (regErr.code === 'auth/email-already-in-use') {
          setError("The 'admin@careroute.org' account already exists in your Firebase project but with a different password. Please sign in using the form with your registered password, use 'Sign In with Google', or click 'Bypass Firebase Auth (Simulated Mode)' below!");
        } else {
          setError(regErr.message || 'Quick login failed.');
        }
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 font-sans p-6 text-slate-800">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-8 relative overflow-hidden">
        
        <div className="flex flex-col items-center text-center space-y-3 relative z-10">
          <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
            <div className="w-6 h-6 border-2 border-white rounded-sm flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-white rounded-sm"></div>
            </div>
          </div>
          <h1 className="text-3xl font-display font-bold tracking-tight text-slate-900">CareRoute</h1>
          <p className="text-sm text-slate-500 font-semibold max-w-xs">
            Aspirational District Health Center & Supply Chain Optimizer
          </p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3 flex items-start space-x-2 text-rose-700 text-xs font-semibold">
            <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0 text-rose-500" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4 relative z-10">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="admin@careroute.org"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-lg py-2.5 px-3.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition duration-150 shadow-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-slate-200 focus:border-indigo-500 rounded-lg py-2.5 px-3.5 text-sm text-slate-800 placeholder-slate-400 outline-none transition duration-150 shadow-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold py-2.5 rounded-lg text-sm transition duration-150 cursor-pointer shadow-md shadow-indigo-600/10 disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : isRegistering ? 'Create Admin Account' : 'Sign In to District Dashboard'}
          </button>
        </form>

        <div className="relative z-10 flex flex-col items-center space-y-4 pt-2">
          <button
            type="button"
            onClick={triggerQuickDemoLogin}
            disabled={loading}
            className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 py-2.5 rounded-lg text-sm flex items-center justify-center space-x-2 transition duration-150 cursor-pointer shadow-sm"
          >
            <KeyRound className="w-4 h-4 text-indigo-600" />
            <span className="font-semibold">Demo Quick Login (Requires Email Provider)</span>
          </button>

          <div className="relative flex py-2 items-center w-full">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Default Google Auth</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 py-2.5 rounded-lg text-sm flex items-center justify-center space-x-2 transition duration-150 cursor-pointer shadow-sm"
          >
            <Chrome className="w-4 h-4" />
            <span className="font-semibold">Sign In with Google (Instant Access)</span>
          </button>

          <div className="relative flex py-2 items-center w-full">
            <div className="flex-grow border-t border-slate-200"></div>
            <span className="flex-shrink mx-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Troubleshooting & Preview</span>
            <div className="flex-grow border-t border-slate-200"></div>
          </div>

          <button
            type="button"
            onClick={handleSandboxBypass}
            className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 py-2.5 rounded-lg text-sm flex items-center justify-center space-x-2 transition duration-150 cursor-pointer shadow-sm"
          >
            <Activity className="w-4 h-4 text-emerald-600" />
            <span className="font-semibold">Bypass Firebase Auth (Simulated Mode)</span>
          </button>

          <button
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-xs text-slate-500 hover:text-indigo-600 font-bold transition pt-2"
          >
            {isRegistering ? 'Already have an account? Sign In' : "Don't have an admin account? Register"}
          </button>
        </div>

        <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-4 font-mono font-bold uppercase">
          Demo Mode Enabled • Firestore Real-time Persistence
        </div>
      </div>
    </div>
  );
}
