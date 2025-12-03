import { ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router';

export default function CTASection() {
  const navigate = useNavigate();
  return <section className="py-20 px-4 bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/50 to-transparent"></div>
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-800/20 rounded-full blur-3xl"></div>
      
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold mb-6">
          Ready to Build Discipline?
        </h2>
        <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto leading-relaxed">
          Join thousands of professionals who have transformed their productivity and overcome procrastination. Start your free trial today and see results in your first week.
        </p>
        
        <div className="flex justify-center mb-8">
          <button onClick={() => navigate('/dashboard')} className="bg-white text-blue-600 px-8 py-4 rounded-lg hover:bg-gray-100 transition-all font-semibold shadow-xl inline-flex items-center justify-center gap-2 text-lg">
            View Live Dashboard
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
        
        <p className="text-sm text-blue-200">
          Start using FOCUSFORGED today
        </p>
      </div>
    </section>;
}
