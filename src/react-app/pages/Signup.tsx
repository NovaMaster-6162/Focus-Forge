import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import { ArrowRight, Sparkles } from 'lucide-react';

export default function Signup() {
  const navigate = useNavigate();
  const { user, redirectToLogin, isPending } = useAuth();

  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  const handleGoogleSignup = async () => {
    try {
      await redirectToLogin();
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Logo and Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-2xl">F</span>
            </div>
            <span className="text-2xl font-bold text-gray-900">FOCUSFORGED</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Start Your Journey</h1>
          <p className="text-gray-600">Create your account and unlock your productivity potential</p>
        </div>

        {/* Signup Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8 border border-gray-100">
          <div className="mb-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
            <div className="flex items-center gap-2 text-blue-700 font-semibold mb-2">
              <Sparkles className="w-5 h-5" />
              <span>14-Day Free Trial</span>
            </div>
            <p className="text-sm text-gray-600">No credit card required. Cancel anytime.</p>
          </div>

          <button
            onClick={handleGoogleSignup}
            className="w-full bg-blue-600 text-white px-6 py-4 rounded-xl hover:bg-blue-700 transition-all font-semibold flex items-center justify-center gap-3 shadow-lg shadow-blue-600/30 group"
          >
            <svg className="w-6 h-6" viewBox="0 0 24 24">
              <path
                fill="currentColor"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="currentColor"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="currentColor"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="currentColor"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Sign up with Google</span>
          </button>

          <div className="mt-6 pt-6 border-t border-gray-200">
            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <a href="/login" className="text-blue-600 hover:text-blue-700 font-semibold">
                Log in
              </a>
            </p>
          </div>
        </div>

        {/* Benefits List */}
        <div className="mt-8 bg-white/60 backdrop-blur rounded-xl p-6 border border-white/80">
          <p className="font-semibold text-gray-900 mb-4">What you'll get:</p>
          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <ArrowRight className="w-3 h-3 text-green-600" />
              </div>
              <span>AI-powered task prioritization</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <ArrowRight className="w-3 h-3 text-green-600" />
              </div>
              <span>Smart reminders and focus timers</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <ArrowRight className="w-3 h-3 text-green-600" />
              </div>
              <span>Progress tracking and analytics</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-gray-700">
              <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                <ArrowRight className="w-3 h-3 text-green-600" />
              </div>
              <span>Accountability hub for teams</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
