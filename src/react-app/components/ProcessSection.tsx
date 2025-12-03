import { Target, Zap, Trophy } from 'lucide-react';

export default function ProcessSection() {
  const steps = [
    {
      number: 1,
      title: 'Decluttered',
      description: 'Start by removing digital noise and organizing tasks in a clean, distraction-free environment that helps you focus on what truly matters.',
      icon: Target,
      color: 'blue',
      bgColor: 'from-blue-50 to-cyan-50',
      iconBg: 'bg-blue-600',
      borderColor: 'border-blue-200'
    },
    {
      number: 2,
      title: 'Execute',
      description: 'Break down goals into actionable steps with our AI-powered task management system that keeps you on track and motivated throughout the day.',
      icon: Zap,
      color: 'orange',
      bgColor: 'from-orange-50 to-red-50',
      iconBg: 'bg-orange-600',
      borderColor: 'border-orange-200'
    },
    {
      number: 3,
      title: 'Thrive',
      description: 'Watch as your productivity soars. Achieve goals faster while maintaining a healthy work-life balance and sustainable habits for long-term success.',
      icon: Trophy,
      color: 'cyan',
      bgColor: 'from-cyan-50 to-blue-50',
      iconBg: 'bg-cyan-600',
      borderColor: 'border-cyan-200'
    }
  ];

  return (
    <section id="about" className="py-20 px-4 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Our Process
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-6 mb-4">
            From Overwhelmed to Overachiever in 3 Steps
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our proven methodology transforms your workflow and helps you build sustainable productivity habits.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {steps.map((step) => (
            <div 
              key={step.number}
              className={`bg-gradient-to-br ${step.bgColor} rounded-2xl p-8 border ${step.borderColor} transform hover:scale-105 transition-transform duration-300`}
            >
              <div className={`${step.iconBg} w-14 h-14 rounded-xl flex items-center justify-center mb-6 shadow-lg`}>
                <step.icon className="w-7 h-7 text-white" />
              </div>
              <div className="text-sm font-bold text-gray-500 mb-2">STEP {step.number}</div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">{step.title}</h3>
              <p className="text-gray-600 leading-relaxed">{step.description}</p>
              <button className="mt-6 text-blue-600 font-semibold hover:text-blue-700 transition-colors inline-flex items-center gap-2">
                Read more →
              </button>
            </div>
          ))}
        </div>

        {/* Image Section */}
        <div className="rounded-2xl overflow-hidden shadow-2xl">
          <img 
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&h=600&fit=crop" 
            alt="Person working productively"
            className="w-full h-auto"
          />
        </div>
      </div>
    </section>
  );
}
