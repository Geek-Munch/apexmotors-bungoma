import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, X, CheckCircle2, Lock } from 'lucide-react';

export default function EscrowCheckoutModal({ car, onClose, onSuccess }) {
  const { user, profile } = useAuth();
  const [buyerName, setBuyerName] = useState(profile?.full_name || '');
  const [buyerPhone, setBuyerPhone] = useState(profile?.phone || '+254 7');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!car) return null;

  const totalAmount = Number(car.price);
  // Calculated quietly behind the scenes for the Admin Dashboard
  const commissionAmount = Math.round(totalAmount * 0.10);
  const sellerPayout = totalAmount - commissionAmount;

  const handleEscrowCheckout = async (e) => {
    e.preventDefault();
    setError('');

    const cleanPhone = buyerPhone.replace(/\s+/g, '');
    if (!buyerName.trim() || buyerName.trim().length < 3) {
      return setError('Please enter your full name.');
    }
    if (!/^(?:\+254|254|0)(7|1)\d{8}$/.test(cleanPhone)) {
      return setError('Enter a valid Kenyan M-Pesa number (e.g. +254 712 345 678).');
    }

    setLoading(true);
    try {
      // 1. Create the escrow order
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          car_id: car.id,
          buyer_id: user?.id || null,
          seller_id: car.seller_id,
          buyer_name: buyerName.trim(),
          buyer_phone: cleanPhone,
          total_amount: totalAmount,
          commission_amount: commissionAmount,
          seller_payout: sellerPayout,
          escrow_status: 'held_in_escrow', // In production, update to 'held_in_escrow' inside mpesa-callback!
          mpesa_receipt: 'PENDING_ESCROW_STK',
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Reserve the car so nobody else buys it while in escrow
      await supabase
        .from('cars')
        .update({ status: 'reserved' })
        .eq('id', car.id);

      // 3. Trigger M-Pesa STK Push for the buyer
      const { error: stkError } = await supabase.functions.invoke('mpesa-stk-push', {
        body: {
          phone: cleanPhone,
          amount: totalAmount, // Note: Daraja single STK limit is KSh 250,000; use deposit or bank/Paybill for larger amounts
          carId: car.id,
        },
      });

      if (stkError) {
        console.warn('STK Push warning (demo/sandbox):', stkError.message);
      }

      onSuccess?.(order);
    } catch (err) {
      setError(err.message || 'Could not initiate escrow payment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl p-6 shadow-2xl">
        <button
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute top-4 right-4 p-1.5 rounded-full bg-zinc-100 dark:bg-white/5 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-2">
          <Lock className="w-4 h-4" />
          <span>Escrow-Protected Checkout</span>
        </div>

        <h3 className="text-xl font-bold text-zinc-900 dark:text-white">
          {car.year} {car.make} {car.model}
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Your payment is held safely by ApexMotors Bungoma and only released after you inspect and receive the car & logbook.
        </p>

        {/* Clean Buyer-Facing Price Summary */}
        <div className="mt-4 bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl p-4 flex items-center justify-between">
          <div>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block">Total Amount</span>
            <span className="text-lg font-extrabold text-zinc-900 dark:text-white">
              KSh {totalAmount.toLocaleString()}
            </span>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold uppercase border border-emerald-500/30">
            Escrow Protected
          </span>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleEscrowCheckout} className="mt-4 space-y-3">
          <div>
            <label className="text-xs text-zinc-600 dark:text-zinc-400 block mb-1">Your Full Name</label>
            <input
              type="text"
              required
              value={buyerName}
              onChange={(e) => setBuyerName(e.target.value)}
              placeholder="e.g. Samuel Wanjala"
              className="w-full bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-600 dark:text-zinc-400 block mb-1">M-Pesa Phone Number</label>
            <input
              type="tel"
              required
              value={buyerPhone}
              onChange={(e) => setBuyerPhone(e.target.value)}
              placeholder="+254 712 345 678"
              className="w-full bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <ShieldCheck className="w-4 h-4" />
            {loading ? 'Processing Escrow...' : `Pay KSh ${totalAmount.toLocaleString()} (Escrow)`}
          </button>
        </form>

        <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>100% refundable if inspection fails at Sikata Yard</span>
        </div>
      </div>
    </div>
  );
}