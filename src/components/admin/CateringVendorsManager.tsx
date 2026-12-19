import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  BadgeCheck,
  Loader2,
  Phone,
  Mail,
  MapPin,
  Star,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type { CateringVendor, DietaryType, VendorStatus } from '../../types';
import {
  createAdminVendor,
  deleteAdminVendor,
  patchAdminVendor,
  updateAdminVendor,
} from '../../lib/api';
import { ImageUploadField } from './ImageUploadField';
import { SafeImage } from '../common/SafeImage';

interface CateringVendorsManagerProps {
  token: string;
  vendors: CateringVendor[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

const DIETARY_OPTIONS: DietaryType[] = ['Pure Veg', 'Non-Veg', 'Both Veg & Non-Veg'];
const STATUS_OPTIONS: VendorStatus[] = ['Active', 'Pending', 'Inactive'];

interface VendorFormState {
  businessName: string;
  ownerName: string;
  phone: string;
  alternatePhone: string;
  email: string;
  city: string;
  address: string;
  specialtiesText: string;
  dietaryType: DietaryType;
  pricePerPlateMin: number;
  pricePerPlateMax: number;
  minGuests: number;
  maxGuests: number;
  experienceYears: number;
  fssaiLicense: string;
  rating: number;
  isVerified: boolean;
  status: VendorStatus;
  featured: boolean;
  image: string;
  notes: string;
}

const EMPTY_FORM: VendorFormState = {
  businessName: '',
  ownerName: '',
  phone: '',
  alternatePhone: '',
  email: '',
  city: '',
  address: '',
  specialtiesText: '',
  dietaryType: 'Pure Veg',
  pricePerPlateMin: 600,
  pricePerPlateMax: 1200,
  minGuests: 100,
  maxGuests: 1000,
  experienceYears: 5,
  fssaiLicense: '',
  rating: 4.5,
  isVerified: false,
  status: 'Active',
  featured: false,
  image: '',
  notes: '',
};

const STATUS_BADGE: Record<VendorStatus, string> = {
  Active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Inactive: 'bg-stone-100 text-stone-600 border-stone-200',
};

export const CateringVendorsManager: React.FC<CateringVendorsManagerProps> = ({
  token,
  vendors,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | VendorStatus>('All');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | DietaryType>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<CateringVendor | null>(null);
  const [form, setForm] = useState<VendorFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const stats = useMemo(() => {
    const active = vendors.filter((v) => v.status === 'Active').length;
    const verified = vendors.filter((v) => v.isVerified).length;
    const pending = vendors.filter((v) => v.status === 'Pending').length;
    return { total: vendors.length, active, verified, pending };
  }, [vendors]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vendors.filter((v) => {
      if (statusFilter !== 'All' && v.status !== statusFilter) return false;
      if (dietaryFilter !== 'All' && v.dietaryType !== dietaryFilter) return false;
      if (
        q &&
        !v.businessName.toLowerCase().includes(q) &&
        !v.ownerName.toLowerCase().includes(q) &&
        !v.city.toLowerCase().includes(q) &&
        !v.phone.toLowerCase().includes(q) &&
        !v.specialties.some((s) => s.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [vendors, search, statusFilter, dietaryFilter]);

  const openCreate = () => {
    setEditingVendor(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (vendor: CateringVendor) => {
    setEditingVendor(vendor);
    setForm({
      businessName: vendor.businessName,
      ownerName: vendor.ownerName,
      phone: vendor.phone,
      alternatePhone: vendor.alternatePhone || '',
      email: vendor.email || '',
      city: vendor.city || '',
      address: vendor.address || '',
      specialtiesText: (vendor.specialties || []).join(', '),
      dietaryType: vendor.dietaryType,
      pricePerPlateMin: vendor.pricePerPlateMin,
      pricePerPlateMax: vendor.pricePerPlateMax,
      minGuests: vendor.minGuests,
      maxGuests: vendor.maxGuests,
      experienceYears: vendor.experienceYears,
      fssaiLicense: vendor.fssaiLicense || '',
      rating: vendor.rating,
      isVerified: vendor.isVerified,
      status: vendor.status,
      featured: vendor.featured,
      image: vendor.image || '',
      notes: vendor.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.businessName.trim() || !form.ownerName.trim() || !form.phone.trim()) {
      onToast('error', 'Business name, owner name, and phone are required.');
      return;
    }

    setSaving(true);
    try {
      const specialties = form.specialtiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload: Partial<CateringVendor> = {
        businessName: form.businessName.trim(),
        ownerName: form.ownerName.trim(),
        phone: form.phone.trim(),
        alternatePhone: form.alternatePhone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        specialties,
        dietaryType: form.dietaryType,
        pricePerPlateMin: Number(form.pricePerPlateMin) || 500,
        pricePerPlateMax: Number(form.pricePerPlateMax) || Number(form.pricePerPlateMin) || 500,
        minGuests: Number(form.minGuests) || 50,
        maxGuests: Number(form.maxGuests) || Number(form.minGuests) || 500,
        experienceYears: Number(form.experienceYears) || 0,
        fssaiLicense: form.fssaiLicense.trim(),
        rating: Math.min(5, Math.max(1, Number(form.rating) || 4.5)),
        isVerified: form.isVerified,
        status: form.status,
        featured: form.featured,
        image: form.image.trim(),
        notes: form.notes.trim(),
      };

      if (editingVendor) {
        await updateAdminVendor(token, editingVendor.id, payload);
        onToast('success', `Updated catering vendor ${payload.businessName}.`);
      } else {
        await createAdminVendor(token, payload);
        onToast('success', `Added catering vendor ${payload.businessName}.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save catering vendor.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggleVerify = async (vendor: CateringVendor) => {
    setBusyId(vendor.id);
    try {
      await patchAdminVendor(token, vendor.id, { isVerified: !vendor.isVerified });
      onToast(
        'success',
        `${vendor.businessName} marked as ${!vendor.isVerified ? 'verified' : 'unverified'}.`
      );
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update vendor.');
    } finally {
      setBusyId(null);
    }
  };

  const handleStatusChange = async (vendor: CateringVendor, status: VendorStatus) => {
    setBusyId(vendor.id);
    try {
      await patchAdminVendor(token, vendor.id, { status });
      onToast('success', `${vendor.businessName} set to ${status}.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (vendor: CateringVendor) => {
    setBusyId(vendor.id);
    try {
      await deleteAdminVendor(token, vendor.id);
      onToast('success', `Deleted catering vendor ${vendor.businessName}.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete vendor.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Catering Vendors</h2>
          <p className="text-sm text-stone-600 mt-0.5">
            Add and manage catering partner entries, pricing per plate, FSSAI licenses, and
            approval status. Active vendors also show on the Catering page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Catering Vendor
        </button>
      </div>

      {/* Mini KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-stone-500 font-medium">Total Vendors</p>
          <p className="font-serif text-2xl font-bold text-stone-900 mt-1 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-emerald-700 font-medium">Active Partners</p>
          <p className="font-serif text-2xl font-bold text-emerald-800 mt-1 tabular-nums">
            {stats.active}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-[#7A1020] font-medium">Verified Vendors</p>
          <p className="font-serif text-2xl font-bold text-[#7A1020] mt-1 tabular-nums">
            {stats.verified}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-amber-700 font-medium">Pending Approval</p>
          <p className="font-serif text-2xl font-bold text-amber-800 mt-1 tabular-nums">
            {stats.pending}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search vendor name, owner, city, phone, or specialty..."
            className="w-full bg-white border border-stone-200 rounded-lg pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | VendorStatus)}
          className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-xs font-medium text-stone-700"
        >
          <option value="All">All Statuses</option>
          {STATUS_OPTIONS.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          value={dietaryFilter}
          onChange={(e) => setDietaryFilter(e.target.value as 'All' | DietaryType)}
          className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-xs font-medium text-stone-700"
        >
          <option value="All">All Dietary Types</option>
          {DIETARY_OPTIONS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Vendor Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-stone-200 rounded-xl p-12 text-center">
          <UtensilsCrossed className="w-8 h-8 text-stone-300 mx-auto mb-2" />
          <p className="font-serif text-lg font-bold text-stone-900">No catering vendors found</p>
          <p className="text-xs text-stone-500 mt-1">
            Add your first catering vendor entry to track pricing, contact details, and approval
            status.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((vendor) => {
            const isBusy = busyId === vendor.id;
            return (
              <div
                key={vendor.id}
                className="bg-white border border-stone-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="p-5 flex gap-4">
                  <SafeImage
                    src={vendor.image}
                    alt={vendor.businessName}
                    fallbackLabel={vendor.businessName}
                    className="w-24 h-24 rounded-lg object-cover shrink-0 bg-stone-100"
                  />
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-serif text-base font-bold text-stone-900 flex items-center gap-1.5 truncate">
                          <span className="truncate">{vendor.businessName}</span>
                          {vendor.isVerified && (
                            <BadgeCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                          )}
                        </h3>
                        <p className="text-xs text-stone-600">
                          Owner: <span className="font-medium text-stone-800">{vendor.ownerName}</span>
                          {vendor.experienceYears > 0 && ` · ${vendor.experienceYears} yrs exp`}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-semibold shrink-0 ${STATUS_BADGE[vendor.status]}`}
                      >
                        {vendor.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-600">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="w-3 h-3 text-stone-400" />
                        {vendor.phone}
                      </span>
                      {vendor.email && (
                        <span className="inline-flex items-center gap-1 truncate max-w-[200px]">
                          <Mail className="w-3 h-3 text-stone-400 shrink-0" />
                          {vendor.email}
                        </span>
                      )}
                      {vendor.city && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-stone-400" />
                          {vendor.city}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs pt-1">
                      <span className="font-semibold text-[#7A1020] tabular-nums">
                        ₹{vendor.pricePerPlateMin.toLocaleString('en-IN')} – ₹
                        {vendor.pricePerPlateMax.toLocaleString('en-IN')} / plate
                      </span>
                      <span className="inline-flex items-center gap-1 text-stone-600 tabular-nums text-[11px]">
                        <Users className="w-3 h-3 text-stone-400" />
                        {vendor.minGuests}–{vendor.maxGuests} guests
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-amber-700 font-semibold tabular-nums text-[11px]">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
                        {vendor.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-4 space-y-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded bg-stone-100 text-stone-700 font-semibold">
                      {vendor.dietaryType}
                    </span>
                    {vendor.fssaiLicense && (
                      <span className="px-2 py-0.5 rounded bg-stone-50 border border-stone-200 text-stone-600 font-mono">
                        FSSAI: {vendor.fssaiLicense}
                      </span>
                    )}
                    {vendor.specialties.slice(0, 4).map((sp) => (
                      <span
                        key={sp}
                        className="px-2 py-0.5 rounded bg-[#FCFAF7] border border-[#E8E2DA] text-stone-700"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                  {vendor.notes && (
                    <p className="text-stone-500 line-clamp-2">{vendor.notes}</p>
                  )}
                </div>

                <div className="px-5 py-3 bg-stone-50 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${vendor.businessName}`}
                      disabled={isBusy}
                      value={vendor.status}
                      onChange={(e) =>
                        void handleStatusChange(vendor, e.target.value as VendorStatus)
                      }
                      className="bg-white border border-stone-200 rounded-md px-2 py-1 text-[11px] font-medium text-stone-700"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleQuickToggleVerify(vendor)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] font-semibold transition-colors disabled:opacity-50 ${
                        vendor.isVerified
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                          : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      {vendor.isVerified ? 'Verified ✓' : 'Mark Verified'}
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(vendor)}
                      title="Edit vendor"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-stone-700 hover:bg-stone-200/70 text-[11px] font-semibold"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(vendor)}
                      title="Delete vendor"
                      className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Catering Vendor Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border border-stone-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between sticky top-0 bg-white z-10">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                {editingVendor ? 'Edit Catering Vendor' : 'Add Catering Vendor Entry'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Catering Business Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="e.g. Royal Heritage Caterers"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Owner / Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.ownerName}
                    onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
                    placeholder="Full name"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Alternate Phone</label>
                  <input
                    type="text"
                    value={form.alternatePhone}
                    onChange={(e) => setForm({ ...form, alternatePhone: e.target.value })}
                    placeholder="Optional secondary contact"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="vendor@example.com"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Jaipur"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-stone-700 mb-1">
                    Full Kitchen / Office Address
                  </label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Dietary Type</label>
                  <select
                    value={form.dietaryType}
                    onChange={(e) =>
                      setForm({ ...form, dietaryType: e.target.value as DietaryType })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 bg-white"
                  >
                    {DIETARY_OPTIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    FSSAI License Number
                  </label>
                  <input
                    type="text"
                    value={form.fssaiLicense}
                    onChange={(e) => setForm({ ...form, fssaiLicense: e.target.value })}
                    placeholder="14-digit FSSAI number"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 font-mono"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-stone-700 mb-1">
                    Cuisine Specialties (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.specialtiesText}
                    onChange={(e) => setForm({ ...form, specialtiesText: e.target.value })}
                    placeholder="Rajasthani, North Indian, Mughlai, Live Chaat"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Min Price / Plate (₹)
                  </label>
                  <input
                    type="number"
                    min={50}
                    value={form.pricePerPlateMin}
                    onChange={(e) =>
                      setForm({ ...form, pricePerPlateMin: Number(e.target.value) })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Max Price / Plate (₹)
                  </label>
                  <input
                    type="number"
                    min={50}
                    value={form.pricePerPlateMax}
                    onChange={(e) =>
                      setForm({ ...form, pricePerPlateMax: Number(e.target.value) })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Min Guests</label>
                  <input
                    type="number"
                    min={10}
                    value={form.minGuests}
                    onChange={(e) => setForm({ ...form, minGuests: Number(e.target.value) })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Max Guests</label>
                  <input
                    type="number"
                    min={10}
                    value={form.maxGuests}
                    onChange={(e) => setForm({ ...form, maxGuests: Number(e.target.value) })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: Number(e.target.value) })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Rating (1–5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    step={0.1}
                    value={form.rating}
                    onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 tabular-nums"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Vendor Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as VendorStatus })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 bg-white"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end gap-5 pb-2">
                  <label className="inline-flex items-center gap-2 font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isVerified}
                      onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
                      className="rounded border-stone-300 accent-[#7A1020]"
                    />
                    Verified Vendor
                  </label>
                  <label className="inline-flex items-center gap-2 font-semibold text-stone-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                      className="rounded border-stone-300 accent-[#7A1020]"
                    />
                    Featured
                  </label>
                </div>
              </div>

              <ImageUploadField
                token={token}
                label="Vendor Cover Photo (optional)"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
              />

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Admin Notes</label>
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Commission terms, hygiene checks, tasting remarks..."
                  className="w-full border border-stone-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-stone-200 flex items-center justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {editingVendor ? 'Save Changes' : 'Save Vendor Entry'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
