import { useState } from 'react';
import {
  X,
  MapPin,
  Gauge,
  Fuel,
  Settings2,
  Calendar,
  CarFront,
  ShieldCheck,
  Phone,
  MessageCircle,
  Lock,
  CheckCircle2,
} from 'lucide-react';

export default function CarDetailsModal({ car, onClose, onBuyEscrow }) {
  if (!car) return null;

  const photos =
    car.car_photos && car.car_photos.length > 0
      ? car.car_photos.map((p) => p.image_url)
      : ['https://placehold.co/800x520/1C1C21/F5B700?text=No+Photo'];

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const sellerPhone = car.profiles?.phone || '';
  const cleanWaPhone = sellerPhone.replace(/[^0-9]/g, '');

  const specs = [
    { label: 'Year', value: car.year, icon: Calendar },
    { label: 'Mileage', value: `${Number(car.mileage).toLocaleString()} km`, icon: Gauge },
    { label: 'Transmission', value: car.transmission, icon: Settings2 },
    { label: 'Fuel Type', value: car.fuel, icon: Fuel },
    { label: 'Body Type', value: car.body_type || 'N/A', icon: CarFront },
    { label: 'Condition', value: car.condition || 'Locally Used', icon: ShieldCheck },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close car details"
          className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left: Photo Gallery */}
          <div className="bg-zinc-100 dark:bg-obsidian flex flex-col">
            <div className="relative aspect-[16/11] md:flex-1 md:min-h-[320px] overflow-hidden">
              <img
                src={photos[activePhotoIndex]}
                alt={`${car.make} ${car.model}`}
                className="w-full h-full object-cover"
              />
              <span
                className={`absolute top-3 left-3 px-3 py-1 rounded-full text-[10px] font-bold uppercase shadow-sm ${
                  car.seller_type === 'yard'
                    ? 'bg-gold text-obsidian'
                    : 'bg-black/75 text-white border border-white/20'
                }`}
              >
                {car.seller_type === 'yard' ? 'Yard Inspected' : 'Private Seller'}
              </span>
              <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/70 text-[11px] font-semibold text-white">
                {activePhotoIndex + 1} / {photos.length}
              </span>
            </div>

            {/* Thumbnails */}
            {photos.length > 1 && (
              <div className="flex gap-2 p-3 overflow-x-auto bg-zinc-200/60 dark:bg-obsidian border-t border-zinc-200 dark:border-white/10">
                {photos.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`shrink-0 w-16 h-12 rounded-lg overflow-hidden border-2 transition-all ${
                      idx === activePhotoIndex
                        ? 'border-gold opacity-100'
                        : 'border-transparent opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={url} alt={`View ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Details, Specs & Contact Actions */}
          <div className="p-5 sm:p-7 flex flex-col">
            <div className="flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
              <MapPin className="w-3.5 h-3.5 text-gold" />
              <span>{car.location}</span>
            </div>

            <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white mt-1">
              {car.year} {car.make} {car.model}
            </h2>

            <div className="text-2xl font-extrabold text-amber-600 dark:text-gold mt-2">
              KSh {Number(car.price).toLocaleString()}
            </div>

            {/* Seller Verification */}
            <div className="mt-3 flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                Seller:{' '}
                <strong className="text-zinc-900 dark:text-white">
                  {car.profiles?.full_name || 'Verified Seller'}
                </strong>
              </span>
            </div>

            {/* Specs Grid */}
            <div className="mt-4">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                Vehicle Specifications
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                {specs.map(({ label, value, icon: Icon }) => (
                  <div
                    key={label}
                    className="bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl px-3 py-2.5"
                  >
                    <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                      <Icon className="w-3 h-3 text-gold" />
                      {label}
                    </div>
                    <div className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5">
                      {value}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Description / Performance / Interior Notes */}
            <div className="mt-4">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                Description, Performance & Interior
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl p-3.5">
                {car.description?.trim()
                  ? car.description
                  : 'Well-maintained vehicle available for viewing and inspection at our Sikata, Bungoma yard. Contact the seller directly to confirm service history, interior features, and test drive availability.'}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="mt-auto pt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => onBuyEscrow(car)}
                className="w-full py-3 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                <Lock className="w-4 h-4" />
                Buy Now (Escrow Protected)
              </button>

              {sellerPhone && (
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${sellerPhone.replace(/\s+/g, '')}`}
                    className="py-2.5 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-700 dark:text-blue-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    Call Seller
                  </a>
                  <a
                    href={`https://wa.me/${cleanWaPhone}?text=${encodeURIComponent(
                      `Hi, I'm interested in your ${car.year} ${car.make} ${car.model} listed on ApexMotors Bungoma for KSh ${Number(
                        car.price
                      ).toLocaleString()}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WhatsApp
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}