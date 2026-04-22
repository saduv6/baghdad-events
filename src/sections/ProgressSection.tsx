import { useEffect, useState } from 'react';
import { Users, UserPlus } from 'lucide-react';
import { trpc } from '@/lib/trpc';

function ProgressBar({
  label,
  current,
  max,
  icon,
  delay = 0,
}: {
  label: string;
  current: number;
  max: number;
  icon: React.ReactNode;
  delay?: number;
}) {
  const percentage = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  const [animatedWidth, setAnimatedWidth] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedWidth(percentage), delay + 100);
    return () => clearTimeout(timer);
  }, [percentage, delay]);

  const getBarClass = () => {
    if (percentage <= 40) return 'progress-red';
    if (percentage <= 80) return 'progress-yellow';
    return 'progress-green';
  };

  const getGlowColor = () => {
    if (percentage <= 40) return 'rgba(255,68,68,0.3)';
    if (percentage <= 80) return 'rgba(255,204,0,0.3)';
    return 'rgba(0,255,0,0.3)';
  };

  const getTextColor = () => {
    if (percentage <= 40) return '#ff4444';
    if (percentage <= 80) return '#ffcc00';
    return '#00ff00';
  };

  return (
    <div className="bg-gray-900/80 rounded-xl p-6 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-green-500/10 text-green-400">
            {icon}
          </div>
          <div>
            <h3 className="text-white font-semibold text-sm">{label}</h3>
            <p className="text-gray-400 text-xs">{current} / {max} spots filled</p>
          </div>
        </div>
        <div className="text-2xl font-bold" style={{ color: getTextColor() }}>
          {percentage.toFixed(1)}%
        </div>
      </div>

      <div className="relative h-4 bg-gray-800 rounded-full overflow-hidden">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-all duration-1000 ease-out ${getBarClass()}`}
          style={{ width: `${animatedWidth}%`, boxShadow: `0 0 15px ${getGlowColor()}` }}
        />
      </div>

      <div className="flex justify-between mt-2 text-xs text-gray-600">
        <span>0</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

export function ProgressSection() {
  const { data: stats, isLoading } = trpc.getStats.useQuery();

  if (isLoading) {
    return (
      <section id="event" className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </section>
    );
  }

  const mainFull = (stats?.mainCount || 0) >= (stats?.maxMain || 150);

  return (
    <section id="event" className="py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Reservation <span className="text-green-400 neon-glow">Status</span>
          </h2>
          <p className="text-gray-400">Track the availability of our laptop deals</p>
        </div>

        <div className="space-y-6">
          <ProgressBar
            label="Main List"
            current={stats?.mainCount || 0}
            max={stats?.maxMain || 150}
            icon={<Users className="w-5 h-5" />}
            delay={0}
          />

          {mainFull && (
            <ProgressBar
              label="Spare List"
              current={stats?.spareCount || 0}
              max={stats?.maxSpare || 20}
              icon={<UserPlus className="w-5 h-5" />}
              delay={200}
            />
          )}
        </div>

        <div className="mt-8 text-center">
          {mainFull ? (
            stats?.spareCount && stats.spareCount >= (stats?.maxSpare || 20) ? (
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 font-semibold">
                <span className="text-2xl">Sold Out!</span>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 font-semibold">
                Main list is full! Joining spare list now.
              </div>
            )
          ) : (
            <div className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400 font-semibold">
              Spots available! Reserve yours now.
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
