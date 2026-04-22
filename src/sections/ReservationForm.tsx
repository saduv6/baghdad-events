import { useState } from 'react';
import { User, Phone, Send, CheckCircle, AlertTriangle } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { useToast } from '@/components/Toast';

export function ReservationForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const { success, error, loading: toastLoading } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [resultData, setResultData] = useState<any>(null);

  const utils = trpc.useUtils();
  const createReservation = trpc.createReservation.useMutation({
    onSuccess: (data) => {
      success(data.message || 'Reservation successful!');
      setResultData(data);
      setShowSuccess(true);
      setName('');
      setPhone('');
      utils.getStats.invalidate();
      utils.getReservations.invalidate();
    },
    onError: (err) => {
      error(err.message || 'Failed to create reservation');
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const { data: stats } = trpc.getStats.useQuery();
  const isSoldOut =
    (stats?.mainCount || 0) >= (stats?.maxMain || 150) &&
    (stats?.spareCount || 0) >= (stats?.maxSpare || 20);

  const validate = () => {
    const newErrors: { name?: string; phone?: string } = {};
    const nameWords = name.trim().split(/\s+/);
    if (nameWords.length < 3) {
      newErrors.name = 'Name must contain at least 3 words';
    }
    if (!phone.trim() || phone.trim().length < 5) {
      newErrors.phone = 'Phone must be at least 5 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    toastLoading('Processing your reservation...');
    createReservation.mutate({ name: name.trim(), phone: phone.trim() });
  };

  if (showSuccess && resultData) {
    return (
      <section id="contact" className="py-20">
        <div className="max-w-lg mx-auto px-4">
          <div className="bg-gray-900/80 rounded-2xl p-8 border border-green-500/20 text-center animate-fade-in">
            <CheckCircle className="w-16 h-16 text-green-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-2">
              {resultData.type === 'spare' ? 'Added to Spare List!' : 'Reservation Confirmed!'}
            </h3>
            <p className="text-green-400 font-semibold text-lg mb-4">{resultData.message}</p>
            <div className="bg-black/50 rounded-lg p-4 mb-6 text-left space-y-2">
              <p className="text-gray-400"><span className="text-green-400 font-medium">Name:</span> {resultData.name}</p>
              <p className="text-gray-400"><span className="text-green-400 font-medium">Phone:</span> {resultData.phone}</p>
              <p className="text-gray-400"><span className="text-green-400 font-medium">Type:</span>{' '}
                <span className={resultData.type === 'main' ? 'text-green-400' : 'text-yellow-400'}>
                  {resultData.type === 'main' ? 'Main List' : 'Spare List'}
                </span>
              </p>
              <p className="text-gray-400"><span className="text-green-400 font-medium">Queue #:</span> {resultData.queueNumber}</p>
            </div>
            <button onClick={() => setShowSuccess(false)}
              className="px-6 py-3 bg-green-500 text-black font-bold rounded-lg hover:bg-green-400 transition-all">
              Make Another Reservation
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="contact" className="py-20">
      <div className="max-w-lg mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Reserve <span className="text-green-400 neon-glow">Yours</span>
          </h2>
          <p className="text-gray-400">Fill in your details to reserve your laptop</p>
        </div>

        {isSoldOut ? (
          <div className="bg-gray-900/80 rounded-2xl p-8 border border-red-500/20 text-center">
            <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-red-400 mb-2">Sold Out!</h3>
            <p className="text-gray-400">All spots have been filled. Thank you for your interest!</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}
            className="bg-gray-900/80 rounded-2xl p-8 border border-gray-800 space-y-6 hover:border-gray-700 transition-all duration-300">
            {/* Name Field */}
            <div>
              <label className="block text-green-400 text-sm font-medium mb-2">Full Name (3 words minimum)</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type="text" value={name}
                  onChange={(e) => { setName(e.target.value); if (errors.name) setErrors(p => ({ ...p, name: undefined })); }}
                  placeholder="Enter your full name"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg bg-black border text-white placeholder-gray-500
                             focus:outline-none focus:ring-2 transition-all ${errors.name ? 'border-red-500 focus:ring-red-500/50' : 'border-gray-700 focus:ring-green-500/30 focus:border-green-500/50'}`} />
              </div>
              {errors.name && (
                <p className="text-red-400 text-sm mt-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {errors.name}</p>
              )}
            </div>

            {/* Phone Field */}
            <div>
              <label className="block text-green-400 text-sm font-medium mb-2">Phone Number (unique)</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                <input type="tel" value={phone}
                  onChange={(e) => { setPhone(e.target.value); if (errors.phone) setErrors(p => ({ ...p, phone: undefined })); }}
                  placeholder="Enter your phone number"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg bg-black border text-white placeholder-gray-500
                             focus:outline-none focus:ring-2 transition-all ${errors.phone ? 'border-red-500 focus:ring-red-500/50' : 'border-gray-700 focus:ring-green-500/30 focus:border-green-500/50'}`} />
              </div>
              {errors.phone && (
                <p className="text-red-400 text-sm mt-1 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> {errors.phone}</p>
              )}
            </div>

            {/* Info */}
            <div className="p-4 rounded-lg bg-green-500/5 border border-green-500/10">
              <p className="text-sm text-gray-400">
                {(stats?.mainCount || 0) >= (stats?.maxMain || 150) ? (
                  <span>Main list is full. You will be added to the <span className="text-yellow-400 font-medium">spare list</span>.</span>
                ) : (
                  <span>You will be added to the <span className="text-green-400 font-medium">main list</span>.</span>
                )}
              </p>
            </div>

            {/* Submit */}
            <button type="submit" disabled={isSubmitting}
              className="w-full py-4 bg-green-500 text-black font-bold text-lg rounded-xl hover:bg-green-400
                         transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {isSubmitting ? (
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin" />
              ) : (
                <><Send className="w-5 h-5" /> Reserve Now</>
              )}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
