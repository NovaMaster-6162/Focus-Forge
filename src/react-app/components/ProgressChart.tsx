import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import type { UserActivity } from '../../shared/types';

interface ProgressChartProps {
  activities: UserActivity[];
}

export default function ProgressChart({ activities }: ProgressChartProps) {
  // Transform activities into chart data
  const chartData = activities.map(activity => ({
    date: new Date(activity.activity_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    tasks: activity.tasks_completed,
    minutes: activity.focus_minutes,
  }));

  // Fill in missing days with zeros for the last 30 days
  const today = new Date();
  const filledData: { date: string; tasks: number; minutes: number }[] = [];
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    const existingActivity = activities.find(a => a.activity_date === dateStr);
    
    filledData.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      tasks: existingActivity?.tasks_completed || 0,
      minutes: existingActivity?.focus_minutes || 0,
    });
  }

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-6">30-Day Progress</h3>
      
      <div className="space-y-8">
        {/* Tasks Completed Chart */}
        <div>
          <h4 className="text-sm font-semibold text-gray-600 mb-3">Tasks Completed</h4>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={filledData}>
              <defs>
                <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="tasks" 
                stroke="#3b82f6" 
                strokeWidth={2}
                fill="url(#colorTasks)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Focus Minutes Chart */}
        <div>
          <h4 className="text-sm font-semibold text-gray-600 mb-3">Focus Minutes</h4>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={filledData}>
              <defs>
                <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12, fill: '#6b7280' }}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'white', 
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
              <Area 
                type="monotone" 
                dataKey="minutes" 
                stroke="#f97316" 
                strokeWidth={2}
                fill="url(#colorMinutes)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
