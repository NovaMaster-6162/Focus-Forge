import { Check } from 'lucide-react';

export default function PricingSection() {
  const plans = [
    {
      name: 'Basic Focus',
      price: 'Free',
      period: '',
      description: 'Perfect for getting started',
      features: [
        'Basic task tracking',
        'Progress tracking',
        'Daily reminders',
        '5 active projects',
        'Basic analytics'
      ],
      cta: 'Start Free',
      popular: false,
      gradient: 'from-gray-50 to-white'
    },
    {
      name: 'Premium Focus',
      price: '$9',
      period: 'per month',
      description: 'For serious productivity',
      features: [
        'Everything in Free',
        'Unlimited projects',
        'Advanced analytics',
        'AI-powered insights',
        'Accountability hub',
        'Priority support',
        'Custom integrations'
      ],
      cta: 'Get Started',
      popular: true,
      gradient: 'from-blue-50 to-cyan-50'
    },
    {
      name: 'Team Focused',
      price: 'Custom',
      period: '',
      description: 'For teams and organizations',
      features: [
        'Everything in Premium',
        'Team collaboration',
        'Admin dashboard',
        'Advanced reporting',
        'Dedicated support',
        'Custom training',
        'Enterprise security'
      ],
      cta: 'Contact Sales',
      popular: false,
      gradient: 'from-purple-50 to-pink-50'
    }
  ];

  return (
    <section id="pricing" className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Pricing
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-6 mb-4">
            Sustain Your Success
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Choose the plan that fits your productivity goals.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <div 
              key={index}
              className={`bg-gradient-to-br ${plan.gradient} rounded-2xl p-8 border-2 ${plan.popular ? 'border-blue-600 shadow-2xl scale-105' : 'border-gray-200'} relative`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-blue-600 text-white text-xs font-semibold px-4 py-1 rounded-full uppercase tracking-wide">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                <p className="text-gray-600 mb-4">{plan.description}</p>
                <div className="mb-2">
                  <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                  {plan.period && <span className="text-gray-600 ml-2">{plan.period}</span>}
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>

              <button 
                className={`w-full py-3 rounded-lg font-semibold transition-all ${
                  plan.popular 
                    ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-lg shadow-blue-600/30' 
                    : 'bg-white text-gray-700 border-2 border-gray-300 hover:border-blue-600 hover:text-blue-600'
                }`}
              >
                {plan.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
