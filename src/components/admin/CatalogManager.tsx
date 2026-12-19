import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X, Loader2 } from 'lucide-react';
import type { EventService, Venue } from '../../types';
import {
  createAdminService,
  deleteAdminService,
  updateAdminService,
  updateAdminVenue,
} from '../../lib/api';
import { SafeImage } from '../common/SafeImage';
import { ImageUploadField } from './ImageUploadField';

interface CatalogManagerProps {
  token: string;
  venues: Venue[];
  services: EventService[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const CatalogManager: React.FC<CatalogManagerProps> = ({
  token,
  venues,
  services,
  onRefresh,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'venues' | 'services'>('venues');

  // Venue editing
  const [editingVenue, setEditingVenue] = useState<Venue | null>(null);
  const [venueForm, setVenueForm] = useState({
    name: '',
    tagline: '',
    startingPrice: 0,
    capacityMin: 50,
    capacityMax: 500,
    featured: false,
    coverImage: '',
  });
  const [savingVenue, setSavingVenue] = useState(false);

  // Service editing
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<EventService | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    category: 'Decoration',
    price: 15000,
    image: '',
    description: '',
  });
  const [savingService, setSavingService] = useState(false);

  const openVenueEdit = (v: Venue) => {
    setEditingVenue(v);
    setVenueForm({
      name: v.name,
      tagline: v.tagline,
      startingPrice: v.startingPrice,
      capacityMin: v.capacityMin,
      capacityMax: v.capacityMax,
      featured: Boolean(v.featured),
      coverImage: v.images[0] || '',
    });
  };

  const handleSaveVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVenue) return;
    setSavingVenue(true);
    try {
      await updateAdminVenue(token, editingVenue.id, venueForm);
      onToast('success', `Updated "${venueForm.name}" across the storefront.`);
      setEditingVenue(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update venue.');
    } finally {
      setSavingVenue(false);
    }
  };

  const openCreateService = () => {
    setEditingService(null);
    setServiceForm({
      name: '',
      category: 'Decoration',
      price: 15000,
      image: '',
      description: '',
    });
    setServiceModalOpen(true);
  };

  const openEditService = (srv: EventService) => {
    setEditingService(srv);
    setServiceForm({
      name: srv.name,
      category: srv.category,
      price: srv.price,
      image: srv.image,
      description: srv.description,
    });
    setServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingService(true);
    try {
      if (editingService) {
        await updateAdminService(token, editingService.id, serviceForm);
        onToast('success', 'Service updated successfully.');
      } else {
        await createAdminService(token, serviceForm);
        onToast('success', 'New event service added.');
      }
      setServiceModalOpen(false);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save service.');
    } finally {
      setSavingService(false);
    }
  };

  const handleDeleteService = async (srv: EventService) => {
    try {
      await deleteAdminService(token, srv.id);
      onToast('success', `Deleted "${srv.name}".`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete service.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Venues &amp; Services</h2>
          <p className="text-sm text-stone-600 mt-0.5">
            Update venue pricing, cover imagery, and event management add-on services.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('venues')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'venues'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Venues ({venues.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('services')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                subTab === 'services'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Services ({services.length})
            </button>
          </div>

          {subTab === 'services' && (
            <button
              type="button"
              onClick={openCreateService}
              className="inline-flex items-center gap-1.5 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add Service
            </button>
          )}
        </div>
      </div>

      {subTab === 'venues' ? (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                  <th className="py-3 px-4">Venue</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4 text-right">Capacity</th>
                  <th className="py-3 px-4 text-right">Daily Rate</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {venues.map((v) => (
                  <tr key={v.id} className="hover:bg-stone-50/80">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <SafeImage
                          src={v.images[0]}
                          alt={v.name}
                          fallbackLabel={v.name}
                          className="w-12 h-10 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-900">
                            {v.name}
                            {v.featured && (
                              <span className="text-[#9E741E] font-medium ml-2">· Featured</span>
                            )}
                          </p>
                          <p className="text-[11px] text-stone-500 truncate max-w-[260px]">
                            {v.tagline}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-stone-700 whitespace-nowrap">{v.venueType}</td>
                    <td className="py-3 px-4 text-right text-stone-700 tabular-nums whitespace-nowrap">
                      {v.capacityMin} - {v.capacityMax}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                      ₹{v.startingPrice.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openVenueEdit(v)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-stone-700 hover:bg-stone-100 hover:text-[#7A1020]"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                  <th className="py-3 px-4">Service</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 text-right">Package Price</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {services.map((srv) => (
                  <tr key={srv.id} className="hover:bg-stone-50/80">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3 min-w-[220px]">
                        <SafeImage
                          src={srv.image}
                          alt={srv.name}
                          fallbackLabel={srv.name}
                          className="w-12 h-10 rounded-md object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-stone-900">{srv.name}</p>
                          <p className="text-[11px] text-stone-500 truncate max-w-[300px]">
                            {srv.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-stone-700 whitespace-nowrap">{srv.category}</td>
                    <td className="py-3 px-4 text-right font-semibold text-stone-900 tabular-nums whitespace-nowrap">
                      ₹{srv.price.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditService(srv)}
                          className="p-1.5 rounded-md text-stone-600 hover:bg-stone-100 hover:text-[#7A1020]"
                          title="Edit service"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteService(srv)}
                          className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700"
                          title="Delete service"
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
        </div>
      )}

      {/* Edit Venue Modal */}
      {editingVenue && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={() => !savingVenue && setEditingVenue(null)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-stone-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-stone-900">Edit Venue</h3>
              <button
                type="button"
                onClick={() => !savingVenue && setEditingVenue(null)}
                className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveVenue} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={venueForm.name}
                  onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })}
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={venueForm.tagline}
                  onChange={(e) => setVenueForm({ ...venueForm, tagline: e.target.value })}
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Rate (₹/day)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    value={venueForm.startingPrice}
                    onChange={(e) =>
                      setVenueForm({ ...venueForm, startingPrice: Number(e.target.value) })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Min Guests
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={venueForm.capacityMin}
                    onChange={(e) =>
                      setVenueForm({ ...venueForm, capacityMin: Number(e.target.value) })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Max Guests
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={venueForm.capacityMax}
                    onChange={(e) =>
                      setVenueForm({ ...venueForm, capacityMax: Number(e.target.value) })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs tabular-nums"
                  />
                </div>
              </div>
              <ImageUploadField
                token={token}
                label="Cover Image"
                value={venueForm.coverImage}
                onChange={(url) => setVenueForm({ ...venueForm, coverImage: url })}
              />
              <label className="flex items-center gap-2 text-xs font-medium text-stone-700">
                <input
                  type="checkbox"
                  checked={venueForm.featured}
                  onChange={(e) => setVenueForm({ ...venueForm, featured: e.target.checked })}
                  className="rounded border-stone-300 text-[#7A1020]"
                />
                <span>Featured venue on homepage</span>
              </label>
              <div className="pt-3 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingVenue(null)}
                  className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingVenue}
                  className="inline-flex items-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2 rounded-lg text-xs font-semibold"
                >
                  {savingVenue && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Save Venue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Service Modal */}
      {serviceModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60"
          onClick={() => !savingService && setServiceModalOpen(false)}
        >
          <div
            className="bg-white rounded-xl border border-stone-200 max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-stone-200 px-6 py-4 flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-stone-900">
                {editingService ? 'Edit Service' : 'Add New Service'}
              </h3>
              <button
                type="button"
                onClick={() => !savingService && setServiceModalOpen(false)}
                className="p-1.5 text-stone-500 hover:text-stone-900 rounded-md hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveService} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  value={serviceForm.name}
                  onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Fixed Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={serviceForm.price}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, price: Number(e.target.value) })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs tabular-nums"
                  />
                </div>
              </div>
              <ImageUploadField
                token={token}
                label="Service Image"
                value={serviceForm.image}
                onChange={(url) => setServiceForm({ ...serviceForm, image: url })}
              />
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={serviceForm.description}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, description: e.target.value })
                  }
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div className="pt-3 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setServiceModalOpen(false)}
                  className="px-4 py-2 border border-stone-300 rounded-lg text-xs font-semibold text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingService}
                  className="inline-flex items-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2 rounded-lg text-xs font-semibold"
                >
                  {savingService && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {editingService ? 'Save Service' : 'Add Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
