import React, { useMemo, useState } from 'react';
import {
  Upload,
  Search,
  Pencil,
  Trash2,
  X,
  Star,
  ArrowUp,
  ArrowDown,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import type { GalleryCategory, GalleryItem, Venue } from '../../types';
import {
  createAdminGalleryItem,
  deleteAdminGalleryItem,
  updateAdminGalleryItem,
} from '../../lib/api';
import { SafeImage } from '../common/SafeImage';
import { ImageUploadField } from './ImageUploadField';

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Weddings',
  'Decor & Mandap',
  'Catering & Dining',
  'Night Lighting',
  'Corporate',
  'Venues',
];

interface GalleryManagerProps {
  token: string;
  gallery: GalleryItem[];
  venues: Venue[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

interface GalleryFormState {
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  description: string;
  venueName: string;
  eventDate: string;
  altText: string;
  featured: boolean;
  sortOrder: number;
}

function createEmptyGalleryForm(nextOrder: number, defaultVenue: string): GalleryFormState {
  return {
    title: '',
    category: 'Weddings',
    imageUrl: '',
    description: '',
    venueName: defaultVenue,
    eventDate: new Date().toISOString().slice(0, 10),
    altText: '',
    featured: false,
    sortOrder: nextOrder,
  };
}

export const GalleryManager: React.FC<GalleryManagerProps> = ({
  token,
  gallery,
  venues,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [form, setForm] = useState<GalleryFormState>(() =>
    createEmptyGalleryForm(gallery.length + 1, venues[0]?.name || '')
  );
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<GalleryItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return gallery.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (
        q &&
        !item.title.toLowerCase().includes(q) &&
        !(item.venueName || '').toLowerCase().includes(q) &&
        !item.category.toLowerCase().includes(q) &&
        !(item.description || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [gallery, search, categoryFilter]);

  const openUploadModal = () => {
    const maxOrder = gallery.reduce((max, item) => Math.max(max, item.sortOrder), 0);
    setEditingItem(null);
    setForm(createEmptyGalleryForm(maxOrder + 1, venues[0]?.name || ''));
    setFormError(null);
    setModalOpen(true);
  };

  const openModifyModal = (item: GalleryItem) => {
    setEditingItem(item);
    setForm({
      title: item.title,
      category: item.category,
      imageUrl: item.imageUrl,
      description: item.description,
      venueName: item.venueName || '',
      eventDate: item.eventDate || '',
      altText: item.altText || item.title,
      featured: item.featured,
      sortOrder: item.sortOrder,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Image title is required.');
      return;
    }
    if (!form.imageUrl.trim()) {
      setFormError('Please upload an image file or provide an image URL.');
      return;
    }

    setSaving(true);
    setFormError(null);
    const payload = {
      title: form.title.trim(),
      category: form.category,
      imageUrl: form.imageUrl.trim(),
      description: form.description.trim(),
      venueName: form.venueName.trim(),
      eventDate: form.eventDate.trim(),
      altText: form.altText.trim() || form.title.trim(),
      featured: form.featured,
      sortOrder: Number(form.sortOrder) || 1,
    };

    try {
      if (editingItem) {
        await updateAdminGalleryItem(token, editingItem.id, payload);
        onToast('success', 'Gallery image updated on the live site.');
      } else {
        await createAdminGalleryItem(token, payload);
        onToast('success', 'New image uploaded and added to gallery.');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save gallery image.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (item: GalleryItem) => {
    try {
      await updateAdminGalleryItem(token, item.id, { featured: !item.featured });
      onToast(
        'success',
        item.featured ? 'Removed from featured highlights.' : 'Marked as featured photo.'
      );
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not update photo.');
    }
  };

  const handleMove = async (item: GalleryItem, direction: 'up' | 'down') => {
    const idx = gallery.findIndex((g) => g.id === item.id);
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx === -1 || targetIdx < 0 || targetIdx >= gallery.length) return;
    const swapItem = gallery[targetIdx];
    try {
      await Promise.all([
        updateAdminGalleryItem(token, item.id, { sortOrder: swapItem.sortOrder }),
        updateAdminGalleryItem(token, swapItem.id, {
          sortOrder:
            swapItem.sortOrder === item.sortOrder
              ? item.sortOrder + (direction === 'up' ? 1 : -1)
              : item.sortOrder,
        }),
      ]);
      onToast('success', 'Gallery display order updated.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not reorder gallery.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminGalleryItem(token, deleteTarget.id);
      onToast('success', `Deleted "${deleteTarget.title}" from gallery.`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete gallery image.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Gallery Manager</h2>
          <p className="text-sm text-stone-600 mt-0.5">
            Upload new photos, replace existing images, edit captions, and control gallery order.
          </p>
        </div>
        <button
          type="button"
          onClick={openUploadModal}
          className="inline-flex items-center justify-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Upload className="w-4 h-4" />
          Upload Image
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search photos by title, venue, or caption..."
            className="w-full bg-white border border-stone-200 rounded-lg pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto">
          {['All', ...GALLERY_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === cat
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Gallery Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center">
          <p className="font-serif text-lg font-bold text-stone-900">No gallery photos found</p>
          <p className="text-xs text-stone-500 mt-1">
            Upload a new photograph to populate this gallery category on the storefront.
          </p>
          <button
            type="button"
            onClick={openUploadModal}
            className="mt-4 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold"
          >
            Upload First Photo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredItems.map((item) => {
            const globalIdx = gallery.findIndex((g) => g.id === item.id);
            return (
              <div
                key={item.id}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-stone-900 overflow-hidden">
                    <SafeImage
                      src={item.imageUrl}
                      alt={item.altText || item.title}
                      fallbackLabel={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-stone-500">
                      <span className="truncate">
                        {item.category}
                        {item.isUploadedFile && ' · Uploaded'}
                      </span>
                      <span className="tabular-nums shrink-0">#{item.sortOrder}</span>
                    </div>
                    <h3 className="font-serif font-bold text-sm text-stone-900 line-clamp-1">
                      {item.title}
                    </h3>
                    {item.venueName && (
                      <p className="text-xs text-stone-500 truncate">{item.venueName}</p>
                    )}
                    {item.description && (
                      <p className="text-xs text-stone-600 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </div>

                <div className="px-4 py-2.5 border-t border-stone-100 flex items-center justify-between gap-1">
                  <div className="flex items-center gap-0.5">
                    <button
                      type="button"
                      disabled={globalIdx <= 0}
                      onClick={() => void handleMove(item, 'up')}
                      title="Move earlier"
                      className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={globalIdx === -1 || globalIdx >= gallery.length - 1}
                      onClick={() => void handleMove(item, 'down')}
                      title="Move later"
                      className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleFeatured(item)}
                      title={item.featured ? 'Remove featured' : 'Feature on homepage'}
                      className={`p-1.5 rounded-md ${
                        item.featured
                          ? 'text-[#C99A3A] hover:bg-amber-50'
                          : 'text-stone-400 hover:bg-stone-100 hover:text-stone-700'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${item.featured ? 'fill-[#C99A3A]' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openModifyModal(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-stone-700 hover:bg-stone-100 hover:text-[#7A1020]"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Modify
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.title}`}
                      className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload / Modify Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">
                  {editingItem ? 'Modify Gallery Image' : 'Upload New Gallery Image'}
                </h3>
                <p className="text-xs text-stone-500">
                  {editingItem
                    ? 'Replace the image file or edit its title, category, caption, and display order.'
                    : 'Uploaded images are saved on the backend and appear immediately on the Gallery page.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => !saving && setModalOpen(false)}
                className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {formError && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
                  {formError}
                </div>
              )}

              <ImageUploadField
                token={token}
                label={editingItem ? 'Replace or Keep Image *' : 'Photo File or URL *'}
                value={form.imageUrl}
                onChange={(url) => setForm({ ...form, imageUrl: url })}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Royal Mandap Floral Entrance"
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value as GalleryCategory })
                    }
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  >
                    {GALLERY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Venue Name
                  </label>
                  <input
                    type="text"
                    list="venue-name-options"
                    value={form.venueName}
                    onChange={(e) => setForm({ ...form, venueName: e.target.value })}
                    placeholder="Royal Grand Hall"
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  />
                  <datalist id="venue-name-options">
                    {venues.map((v) => (
                      <option key={v.id} value={v.name} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Event Date (optional)
                  </label>
                  <input
                    type="date"
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 tabular-nums focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Sort Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={form.sortOrder}
                    onChange={(e) =>
                      setForm({ ...form, sortOrder: Number(e.target.value) })
                    }
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 tabular-nums focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Description / Caption
                  </label>
                  <textarea
                    rows={2}
                    maxLength={600}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Brief caption shown inside the gallery lightbox..."
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Alt Text (Accessibility)
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={form.altText}
                    onChange={(e) => setForm({ ...form, altText: e.target.value })}
                    placeholder="Descriptive text for screen readers"
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded border-stone-300 text-[#7A1020] focus:ring-[#7A1020]"
                />
                <span>Highlight in featured gallery selections</span>
              </label>

              <div className="pt-4 border-t border-stone-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingItem ? 'Save Modifications' : 'Publish to Gallery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={() => !deleting && setDeleteTarget(null)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-red-50 text-red-700 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold text-stone-900">Delete Gallery Image?</h3>
                <p className="text-xs text-stone-600 mt-1">
                  &ldquo;{deleteTarget.title}&rdquo; will be removed from the live Gallery page and deleted from server storage if uploaded here.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 bg-red-700 hover:bg-red-800 text-white px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Delete Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
