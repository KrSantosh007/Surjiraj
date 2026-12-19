import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Eye,
  BadgeCheck,
  Clock,
  XCircle,
  Loader2,
  Phone,
  Mail,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  CalendarDays,
  KeyRound,
} from 'lucide-react';
import type {
  Booking,
  IdProofType,
  RegisteredUser,
  UserAccountStatus,
  VerificationStatus,
} from '../../types';
import {
  createAdminUser,
  deleteAdminUser,
  resetAdminUserPassword,
  updateAdminUser,
  updateAdminUserVerification,
} from '../../lib/api';

interface UsersManagerProps {
  token: string;
  users: RegisteredUser[];
  bookings: Booking[];
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

const VERIFICATION_OPTIONS: VerificationStatus[] = ['Verified', 'Pending', 'Rejected'];
const ACCOUNT_OPTIONS: UserAccountStatus[] = ['Active', 'Suspended'];
const ID_PROOF_OPTIONS: IdProofType[] = ['Aadhaar', 'PAN', 'Passport', 'Driving License', 'Other'];

interface UserFormState {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  idProofType: IdProofType;
  idProofNumber: string;
  verificationStatus: VerificationStatus;
  accountStatus: UserAccountStatus;
  notes: string;
}

const EMPTY_FORM: UserFormState = {
  name: '',
  email: '',
  phone: '',
  city: '',
  address: '',
  idProofType: 'Aadhaar',
  idProofNumber: '',
  verificationStatus: 'Pending',
  accountStatus: 'Active',
  notes: '',
};

const VERIFICATION_BADGE: Record<VerificationStatus, string> = {
  Verified: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Rejected: 'bg-red-50 text-red-800 border-red-200',
};

function formatDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export const UsersManager: React.FC<UsersManagerProps> = ({
  token,
  users,
  bookings,
  onRefresh,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [verifyFilter, setVerifyFilter] = useState<'All' | VerificationStatus>('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<RegisteredUser | null>(null);
  const [viewingUser, setViewingUser] = useState<RegisteredUser | null>(null);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [resetUser, setResetUser] = useState<RegisteredUser | null>(null);
  const [tempPassword, setTempPassword] = useState('');
  const [resettingPw, setResettingPw] = useState(false);

  const stats = useMemo(() => {
    const verified = users.filter((u) => u.verificationStatus === 'Verified').length;
    const pending = users.filter((u) => u.verificationStatus === 'Pending').length;
    const rejected = users.filter((u) => u.verificationStatus === 'Rejected').length;
    return { total: users.length, verified, pending, rejected };
  }, [users]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (verifyFilter !== 'All' && u.verificationStatus !== verifyFilter) return false;
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !u.phone.toLowerCase().includes(q) &&
        !u.city.toLowerCase().includes(q) &&
        !(u.idProofNumber || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, search, verifyFilter]);

  const viewingUserBookings = useMemo(() => {
    if (!viewingUser) return [];
    const emailLower = viewingUser.email.toLowerCase();
    return bookings.filter(
      (b) => b.userId === viewingUser.id || (emailLower && b.customerEmail.toLowerCase() === emailLower)
    );
  }, [viewingUser, bookings]);

  const openCreate = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (user: RegisteredUser) => {
    setEditingUser(user);
    setForm({
      name: user.name,
      email: user.email,
      phone: user.phone,
      city: user.city,
      address: user.address,
      idProofType: user.idProofType || 'Aadhaar',
      idProofNumber: user.idProofNumber || '',
      verificationStatus: user.verificationStatus,
      accountStatus: user.accountStatus,
      notes: user.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      onToast('error', 'Name and email are required.');
      return;
    }
    setSaving(true);
    try {
      const payload: Partial<RegisteredUser> = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        idProofNumber: form.idProofNumber.trim(),
        notes: form.notes.trim(),
        isVerified: form.verificationStatus === 'Verified',
      };
      if (editingUser) {
        await updateAdminUser(token, editingUser.id, payload);
        onToast('success', `Updated user ${payload.name}.`);
      } else {
        await createAdminUser(token, payload);
        onToast('success', `Registered user ${payload.name} added.`);
      }
      setModalOpen(false);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save user.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickVerify = async (user: RegisteredUser, nextStatus: VerificationStatus) => {
    setBusyId(user.id);
    try {
      await updateAdminUserVerification(token, user.id, { verificationStatus: nextStatus });
      onToast('success', `${user.name} marked as ${nextStatus}.`);
      await onRefresh();
      if (viewingUser?.id === user.id) {
        setViewingUser((prev) =>
          prev
            ? {
                ...prev,
                verificationStatus: nextStatus,
                isVerified: nextStatus === 'Verified',
                verifiedAt: nextStatus === 'Verified' ? new Date().toISOString() : undefined,
              }
            : null
        );
      }
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update verification.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAccountStatus = async (user: RegisteredUser, nextStatus: UserAccountStatus) => {
    setBusyId(user.id);
    try {
      await updateAdminUserVerification(token, user.id, { accountStatus: nextStatus });
      onToast('success', `${user.name} account set to ${nextStatus}.`);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to update account status.');
    } finally {
      setBusyId(null);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetUser) return;
    if (tempPassword.length < 6) {
      onToast('error', 'Temporary password must be at least 6 characters.');
      return;
    }
    setResettingPw(true);
    try {
      await resetAdminUserPassword(token, resetUser.id, tempPassword);
      onToast('success', `Password reset for ${resetUser.name}. Active sessions revoked.`);
      setResetUser(null);
      setTempPassword('');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to reset password.');
    } finally {
      setResettingPw(false);
    }
  };

  const handleDelete = async (user: RegisteredUser) => {
    setBusyId(user.id);
    try {
      await deleteAdminUser(token, user.id);
      onToast('success', `Removed ${user.name} from registered users.`);
      if (viewingUser?.id === user.id) setViewingUser(null);
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to delete user.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Registered Users</h2>
          <p className="text-sm text-stone-600 mt-0.5">
            Inspect customer profiles, ID proof details, and verify or review user accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Mini KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-stone-500 font-medium">Total Registered</p>
          <p className="font-serif text-2xl font-bold text-stone-900 mt-1 tabular-nums">
            {stats.total}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-emerald-700 font-medium">Verified Users</p>
          <p className="font-serif text-2xl font-bold text-emerald-800 mt-1 tabular-nums">
            {stats.verified}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-amber-700 font-medium">Pending Review</p>
          <p className="font-serif text-2xl font-bold text-amber-800 mt-1 tabular-nums">
            {stats.pending}
          </p>
        </div>
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <p className="text-xs text-red-700 font-medium">Rejected</p>
          <p className="font-serif text-2xl font-bold text-red-800 mt-1 tabular-nums">
            {stats.rejected}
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
            placeholder="Search by name, email, phone, city, or ID number..."
            className="w-full bg-white border border-stone-200 rounded-lg pl-9 pr-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
          />
        </div>

        <select
          value={verifyFilter}
          onChange={(e) => setVerifyFilter(e.target.value as 'All' | VerificationStatus)}
          className="bg-white border border-stone-200 rounded-lg px-3 py-2 text-xs font-medium text-stone-700"
        >
          <option value="All">All Verification Status</option>
          {VERIFICATION_OPTIONS.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-serif text-lg font-bold text-stone-900">No users found</p>
            <p className="text-xs text-stone-500 mt-1">
              Try changing your search filter or add a registered user manually.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-600">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">ID Proof</th>
                  <th className="py-3 px-4 text-center">Bookings</th>
                  <th className="py-3 px-4">Verification</th>
                  <th className="py-3 px-4">Account</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 text-xs">
                {filtered.map((user) => {
                  const isBusy = busyId === user.id;
                  return (
                    <tr key={user.id} className="hover:bg-stone-50/80">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#3B0B12] text-amber-200 flex items-center justify-center font-serif font-bold text-xs shrink-0">
                            {user.name.slice(0, 1).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-stone-900 flex items-center gap-1.5 flex-wrap">
                              <span className="truncate">{user.name}</span>
                              {user.isVerified && (
                                <BadgeCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                              )}
                              {user.passwordResetRequestedAt && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-300 text-amber-800 text-[10px] font-semibold">
                                  <KeyRound className="w-2.5 h-2.5" />
                                  Reset Requested
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-stone-500 truncate">
                              {user.city || 'City not set'} · Joined {formatDate(user.registeredAt)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-stone-700 whitespace-nowrap">
                        <div>{user.email}</div>
                        <div className="text-[11px] text-stone-500 tabular-nums">
                          {user.phone || '—'}
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {user.idProofNumber ? (
                          <div>
                            <span className="text-[11px] font-semibold text-stone-800">
                              {user.idProofType || 'ID'}
                            </span>
                            <div className="text-[11px] text-stone-500 font-mono">
                              {user.idProofNumber}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-stone-400">Not submitted</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center font-semibold text-stone-900 tabular-nums">
                        {user.totalBookings ?? 0}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${VERIFICATION_BADGE[user.verificationStatus]}`}
                          >
                            {user.verificationStatus === 'Verified' && (
                              <BadgeCheck className="w-3 h-3" />
                            )}
                            {user.verificationStatus === 'Pending' && <Clock className="w-3 h-3" />}
                            {user.verificationStatus === 'Rejected' && (
                              <XCircle className="w-3 h-3" />
                            )}
                            {user.verificationStatus}
                          </span>
                          <select
                            aria-label={`Set verification for ${user.name}`}
                            disabled={isBusy}
                            value={user.verificationStatus}
                            onChange={(e) =>
                              void handleQuickVerify(user, e.target.value as VerificationStatus)
                            }
                            className="bg-white border border-stone-200 rounded-md px-1.5 py-1 text-[11px] text-stone-700"
                          >
                            {VERIFICATION_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <select
                          aria-label={`Set account status for ${user.name}`}
                          disabled={isBusy}
                          value={user.accountStatus}
                          onChange={(e) =>
                            void handleAccountStatus(user, e.target.value as UserAccountStatus)
                          }
                          className={`border rounded-md px-2 py-1 text-[11px] font-medium ${
                            user.accountStatus === 'Suspended'
                              ? 'bg-red-50 border-red-200 text-red-800'
                              : 'bg-white border-stone-200 text-stone-700'
                          }`}
                        >
                          {ACCOUNT_OPTIONS.map((acc) => (
                            <option key={acc} value={acc}>
                              {acc}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingUser(user)}
                            title="View full user details"
                            className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(user)}
                            title="Edit user"
                            className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setResetUser(user);
                              setTempPassword('');
                            }}
                            title="Reset user password"
                            className={`p-1.5 rounded-md hover:bg-amber-50 hover:text-amber-800 ${
                              user.passwordResetRequestedAt ? 'text-amber-700' : 'text-stone-500'
                            }`}
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(user)}
                            title="Delete user"
                            className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View User Details Modal */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-stone-200 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between sticky top-0 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#3B0B12] text-amber-200 flex items-center justify-center font-serif font-bold text-base">
                  {viewingUser.name.slice(0, 1).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-1.5">
                    {viewingUser.name}
                    {viewingUser.isVerified ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <ShieldAlert className="w-4 h-4 text-amber-600" />
                    )}
                  </h3>
                  <p className="text-xs text-stone-500">
                    Registered {formatDate(viewingUser.registeredAt)} · Account{' '}
                    {viewingUser.accountStatus}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingUser(null)}
                className="p-1.5 text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-lg bg-stone-50 border border-stone-200">
                <div>
                  <p className="text-[11px] font-semibold text-stone-500 uppercase tracking-wide">
                    Verification Status
                  </p>
                  <p className="text-sm font-bold text-stone-900 mt-0.5 flex items-center gap-1.5">
                    {viewingUser.verificationStatus}
                    {viewingUser.verifiedAt && (
                      <span className="text-xs font-normal text-stone-500">
                        (Verified {formatDate(viewingUser.verifiedAt)})
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === viewingUser.id}
                    onClick={() => void handleQuickVerify(viewingUser, 'Verified')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold disabled:opacity-50"
                  >
                    Mark Verified
                  </button>
                  <button
                    type="button"
                    disabled={busyId === viewingUser.id}
                    onClick={() => void handleQuickVerify(viewingUser, 'Pending')}
                    className="px-3 py-1.5 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 font-semibold hover:bg-amber-100 disabled:opacity-50"
                  >
                    Set Pending
                  </button>
                  <button
                    type="button"
                    disabled={busyId === viewingUser.id}
                    onClick={() => void handleQuickVerify(viewingUser, 'Rejected')}
                    className="px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-800 font-semibold hover:bg-red-100 disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className="text-stone-500 font-semibold flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5" /> Email
                  </p>
                  <p className="text-stone-900 font-medium">{viewingUser.email}</p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-stone-500 font-semibold flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5" /> Phone
                  </p>
                  <p className="text-stone-900 font-medium tabular-nums">
                    {viewingUser.phone || '—'}
                  </p>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <p className="text-stone-500 font-semibold flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> Location &amp; Address
                  </p>
                  <p className="text-stone-900">
                    {[viewingUser.address, viewingUser.city].filter(Boolean).join(', ') || '—'}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-stone-500 font-semibold">ID Proof Type</p>
                  <p className="text-stone-900">{viewingUser.idProofType || 'Not provided'}</p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-stone-500 font-semibold">ID Proof Number</p>
                  <p className="text-stone-900 font-mono">
                    {viewingUser.idProofNumber || 'Not provided'}
                  </p>
                </div>
              </div>

              {viewingUser.notes && (
                <div className="p-3.5 rounded-lg bg-[#FCFAF7] border border-stone-200">
                  <p className="text-[11px] font-semibold text-stone-500 mb-1">Admin Notes</p>
                  <p className="text-stone-800 leading-relaxed">{viewingUser.notes}</p>
                </div>
              )}

              <div className="border-t border-stone-200 pt-4">
                <h4 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2 mb-3">
                  <CalendarDays className="w-4 h-4 text-[#7A1020]" />
                  Associated Bookings ({viewingUserBookings.length})
                </h4>
                {viewingUserBookings.length === 0 ? (
                  <p className="text-stone-500">No bookings recorded for this user yet.</p>
                ) : (
                  <div className="space-y-2">
                    {viewingUserBookings.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between p-3 rounded-lg border border-stone-200 bg-white"
                      >
                        <div>
                          <p className="font-semibold text-stone-900">{b.eventName}</p>
                          <p className="text-[11px] text-stone-500 font-mono">
                            {b.bookingNumber} · {b.venueName} · {b.eventDate}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-stone-900 tabular-nums">
                            ₹{b.totalAmount.toLocaleString('en-IN')}
                          </p>
                          <p className="text-[11px] text-stone-500">{b.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border border-stone-200 w-full max-w-xl max-h-[90vh] overflow-y-auto"
          >
            <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between sticky top-0 bg-white">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                {editingUser ? 'Edit Registered User' : 'Add Registered User'}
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
                  <label className="block font-semibold text-stone-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">City</label>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-stone-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">ID Proof Type</label>
                  <select
                    value={form.idProofType}
                    onChange={(e) =>
                      setForm({ ...form, idProofType: e.target.value as IdProofType })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 bg-white"
                  >
                    {ID_PROOF_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">ID Proof Number</label>
                  <input
                    type="text"
                    value={form.idProofNumber}
                    onChange={(e) => setForm({ ...form, idProofNumber: e.target.value })}
                    placeholder="e.g. XXXX-XXXX-4821"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Verification Status
                  </label>
                  <select
                    value={form.verificationStatus}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        verificationStatus: e.target.value as VerificationStatus,
                      })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 bg-white"
                  >
                    {VERIFICATION_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Account Status</label>
                  <select
                    value={form.accountStatus}
                    onChange={(e) =>
                      setForm({ ...form, accountStatus: e.target.value as UserAccountStatus })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 bg-white"
                  >
                    {ACCOUNT_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-stone-700 mb-1">Admin Notes</label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Verification remarks or follow-up notes..."
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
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
                {editingUser ? 'Save Changes' : 'Add User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin Reset User Password Modal */}
      {resetUser && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleResetPassword}
            className="bg-white rounded-xl border border-stone-200 w-full max-w-md overflow-hidden shadow-xl"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#7A1020]" />
                <h3 className="font-serif text-base font-bold text-stone-900">
                  Reset User Password
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setResetUser(null)}
                className="p-1 rounded-md text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-xs">
              <div>
                <p className="font-semibold text-stone-900">{resetUser.name}</p>
                <p className="text-stone-500">{resetUser.email}</p>
                {resetUser.passwordResetRequestedAt && (
                  <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 mt-2">
                    Reset requested on {formatDate(resetUser.passwordResetRequestedAt)}. Verify
                    user identity before sharing the new temporary password.
                  </p>
                )}
              </div>
              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  New Temporary Password *
                </label>
                <input
                  type="text"
                  minLength={6}
                  required
                  value={tempPassword}
                  onChange={(e) => setTempPassword(e.target.value)}
                  placeholder="Enter at least 6 characters"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
                />
                <p className="text-[11px] text-stone-400 mt-1">
                  Setting a new password will revoke any active sessions for this user.
                </p>
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-stone-200 flex items-center justify-end gap-2 bg-stone-50">
              <button
                type="button"
                onClick={() => setResetUser(null)}
                className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={resettingPw}
                className="inline-flex items-center gap-1.5 bg-[#7A1020] hover:bg-[#5A0815] text-white px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
              >
                {resettingPw && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save Password
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
