import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Star,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import type { EventCategory, EventStatus, ManagedEvent, Venue } from '../../types';
import {
  createAdminEvent,
  deleteAdminEvent,
  updateAdminEvent,
} from '../../lib/api';
import { SafeImage } from '../common/SafeImage';
import { ImageUploadField } from './ImageUploadField';

const EVENT_CATEGORIES: EventCategory[] = [
  'Wedding',
  'Reception',
  'Engagement',
  'Sangeet & Mehendi',
  'Corporate Event',
  'Birthday & Gala',
  'Festival Special',
];

const EVENT_STATUSES: EventStatus[] = ['Published', 'Draft', 'Completed', 'Archived'];

interface EventsManagerProps {
  token: string;
  events: ManagedEvent[];
  venues: Venue[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

interface EventFormState {
  title: string;
  category: EventCategory;
  status: EventStatus;
  venueId: string;
  date: string;
  startTime: string;
  endTime: string;
  expectedGuests: number;
  priceStarting: number;
  image: string;
  summary: string;
  description: string;
  highlightsText: string;
  featured: boolean;
}

function createEmptyForm(venues: Venue[]): EventFormState {
  const firstVenue = venues[0];
  return {
    title: '',
    category: 'Wedding',
    status: 'Published',
    venueId: firstVenue?.id || 'venue-1',
    date: new Date().toISOString().slice(0, 10),
    startTime: '09:00 AM',
    endTime: '11:00 PM',
    expectedGuests: 250,
    priceStarting: firstVenue?.startingPrice || 75000,
    image: firstVenue?.images[0] || '',
    summary: '',
    description: '',
    highlightsText: '',
    featured: false,
  };
}

export const EventsManager: React.FC<EventsManagerProps> = ({
  token,
  events,
  venues,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<ManagedEvent | null>(null);
  const [form, setForm] = useState<EventFormState>(() => createEmptyForm(venues));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<ManagedEvent | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((evt) => {
      if (statusFilter !== 'All' && evt.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && evt.category !== categoryFilter) return false;
      if (
        q &&
        !evt.title.toLowerCase().includes(q) &&
        !evt.venueName.toLowerCase().includes(q) &&
        !evt.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [events, search, statusFilter, categoryFilter]);

  const openCreateModal = () => {
    setEditingEvent(null);
    setForm(createEmptyForm(venues));
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (evt: ManagedEvent) => {
    setEditingEvent(evt);
    setForm({
      title: evt.title,
      category: evt.category,
      status: evt.status,
      venueId: evt.venueId,
      date: evt.date,
      startTime: evt.startTime,
      endTime: evt.endTime,
      expectedGuests: evt.expectedGuests,
      priceStarting: evt.priceStarting,
      image: evt.image,
      summary: evt.summary,
      description: evt.description,
      highlightsText: (evt.highlights || []).join('\n'),
      featured: evt.featured,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Event title is required.');
      return;
    }

    setSaving(true);
    setFormError(null);

    const payload = {
      title: form.title.trim(),
      category: form.category,
      status: form.status,
      venueId: form.venueId,
      date: form.date,
      startTime: form.startTime.trim(),
      endTime: form.endTime.trim(),
      expectedGuests: Number(form.expectedGuests) || 100,
      priceStarting: Number(form.priceStarting) || 0,
      image: form.image.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      highlights: form.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      featured: form.featured,
    };

    try {
      if (editingEvent) {
        await updateAdminEvent(token, editingEvent.id, payload);
        onToast('success', 'Event updated and synced to storefront.');
      } else {
        await createAdminEvent(token, payload);
        onToast('success', 'New event created and published to backend.');
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save event.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (evt: ManagedEvent) => {
    try {
      await updateAdminEvent(token, evt.id, { featured: !evt.featured });
      onToast('success', evt.featured ? 'Removed from featured events.' : 'Marked as featured event.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not update event.');
    }
  };

  const handleQuickStatusChange = async (evt: ManagedEvent, status: EventStatus) => {
    try {
      await updateAdminEvent(token, evt.id, { status });
      onToast('success', `Event status changed to ${status}.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminEvent(token, deleteTarget.id);
      onToast('success', `Deleted "${deleteTarget.title}".`);
      setDeleteTarget(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete event.');
    } finally {
      setDeleting(false);
    }
  };

  const statusTextColor = (status: EventStatus) => {
    switch (status) {
      case 'Published':
        return 'text-emerald-700';
      case 'Draft':
        return 'text-amber-700';
      case 'Completed':
        return 'text-blue-700';
      case 'Archived':
        return 'text-stone-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Events Management</h2>
          <p className="text-sm text-stone-600 mt-0.5">
            Create, edit, publish, or remove events shown across the storefront.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create Event
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search events by title, venue, or category..."
            className="w-full bg-white border border-stone-200 rounded-lg pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg overflow-x-auto">
          {['All', ...EVENT_STATUSES].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === status
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-xs font-medium text-stone-700 focus:outline-hidden focus:border-[#7A1020]"
        >
          <option value="All">All Categories</option>
          {EVENT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Events Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-serif text-lg font-bold text-stone-900">No events match your filters</p>
            <p className="text-xs text-stone-500 mt-1">
              Create your first event or adjust the search and status filters.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-4 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold"
            >
              Create First Event
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                  <th className="py-3 px-4">Event</th>
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4 text-right">Guests</th>
                  <th className="py-3 px-4 text-right">Starting Price</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filteredEvents.map((evt) => (
                  <tr key={evt.id} className="hover:bg-stone-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <SafeImage
                          src={evt.image}
                          alt={evt.title}
                          fallbackLabel={evt.title}
                          className="w-12 h-10 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-900 truncate max-w-[240px]">
                            {evt.title}
                          </p>
                          <p className="text-[11px] text-stone-500">
                            {evt.category}
                            {evt.featured && (
                              <>
                                <span aria-hidden="true"> · </span>
                                <span className="text-[#9E741E] font-medium">Featured</span>
                              </>
                            )}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-stone-700 whitespace-nowrap">{evt.venueName}</td>
                    <td className="py-3 px-4 text-stone-700 whitespace-nowrap tabular-nums">
                      <div>{evt.date}</div>
                      <div className="text-[11px] text-stone-500">
                        {evt.startTime} - {evt.endTime}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right text-stone-800 tabular-nums whitespace-nowrap">
                      {evt.expectedGuests}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                      ₹{evt.priceStarting.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        value={evt.status}
                        onChange={(e) =>
                          void handleQuickStatusChange(evt, e.target.value as EventStatus)
                        }
                        className={`bg-transparent border border-stone-200 rounded-md px-2 py-1 text-xs font-semibold focus:outline-hidden focus:border-[#7A1020] ${statusTextColor(
                          evt.status
                        )}`}
                      >
                        {EVENT_STATUSES.map((st) => (
                          <option key={st} value={st} className="text-stone-900">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void handleToggleFeatured(evt)}
                          title={evt.featured ? 'Remove featured' : 'Mark as featured'}
                          className={`p-1.5 rounded-md transition-colors ${
                            evt.featured
                              ? 'text-[#C99A3A] hover:bg-amber-50'
                              : 'text-stone-400 hover:bg-stone-100 hover:text-stone-700'
                          }`}
                        >
                          <Star className={`w-4 h-4 ${evt.featured ? 'fill-[#C99A3A]' : ''}`} />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(evt)}
                          title="Edit event"
                          className="p-1.5 rounded-md text-stone-600 hover:bg-stone-100 hover:text-[#7A1020] transition-colors"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(evt)}
                          title="Delete event"
                          className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Event Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={() => !saving && setModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b border-stone-200 px-6 py-4 flex items-center justify-between z-10">
              <div>
                <h3 className="font-serif text-xl font-bold text-stone-900">
                  {editingEvent ? 'Edit Event' : 'Create New Event'}
                </h3>
                <p className="text-xs text-stone-500">
                  Published events appear immediately on the Home and Event Management pages.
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Grand Royal Wedding Showcase"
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
                      setForm({ ...form, category: e.target.value as EventCategory })
                    }
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Publish Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as EventStatus })
                    }
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  >
                    {EVENT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Assigned Venue
                  </label>
                  <select
                    value={form.venueId}
                    onChange={(e) => setForm({ ...form, venueId: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  >
                    {venues.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} ({v.venueType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 tabular-nums focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Start Time
                  </label>
                  <input
                    type="text"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    placeholder="09:00 AM"
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    End Time
                  </label>
                  <input
                    type="text"
                    value={form.endTime}
                    onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                    placeholder="11:00 PM"
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Expected Guests
                  </label>
                  <input
                    type="number"
                    min={10}
                    max={5000}
                    value={form.expectedGuests}
                    onChange={(e) =>
                      setForm({ ...form, expectedGuests: Number(e.target.value) })
                    }
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 tabular-nums focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Starting Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={form.priceStarting}
                    onChange={(e) =>
                      setForm({ ...form, priceStarting: Number(e.target.value) })
                    }
                    className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 tabular-nums focus:outline-hidden focus:border-[#7A1020]"
                  />
                </div>
              </div>

              <ImageUploadField
                token={token}
                label="Cover Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
              />

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Short Summary
                </label>
                <input
                  type="text"
                  maxLength={320}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  placeholder="One-line highlight shown on storefront event cards"
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  maxLength={2500}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe decor theme, dining experience, and event timeline..."
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Key Highlights (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                  placeholder={'Floral mandap backdrop\nLive mocktail bar\nDedicated event captain'}
                  className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="rounded border-stone-300 text-[#7A1020] focus:ring-[#7A1020]"
                />
                <span>Feature this event at the top of the storefront</span>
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
                  {editingEvent ? 'Save Changes' : 'Create Event'}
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
                <h3 className="font-serif text-lg font-bold text-stone-900">Delete Event?</h3>
                <p className="text-xs text-stone-600 mt-1">
                  &ldquo;{deleteTarget.title}&rdquo; will be permanently removed from the backend and storefront.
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
                Delete Event
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
