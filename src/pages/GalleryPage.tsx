import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SafeImage } from '../components/common/SafeImage';

export const GalleryPage: React.FC = () => {
  const { gallery, loading } = useContent();
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const categories = [
    'All',
    'Weddings',
    'Decor & Mandap',
    'Catering & Dining',
    'Night Lighting',
    'Corporate',
    'Venues',
  ];

  const filtered =
    activeCategory === 'All'
      ? gallery
      : gallery.filter((img) => img.category === activeCategory);

  const activeItem = activeIndex !== null ? filtered[activeIndex] ?? null : null;

  const showPrev = () => {
    if (activeIndex === null || filtered.length === 0) return;
    setActiveIndex((activeIndex - 1 + filtered.length) % filtered.length);
  };

  const showNext = () => {
    if (activeIndex === null || filtered.length === 0) return;
    setActiveIndex((activeIndex + 1) % filtered.length);
  };

  return (
    <div className="pb-24 bg-[#FCFAF7] min-h-[70vh]">
      <div className="bg-[#3B0B12] text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-[#C99A3A]/40 text-center">
        <span className="text-xs font-medium text-[#DFBE72]">
          Visual Memories
        </span>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-amber-100 mt-2">
          SurziRaj Photo Gallery
        </h1>
        <p className="text-sm text-stone-300 mt-2 max-w-xl mx-auto">
          Immerse yourself in our past celebrations — grandeur, elegance, and authentic joy captured in timeless frames.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Category filters */}
        <div className="flex items-center justify-center gap-2 flex-wrap mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setActiveIndex(null);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeCategory === cat
                  ? 'bg-[#7A1020] text-white'
                  : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && gallery.length === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, idx) => (
              <div key={idx} className="h-64 rounded-xl bg-stone-200/70 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-xl p-12 text-center">
            <p className="font-serif text-lg font-bold text-stone-900">
              No photos in {activeCategory} yet
            </p>
            <p className="text-sm text-stone-500 mt-1">
              Upload new images for this category from the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className="group relative h-72 rounded-xl overflow-hidden cursor-pointer bg-stone-900 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A1020]"
              >
                <SafeImage
                  src={img.imageUrl}
                  alt={img.altText || img.title}
                  fallbackLabel={img.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 opacity-95 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-5 flex flex-col justify-end text-white">
                  <div className="flex items-center gap-2 text-xs text-amber-200">
                    <span>{img.category}</span>
                    {img.venueName && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{img.venueName}</span>
                      </>
                    )}
                  </div>
                  <p className="font-serif font-bold text-base mt-0.5 line-clamp-1">
                    {img.title}
                  </p>
                  {img.description && (
                    <p className="text-xs text-stone-200/90 mt-1 line-clamp-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {img.description}
                    </p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {activeItem && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/92"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setActiveIndex(null);
            }}
            aria-label="Close lightbox"
            className="absolute top-5 right-5 text-white/85 hover:text-white p-2 rounded-lg bg-white/10 hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrev();
                }}
                aria-label="Previous photo"
                className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 text-white/90 hover:text-white p-2.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label="Next photo"
                className="absolute right-4 sm:right-6 top-1/2 -translate-y-1/2 text-white/90 hover:text-white p-2.5 rounded-lg bg-white/10 hover:bg-white/20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            className="max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage
              src={activeItem.imageUrl}
              alt={activeItem.altText || activeItem.title}
              fallbackLabel={activeItem.title}
              className="max-w-full max-h-[75vh] object-contain rounded-lg"
            />
            <div className="mt-4 text-center text-white max-w-2xl px-4">
              <div className="flex items-center justify-center gap-2 text-xs text-amber-200 tabular-nums">
                <span>{activeItem.category}</span>
                {activeItem.venueName && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{activeItem.venueName}</span>
                  </>
                )}
                {activeItem.eventDate && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{activeItem.eventDate}</span>
                  </>
                )}
                <span aria-hidden="true">·</span>
                <span>
                  {activeIndex + 1} / {filtered.length}
                </span>
              </div>
              <h2 className="font-serif text-xl font-bold mt-1">{activeItem.title}</h2>
              {activeItem.description && (
                <p className="text-sm text-stone-300 mt-1">{activeItem.description}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
