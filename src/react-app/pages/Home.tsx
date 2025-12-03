import Header from '@/react-app/components/Header';
import Hero from '@/react-app/components/Hero';
import StatsSection from '@/react-app/components/StatsSection';
import ProcessSection from '@/react-app/components/ProcessSection';
import FeaturesSection from '@/react-app/components/FeaturesSection';
import TestimonialsSection from '@/react-app/components/TestimonialsSection';
import PricingSection from '@/react-app/components/PricingSection';
import CTASection from '@/react-app/components/CTASection';
import Footer from '@/react-app/components/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Header />
      <div className="pt-16">
        <Hero />
      <StatsSection />
      <ProcessSection />
      <FeaturesSection />
      <TestimonialsSection />
      <PricingSection />
      <CTASection />
      <Footer />
      </div>
    </div>
  );
}
