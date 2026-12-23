import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import EscrowCheckoutModal from '../components/EscrowCheckoutModal';
import {
  MapPin,
  ShieldCheck,
  Search,
  Gauge,
  Fuel,
  Settings2,
  SlidersHorizontal,
  RotateCcw,
} from 'lucide-react';

export default function Home() {
  const [cars, setCars] = useState([]);
  const [tab, setTab] = useState('all'); // 'all' | 'yard' | 'private'
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Filter states
  const [makeFilter, setMakeFilter] = useState('all');
  const [budgetFilter, setBudgetFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');
  const [locationFilter, setLocationFilter] = useState('all');
  const [fuelFilter, setFuelFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState(null);

  useEffect(() => {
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

    loadApprovedCars();
  }, []);

  // Build dynamic dropdown options from live inventory
  const makes = useMemo(
    () => [...new Set(cars.map((c) => c.make).filter(Boolean))].sort(),
    [cars]
  );
  const years = useMemo(
    () => [...new Set(cars.map((c) => c.year).filter(Boolean))].sort((a, b) => b - a),
    [cars]
  );
  const locations = useMemo(
    () => [...new Set(cars.map((c) => c.location).filter(Boolean))].sort(),
    [cars]
  );
  const fuelTypes = useMemo(
    () => [...new Set(cars.map((c) => c.fuel).filter(Boolean))].sort(),
    [cars]
  );

  const activeFilterCount = [
    makeFilter !== 'all',
    budgetFilter !== 'all',
    yearFilter !== 'all',
    locationFilter !== 'all',
    fuelFilter !== 'all',
  ].filter(Boolean).length;

  const hasAnyFilter =
    activeFilterCount > 0 || search.trim() !== '' || tab !== 'all';

  const resetFilters = () => {
    setSearch('');
    setTab('all');
    setMakeFilter('all');
    setBudgetFilter('all');
    setYearFilter('all');
    setLocationFilter('all');
    setFuelFilter('all');
  };

  const filteredCars = cars.filter((car) => {
    if (tab === 'yard' && car.seller_type !== 'yard') return false;
    if (tab === 'private' && car.seller_type !== 'private') return false;

    if (makeFilter !== 'all' && car.make !== makeFilter) return false;
    if (yearFilter !== 'all' && String(car.year) !== yearFilter) return false;
    if (locationFilter !== 'all' && car.location !== locationFilter) return false;
    if (fuelFilter !== 'all' && car.fuel !== fuelFilter) return false;
    if (budgetFilter !== 'all' && Number(car.price) > Number(budgetFilter)) return false;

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

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-obsidian py-8 sm:py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        {/* Compact Hero */}
        <div className="relative text-center max-w-3xl mx-auto mb-8 pt-2 sm:pt-4">
          {/* Subtle Ambient Gold Glow */}
          <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-72 h-36 bg-gold/15 dark:bg-gold/10 blur-3xl rounded-full" />

          <div className="relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 shadow-sm mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-gold" />
            Sikata, Bungoma County • Verified & Escrow Protected
          </div>

          <h1 className="relative text-3xl sm:text-5xl font-extrabold text-zinc-900 dark:text-white tracking-tight leading-[1.12]">
            Find Your Next Car in <span className="text-gold">Bungoma</span>
          </h1>

          <p className="relative text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-3 max-w-xl mx-auto">
            120-point inspected yard stock and verified private-seller vehicles across Western Kenya.
          </p>
        </div>

        {/* Compact Search & Filter Bar */}
        <div className="max-w-4xl mx-auto mb-10 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-3 sm:p-4 shadow-sm space-y-3">
          {/* Top Row: Search + Filters Toggle */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search make, model, or town..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 text-sm text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-gold"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-colors shrink-0 ${
                showFilters || activeFilterCount > 0
                  ? 'bg-gold/15 border-gold text-amber-700 dark:text-gold'
                  : 'bg-zinc-50 dark:bg-surface border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:border-gold/50'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-gold text-obsidian text-[10px] leading-none font-extrabold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Collapsible Dropdowns */}
          {showFilters && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2.5 border-t border-zinc-100 dark:border-white/5">
              <select
                value={makeFilter}
                onChange={(e) => setMakeFilter(e.target.value)}
                className="w-full rounded-xl bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-gold"
              >
                <option value="all">All Makes</option>
                {makes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="w-full rounded-xl bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-gold"
              >
                <option value="all">Any Budget</option>
                <option value="1500000">Up to KSh 1.5M</option>
                <option value="2500000">Up to KSh 2.5M</option>
                <option value="4000000">Up to KSh 4.0M</option>
                <option value="7000000">Up to KSh 7.0M</option>
              </select>

              <select
                value={yearFilter}
                onChange={(e) => setYearFilter(e.target.value)}
                className="w-full rounded-xl bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-gold"
              >
                <option value="all">Any Year</option>
                {years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>

              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="w-full rounded-xl bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-gold"
              >
                <option value="all">All Locations</option>
                {locations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>

              <select
                value={fuelFilter}
                onChange={(e) => setFuelFilter(e.target.value)}
                className="col-span-2 sm:col-span-1 w-full rounded-xl bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-gold"
              >
                <option value="all">All Fuel Types</option>
                {fuelTypes.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Bottom Row: Segmented Tab Bar + Count & Reset */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
            <div className="inline-flex bg-zinc-100 dark:bg-obsidian p-1 rounded-xl w-full sm:w-auto">
              {[
                { id: 'all', label: 'All Vehicles' },
                { id: 'yard', label: 'Yard Stock' },
                { id: 'private', label: 'Private Sellers' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                    tab === item.id
                      ? 'bg-gold text-obsidian shadow-sm'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-zinc-500 dark:text-zinc-400">
              <span>
                Showing <strong className="text-zinc-900 dark:text-white">{filteredCars.length}</strong>{' '}
                {filteredCars.length === 1 ? 'car' : 'cars'}
              </span>
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-amber-600 dark:text-gold font-semibold hover:underline"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Inventory Grid */}
        {loading ? (
          <div className="text-center py-16 text-zinc-500 dark:text-zinc-400 text-sm">
            Loading vehicles...
          </div>
        ) : filteredCars.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl text-zinc-500 dark:text-zinc-400 text-sm shadow-sm">
            No matching cars found. Try clearing your filters or list yours!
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
                  className="group bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl overflow-hidden hover:border-gold dark:hover:border-gold/60 hover:-translate-y-1 transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col"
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
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-bold text-zinc-900 dark:text-white text-base">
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

                    <div className="mt-auto pt-4 space-y-2">
                      <button
                        onClick={() => setSelectedCar(car)}
                        className="w-full py-2.5 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian font-bold text-xs transition-colors"
                      >
                        Buy Now (Escrow Protected)
                      </button>

                      {car.profiles?.phone && (
                        <a
                          href={`https://wa.me/${car.profiles.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="block w-full text-center py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 font-bold text-xs transition-colors"
                        >
                          WhatsApp Seller
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedCar && (
        <EscrowCheckoutModal
          car={selectedCar}
          onClose={() => setSelectedCar(null)}
          onSuccess={() => {
            alert(
              'Escrow payment initiated! Car is now reserved while we coordinate inspection in Sikata, Bungoma.'
            );
            setSelectedCar(null);
            window.location.reload();
          }}
        />
      )}
    </div>
  );
}