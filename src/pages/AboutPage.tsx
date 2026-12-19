import React from 'react';
import { Award, Users, ShieldCheck, Heart, Clock, Sparkles } from 'lucide-react';

interface AboutPageProps {
  onNavigate: (tab: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="pb-24 bg-[#FCFAF7]">
      {/* Hero */}
      <div className="bg-[#3B0B12] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40 text-center">
        <span className="text-[11px] uppercase tracking-widest text-[#C99A3A] font-bold">
          Our Heritage &amp; Vision
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-extrabold text-amber-100 mt-1">
          The SurziRaj Legacy
        </h1>
        <p className="text-xs sm:text-sm text-stone-300 mt-3 max-w-xl mx-auto leading-relaxed">
          Crafting extraordinary celebrations for over two decades with royal architectural elegance, gourmet culinary artistry, and heartfelt hospitality.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-16">
        {/* Story Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4 text-xs sm:text-sm text-stone-700 leading-relaxed">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#7A1020]">
              Built with Passion for Royal Hospitality
            </h2>
            <p>
              Founded in 2004, SurziRaj was envisioned as a sanctuary where familial bonds are celebrated with regality and uncompromised perfection. We recognized that weddings and life milestones are sacred milestones requiring impeccable execution.
            </p>
            <p>
              Today, SurziRaj encompasses four distinct grand properties, including our flagship 1,200-guest Royal Grand Hall, the scenic Emerald Lawn with centuries-old trees, and modern rooftop lounges overlooking scenic horizons.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('venues')}
                className="bg-[#7A1020] text-white font-bold px-6 py-3 rounded-xl text-xs shadow-md"
              >
                Explore Our Venues
              </button>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80"
              alt="SurziRaj Architecture"
              className="w-full h-80 sm:h-96 object-cover rounded-3xl shadow-xl border-4 border-white"
            />
            <div className="absolute -bottom-5 -left-5 bg-[#3B0B12] text-amber-200 p-5 rounded-2xl shadow-lg border border-[#C99A3A]">
              <span className="font-serif text-3xl font-bold block">15,000+</span>
              <span className="text-[10px] uppercase tracking-wider font-semibold">Events Celebrated</span>
            </div>
          </div>
        </div>

        {/* Core Values */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-2">
            <Award className="w-8 h-8 text-[#C99A3A] mx-auto" />
            <h3 className="font-serif font-bold text-base text-stone-900">Five-Star Precision</h3>
            <p className="text-xs text-stone-500">
              Every flower arrangement, sound frequency, and banquet platter follows strict quality benchmarks.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-2">
            <Heart className="w-8 h-8 text-[#C99A3A] mx-auto" />
            <h3 className="font-serif font-bold text-base text-stone-900">Atithi Devo Bhava</h3>
            <p className="text-xs text-stone-500">
              Treating your guests as our personal family with courteous service and warm welcoming smiles.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs space-y-2">
            <ShieldCheck className="w-8 h-8 text-[#C99A3A] mx-auto" />
            <h3 className="font-serif font-bold text-base text-stone-900">Transparent Trust</h3>
            <p className="text-xs text-stone-500">
              Clear itemized pricing, advance payment security, free reschedule flexibility, and zero hidden levies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
