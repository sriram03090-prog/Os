import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Image as ImageIcon,
  Info,
  X,
} from 'lucide-react';
import { useOS } from '../../context/OSContext';
import { AppShell } from './AppShell';

type AlbumFilter = 'All' | 'Editorial' | 'Wallpapers' | 'Favorites';

export const GalleryApp: React.FC = () => {
  const { state, togglePhotoFavorite, setWallpaperFromUrl } = useOS();
  const [filter, setFilter] = useState<AlbumFilter>('All');
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [appliedWallpaperId, setAppliedWallpaperId] = useState<string | null>(null);

  const photos = useMemo(() => {
    return state.gallery.filter((p) => {
      if (filter === 'All') return true;
      if (filter === 'Favorites') return p.favorite;
      return p.album === filter;
    });
  }, [state.gallery, filter]);

  const activeIndex = photos.findIndex((p) => p.id === activePhotoId);
  const activePhoto = activeIndex >= 0 ? photos[activeIndex] : null;

  const stepPhoto = (delta: number) => {
    if (photos.length === 0 || activeIndex < 0) return;
    const nextIdx = (activeIndex + delta + photos.length) % photos.length;
    setActivePhotoId(photos[nextIdx].id);
  };

  const handleSetWallpaper = (id: string, src: string, title: string) => {
    setWallpaperFromUrl(src, title);
    setAppliedWallpaperId(id);
    window.setTimeout(() => setAppliedWallpaperId(null), 2000);
  };

  return (
    <AppShell
      title="Gallery"
      subtitle={`${photos.length} photo${photos.length === 1 ? '' : 's'} · Set any photo as wallpaper`}
    >
      <div className="flex-1 min-h-0 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 flex flex-col gap-5 overflow-y-auto nova-scroll">
        {/* Album Filter Tabs */}
        <div
          role="tablist"
          aria-label="Gallery albums"
          className="flex items-center gap-1.5 overflow-x-auto pb-1 shrink-0"
        >
          {(['All', 'Editorial', 'Wallpapers', 'Favorites'] as AlbumFilter[]).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={filter === tab}
              onClick={() => setFilter(tab)}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-[var(--nova-accent)] text-white'
                  : 'bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Photo Grid */}
        {photos.length === 0 ? (
          <div className="py-16 text-center rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 text-sm text-slate-500">
            No photos in this album yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 pb-6">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative rounded-2xl overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => setActivePhotoId(photo.id)}
                  aria-label={`View ${photo.title}`}
                  className="block w-full aspect-[4/3] overflow-hidden bg-slate-200 dark:bg-slate-800"
                >
                  <img
                    src={photo.src}
                    alt={photo.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </button>
                <div className="p-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{photo.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {photo.album} · {photo.dateTaken}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePhotoFavorite(photo.id)}
                    aria-pressed={photo.favorite}
                    aria-label={
                      photo.favorite
                        ? `Remove ${photo.title} from favorites`
                        : `Favorite ${photo.title}`
                    }
                    className="min-h-[38px] min-w-[38px] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center shrink-0"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        photo.favorite
                          ? 'fill-rose-500 text-rose-500'
                          : 'text-slate-400'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          role="dialog"
          aria-label={`Photo viewer: ${activePhoto.title}`}
          className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl text-white flex flex-col"
        >
          <div className="h-14 px-4 sm:px-6 flex items-center justify-between gap-3 border-b border-white/10">
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold truncate">
                {activePhoto.title}
              </div>
              <div className="text-xs text-slate-400 truncate">
                {activePhoto.location} · {activePhoto.dateTaken}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  handleSetWallpaper(activePhoto.id, activePhoto.src, activePhoto.title)
                }
                className="min-h-[40px] px-3.5 rounded-xl bg-[var(--nova-accent)] hover:bg-[var(--nova-accent-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                {appliedWallpaperId === activePhoto.id ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Wallpaper Set</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-4 h-4" aria-hidden="true" />
                    <span>Set Wallpaper</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowInfo((v) => !v)}
                aria-label="Toggle photo details"
                aria-expanded={showInfo}
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <Info className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setActivePhotoId(null)}
                aria-label="Close photo viewer"
                className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex-1 relative flex items-center justify-center p-4 sm:p-8 min-h-0">
            <button
              type="button"
              onClick={() => stepPhoto(-1)}
              aria-label="Previous photo"
              className="absolute left-3 sm:left-6 min-h-[48px] min-w-[48px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <ChevronLeft className="w-6 h-6" aria-hidden="true" />
            </button>

            <img
              src={activePhoto.src}
              alt={activePhoto.title}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-full rounded-2xl object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={() => stepPhoto(1)}
              aria-label="Next photo"
              className="absolute right-3 sm:right-6 min-h-[48px] min-w-[48px] rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            >
              <ChevronRight className="w-6 h-6" aria-hidden="true" />
            </button>
          </div>

          {showInfo && (
            <div className="px-6 py-4 border-t border-white/10 bg-slate-900/90 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-300">
              <span>Camera: {activePhoto.camera}</span>
              <span className="font-mono-num">Resolution: {activePhoto.dimensions}</span>
              <span>Album: {activePhoto.album}</span>
            </div>
          )}
        </div>
      )}
    </AppShell>
  );
};
