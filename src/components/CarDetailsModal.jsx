import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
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
  Star,
  Send,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

export default function CarDetailsModal({ car, onClose, onBuyEscrow }) {
  const { user, profile } = useAuth();
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [activeSection, setActiveSection] = useState('overview'); // 'overview' | 'specs' | 'reviews'

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewerName, setReviewerName] = useState(profile?.full_name || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  if (!car) return null;

  const photos =
    car.car_photos && car.car_photos.length > 0
      ? car.car_photos.map((p) => p.image_url)
      : ['https://placehold.co/960x580/1C1C21/F5B700?text=No+Photo'];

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

  async function fetchReviews() {
    setLoadingReviews(true);
    const { data, error } = await supabase
      .from('car_reviews')
      .select('*')
      .eq('car_id', car.id)
      .order('created_at', { ascending: false });

    if (!error) setReviews(data || []);
    setLoadingReviews(false);
  }

  useEffect(() => {
    setActivePhotoIndex(0);
    setActiveSection('overview');
    fetchReviews();
  }, [car.id]);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviews.length).toFixed(1)
      : null;

  const handlePrevPhoto = () => {
    setActivePhotoIndex((prev) => (prev === 0 ? photos.length - 1 : prev - 1));
  };

  const handleNextPhoto = () => {
    setActivePhotoIndex((prev) => (prev === photos.length - 1 ? 0 : prev + 1));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError('');

    const cleanName = reviewerName.trim();
    const cleanComment = comment.trim();
    if (!cleanName || cleanName.length < 2) {
      return setReviewError('Please enter your name.');
    }
    if (!cleanComment || cleanComment.length < 5) {
      return setReviewError('Please write a short review (at least 5 characters).');
    }

    setSubmittingReview(true);
    const { error } = await supabase.from('car_reviews').insert({
      car_id: car.id,
      reviewer_name: cleanName,
      rating,
      comment: cleanComment,
    });

    if (error) {
      setReviewError(error.message || 'Could not submit review.');
    } else {
      setComment('');
      setRating(5);
      if (!user) setReviewerName('');
      await fetchReviews();
    }
    setSubmittingReview(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl max-h-[93vh] overflow-y-auto bg-white dark:bg-charcoal border border-zinc-200 dark:border-white/10 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-white/95 dark:bg-charcoal/95 backdrop-blur-md border-b border-zinc-200 dark:border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`shrink-0 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                car.seller_type === 'yard'
                  ? 'bg-gold text-obsidian'
                  : 'bg-zinc-900 text-white dark:bg-white/10 dark:text-zinc-200'
              }`}
            >
              {car.seller_type === 'yard' ? 'Yard Inspected' : 'Private Seller'}
            </span>
            <h2 className="text-sm sm:text-base font-extrabold text-zinc-900 dark:text-white truncate">
              {car.year} {car.make} {car.model}
            </h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close car details"
            className="shrink-0 w-8 h-8 rounded-full bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/20 text-zinc-700 dark:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-6 space-y-6">
          {/* Hero Grid: Gallery Left, Price & Contact Card Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Gallery (7 cols) */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-zinc-200 dark:bg-obsidian border border-zinc-200 dark:border-white/10 group">
                <img
                  src={photos[activePhotoIndex]}
                  alt={`${car.make} ${car.model}`}
                  className="w-full h-full object-cover"
                />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevPhoto}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextPhoto}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/65 hover:bg-black text-white flex items-center justify-center transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
                <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/75 text-[11px] font-semibold text-white">
                  {activePhotoIndex + 1} / {photos.length}
                </span>
              </div>

              {/* Thumbnails */}
              {photos.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {photos.map((url, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePhotoIndex(idx)}
                      className={`shrink-0 w-20 h-14 rounded-xl overflow-hidden border-2 transition-all ${
                        idx === activePhotoIndex
                          ? 'border-gold opacity-100'
                          : 'border-transparent opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Sticky Summary & CTA Card (5 cols) */}
            <div className="lg:col-span-5 bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl p-5 flex flex-col">
              <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-gold" />
                  {car.location}
                </span>
                {avgRating && (
                  <span className="inline-flex items-center gap-1 font-bold text-amber-600 dark:text-gold">
                    <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                    {avgRating} ({reviews.length})
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white mt-1.5">
                {car.year} {car.make} {car.model}
              </h1>

              <div className="text-3xl font-extrabold text-amber-600 dark:text-gold mt-2">
                KSh {Number(car.price).toLocaleString()}
              </div>

              {/* Quick 3-stat strip */}
              <div className="grid grid-cols-3 gap-2 my-4">
                <div className="bg-white dark:bg-obsidian/70 border border-zinc-200 dark:border-white/10 rounded-xl p-2.5 text-center">
                  <div className="text-[10px] uppercase text-zinc-500 dark:text-zinc-400">Mileage</div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5">
                    {Number(car.mileage).toLocaleString()} km
                  </div>
                </div>
                <div className="bg-white dark:bg-obsidian/70 border border-zinc-200 dark:border-white/10 rounded-xl p-2.5 text-center">
                  <div className="text-[10px] uppercase text-zinc-500 dark:text-zinc-400">Gearbox</div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5">
                    {car.transmission}
                  </div>
                </div>
                <div className="bg-white dark:bg-obsidian/70 border border-zinc-200 dark:border-white/10 rounded-xl p-2.5 text-center">
                  <div className="text-[10px] uppercase text-zinc-500 dark:text-zinc-400">Fuel</div>
                  <div className="text-xs font-bold text-zinc-900 dark:text-white mt-0.5">
                    {car.fuel}
                  </div>
                </div>
              </div>

              {/* Seller Verification */}
              <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300 bg-white dark:bg-obsidian/60 border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  Listed by{' '}
                  <strong className="text-zinc-900 dark:text-white">
                    {car.profiles?.full_name || 'Verified Seller'}
                  </strong>
                </span>
              </div>

              {/* Actions */}
              <div className="mt-auto pt-4 space-y-2.5">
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

          {/* Section Tabs: Overview | Specs | Reviews */}
          <div className="border-b border-zinc-200 dark:border-white/10 flex gap-6 text-xs sm:text-sm font-bold">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'specs', label: 'Specifications' },
              { id: 'reviews', label: `Buyer Reviews (${reviews.length})` },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveSection(t.id)}
                className={`pb-3 border-b-2 transition-colors whitespace-nowrap ${
                  activeSection === t.id
                    ? 'border-gold text-amber-600 dark:text-gold'
                    : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeSection === 'overview' && (
            <div className="space-y-4">
              <div className="bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-2">
                  Seller Notes, Performance & Interior
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                  {car.description?.trim()
                    ? car.description
                    : 'Well-maintained vehicle available for viewing, road test, and full inspection at our Sikata, Bungoma yard. Reach out via Call or WhatsApp to confirm service history, interior features, and logbook verification.'}
                </p>
              </div>
            </div>
          )}

          {activeSection === 'specs' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {specs.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl p-4"
                >
                  <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    <Icon className="w-3.5 h-3.5 text-gold" />
                    {label}
                  </div>
                  <div className="text-sm font-bold text-zinc-900 dark:text-white mt-1">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeSection === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Review Form */}
              <form
                onSubmit={handleReviewSubmit}
                className="lg:col-span-5 bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl p-5 space-y-3 h-fit"
              >
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                  Drop a Review
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Inspected this car or dealt with the seller? Share your honest feedback.
                </p>

                {/* Star Rating Selector */}
                <div className="flex items-center gap-1 pt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-0.5 transition-transform hover:scale-110"
                      aria-label={`Rate ${star} stars`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating
                            ? 'fill-gold text-gold'
                            : 'text-zinc-300 dark:text-zinc-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    {rating} / 5
                  </span>
                </div>

                {reviewError && (
                  <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs">
                    {reviewError}
                  </div>
                )}

                <input
                  type="text"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Your name (e.g. Brian Wekesa)"
                  className="w-full bg-white dark:bg-obsidian border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-gold focus:outline-none"
                />

                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your thoughts on the car condition, price, or seller..."
                  className="w-full bg-white dark:bg-obsidian border border-zinc-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white focus:border-gold focus:outline-none"
                />

                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full py-2.5 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian font-bold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submittingReview ? 'Posting...' : 'Post Review'}
                </button>
              </form>

              {/* Reviews List */}
              <div className="lg:col-span-7 space-y-3">
                {loadingReviews ? (
                  <div className="text-center py-8 text-xs text-zinc-500 dark:text-zinc-400">
                    Loading reviews...
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="text-center py-10 bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl text-xs text-zinc-500 dark:text-zinc-400">
                    No reviews yet for this car. Be the first to drop one!
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="bg-zinc-50 dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <strong className="text-sm text-zinc-900 dark:text-white">
                          {rev.reviewer_name}
                        </strong>
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating
                                  ? 'fill-gold text-gold'
                                  : 'text-zinc-300 dark:text-zinc-600'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {rev.comment}
                      </p>
                      <div className="text-[10px] text-zinc-400 mt-2">
                        {new Date(rev.created_at).toLocaleDateString('en-KE', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}