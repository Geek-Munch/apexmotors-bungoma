import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { Plus } from 'lucide-react';

export default function MyListings() {
  const { user } = useAuth();
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function loadMyCars() {
      setLoading(true);
      const { data } = await supabase
        .from('cars')
        .select('*, car_photos ( image_url, is_cover )')
        .eq('seller_id', user.id)
        .order('created_at', { ascending: false });

      setCars(data || []);
      setLoading(false);
    }
    loadMyCars();
  }, [user]);

  const statusBadge = (status) => {
    const styles = {
      pending_approval: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      approved: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      sold: 'bg-gold/20 text-gold border-gold/30',
      rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    };
    return (
      <span
        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${
          styles[status] || 'bg-white/10 text-zinc-300 border-white/15'
        }`}
      >
        {status.replace('_', ' ')}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-obsidian py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">My Listings</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Track your submitted vehicles and Admin approval status.
            </p>
          </div>
          <Link
            to="/sell"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gold hover:bg-yellow-400 text-obsidian text-xs font-bold"
          >
            <Plus className="w-4 h-4" /> List Another Car
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-12 text-zinc-400 text-sm">Loading your listings...</div>
        ) : cars.length === 0 ? (
          <div className="text-center py-12 bg-charcoal border border-white/10 rounded-2xl text-zinc-400 text-sm">
            You haven&apos;t listed any cars yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {cars.map((car) => {
              const cover =
                car.car_photos?.find((p) => p.is_cover)?.image_url ||
                car.car_photos?.[0]?.image_url ||
                'https://placehold.co/600x400/1C1C21/F5B700?text=No+Photo';

              return (
                <div
                  key={car.id}
                  className="bg-charcoal border border-white/10 rounded-2xl overflow-hidden"
                >
                  <div className="aspect-[16/10] bg-obsidian">
                    <img src={cover} alt={car.model} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-bold text-white text-sm">
                        {car.year} {car.make} {car.model}
                      </h3>
                      {statusBadge(car.status)}
                    </div>
                    <div className="text-gold font-bold text-sm">
                      KSh {Number(car.price).toLocaleString()}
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