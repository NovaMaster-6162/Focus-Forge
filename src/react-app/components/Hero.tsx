import { ArrowRight, Check } from 'lucide-react';
import { useNavigate } from 'react-router';

export default function Hero() {
  const navigate = useNavigate();
  
  return (
    <section id="home" className="bg-gradient-to-br from-red-50 via-orange-50 to-pink-50 py-20 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left Column */}
          <div>
            <div className="inline-block mb-4">
              <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
                Anti-Procrastination
              </span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
              Forge Your Focus: <span className="text-blue-600">The Intelligent Anti-Procrastination Tool</span>
            </h1>
            
            <p className="text-lg text-gray-600 mb-8 leading-relaxed">
              Transform scattered attention into laser-sharp focus. Our AI-powered platform helps you overcome procrastination and stay aligned to stop goal and start doing.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button onClick={() => navigate('/dashboard')} className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-2 font-semibold shadow-lg shadow-blue-600/30">
                View Dashboard
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600" />
                <span>Start for free</span>
              </div>
            </div>
          </div>
          
          {/* Right Column - Dashboard Preview */}
          <div className="relative">
            <div className="bg-white rounded-2xl shadow-2xl overflow-hidden transform hover:scale-105 transition-transform duration-300">
              <img 
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&h=600&fit=crop" 
                alt="Dashboard Preview"
                className="w-full h-auto"
              />
            </div>
            {/* Floating element */}
            <div className="absolute -bottom-4 -right-4 bg-blue-600 text-white px-6 py-4 rounded-xl shadow-lg">
              <div className="text-3xl font-bold">85%</div>
              <div className="text-sm">Productivity Boost</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
