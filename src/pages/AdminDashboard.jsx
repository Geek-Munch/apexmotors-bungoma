import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { CheckCircle2, XCircle, Clock, ShieldCheck, BadgeDollarSign } from 'lucide-react';

export default function AdminDashboard() {
  const [cars, setCars] = useState([]);
  const [filter, setFilter] = useState('pending_approval'); // pending_approval | approved | sold | rejected
  const [loading, setLoading] = useState(true);

  async function fetchAdminCars() {
    setLoading(true);
    const { data, error } = await supabase
      .from('cars')
      .select(`
        *,
        profiles ( full_name, phone ),
        car_photos ( image_url, is_cover )
      `)
      .order('created_at', { ascending: false });

    if (!error) setCars(data || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchAdminCars();
  }, []);

  async function updateCarStatus(carId, newStatus, askingPrice = 0, sellerId = null) {
    const { error } = await supabase
      .from('cars')
      .update({ status: newStatus })
      .eq('id', carId);

    if (error) {
      alert('Failed to update status: ' + error.message);
      return;
    }

    // If marked as sold, automatically record the 10% commission due
    if (newStatus === 'sold' && sellerId) {
      const commission = Math.round(Number(askingPrice) * 0.10);
      await supabase.from('payments').insert({
        car_id: carId,
        user_id: sellerId,
        payment_type: 'commission',
        amount: commission,
        mpesa_receipt: 'MANUAL_SETTLEMENT',
        status: 'pending',
      });
    }

    fetchAdminCars();
  }

  const filteredCars = cars.filter((c) => c.status === filter);
  const pendingCount = cars.filter((c) => c.status === 'pending_approval').length;
  const approvedCount = cars.filter((c) => c.status === 'approved').length;
  const totalCommission = cars
    .filter((c) => c.status === 'sold')
    .reduce((sum, c) => sum + Math.round(Number(c.price) * 0.10), 0);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-obsidian py-10 px-4 sm:px-6 lg:px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-amber-600 dark:text-gold text-xs font-semibold mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span>Sikata Yard Admin Panel</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-white">
              Listing Approvals & Commission
            </h1>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-amber-500 dark:text-amber-400" /> Awaiting Approval
            </div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{pendingCount}</div>
          </div>
          <div className="bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Live Listings
            </div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{approvedCount}</div>
          </div>
          <div className="bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-5 shadow-sm">
            <div className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
              <BadgeDollarSign className="w-4 h-4 text-amber-600 dark:text-gold" /> 10% Commission (Sold)
            </div>
            <div className="text-2xl font-bold text-amber-600 dark:text-gold mt-1">
              KSh {totalCommission.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'pending_approval', label: 'Pending Approval' },
            { id: 'approved', label: 'Live / Approved' },
            { id: 'sold', label: 'Sold' },
            { id: 'rejected', label: 'Rejected' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                filter === tab.id
                  ? 'bg-gold text-obsidian shadow-sm'
                  : 'bg-white dark:bg-surface border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 hover:border-gold/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Listings Queue */}
        {loading ? (
          <div className="text-center py-12 text-zinc-500 dark:text-zinc-400 text-sm">Loading listings...</div>
        ) : filteredCars.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl text-zinc-500 dark:text-zinc-400 text-sm shadow-sm">
            No listings in this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCars.map((car) => {
              const cover =
                car.car_photos?.find((p) => p.is_cover)?.image_url ||
                car.car_photos?.[0]?.image_url ||
                'https://placehold.co/600x400/1C1C21/F5B700?text=No+Photo';
              const commission = Math.round(Number(car.price) * 0.10);

              return (
                <div
                  key={car.id}
                  className="bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl overflow-hidden flex flex-col shadow-sm"
                >
                  <div className="aspect-[16/10] bg-zinc-200 dark:bg-obsidian relative">
                    <img src={cover} alt={car.model} className="w-full h-full object-cover" />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 text-[10px] font-bold uppercase text-white">
                      {car.seller_type === 'yard' ? 'Yard Stock' : 'Private Seller'}
                    </span>
                  </div>

                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white">
                      {car.year} {car.make} {car.model}
                    </h3>
                    <div className="text-amber-600 dark:text-gold font-bold text-sm mt-1">
                      KSh {Number(car.price).toLocaleString()}
                    </div>
                    <div className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-1">
                      10% Commission:{' '}
                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                        KSh {commission.toLocaleString()}
                      </span>
                    </div>

                    <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-white/5 text-xs text-zinc-600 dark:text-zinc-300 space-y-1">
                      <div>
                        Seller: <strong className="text-zinc-900 dark:text-white">{car.profiles?.full_name || 'Unknown'}</strong>
                      </div>
                      <div>
                        Phone: <strong className="text-emerald-600 dark:text-emerald-400">{car.profiles?.phone || 'N/A'}</strong>
                      </div>
                      <div>Location: {car.location}</div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-auto pt-4 flex gap-2">
                      {car.status === 'pending_approval' && (
                        <>
                          <button
                            onClick={() => updateCarStatus(car.id, 'approved')}
                            className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => updateCarStatus(car.id, 'rejected')}
                            className="flex-1 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-600 dark:text-red-400 font-bold text-xs flex items-center justify-center gap-1 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}

                      {car.status === 'approved' && (
                        <button
                          onClick={() => updateCarStatus(car.id, 'sold', car.price, car.seller_id)}
                          className="w-full py-2 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian font-bold text-xs transition-colors"
                        >
                          Mark as Sold (Log 10% Commission)
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}