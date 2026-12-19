import React, { useEffect, useState } from 'react';
import { Loader2, Save, Lock } from 'lucide-react';
import type { SiteSettings } from '../../types';
import { changeAdminPassword, updateAdminSiteSettings } from '../../lib/api';
import { ImageUploadField } from './ImageUploadField';

interface SiteSettingsManagerProps {
  token: string;
  authMode: 'env' | 'local' | 'unconfigured';
  siteSettings: SiteSettings;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

export const SiteSettingsManager: React.FC<SiteSettingsManagerProps> = ({
  token,
  authMode,
  siteSettings,
  onRefresh,
  onToast,
}) => {
  const [form, setForm] = useState<SiteSettings>(siteSettings);
  const [saving, setSaving] = useState(false);

  const [newUsername, setNewUsername] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setForm(siteSettings);
  }, [siteSettings]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSiteSettings(token, form);
      onToast('success', 'Storefront content updated live.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save site settings.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      onToast('error', 'New password must be at least 4 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast('error', 'New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await changeAdminPassword(token, currentPassword, newPassword, newUsername.trim() || undefined);
      setNewUsername('');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast('success', 'Admin credentials updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h2 className="font-serif text-2xl font-bold text-stone-900">Frontend &amp; Site Settings</h2>
        <p className="text-sm text-stone-600 mt-0.5">
          Control the announcement banner, hero headline, background image, and contact info across the live website.
        </p>
      </div>

      <form
        onSubmit={handleSaveSettings}
        className="bg-white border border-stone-200 rounded-xl p-6 space-y-5"
      >
        <h3 className="font-serif text-lg font-bold text-stone-900 border-b border-stone-100 pb-3">
          Hero Banner &amp; Branding
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Brand Name</label>
            <input
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Top Announcement Banner Text
            </label>
            <input
              type="text"
              value={form.announcementText}
              onChange={(e) => setForm({ ...form, announcementText: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Hero Headline (Line 1)
            </label>
            <input
              type="text"
              required
              value={form.heroTitle}
              onChange={(e) => setForm({ ...form, heroTitle: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Hero Highlight (Line 2)
            </label>
            <input
              type="text"
              value={form.heroHighlight}
              onChange={(e) => setForm({ ...form, heroHighlight: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Hero Subtitle
            </label>
            <textarea
              rows={2}
              value={form.heroSubtitle}
              onChange={(e) => setForm({ ...form, heroSubtitle: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
        </div>

        <ImageUploadField
          token={token}
          label="Hero Background Image"
          value={form.heroImage}
          onChange={(url) => setForm({ ...form, heroImage: url })}
        />

        <h3 className="font-serif text-lg font-bold text-stone-900 border-b border-stone-100 pb-3 pt-2">
          Contact Details (Header &amp; Footer)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Hotline Phone</label>
            <input
              type="text"
              value={form.hotlinePhone}
              onChange={(e) => setForm({ ...form, hotlinePhone: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 mb-1">Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Business Hours
            </label>
            <input
              type="text"
              value={form.businessHours}
              onChange={(e) => setForm({ ...form, businessHours: e.target.value })}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-stone-100 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save &amp; Publish Changes
          </button>
        </div>
      </form>

      {/* Security / Admin Password */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
          <Lock className="w-4 h-4 text-[#7A1020]" />
          <h3 className="font-serif text-lg font-bold text-stone-900">Admin Access Security</h3>
        </div>

        {authMode === 'env' ? (
          <p className="text-xs text-stone-600 leading-relaxed">
            Admin sign-in is currently controlled by the server environment secret{' '}
            <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono">ADMIN_PASSCODE</code>.
            Update it in your Secrets panel to rotate the passcode.
          </p>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                New Admin ID (optional)
              </label>
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Leave blank to keep current ID"
                className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                New Password (min 4 characters)
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={savingPassword}
              className="inline-flex items-center gap-2 bg-stone-900 hover:bg-black text-white px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
            >
              {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Update Credentials
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
