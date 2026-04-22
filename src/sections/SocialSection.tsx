import { Play, Instagram, Facebook } from "lucide-react";
import { trpc } from "@/lib/trpc";

export function SocialSection() {
  const { data: settings, isLoading } = trpc.getSettings.useQuery();

  if (isLoading) return null;

  const hasTikTok = settings?.tiktokLink && settings.tiktokLink.length > 5;
  const hasInstagram =
    settings?.instagramLink && settings.instagramLink.length > 5;
  const hasFacebook =
    settings?.facebookLink && settings.facebookLink.length > 5;

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Follow Us{" "}
            <span className="text-green-400 neon-glow">On Social Media</span>
          </h2>
          <p className="text-gray-400">
            Stay updated with our latest deals and offers
          </p>
        </div>

        {/* Social Links Row */}
        <div className="flex justify-center gap-4">
          {hasTikTok && (
            <a
              href={settings!.tiktokLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-pink-500/10 border border-pink-500/20
                         text-pink-400 font-medium hover:bg-pink-500/20 transition-all duration-300 group"
            >
              <Play className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">TikTok</span>
            </a>
          )}
          {hasInstagram && (
            <a
              href={settings!.instagramLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-purple-500/10 border border-purple-500/20
                         text-purple-400 font-medium hover:bg-purple-500/20 transition-all duration-300 group"
            >
              <Instagram className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Instagram</span>
            </a>
          )}
          {hasFacebook && (
            <a
              href={settings!.facebookLink}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20
                         text-blue-400 font-medium hover:bg-blue-500/20 transition-all duration-300 group"
            >
              <Facebook className="w-5 h-5 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Facebook</span>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
