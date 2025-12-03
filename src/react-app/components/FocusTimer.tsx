import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Settings, Clock } from 'lucide-react';

interface FocusTimerProps {
  onSessionComplete?: (minutes: number) => void;
}

export default function FocusTimer({ onSessionComplete }: FocusTimerProps) {
  const [customMinutes, setCustomMinutes] = useState(25);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // seconds
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create audio element for completion sound
    audioRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZSA0PVqzn77BdGAo+ldjwzn4pBSh+zPLaizsIGGS56+ijUBELTKXh8bllHgU2jtLyxnYpBSl+zPLaizsIGWS56+ijUBELTKXh8bllHgU2jtLyxnYpBSl+zPLaizsIGWS56+ijUBELTKXh8bllHgU2jtLyxnYpBSl+zPLaizsIGWS56+ijUBELTKXh8bllHgU2jtLyxnYpBSl+zPLaizsIGWS56+ijUBELTKXh8bllHgU2jtLyxnYpBSl+zPLaizsIGWS56+ijUBELTKXh8bllHgU2jtLyxnYpBQ==');
  }, []);

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimerComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    
    // Play completion sound
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        // Ignore audio play errors
      });
    }

    // Calculate actual minutes completed
    if (sessionStartTime) {
      const minutesCompleted = Math.round((Date.now() - sessionStartTime) / 60000);
      onSessionComplete?.(minutesCompleted);
    }

    // Show browser notification if permitted
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Focus Session Complete! 🎉', {
        body: `Great job! You completed a ${customMinutes}-minute focus session.`,
        icon: '/favicon.ico',
      });
    }
  };

  const handleStart = () => {
    if (!isRunning && timeLeft === customMinutes * 60) {
      setSessionStartTime(Date.now());
    }
    setIsRunning(true);

    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(customMinutes * 60);
    setSessionStartTime(null);
  };

  const handleCustomMinutesChange = (minutes: number) => {
    setCustomMinutes(minutes);
    setTimeLeft(minutes * 60);
    setIsRunning(false);
    setSessionStartTime(null);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((customMinutes * 60 - timeLeft) / (customMinutes * 60)) * 100;

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
            <Clock className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">Focus Timer</h3>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 text-gray-400 hover:text-blue-600 transition-colors rounded-lg hover:bg-blue-50"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      {showSettings && (
        <div className="mb-6 p-4 bg-blue-50 rounded-xl">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Set Focus Duration (minutes)
          </label>
          <div className="flex flex-wrap gap-2">
            {[15, 25, 30, 45, 60, 90].map((minutes) => (
              <button
                key={minutes}
                onClick={() => handleCustomMinutesChange(minutes)}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  customMinutes === minutes
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {minutes}m
              </button>
            ))}
          </div>
          <div className="mt-3">
            <input
              type="number"
              min="1"
              max="180"
              value={customMinutes}
              onChange={(e) => handleCustomMinutesChange(Math.max(1, Math.min(180, parseInt(e.target.value) || 1)))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Custom minutes"
            />
          </div>
        </div>
      )}

      {/* Timer Display */}
      <div className="relative mb-6">
        <div className="w-64 h-64 mx-auto relative">
          {/* Progress Circle */}
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="#e5e7eb"
              strokeWidth="12"
              fill="none"
            />
            <circle
              cx="128"
              cy="128"
              r="120"
              stroke="#3b82f6"
              strokeWidth="12"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 120}`}
              strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          
          {/* Timer Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-5xl font-bold text-gray-900 mb-2">
              {formatTime(timeLeft)}
            </div>
            <div className="text-sm text-gray-500 font-medium">
              {isRunning ? 'Focusing...' : timeLeft === 0 ? 'Complete!' : 'Ready to focus'}
            </div>
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex gap-3 justify-center">
        {!isRunning ? (
          <button
            onClick={handleStart}
            disabled={timeLeft === 0}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all font-semibold flex items-center gap-2 shadow-lg shadow-blue-600/30 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Play className="w-5 h-5" />
            Start
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="bg-orange-600 text-white px-8 py-3 rounded-lg hover:bg-orange-700 transition-all font-semibold flex items-center gap-2 shadow-lg shadow-orange-600/30"
          >
            <Pause className="w-5 h-5" />
            Pause
          </button>
        )}
        
        <button
          onClick={handleReset}
          className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-200 transition-all font-semibold flex items-center gap-2"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </button>
      </div>

      {/* Tips */}
      {!isRunning && timeLeft === customMinutes * 60 && (
        <div className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border border-blue-200">
          <p className="text-sm text-gray-700">
            <span className="font-semibold">💡 Tip:</span> Close distractions, silence notifications, and focus on one task at a time for maximum productivity.
          </p>
        </div>
      )}
    </div>
  );
}
