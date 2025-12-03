import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from '@getmocha/users-service/react';
import Header from '../components/Header';
import ProgressChart from '../components/ProgressChart';
import TaskInput from '../components/TaskInput';
import TaskList from '../components/TaskList';
import { useTasks } from '../hooks/useTasks';
import { Target, Flame, CheckCircle, Clock, ListTodo } from 'lucide-react';
import type { DashboardStats } from '../../shared/types';
import FocusTimer from '../components/FocusTimer';
import AdaptiveReminders from '../components/AdaptiveReminders';
import AccountabilityHub from '../components/AccountabilityHub';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, isPending } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { tasks, createTask, toggleTaskComplete, deleteTask } = useTasks();

  const handleFocusSessionComplete = async (minutes: number) => {
    try {
      const response = await fetch('/api/focus-sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ minutes }),
      });

      if (response.ok) {
        // Refresh stats to show updated focus time
        const statsResponse = await fetch('/api/dashboard/stats');
        if (statsResponse.ok) {
          const data = await statsResponse.json();
          setStats(data);
        }
      }
    } catch (error) {
      console.error('Failed to save focus session:', error);
    }
  };

  useEffect(() => {
    if (!isPending && !user) {
      navigate('/login');
    }
  }, [user, isPending, navigate]);

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        const response = await fetch('/api/dashboard/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  if (isPending || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Header />
      
      <div className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-8">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
              Welcome back, {stats.display_name}! 👋
            </h1>
            <p className="text-lg text-gray-600">
              Here's your productivity overview
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Current Streak */}
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-6 border border-orange-200 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-semibold text-orange-700 bg-orange-100 px-3 py-1 rounded-full">
                  Current
                </span>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-1">
                {stats.current_streak}
              </div>
              <div className="text-sm text-gray-600">Day Streak</div>
            </div>

            {/* Longest Streak */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-200 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-semibold text-purple-700 bg-purple-100 px-3 py-1 rounded-full">
                  Best
                </span>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-1">
                {stats.longest_streak}
              </div>
              <div className="text-sm text-gray-600">Longest Streak</div>
            </div>

            {/* Total Tasks */}
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 border border-blue-200 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-semibold text-blue-700 bg-blue-100 px-3 py-1 rounded-full">
                  Total
                </span>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-1">
                {stats.total_tasks_completed}
              </div>
              <div className="text-sm text-gray-600">Tasks Completed</div>
            </div>

            {/* Focus Time */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <span className="text-sm font-semibold text-green-700 bg-green-100 px-3 py-1 rounded-full">
                  Focus
                </span>
              </div>
              <div className="text-4xl font-bold text-gray-900 mb-1">
                {Math.round(stats.total_focus_minutes / 60)}
              </div>
              <div className="text-sm text-gray-600">Hours Focused</div>
            </div>
          </div>

          {/* Focus Timer */}
          <div className="mb-8">
            <FocusTimer onSessionComplete={handleFocusSessionComplete} />
          </div>

          {/* Adaptive Reminders and Accountability Hub */}
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            <AdaptiveReminders tasks={tasks} />
            <AccountabilityHub />
          </div>

          {/* Task Management Section */}
          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                  <ListTodo className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Your Tasks</h2>
              </div>
              <TaskInput onAddTask={createTask} />
              <div className="mt-6">
                <TaskList 
                  tasks={tasks}
                  onToggleComplete={toggleTaskComplete}
                  onDelete={deleteTask}
                />
              </div>
            </div>

            {/* Progress Chart */}
            <div>
              <ProgressChart activities={stats.activities_last_30_days} />
            </div>
          </div>

          {/* Original Progress Chart for mobile */}
          <div className="lg:hidden mb-8">
            <ProgressChart activities={stats.activities_last_30_days} />
          </div>

          {/* Motivational Section */}
          <div className="mt-8 bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 rounded-2xl p-8 text-white shadow-2xl">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center">
                <Flame className="w-8 h-8 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-1">Keep the Momentum Going!</h3>
                <p className="text-blue-100">
                  {stats.current_streak > 0 
                    ? `You're on a ${stats.current_streak}-day streak. Don't break it now!`
                    : "Start your streak today and build lasting habits."}
                </p>
              </div>
            </div>
            
            {stats.current_streak === 0 && (
              <div className="mt-6">
                <button className="bg-white text-blue-600 px-6 py-3 rounded-lg hover:bg-gray-100 transition-all font-semibold shadow-lg">
                  Start Your First Task
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
