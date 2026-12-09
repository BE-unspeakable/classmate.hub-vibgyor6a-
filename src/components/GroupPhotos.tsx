import React, { useState, useEffect } from 'react';
import {
  Camera,
  Download,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
  Users,
  Sparkles
} from 'lucide-react';

interface GroupPhotoItem {
  id: string;
  title: string;
  caption: string;
  src: string;
  filename: string;
}

const BASE_URL = import.meta.env.BASE_URL || '/';

const GROUP_PHOTOS: GroupPhotoItem[] = [
  {
    id: 'photo-1',
    title: 'Class 6A Group Photo #1',
    caption: 'Grade 6A classroom group photo with Upanita',
    src: `${BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.48_8676a14c.jpeg`,
    filename: 'Vibgyor_6A_Group_Photo_1.jpeg',
  },
  {
    id: 'photo-2',
    title: 'Class 6A Group Photo #2',
    caption: 'Candid laughter and smiles together in Class 6A',
    src: `${BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.46_fb1505af.jpeg`,
    filename: 'Vibgyor_6A_Group_Photo_2.jpeg',
  },
  {
    id: 'photo-3',
    title: 'Class 6A Group Photo #3',
    caption: 'Peace signs and bright smiles in front of the smartboard',
    src: `${BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.47_c12a9b89.jpeg`,
    filename: 'Vibgyor_6A_Group_Photo_3.jpeg',
  },
  {
    id: 'photo-4',
    title: 'Class 6A Group Photo #4',
    caption: 'Full Class 6A squad gathered in the classroom',
    src: `${BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.50__1__9437d687.jpeg`,
    filename: 'Vibgyor_6A_Group_Photo_4.jpeg',
  },
  {
    id: 'photo-5',
    title: 'Class 6A Group Photo #5',
    caption: 'Fun pose with Upanita',
    src: `${BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.49_7843c62e.jpeg`,
    filename: 'Vibgyor_6A_Group_Photo_5.jpeg',
  },
  {
    id: 'photo-6',
    title: 'Class 6A Group Photo #6',
    caption: 'Class 6A friends posing together by the Information Corner',
    src: `${BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.50__2__1ebcb937.jpeg`,
    filename: 'Vibgyor_6A_Group_Photo_6.jpeg',
  },
  {
    id: 'photo-7',
    title: 'Class 6A Group Photo #7',
    caption: 'Grade 6A memorable classroom portrait',
    src: `${BASE_URL}assets/aistudio/WhatsApp_Image_2026-12-02_at_14.06.50_0db2c29c.jpeg`,
    filename: 'Vibgyor_6A_Group_Photo_7.jpeg',
  },
];

export const GroupPhotos: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const activePhoto = activeIndex !== null ? GROUP_PHOTOS[activeIndex] : null;

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + GROUP_PHOTOS.length) % GROUP_PHOTOS.length
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev + 1) % GROUP_PHOTOS.length
    );
  };

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveIndex(null);
      else if (e.key === 'ArrowLeft') handlePrev();
      else if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex]);

  return (
    <div className="space-y-6 pb-12 max-w-6xl mx-auto">
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-indigo-900 via-indigo-800 to-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-pink-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-200 text-xs font-semibold tracking-wide border border-indigo-400/20">
              <Camera className="w-3.5 h-3.5 text-amber-300" />
              <span>Vibgyor Gurugram 6A · Class Memories</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Group Photos
            </h1>
            <p className="text-sm text-indigo-100/90 leading-relaxed">
              Grade 6A classroom group photos with Upanita and classmates. Click any photo to view full size or download.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 shrink-0 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300 uppercase tracking-wider">
              <Users className="w-4 h-4" />
              <span>Grade 6A Gallery</span>
            </div>
            <p className="text-lg font-extrabold text-white">{GROUP_PHOTOS.length} Group Photos</p>
            <p className="text-xs text-indigo-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span>Click any photo to zoom</span>
            </p>
          </div>
        </div>
      </section>

      {/* Photo Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
        {GROUP_PHOTOS.map((photo, index) => (
          <article
            key={photo.id}
            className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:border-indigo-300 hover:shadow-md transition-all flex flex-col group"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              aria-label={`View ${photo.title}`}
            >
              <img
                src={photo.src}
                alt={photo.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors flex items-end justify-end p-3">
                <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900/80 text-white text-xs font-semibold backdrop-blur-xs">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>Full View</span>
                </span>
              </div>
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-slate-900/75 text-white text-[11px] font-bold backdrop-blur-xs">
                #{index + 1}
              </span>
            </button>

            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  {photo.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  {photo.caption}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  className="flex-1 py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>View Photo</span>
                </button>
                <a
                  href={photo.src}
                  download={photo.filename}
                  className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shrink-0"
                  title={`Download ${photo.title}`}
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Save</span>
                </a>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Lightbox Modal */}
      {activePhoto && activeIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92dvh] max-w-[calc(100vw-1.25rem)] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                  {activePhoto.title}
                </h3>
                <p className="text-xs text-slate-500 truncate">
                  Photo {activeIndex + 1} of {GROUP_PHOTOS.length} · {activePhoto.caption}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={activePhoto.src}
                  download={activePhoto.filename}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveIndex(null)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                  aria-label="Close photo preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Image Body */}
            <div className="relative flex-1 min-h-0 bg-slate-950 flex items-center justify-center p-2 sm:p-4 overflow-auto">
              <img
                src={activePhoto.src}
                alt={activePhoto.title}
                className="max-w-full max-h-[68dvh] object-contain rounded-lg select-none"
              />

              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center transition-colors"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-lg flex items-center justify-center transition-colors"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Thumbnail Strip */}
            <div className="px-3 sm:px-5 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center gap-2 overflow-x-auto shrink-0">
              {GROUP_PHOTOS.map((thumb, idx) => (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative w-14 h-10 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                    idx === activeIndex
                      ? 'border-indigo-600 ring-2 ring-indigo-300'
                      : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={thumb.src}
                    alt={thumb.title}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
