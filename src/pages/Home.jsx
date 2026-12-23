import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import EscrowCheckoutModal from '../components/EscrowCheckoutModal';
import CarDetailsModal from '../components/CarDetailsModal';
import {
  MapPin,
  ShieldCheck,
  Search,
  Gauge,
  Fuel,
  Settings2,
  Lock,
  Phone,
  RotateCcw,
} from 'lucide-react';

export default function Home() {
  const [cars, setCars] = useState([]);
  const [tab, setTab] = useState('all'); // 'all' | 'yard' | 'private'
  const [search, setSearch] = useState('');
  const [makeFilter, setMakeFilter] = useState('All');
  const [budgetFilter, setBudgetFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [fuelFilter, setFuelFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const [detailCar, setDetailCar] = useState(null);
  const [checkoutCar, setCheckoutCar] = useState(null);

  async function loadApprovedCars() {
    setLoading(true);
    const { data, error } = await supabase
      .from('cars')
      .select(`
        *,
        profiles ( full_name, phone ),
        car_photos ( image_url, is_cover )
      `)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (!error) setCars(data || []);
    setLoading(false);
  }

  useEffect(() => {
    loadApprovedCars();
  }, []);

  const resetFilters = () => {
    setSearch('');
    setMakeFilter('All');
    setBudgetFilter('All');
    setYearFilter('All');
    setLocationFilter('All');
    setFuelFilter('All');
    setTab('all');
  };

  const hasActiveFilters =
    search.trim() !== '' ||
    makeFilter !== 'All' ||
    budgetFilter !== 'All' ||
    yearFilter !== 'All' ||
    locationFilter !== 'All' ||
    fuelFilter !== 'All' ||
    tab !== 'all';

  const filteredCars = cars.filter((car) => {
    if (tab === 'yard' && car.seller_type !== 'yard') return false;
    if (tab === 'private' && car.seller_type !== 'private') return false;
    if (makeFilter !== 'All' && car.make !== makeFilter) return false;
    if (budgetFilter !== 'All' && Number(car.price) > Number(budgetFilter)) return false;
    if (yearFilter !== 'All' && Number(car.year) < Number(yearFilter)) return false;
    if (locationFilter !== 'All' && car.location !== locationFilter) return false;
    if (fuelFilter !== 'All' && car.fuel !== fuelFilter) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        car.make?.toLowerCase().includes(q) ||
        car.model?.toLowerCase().includes(q) ||
        car.location?.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectClass =
    'w-full bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs font-medium text-zinc-900 dark:text-white focus:outline-none focus:border-gold';

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-obsidian py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        {/* Hero */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-xs font-medium text-zinc-700 dark:text-zinc-300 shadow-sm mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-gold" />
            Sikata, Bungoma County • Verified & Escrow Protected
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
            Find Your Next Car in <span className="text-gold">Bungoma</span>
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-3">
            Browse inspected yard stock or verified private-seller vehicles across Western Kenya. Click any car to view full photos, specs, and contact options.
          </p>
        </div>

        {/* Search + Dropdown Filter Panel */}
        <div className="max-w-5xl mx-auto mb-8 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search make, model, or town (e.g. Prado, Toyota, Webuye)..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-gold"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <select value={makeFilter} onChange={(e) => setMakeFilter(e.target.value)} className={selectClass}>
              <option value="All">All Makes</option>
              {['Toyota', 'Mazda', 'Subaru', 'Mercedes-Benz', 'Volkswagen', 'Isuzu', 'Nissan', 'Land Rover'].map(
                (m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                )
              )}
            </select>

            <select value={budgetFilter} onChange={(e) => setBudgetFilter(e.target.value)} className={selectClass}>
              <option value="All">Any Budget</option>
              <option value="1000000">Up to KSh 1M</option>
              <option value="2000000">Up to KSh 2M</option>
              <option value="3500000">Up to KSh 3.5M</option>
              <option value="5000000">Up to KSh 5M</option>
              <option value="8000000">Up to KSh 8M</option>
            </select>

            <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className={selectClass}>
              <option value="All">Any Year</option>
              <option value="2022">2022 & newer</option>
              <option value="2020">2020 & newer</option>
              <option value="2018">2018 & newer</option>
              <option value="2015">2015 & newer</option>
              <option value="2010">2010 & newer</option>
            </select>

            <select value={locationFilter} onChange={(e) => setLocationFilter(e.target.value)} className={selectClass}>
              <option value="All">All Locations</option>
              {['Sikata, Bungoma', 'Bungoma Town', 'Kanduyi', 'Webuye', 'Kimilili', 'Chwele'].map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>

            <select value={fuelFilter} onChange={(e) => setFuelFilter(e.target.value)} className={selectClass}>
              <option value="All">All Fuel Types</option>
              <option value="Petrol">Petrol</option>
              <option value="Diesel">Diesel</option>
              <option value="Hybrid">Hybrid</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'all', label: 'All Vehicles' },
                { id: 'yard', label: 'Yard Stock' },
                { id: 'private', label: 'Private Sellers' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    tab === item.id
                      ? 'bg-gold text-obsidian shadow-sm'
                      : 'bg-zinc-100 dark:bg-surface border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-gold/50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="text-zinc-500 dark:text-zinc-400">
                Showing <strong className="text-zinc-900 dark:text-white">{filteredCars.length}</strong> car
                {filteredCars.length === 1 ? '' : 's'}
              </span>
              {hasActiveFilters && (
                <button
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-amber-600 dark:text-gold font-semibold hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="text-center py-16 text-zinc-500 dark:text-zinc-400 text-sm">
            Loading vehicles...
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl text-zinc-500 dark:text-zinc-400 text-sm shadow-sm">
            No matching cars found. Try clearing some filters or list yours!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCars.map((car) => {
              const cover =
                car.car_photos?.find((p) => p.is_cover)?.image_url ||
                car.car_photos?.[0]?.image_url ||
                'https://placehold.co/600x400/1C1C21/F5B700?text=No+Photo';

              return (
                <div
                  key={car.id}
                  onClick={() => setDetailCar(car)}
                  className="cursor-pointer group bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-gold dark:hover:border-gold/60 hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col"
                >
                  <div className="aspect-[16/10] bg-zinc-200 dark:bg-obsidian relative overflow-hidden">
                    <img
                      src={cover}
                      alt={car.model}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span
                      className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase shadow-sm ${
                        car.seller_type === 'yard'
                          ? 'bg-gold text-obsidian'
                          : 'bg-black/75 text-white border border-white/20'
                      }`}
                    >
                      {car.seller_type === 'yard' ? 'Yard Inspected' : 'Private Seller'}
                    </span>
                    {car.car_photos?.length > 1 && (
                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-black/70 text-[10px] font-semibold text-white">
                        {car.car_photos.length} photos
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-zinc-900 dark:text-white text-base group-hover:text-gold transition-colors">
                      {car.year} {car.make} {car.model}
                    </h3>
                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {car.location}
                    </div>
                    <div className="text-amber-600 dark:text-gold font-extrabold text-xl mt-2.5">
                      KSh {Number(car.price).toLocaleString()}
                    </div>
                    <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-white/5 flex justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Gauge className="w-3.5 h-3.5" /> {Number(car.mileage).toLocaleString()} km
                      </span>
                      <span className="flex items-center gap-1">
                        <Settings2 className="w-3.5 h-3.5" /> {car.transmission}
                      </span>
                      <span className="flex items-center gap-1">
                        <Fuel className="w-3.5 h-3.5" /> {car.fuel}
                      </span>
                    </div>

                    {/* Buttons stop click propagation so they don't also trigger the card modal */}
                    <div className="mt-auto pt-4 space-y-2" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => setCheckoutCar(car)}
                        className="w-full py-2.5 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Buy Now (Escrow Protected)
                      </button>

                      {car.profiles?.phone && (
                        <div className="grid grid-cols-2 gap-2">
                          <a
                            href={`tel:${car.profiles.phone.replace(/\s+/g, '')}`}
                            className="py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-700 dark:text-blue-400 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            Call
                          </a>
                          <a
                            href={`https://wa.me/${car.profiles.phone.replace(/[^0-9]/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                          >
                            WhatsApp
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Car Details Modal */}
      {detailCar && (
        <CarDetailsModal
          car={detailCar}
          onClose={() => setDetailCar(null)}
          onBuyEscrow={(car) => {
            setDetailCar(null);
            setCheckoutCar(car);
          }}
        />
      )}

      {/* Buyer Escrow Checkout Modal */}
      {checkoutCar && (
        <EscrowCheckoutModal
          car={checkoutCar}
          onClose={() => setCheckoutCar(null)}
          onSuccess={() => {
            alert(
              'Escrow payment initiated! This car is now reserved while we coordinate inspection & handover in Sikata, Bungoma.'
            );
            setCheckoutCar(null);
            loadApprovedCars();
          }}
        />
      )}
    </div>
  );
}