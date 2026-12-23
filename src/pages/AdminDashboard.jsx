import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import {
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  BadgeDollarSign,
  Lock,
  ChevronRight,
} from 'lucide-react';

export default function AdminDashboard() {
  const [cars, setCars] = useState([]);
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('pending_approval'); // pending_approval | approved | escrow | sold | rejected
  const [loading, setLoading] = useState(true);

  async function fetchAdminData() {
    setLoading(true);
    const [carsRes, ordersRes] = await Promise.all([
      supabase
        .from('cars')
        .select(`
          *,
          profiles ( full_name, phone ),
          car_photos ( image_url, is_cover )
        `)
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select(`
          *,
          cars ( year, make, model, price, status )
        `)
        .order('created_at', { ascending: false }),
    ]);

    if (!carsRes.error) setCars(carsRes.data || []);
    if (!ordersRes.error) setOrders(ordersRes.data || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchAdminData();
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

    fetchAdminData();
  }

  async function releaseEscrow(order) {
    const confirmed = window.confirm(
      `Confirm car & logbook handover? This will release KSh ${Number(
        order.seller_payout
      ).toLocaleString()} (90%) to the seller and secure your 10% commission (KSh ${Number(
        order.commission_amount
      ).toLocaleString()}).`
    );
    if (!confirmed) return;

    const { error: orderErr } = await supabase
      .from('orders')
      .update({
        escrow_status: 'released_to_seller',
        released_at: new Date().toISOString(),
      })
      .eq('id', order.id);

    if (orderErr) {
      alert('Failed to release escrow: ' + orderErr.message);
      return;
    }

    await supabase.from('cars').update({ status: 'sold' }).eq('id', order.car_id);

    await supabase.from('payments').insert({
      car_id: order.car_id,
      user_id: order.seller_id,
      payment_type: 'commission',
      amount: order.commission_amount,
      mpesa_receipt: order.mpesa_receipt || 'ESCROW_COMMISSION',
      status: 'completed',
    });

    alert(
      `Escrow released! Seller payout: KSh ${Number(
        order.seller_payout
      ).toLocaleString()}. Your 10% commission (KSh ${Number(
        order.commission_amount
      ).toLocaleString()}) is secured!`
    );
    fetchAdminData();
  }

  const filteredCars = cars.filter((c) => c.status === filter);
  const pendingCars = cars.filter((c) => c.status === 'pending_approval');
  const approvedCars = cars.filter((c) => c.status === 'approved');
  const soldCars = cars.filter((c) => c.status === 'sold');
  const heldEscrowOrders = orders.filter((o) => o.escrow_status === 'held_in_escrow');

  // Detailed metrics for the expandable card summary strip
  const pendingTotalValue = pendingCars.reduce((sum, c) => sum + Number(c.price), 0);
  const liveYardCount = approvedCars.filter((c) => c.seller_type === 'yard').length;
  const livePrivateCount = approvedCars.filter((c) => c.seller_type === 'private').length;
  const liveTotalValue = approvedCars.reduce((sum, c) => sum + Number(c.price), 0);

  const totalEscrowHeld = heldEscrowOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
  const escrowCommissionExpected = heldEscrowOrders.reduce(
    (sum, o) => sum + Number(o.commission_amount),
    0
  );
  const escrowPayoutPending = heldEscrowOrders.reduce(
    (sum, o) => sum + Number(o.seller_payout),
    0
  );

  const totalSoldRevenue = soldCars.reduce((sum, c) => sum + Number(c.price), 0);
  const totalCommission = soldCars.reduce((sum, c) => sum + Math.round(Number(c.price) * 0.10), 0);

  const statCards = [
    {
      id: 'pending_approval',
      label: 'Awaiting Approval',
      value: pendingCars.length,
      icon: Clock,
      iconClass: 'text-amber-500 dark:text-amber-400',
      valueClass: 'text-zinc-900 dark:text-white',
      ringClass: 'border-amber-500 ring-1 ring-amber-500/40',
      hint: 'Click to review queue',
    },
    {
      id: 'approved',
      label: 'Live Listings',
      value: approvedCars.length,
      icon: CheckCircle2,
      iconClass: 'text-emerald-600 dark:text-emerald-400',
      valueClass: 'text-zinc-900 dark:text-white',
      ringClass: 'border-emerald-500 ring-1 ring-emerald-500/40',
      hint: 'Click for stock breakdown',
    },
    {
      id: 'escrow',
      label: 'Held in Escrow',
      value: heldEscrowOrders.length,
      icon: Lock,
      iconClass: 'text-blue-500 dark:text-blue-400',
      valueClass: 'text-zinc-900 dark:text-white',
      ringClass: 'border-blue-500 ring-1 ring-blue-500/40',
      hint: 'Click for held funds',
    },
    {
      id: 'sold',
      label: '10% Commission (Sold)',
      value: `KSh ${totalCommission.toLocaleString()}`,
      icon: BadgeDollarSign,
      iconClass: 'text-amber-600 dark:text-gold',
      valueClass: 'text-amber-600 dark:text-gold',
      ringClass: 'border-gold ring-1 ring-gold/40',
      hint: 'Click for sales summary',
    },
  ];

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
              Listing Approvals & Escrow
            </h1>
          </div>
        </div>

        {/* Clickable Summary Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          {statCards.map((card) => {
            const Icon = card.icon;
            const isActive = filter === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setFilter(card.id)}
                className={`text-left bg-white dark:bg-charcoal border rounded-2xl p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] ${
                  isActive
                    ? card.ringClass
                    : 'border-zinc-200 dark:border-white/10 hover:border-gold/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                    <Icon className={`w-4 h-4 ${card.iconClass}`} />
                    {card.label}
                  </span>
                  <ChevronRight
                    className={`w-4 h-4 transition-transform ${
                      isActive ? 'rotate-90 text-gold' : 'text-zinc-400'
                    }`}
                  />
                </div>
                <div className={`text-2xl font-bold mt-2 ${card.valueClass}`}>{card.value}</div>
                <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1">{card.hint}</div>
              </button>
            );
          })}
        </div>

        {/* Dynamic Detail Summary Panel for Active Card */}
        {!loading && (
          <div className="mb-8 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-4 sm:p-5 shadow-sm">
            {filter === 'pending_approval' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Pending Submissions</span>
                  <strong className="text-base text-zinc-900 dark:text-white">
                    {pendingCars.length} vehicle{pendingCars.length === 1 ? '' : 's'}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Total Value Awaiting Review</span>
                  <strong className="text-base text-amber-600 dark:text-amber-400">
                    KSh {pendingTotalValue.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Action Needed</span>
                  <strong className="text-base text-zinc-900 dark:text-white">
                    {pendingCars.length > 0 ? 'Verify logbook & approve' : 'Queue is all clear'}
                  </strong>
                </div>
              </div>
            )}

            {filter === 'approved' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Yard Stock vs Private</span>
                  <strong className="text-base text-zinc-900 dark:text-white">
                    {liveYardCount} Yard • {livePrivateCount} Private
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Total Live Inventory Value</span>
                  <strong className="text-base text-emerald-600 dark:text-emerald-400">
                    KSh {liveTotalValue.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Potential 10% Commission</span>
                  <strong className="text-base text-amber-600 dark:text-gold">
                    KSh {Math.round(liveTotalValue * 0.10).toLocaleString()}
                  </strong>
                </div>
              </div>
            )}

            {filter === 'escrow' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Total Held in Escrow</span>
                  <strong className="text-base text-blue-600 dark:text-blue-400">
                    KSh {totalEscrowHeld.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Expected 10% Commission</span>
                  <strong className="text-base text-amber-600 dark:text-gold">
                    KSh {escrowCommissionExpected.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Pending 90% Seller Payouts</span>
                  <strong className="text-base text-emerald-600 dark:text-emerald-400">
                    KSh {escrowPayoutPending.toLocaleString()}
                  </strong>
                </div>
              </div>
            )}

            {filter === 'sold' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Vehicles Sold</span>
                  <strong className="text-base text-zinc-900 dark:text-white">
                    {soldCars.length} completed sale{soldCars.length === 1 ? '' : 's'}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Gross Sales Volume</span>
                  <strong className="text-base text-zinc-900 dark:text-white">
                    KSh {totalSoldRevenue.toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span className="text-zinc-500 dark:text-zinc-400 block">Net 10% Commission Earned</span>
                  <strong className="text-base text-amber-600 dark:text-gold">
                    KSh {totalCommission.toLocaleString()}
                  </strong>
                </div>
              </div>
            )}

            {filter === 'rejected' && (
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                Showing <strong className="text-zinc-900 dark:text-white">{filteredCars.length}</strong> rejected submission{filteredCars.length === 1 ? '' : 's'}.
              </div>
            )}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { id: 'pending_approval', label: 'Pending Approval' },
            { id: 'approved', label: 'Live / Approved' },
            { id: 'escrow', label: `Escrow Orders (${heldEscrowOrders.length})` },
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

        {/* Escrow Orders View */}
        {loading ? (
          <div className="text-center py-12 text-zinc-500 dark:text-zinc-400 text-sm">
            Loading...
          </div>
        ) : filter === 'escrow' ? (
          orders.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl text-zinc-500 dark:text-zinc-400 text-sm shadow-sm">
              No escrow orders yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-5 shadow-sm flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-zinc-900 dark:text-white text-base">
                        {order.cars
                          ? `${order.cars.year} ${order.cars.make} ${order.cars.model}`
                          : 'Vehicle Order'}
                      </h3>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        Buyer:{' '}
                        <strong className="text-zinc-800 dark:text-zinc-200">
                          {order.buyer_name}
                        </strong>{' '}
                        ({order.buyer_phone})
                      </p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                        order.escrow_status === 'held_in_escrow'
                          ? 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/30'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      {order.escrow_status.replaceAll('_', ' ')}
                    </span>
                  </div>

                  <div className="bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl p-3.5 text-xs space-y-1.5">
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                      <span>Total Held</span>
                      <span className="font-bold text-zinc-900 dark:text-white">
                        KSh {Number(order.total_amount).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                      <span>Admin 10% Commission</span>
                      <span className="font-bold text-amber-600 dark:text-gold">
                        KSh {Number(order.commission_amount).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between text-zinc-600 dark:text-zinc-300">
                      <span>Seller 90% Payout</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">
                        KSh {Number(order.seller_payout).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {order.escrow_status === 'held_in_escrow' && (
                    <button
                      onClick={() => releaseEscrow(order)}
                      className="mt-1 w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian font-bold text-xs transition-colors"
                    >
                      Confirm Handover & Release 90%
                    </button>
                  )}
                </div>
              ))}
            </div>
          )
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
                        Seller:{' '}
                        <strong className="text-zinc-900 dark:text-white">
                          {car.profiles?.full_name || 'Unknown'}
                        </strong>
                      </div>
                      <div>
                        Phone:{' '}
                        <strong className="text-emerald-600 dark:text-emerald-400">
                          {car.profiles?.phone || 'N/A'}
                        </strong>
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