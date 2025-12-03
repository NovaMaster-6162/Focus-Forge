export default function StatsSection() {
  return (
    <section className="py-20 px-4 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <span className="bg-blue-600 text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
            The Problem
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-6 mb-4">
            Stop Losing 85% of Your Potential
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Research shows that procrastination is costing you massive amounts of productivity. It's time to reclaim your focus and unlock your full potential.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Card 1 */}
          <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-8 border border-red-100">
            <div className="flex items-start gap-4 mb-4">
              <div className="text-5xl font-bold text-red-600">85%</div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Reduced Productivity</h3>
            <p className="text-gray-600 leading-relaxed">
              Studies show that chronic procrastination reduces overall productivity by up to 85%, costing professionals thousands of dollars in lost opportunities annually.
            </p>
          </div>

          {/* Card 2 */}
          <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-2xl p-8 border border-orange-100">
            <div className="flex items-start gap-4 mb-4">
              <div className="text-5xl font-bold text-orange-600">80%</div>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Loss of Focus</h3>
            <p className="text-gray-600 leading-relaxed">
              The average worker loses 80% of their focus time to distractions and task-switching, making it nearly impossible to enter deep work states.
            </p>
          </div>
        </div>

        {/* Large Image Section */}
        <div className="rounded-2xl overflow-hidden shadow-2xl">
          <img 
            src="https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?w=1200&h=600&fit=crop" 
            alt="Workspace with laptop and glasses"
            className="w-full h-auto"
          />
        </div>

        <div className="mt-16 bg-gray-50 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-4">The Distraction Epidemic</h3>
          <p className="text-gray-600 leading-relaxed max-w-4xl">
            In today's hyper-connected world, staying focused has become one of the biggest challenges we face. Constant notifications, endless scrolling, and the pressure to multitask have created a perfect storm for procrastination. But it doesn't have to be this way.
          </p>
        </div>
      </div>
    </section>
  );
}
