import { useState, useCallback } from 'react';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HeroSection } from '@/sections/HeroSection';
import { ProgressSection } from '@/sections/ProgressSection';
import { LaptopSection } from '@/sections/LaptopSection';
import { SocialSection } from '@/sections/SocialSection';
import { ReservationForm } from '@/sections/ReservationForm';
import { useToast } from '@/components/Toast';

export function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const { ToastContainer } = useToast();

  const scrollToReserve = useCallback(() => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSlideChange = useCallback((index: number) => {
    setActiveSlide(index);
  }, []);

  return (
    <div className="min-h-screen bg-black">
      <Header />
      <ToastContainer />
      <main>
        <HeroSection scrollToReserve={scrollToReserve} onSlideChange={handleSlideChange} />
        <ProgressSection />
        <LaptopSection activeLaptopIndex={activeSlide} />
        <SocialSection />
        <ReservationForm />
      </main>
      <Footer />
    </div>
  );
}
