import { useState } from 'react';
import { Bell, Plus, Trash2, Clock } from 'lucide-react';
import type { Task, TaskReminder } from '../../shared/types';

interface AdaptiveRemindersProps {
  tasks: Task[];
}

export default function AdaptiveReminders({ tasks }: AdaptiveRemindersProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
  const [reminderTime, setReminderTime] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [reminders, setReminders] = useState<(TaskReminder & { task_title?: string })[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const activeTasks = tasks.filter(t => !t.is_completed);

  const loadReminders = async () => {
    if (!selectedTaskId) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`/api/tasks/${selectedTaskId}/reminders`);
      if (response.ok) {
        const data = await response.json();
        const task = tasks.find(t => t.id === selectedTaskId);
        const remindersWithTitle = data.map((r: TaskReminder) => ({
          ...r,
          task_title: task?.title,
        }));
        setReminders(remindersWithTitle);
      }
    } catch (error) {
      console.error('Failed to load reminders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId || !reminderTime) return;

    setIsAdding(true);
    try {
      const response = await fetch(`/api/tasks/${selectedTaskId}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reminder_time: reminderTime }),
      });

      if (response.ok) {
        setReminderTime('');
        await loadReminders();
        
        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
          await Notification.requestPermission();
        }
      }
    } catch (error) {
      console.error('Failed to add reminder:', error);
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteReminder = async (reminderId: number) => {
    try {
      const response = await fetch(`/api/reminders/${reminderId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setReminders(reminders.filter(r => r.id !== reminderId));
      }
    } catch (error) {
      console.error('Failed to delete reminder:', error);
    }
  };

  const formatReminderTime = (timeStr: string) => {
    const date = new Date(timeStr);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-orange-600 rounded-xl flex items-center justify-center">
          <Bell className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-gray-900">Adaptive Reminders</h3>
      </div>

      <form onSubmit={handleAddReminder} className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select Task
          </label>
          <select
            value={selectedTaskId || ''}
            onChange={(e) => {
              const taskId = e.target.value ? Number(e.target.value) : null;
              setSelectedTaskId(taskId);
              if (taskId) {
                loadReminders();
              }
            }}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            required
          >
            <option value="">Choose a task...</option>
            {activeTasks.map((task) => (
              <option key={task.id} value={task.id}>
                {task.title}
              </option>
            ))}
          </select>
        </div>

        {selectedTaskId && (
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Reminder Time
            </label>
            <div className="flex gap-2">
              <input
                type="datetime-local"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                required
              />
              <button
                type="submit"
                disabled={isAdding || !reminderTime}
                className="bg-orange-600 text-white px-6 py-2 rounded-lg hover:bg-orange-700 transition-all font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-5 h-5" />
                Add
              </button>
            </div>
          </div>
        )}
      </form>

      {selectedTaskId && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-gray-600 mb-3">
            Scheduled Reminders
          </h4>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="w-8 h-8 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : reminders.length === 0 ? (
            <div className="text-center py-8 bg-orange-50 rounded-xl border border-orange-200">
              <Clock className="w-12 h-12 text-orange-400 mx-auto mb-3" />
              <p className="text-gray-600 text-sm">
                No reminders set for this task yet
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {reminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200 group hover:border-orange-300 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">
                        {formatReminderTime(reminder.reminder_time)}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteReminder(reminder.id)}
                    className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-600 transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTasks.length === 0 && (
        <div className="text-center py-8 bg-gradient-to-br from-orange-50 to-red-50 rounded-xl border border-orange-200">
          <Bell className="w-12 h-12 text-orange-400 mx-auto mb-3" />
          <p className="text-gray-600">
            Add some tasks first to set up reminders
          </p>
        </div>
      )}
    </div>
  );
}
