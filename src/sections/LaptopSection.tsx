import { Cpu, HardDrive, Monitor, MemoryStick, Gamepad2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface LaptopSectionProps {
  activeLaptopIndex?: number;
}

export function LaptopSection({ activeLaptopIndex = 0 }: LaptopSectionProps) {
  const { data: laptops, isLoading } = trpc.getLaptops.useQuery();

  if (isLoading) {
    return (
      <section className="py-20 flex justify-center">
        <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
      </section>
    );
  }

  const laptopList = laptops || [];
  if (laptopList.length === 0) {
    return (
      <section className="py-20 text-center text-gray-500">
        No laptops available
      </section>
    );
  }

  const laptop = laptopList[Math.min(activeLaptopIndex, laptopList.length - 1)] || laptopList[0];

  const specs = [
    { icon: <Cpu className="w-5 h-5" />, label: 'CPU', value: laptop.cpu },
    { icon: <MemoryStick className="w-5 h-5" />, label: 'RAM', value: laptop.ram },
    { icon: <HardDrive className="w-5 h-5" />, label: 'Storage', value: laptop.storage },
    { icon: <Gamepad2 className="w-5 h-5" />, label: 'GPU', value: laptop.gpu },
    { icon: <Monitor className="w-5 h-5" />, label: 'Screen', value: laptop.screen },
  ];

  return (
    <section className="py-20 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            <span className="text-green-400 neon-glow">{laptop.name}</span> Specifications
          </h2>
          <p className="text-gray-400">Full specs for this model — changes with each slide</p>

          {/* Laptop selector pills */}
          {laptopList.length > 1 && (
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {laptopList.map((l, i) => (
                <div
                  key={l.id}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                    i === Math.min(activeLaptopIndex, laptopList.length - 1)
                      ? 'bg-green-500 text-black'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {l.name}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Laptop Image - Clean display */}
          <div className="relative flex items-center justify-center">
            <div className="w-full max-w-md rounded-2xl overflow-hidden bg-gray-950/30 p-6 sm:p-8">
              <img
                src={laptop.image}
                alt={laptop.name}
                className="w-full h-auto object-contain max-h-[350px] mx-auto"
                style={{ filter: 'drop-shadow(0 10px 40px rgba(0,255,0,0.1))' }}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/uploads/logo-bd.png';
                }}
              />
              <div className="mt-4 text-center">
                <p className="text-white font-semibold text-lg">{laptop.name}</p>
                <p className="text-green-400 font-bold text-xl mt-1">{laptop.price}</p>
              </div>
            </div>
          </div>

          {/* Specs Grid */}
          <div className="space-y-3">
            {specs.map((spec, index) => (
              <div
                key={`${laptop.id}-${spec.label}`}
                className="flex items-start gap-4 p-4 rounded-xl bg-gray-900/60 border border-gray-800
                           hover:border-green-500/30 hover:bg-gray-800/60 transition-all duration-300
                           animate-slide-up"
                style={{ animationDelay: `${index * 0.08}s` }}
              >
                <div className="p-3 rounded-lg bg-green-500/10 text-green-400 shrink-0">
                  {spec.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-green-400 font-semibold text-xs uppercase tracking-wider mb-1">
                    {spec.label}
                  </h3>
                  <p className="text-white font-medium text-sm leading-relaxed break-words">{spec.value}</p>
                </div>
              </div>
            ))}

            {/* Description */}
            {laptop.description && (
              <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/10 mt-4 animate-slide-up"
                   style={{ animationDelay: '0.4s' }}>
                <p className="text-gray-400 text-sm leading-relaxed">{laptop.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
