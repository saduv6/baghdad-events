import { Phone, MessageCircle, Mail, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";

export function Footer() {
  const { data: settings } = trpc.getSettings.useQuery();

  return (
    <footer className="border-t border-gray-800 bg-gray-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <img
                src="/uploads/logo-bd.png"
                alt="Baghdad Events"
                className="h-12 w-12 rounded-lg object-contain ring-2 ring-green-500/30"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/logo.jpg";
                }}
              />
              <div>
                <span className="text-lg font-bold text-green-400 neon-glow block">
                  Baghdad Events
                </span>
                <span className="text-xs text-gray-500">
                  Computer - Laptop - Accessories
                </span>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Your trusted source for the best laptop deals in Baghdad. Quality
              products, unbeatable prices.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Contact Us
            </h3>
            <div className="space-y-3">
              <a
                href={`tel:${settings?.contactPhone || "+20 100 777 0281"}`}
                className="flex items-center gap-3 text-gray-400 hover:text-green-400 transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span className="text-sm">
                  {settings?.contactPhone || "+20 100 777 0281"}
                </span>
              </a>
              <a
                href={settings?.whatsappLink || "https://wa.me/201007770281"}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-gray-400 hover:text-green-400 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="text-sm">WhatsApp</span>
              </a>
              <div className="flex items-center gap-3 text-gray-400">
                <Mail className="w-4 h-4" />
                <span className="text-sm">bghdadelectronics5@gmail.com</span>
              </div>
              <div className="flex items-center gap-3 text-gray-400">
                <MapPin className="w-4 h-4" />
                <span className="text-sm">Baghdad, Cairo, Egypt</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">
              Quick Links
            </h3>
            <div className="space-y-2">
              <button
                onClick={() =>
                  document
                    .getElementById("home")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="block text-gray-400 hover:text-green-400 transition-colors text-sm"
              >
                Home
              </button>
              <button
                onClick={() =>
                  document
                    .getElementById("event")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="block text-gray-400 hover:text-green-400 transition-colors text-sm"
              >
                Event Details
              </button>
              <button
                onClick={() =>
                  document
                    .getElementById("contact")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="block text-gray-400 hover:text-green-400 transition-colors text-sm"
              >
                Reserve Now
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-600 text-xs">
            &copy; {new Date().getFullYear()} Baghdad Events. All rights
            reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
