import { useState, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Monitor, Zap } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface HeroSectionProps {
  scrollToReserve: () => void;
  onSlideChange?: (index: number) => void;
}

export function HeroSection({ scrollToReserve, onSlideChange }: HeroSectionProps) {
  const { data: laptops, isLoading } = trpc.getLaptops.useQuery();
  const { data: settings } = trpc.getSettings.useQuery();
  const [currentSlide, setCurrentSlide] = useState(0);

  const laptopList = laptops && laptops.length > 0 ? laptops : [];
  const currentLaptop = laptopList[currentSlide];

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => {
      const next = laptopList.length > 0 ? (prev + 1) % laptopList.length : 0;
      return next;
    });
  }, [laptopList.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => {
      const next = laptopList.length > 0 ? (prev - 1 + laptopList.length) % laptopList.length : 0;
      return next;
    });
  }, [laptopList.length]);

  useEffect(() => {
    if (laptopList.length > 1) {
      const timer = setInterval(nextSlide, 6000);
      return () => clearInterval(timer);
    }
  }, [nextSlide, laptopList.length]);

  useEffect(() => {
    if (onSlideChange && currentLaptop) {
      onSlideChange(currentSlide);
    }
  }, [currentSlide, onSlideChange, currentLaptop]);

  if (isLoading) {
    return (
      <section id="home" className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
      </section>
    );
  }

  return (
    <section id="home" className="min-h-screen flex items-center justify-center pt-16 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-950 to-black" />
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: `linear-gradient(rgba(0,255,0,0.4) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0,255,0,0.4) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Text Content */}
          <div className="text-center lg:text-left animate-slide-up order-2 lg:order-1">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 text-sm font-medium mb-6">
              <Monitor className="w-4 h-4" />
              {settings?.subtitle || 'Limited Time Offer'}
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-3 leading-tight">
              {currentLaptop?.name || settings?.title || 'Laptop Deal'}
            </h1>

            <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
              <span className="text-4xl sm:text-5xl font-black text-green-400 neon-glow">
                {currentLaptop?.price || settings?.title || '2000 EGP'}
              </span>
              {laptopList.length > 1 && (
                <span className="text-sm text-gray-500 bg-gray-900 px-3 py-1 rounded-full">
                  {currentSlide + 1} / {laptopList.length}
                </span>
              )}
            </div>

            <p className="text-gray-400 text-base mb-8 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              {currentLaptop?.description || settings?.description || 'High-performance laptop with amazing specs!'}
            </p>

            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              <button
                onClick={scrollToReserve}
                className="px-8 py-4 bg-green-500 text-black font-bold text-lg rounded-xl
                           hover:bg-green-400 transition-all duration-300 neon-box animate-pulse-glow
                           flex items-center gap-2"
              >
                <Zap className="w-5 h-5" />
                Reserve Now
              </button>
            </div>
          </div>

          {/* Laptop Image Display */}
          <div className="relative animate-slide-up order-1 lg:order-2" style={{ animationDelay: '0.2s' }}>
            <div className="relative rounded-2xl overflow-hidden bg-gray-950/50 p-4 sm:p-6">
              {/* Image container with proper sizing */}
              <div className="relative aspect-[16/10] w-full flex items-center justify-center">
                {currentLaptop ? (
                  <img
                    src={currentLaptop.image}
                    alt={currentLaptop.name}
                    className="max-w-full max-h-full w-auto h-auto object-contain drop-shadow-2xl"
                    style={{ filter: 'drop-shadow(0 0 30px rgba(0,255,0,0.15))' }}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/uploads/logo-bd.png';
                    }}
                  />
                ) : (
                  <div className="text-gray-600 text-lg">No laptop available</div>
                )}
              </div>

              {/* Slider Controls - only show if multiple laptops */}
              {laptopList.length > 1 && (
                <>
                  <button
                    onClick={prevSlide}
                    className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full
                               bg-black/60 text-green-400 hover:bg-black/80 transition-all
                               border border-green-500/20 hover:border-green-500/50 backdrop-blur-sm"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextSlide}
                    className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full
                               bg-black/60 text-green-400 hover:bg-black/80 transition-all
                               border border-green-500/20 hover:border-green-500/50 backdrop-blur-sm"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Dots */}
                  <div className="flex justify-center gap-2 mt-4">
                    {laptopList.map((laptop, index) => (
                      <button
                        key={laptop.id}
                        onClick={() => setCurrentSlide(index)}
                        className={`h-2.5 rounded-full transition-all duration-300 ${
                          index === currentSlide
                            ? 'bg-green-400 w-8'
                            : 'bg-gray-600 w-2.5 hover:bg-gray-400'
                        }`}
                        title={laptop.name}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
