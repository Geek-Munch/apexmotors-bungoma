import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import {
  ArrowRight,
  ShieldCheck,
  Lock,
  FileCheck2,
  MapPin,
  MessageCircle,
  Sparkles,
  Check,
} from 'lucide-react';

const FALLBACK_CAR_IMAGE =
  'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1000&q=85';

const ESCROW_STEPS = [
  {
    num: '01',
    title: 'Reserve Securely',
    desc: 'Lock in your chosen vehicle via M-Pesa escrow. Your funds are held safely by ApexMotors—never sent directly to a stranger.',
  },
  {
    num: '02',
    title: 'Inspect at Sikata Yard',
    desc: 'Visit us in Bungoma for a full mechanical check, test drive, and original NTSA logbook verification before committing.',
  },
  {
    num: '03',
    title: 'Approve & Drive Off',
    desc: 'Only after you sign off on the vehicle and handover documents are funds released to the seller.',
  },
];

export default function LandingPage() {
  const [featuredCars, setFeaturedCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeaturedCars() {
      setLoading(true);
      const { data, error } = await supabase
        .from('cars')
        .select(`
          id,
          year,
          make,
          model,
          price,
          mileage,
          fuel,
          transmission,
          seller_type,
          is_featured,
          car_photos ( image_url, is_cover )
        `)
        .eq('status', 'approved')
        .order('is_featured', { ascending: false })
        .order('created_at', { ascending: false })
        .limit(3);

      if (!error && data) {
        const mapped = data.map((car) => {
          const cover =
            car.car_photos?.find((p) => p.is_cover)?.image_url ||
            car.car_photos?.[0]?.image_url ||
            FALLBACK_CAR_IMAGE;

          return {
            id: car.id,
            year: car.year,
            make: car.make,
            model: car.model,
            price: Number(car.price),
            mileage: `${Number(car.mileage).toLocaleString()} km`,
            fuel: car.fuel,
            transmission: car.transmission,
            tag:
              car.seller_type === 'yard'
                ? 'Sikata Yard Stock'
                : 'Verified Private Sale',
            image: cover,
          };
        });
        setFeaturedCars(mapped);
      }
      setLoading(false);
    }

    loadFeaturedCars();
  }, []);

  const heroCar = featuredCars[0];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111113] selection:bg-[#111113] selection:text-[#FAF9F6]">
      {/* 1. Editorial Hero */}
      <section className="relative border-b border-[#E6E2DA] overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 pt-16 pb-20 lg:pt-24 lg:pb-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-7">
              <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.22em] text-[#6B665E] font-medium">
                <span className="w-8 h-px bg-[#B88A1E]" />
                Sikata, Bungoma County
              </div>

              <h1 className="font-serif text-5xl sm:text-6xl lg:text-[68px] leading-[1.04] tracking-tight text-[#111113]">
                Curated Excellence.
                <br />
                <span className="italic font-normal text-[#5C574F]">
                  Verified in Bungoma.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#5C574F] max-w-lg leading-relaxed font-normal">
                A refined approach to buying and selling vehicles in Western Kenya—featuring
                120-point inspected yard stock and escrow-protected private listings.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/inventory"
                  className="inline-flex items-center gap-3 px-7 py-4 bg-[#111113] hover:bg-[#27272A] text-[#FAF9F6] text-xs uppercase tracking-[0.18em] font-semibold transition-all"
                >
                  Explore Collection
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/sell"
                  className="inline-flex items-center gap-2 px-7 py-4 border border-[#111113] hover:bg-[#111113] hover:text-[#FAF9F6] text-[#111113] text-xs uppercase tracking-[0.18em] font-semibold transition-all"
                >
                  List Your Vehicle
                </Link>
              </div>
            </div>

            {/* Right Framed Editorial Photography */}
            <div className="lg:col-span-6 relative">
              <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] bg-[#EAE6DE] overflow-hidden border border-[#E6E2DA]">
                <img
                  src={heroCar?.image || FALLBACK_CAR_IMAGE}
                  alt={
                    heroCar
                      ? `${heroCar.year} ${heroCar.make} ${heroCar.model}`
                      : 'ApexMotors Bungoma Featured Vehicle'
                  }
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                {/* Minimalist Caption Overlay */}
                <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
                  <div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/80">
                      {heroCar ? heroCar.tag : 'Featured Arrival'}
                    </div>
                    <div className="font-serif text-xl sm:text-2xl mt-0.5">
                      {heroCar
                        ? `${heroCar.year} ${heroCar.make} ${heroCar.model}`
                        : 'Sikata Yard Collection'}
                    </div>
                  </div>
                  {heroCar && (
                    <div className="text-right">
                      <div className="text-[10px] uppercase tracking-[0.2em] text-white/80">
                        Price
                      </div>
                      <div className="text-sm sm:text-base font-semibold">
                        KSh {heroCar.price.toLocaleString()}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Razor-Thin Trust Ribbon */}
      <section className="border-b border-[#E6E2DA] bg-[#F4F1EA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B88A1E] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] font-semibold">120-Point Check</div>
              <div className="text-xs text-[#6B665E] mt-0.5">Sikata Yard Inspection</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#B88A1E] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] font-semibold">Escrow Protected</div>
              <div className="text-xs text-[#6B665E] mt-0.5">Safe M-Pesa Holding</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <FileCheck2 className="w-5 h-5 text-[#B88A1E] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] font-semibold">NTSA Verified</div>
              <div className="text-xs text-[#6B665E] mt-0.5">Authentic Logbooks</div>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-[#B88A1E] shrink-0 mt-0.5" />
            <div>
              <div className="text-xs uppercase tracking-[0.14em] font-semibold">Curated Only</div>
              <div className="text-xs text-[#6B665E] mt-0.5">Admin-Moderated Ads</div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The Curated Collection (Live from Supabase) */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-28 border-b border-[#E6E2DA]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-14">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#B88A1E] font-semibold mb-2">
              The Collection
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#111113]">
              Hand-Picked Inventory
            </h2>
          </div>

          <Link
            to="/inventory"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] font-semibold border-b border-[#111113] pb-1.5 hover:text-[#B88A1E] hover:border-[#B88A1E] transition-colors self-start sm:self-auto"
          >
            View Full Showroom
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/3] bg-[#EAE6DE] border border-[#E6E2DA] mb-5" />
                <div className="h-3 w-24 bg-[#EAE6DE] mb-3" />
                <div className="h-6 w-3/4 bg-[#EAE6DE] mb-2" />
                <div className="h-4 w-1/3 bg-[#EAE6DE]" />
              </div>
            ))}
          </div>
        ) : featuredCars.length === 0 ? (
          <div className="border border-[#E6E2DA] bg-[#F4F1EA] p-12 text-center">
            <p className="font-serif text-2xl text-[#111113]">
              New arrivals are being prepared.
            </p>
            <p className="text-sm text-[#5C574F] mt-2">
              Visit our showroom or list your vehicle to be featured here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {featuredCars.map((car) => (
              <Link key={car.id} to="/inventory" className="group block">
                <div className="aspect-[4/3] bg-[#EAE6DE] overflow-hidden border border-[#E6E2DA] mb-5">
                  <img
                    src={car.image}
                    alt={`${car.make} ${car.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-[#6B665E] mb-2">
                  <span>{car.tag}</span>
                  <span>{car.year}</span>
                </div>

                <h3 className="font-serif text-2xl text-[#111113] group-hover:text-[#B88A1E] transition-colors">
                  {car.make} {car.model}
                </h3>

                <div className="mt-2 text-sm font-semibold text-[#111113]">
                  KSh {car.price.toLocaleString()}
                </div>

                <div className="mt-4 pt-4 border-t border-[#E6E2DA] flex items-center justify-between text-xs text-[#6B665E]">
                  <span>{car.mileage}</span>
                  <span>{car.transmission}</span>
                  <span>{car.fuel}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 4. Escrow Protection Timeline */}
      <section className="max-w-7xl mx-auto px-6 lg:px-10 py-20 lg:py-28 border-b border-[#E6E2DA]">
        <div className="max-w-2xl mb-16">
          <div className="text-[11px] uppercase tracking-[0.22em] text-[#B88A1E] font-semibold mb-2">
            Peace of Mind
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl tracking-tight text-[#111113]">
            How Escrow Protection Works
          </h2>
          <p className="mt-4 text-sm sm:text-base text-[#5C574F] leading-relaxed">
            Whether buying from our yard or a private owner in Bungoma, every transaction is
            safeguarded until keys and logbook are in your hands.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {ESCROW_STEPS.map((step) => (
            <div key={step.num} className="border-t border-[#111113] pt-6">
              <div className="font-serif text-3xl text-[#B88A1E] mb-4">{step.num}</div>
              <h3 className="text-base uppercase tracking-[0.14em] font-semibold mb-3">
                {step.title}
              </h3>
              <p className="text-sm text-[#5C574F] leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Dual-Path Architectural Split */}
      <section className="grid grid-cols-1 lg:grid-cols-2 border-b border-[#E6E2DA]">
        {/* For Buyers */}
        <div className="bg-[#FAF9F6] px-8 py-20 lg:p-24 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-[#E6E2DA]">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#6B665E] mb-3">
              For Buyers
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl text-[#111113] leading-tight">
              Looking for your next upgrade?
            </h3>
            <p className="mt-4 text-sm text-[#5C574F] max-w-md leading-relaxed">
              Browse verified yard stock and hand-approved private listings with full transparency,
              real buyer reviews, and escrow protection.
            </p>
          </div>
          <Link
            to="/inventory"
            className="mt-10 inline-flex items-center gap-3 self-start text-xs uppercase tracking-[0.18em] font-semibold border-b border-[#111113] pb-1.5 hover:text-[#B88A1E] hover:border-[#B88A1E] transition-colors"
          >
            Browse Showroom
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* For Sellers */}
        <div className="bg-[#111113] text-[#FAF9F6] px-8 py-20 lg:p-24 flex flex-col justify-between">
          <div>
            <div className="text-[11px] uppercase tracking-[0.22em] text-[#D4AF37] mb-3">
              For Private Sellers
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl leading-tight">
              Sell privately, without the stress.
            </h3>
            <p className="mt-4 text-sm text-zinc-400 max-w-md leading-relaxed">
              List your vehicle for just KSh 500 via M-Pesa. We verify serious buyers, host
              inspections at Sikata Yard, and handle secure escrow payouts.
            </p>
            <ul className="mt-6 space-y-2 text-xs text-zinc-300">
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#D4AF37]" /> Zero time-wasters or risky cash deals
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-4 h-4 text-[#D4AF37]" /> Admin-verified listing badge
              </li>
            </ul>
          </div>
          <Link
            to="/sell"
            className="mt-10 inline-flex items-center gap-3 self-start px-7 py-4 bg-[#FAF9F6] hover:bg-[#D4AF37] text-[#111113] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
          >
            List Your Car — KSh 500
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 6. Editorial Footer / Visit the Yard */}
      <footer className="max-w-7xl mx-auto px-6 lg:px-10 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <div className="font-serif text-2xl text-[#111113]">
            ApexMotors <span className="italic text-[#B88A1E]">Bungoma</span>
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs text-[#5C574F]">
            <MapPin className="w-3.5 h-3.5 text-[#B88A1E]" />
            <span>Sikata, Bungoma County • Mon–Sat, 8:00 AM – 6:00 PM</span>
          </div>
        </div>

        <a
          href="https://wa.me/254712345678"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2.5 px-6 py-3.5 border border-[#111113] hover:bg-[#111113] hover:text-[#FAF9F6] text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp Concierge
        </a>
      </footer>
    </div>
  );
}