import { Star } from 'lucide-react';

export default function TestimonialsSection() {
  const testimonials = [
    {
      name: 'First Week Saved Facts Unlold',
      role: 'Product Manager',
      content: 'I tried countless productivity platforms but this one actually understood my procrastination patterns. Within the first week, I was completing projects I had been putting off for months.',
      rating: 5
    },
    {
      name: 'Motivated by Visual Progress',
      role: 'Software Engineer',
      content: 'The visual progress tracking is incredible. Seeing my productivity metrics improve has been hugely motivating. It really shows how far you\'re going, even on days when it feels like you\'re not making progress.',
      rating: 5
    },
    {
      name: 'Better Task Completion',
      role: 'Marketing Director',
      content: 'Before using this tool, I was constantly context switching and never finishing anything. Now I can prioritize effectively and actually complete my most important work first.',
      rating: 5
    }
  ];

  return (
    <section id="blog" className="py-20 px-4 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            Testimonials
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-6">
            The Proof is in the Progress
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div 
              key={index}
              className="bg-white rounded-2xl p-8 shadow-lg border border-gray-200 hover:shadow-2xl transition-shadow duration-300"
            >
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center text-white font-bold text-lg">
                  {testimonial.name.charAt(0)}
                </div>
                <div>
                  <div className="font-bold text-gray-900">{testimonial.name}</div>
                  <div className="text-sm text-gray-500">{testimonial.role}</div>
                </div>
              </div>
              
              <p className="text-gray-600 leading-relaxed italic">
                "{testimonial.content}"
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
