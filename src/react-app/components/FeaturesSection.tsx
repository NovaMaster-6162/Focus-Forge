import { Bell, BarChart3, Calendar, PieChart, Users, LineChart } from 'lucide-react';

export default function FeaturesSection() {
  const features = [
    {
      title: 'Adaptive Reminders',
      description: 'Smart notifications that learn from your habits and adapt to send reminders exactly when you need them most.',
      icon: Bell,
      color: 'blue',
      iconBg: 'bg-blue-600'
    },
    {
      title: 'Accountability Hub',
      description: 'Connect with accountability partners and share progress to stay motivated through difficult times and celebrate wins together.',
      icon: BarChart3,
      color: 'orange',
      iconBg: 'bg-orange-600'
    },
    {
      title: 'Priority Ranking',
      description: 'AI-powered task prioritization that helps you focus on high-impact activities and avoid getting stuck on low-value work.',
      icon: PieChart,
      color: 'cyan',
      iconBg: 'bg-cyan-600'
    },
    {
      title: 'Focus Sprint Timer',
      description: 'Pomodoro-style work sessions with customizable intervals that maximize deep work and minimize burnout.',
      icon: Calendar,
      color: 'blue',
      iconBg: 'bg-blue-600'
    },
    {
      title: 'Visual Progress',
      description: 'Watch your productivity soar with beautiful charts and insights that show your improvement over time.',
      icon: LineChart,
      color: 'orange',
      iconBg: 'bg-orange-600'
    },
    {
      title: 'Streak System',
      description: 'Gamified habit building that rewards consistency and helps you maintain momentum towards your goals.',
      icon: Users,
      color: 'cyan',
      iconBg: 'bg-cyan-600'
    }
  ];

  return (
    <section id="features" className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Features
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-6 mb-4">
            Tools Built for Behavioral Change
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Everything you need to overcome procrastination and build lasting productivity habits.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300"
            >
              <div className={`${feature.iconBg} w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-lg`}>
                <feature.icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
              <p className="text-gray-600 leading-relaxed mb-4">{feature.description}</p>
              <button className="text-blue-600 font-semibold hover:text-blue-700 transition-colors inline-flex items-center gap-2">
                Read more →
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
