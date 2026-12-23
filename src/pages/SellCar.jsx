import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { UploadCloud, X, Star, ShieldCheck, CheckCircle2 } from 'lucide-react';

const LISTING_FEE = 500;
const COMMISSION_RATE = 0.10; // 10% commission on sale

export default function SellCar() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Step 1: Vehicle Details
  const [form, setForm] = useState({
    make: 'Toyota',
    model: '',
    year: 2020,
    price: 2500000,
    mileage: 60000,
    transmission: 'Automatic',
    fuel: 'Petrol',
    body_type: 'SUV',
    condition: 'Locally Used',
    location: 'Sikata, Bungoma',
    description: '',
  });

  // Step 2: Photos
  const [photoFiles, setPhotoFiles] = useState([]); // { file, preview }
  const [coverIndex, setCoverIndex] = useState(0);

  // Step 3: M-Pesa phone
  const [mpesaPhone, setMpesaPhone] = useState(profile?.phone || '+254 7');

  const askingPrice = Number(form.price) || 0;
  const commissionAmount = Math.round(askingPrice * COMMISSION_RATE);
  const sellerNetPayout = Math.max(askingPrice - commissionAmount, 0);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files || []);
    const newEntries = files
      .filter((f) => f.type.startsWith('image/'))
      .map((file) => ({
        file,
        preview: URL.createObjectURL(file),
      }));
    setPhotoFiles((prev) => [...prev, ...newEntries]);
    setError('');
  };

  const removePhoto = (index) => {
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
    if (coverIndex >= photoFiles.length - 1) setCoverIndex(0);
  };

  const handleSubmitListing = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      // 1. Insert the car row with status = 'pending_approval'
      const { data: car, error: carError } = await supabase
        .from('cars')
        .insert({
          seller_id: user.id,
          seller_type: profile?.role === 'admin' ? 'yard' : 'private',
          make: form.make,
          model: form.model.trim(),
          year: Number(form.year),
          price: askingPrice,
          mileage: Number(form.mileage),
          transmission: form.transmission,
          fuel: form.fuel,
          body_type: form.body_type,
          condition: form.condition,
          location: form.location,
          description: form.description.trim(),
          status: profile?.role === 'admin' ? 'approved' : 'pending_approval',
        })
        .select()
        .single();

      if (carError) throw carError;

      // 2. Upload each photo to Supabase Storage ('car-photos' bucket)
      for (let i = 0; i < photoFiles.length; i++) {
        const { file } = photoFiles[i];
        const fileExt = file.name.split('.').pop();
        const filePath = `${user.id}/${car.id}/${Date.now()}-${i}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('car-photos')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from('car-photos')
          .getPublicUrl(filePath);

        // 3. Link photo URL in car_photos table
        const { error: photoDbError } = await supabase
          .from('car_photos')
          .insert({
            car_id: car.id,
            image_url: publicUrlData.publicUrl,
            is_cover: i === coverIndex,
          });

        if (photoDbError) throw photoDbError;
      }

      // 4. Record the KSh 500 listing fee payment (for private sellers)
      // Later in Step 10 we'll trigger the real Safaricom Daraja STK Push here!
      if (profile?.role !== 'admin') {
        const { error: payError } = await supabase.from('payments').insert({
          car_id: car.id,
          user_id: user.id,
          payment_type: 'listing_fee',
          amount: LISTING_FEE,
          mpesa_receipt: 'PENDING_STK',
          status: 'pending',
        });
        if (payError) throw payError;

const { data: { session } } = await supabase.auth.getSession();

const { data: stkData, error: stkError } = await supabase.functions.invoke('mpesa-stk-push', {
  body: {
    phone: mpesaPhone,
    amount: 500,
    carId: car.id,
  },
  headers: {
    Authorization: `Bearer ${session?.access_token}`,
  },
});

if (stkError) throw stkError;
alert('Check your phone and enter your M-Pesa PIN to complete the KSh 500 listing fee!');
      }

      navigate('/my-listings');
    } catch (err) {
      setError(err.message || 'Something went wrong uploading your car.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto bg-charcoal border border-white/10 rounded-2xl p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-2 text-gold text-xs font-semibold mb-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Sikata, Bungoma • Verified Seller Listing</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">List Your Car</h1>
        <p className="text-xs text-zinc-400 mt-1">
          Upload clear photos and submit for Admin approval.
        </p>

        {/* Progress Bar */}
        <div className="flex gap-2 mt-6 mb-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                s <= step ? 'bg-gold' : 'bg-white/10'
              }`}
            />
          ))}
        </div>
        <div className="flex justify-between text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-6">
          <span>1. Details</span>
          <span>2. Photos</span>
          <span>3. Fee & Submit</span>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
            {error}
          </div>
        )}

        {/* STEP 1: Vehicle Details */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Make</label>
                <select
                  name="make"
                  value={form.make}
                  onChange={handleChange}
                  className="w-full bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                >
                  {['Toyota', 'Mazda', 'Subaru', 'Mercedes-Benz', 'Volkswagen', 'Isuzu', 'Nissan', 'Land Rover'].map((m) => (
                    <option key={m}>{m}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Model</label>
                <input
                  name="model"
                  value={form.model}
                  onChange={handleChange}
                  placeholder="e.g. Fielder Hybrid"
                  className="w-full bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Year</label>
                <input
                  name="year"
                  type="number"
                  value={form.year}
                  onChange={handleChange}
                  className="w-full bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Asking Price (KSh)</label>
                <input
                  name="price"
                  type="number"
                  value={form.price}
                  onChange={handleChange}
                  className="w-full bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Mileage (km)</label>
                <input
                  name="mileage"
                  type="number"
                  value={form.mileage}
                  onChange={handleChange}
                  className="w-full bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-zinc-400 block mb-1">Location</label>
                <select
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  className="w-full bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
                >
                  {['Sikata, Bungoma', 'Bungoma Town', 'Kanduyi', 'Webuye', 'Kimilili', 'Chwele'].map((loc) => (
                    <option key={loc}>{loc}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs text-zinc-400 block mb-1">Description (Optional)</label>
              <textarea
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Logbook status, service history, features..."
                className="w-full bg-surface border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-gold focus:outline-none"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => {
                  if (!form.model.trim()) return setError('Please enter the car model.');
                  setError('');
                  setStep(2);
                }}
                className="px-6 py-2.5 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian font-bold text-sm"
              >
                Next: Upload Photos →
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: Real Photo Upload */}
        {step === 2 && (
          <div className="space-y-4">
            <label className="block cursor-pointer border-2 border-dashed border-white/15 hover:border-gold/60 bg-surface/60 rounded-2xl p-8 text-center transition-all">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <UploadCloud className="w-8 h-8 text-gold mx-auto mb-2" />
              <div className="text-sm font-semibold text-white">Click to upload car photos</div>
              <div className="text-xs text-zinc-400 mt-1">JPG, PNG, or WEBP • Stored securely in Supabase</div>
            </label>

            {photoFiles.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photoFiles.map((item, idx) => (
                  <div
                    key={idx}
                    className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 ${
                      idx === coverIndex ? 'border-gold' : 'border-white/10'
                    }`}
                  >
                    <img src={item.preview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/75 text-white flex items-center justify-center hover:bg-red-500"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoverIndex(idx)}
                      className={`absolute bottom-1.5 left-1.5 right-1.5 py-1 rounded-md text-[10px] font-bold uppercase flex items-center justify-center gap-1 ${
                        idx === coverIndex ? 'bg-gold text-obsidian' : 'bg-black/70 text-white'
                      }`}
                    >
                      <Star className="w-3 h-3" />
                      {idx === coverIndex ? 'Cover Photo' : 'Set Cover'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-between pt-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-2.5 rounded-xl bg-white/5 text-zinc-300 text-sm"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (photoFiles.length === 0) return setError('Please upload at least 1 photo.');
                  setError('');
                  setStep(3);
                }}
                className="px-6 py-2.5 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian font-bold text-sm"
              >
                Next: Fee & Submit →
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: KSh 500 Fee + 10% Commission Breakdown */}
        {step === 3 && (
          <div className="space-y-5">
            <div className="bg-surface border border-white/10 rounded-2xl p-5 space-y-2.5 text-sm">
              <div className="font-bold text-white mb-1">Transparent Pricing Breakdown</div>
              <div className="flex justify-between text-zinc-300">
                <span>Asking Price</span>
                <span className="font-semibold text-white">KSh {askingPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-zinc-300">
                <span>Listing Fee (Upfront M-Pesa)</span>
                <span className="font-semibold text-gold">KSh {LISTING_FEE}</span>
              </div>
              <div className="flex justify-between text-zinc-300">
                <span>10% Commission (When Sold)</span>
                <span className="font-semibold text-amber-400">- KSh {commissionAmount.toLocaleString()}</span>
              </div>
              <div className="border-t border-white/10 pt-2.5 flex justify-between text-white font-bold">
                <span>Your Estimated Net Payout</span>
                <span className="text-emerald-400">KSh {sellerNetPayout.toLocaleString()}</span>
              </div>
            </div>

            {profile?.role !== 'admin' && (
              <div className="bg-emerald-500/10 border border-emerald-500/25 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-emerald-400 font-bold text-sm flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" /> M-Pesa Listing Fee
                  </span>
                  <span className="font-bold text-white">KSh {LISTING_FEE}</span>
                </div>
                <label className="text-xs text-zinc-300 block mb-1.5">M-Pesa Phone Number</label>
                <input
                  value={mpesaPhone}
                  onChange={(e) => setMpesaPhone(e.target.value)}
                  className="w-full bg-obsidian border border-white/15 rounded-xl px-4 py-2.5 text-sm text-white focus:border-emerald-400 focus:outline-none"
                />
              </div>
            )}

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-4 py-2.5 rounded-xl bg-white/5 text-zinc-300 text-sm"
              >
                ← Back
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitListing}
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-obsidian font-bold text-sm disabled:opacity-50"
              >
                {submitting ? 'Uploading & Submitting...' : 'Submit Car for Approval'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}