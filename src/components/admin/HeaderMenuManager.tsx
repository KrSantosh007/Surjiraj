import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Plus,
  RotateCcw,
  Save,
  Upload,
  Loader2,
  X,
  Image as ImageIcon,
  ExternalLink,
} from 'lucide-react';
import type { HeaderMenuIcon, HeaderMenuItem, SiteSettings } from '../../types';
import { DEFAULT_HEADER_MENU } from '../../data/defaults';
import { resetAdminHeaderMenu, updateAdminHeader, uploadAdminImage } from '../../lib/api';
import { SafeImage } from '../common/SafeImage';

interface HeaderMenuManagerProps {
  token: string;
  siteSettings: SiteSettings;
  onRefresh: () => Promise<void>;
  onToast: (type: 'success' | 'error', text: string) => void;
}

const TARGET_PRESETS: { value: string; label: string }[] = [
  { value: 'home', label: 'Home Page' },
  { value: 'venues', label: 'Venues Listing' },
  { value: 'catering', label: 'Catering Page' },
  { value: 'event-management', label: 'Event Management' },
  { value: 'gallery', label: 'Photo Gallery' },
  { value: 'about', label: 'About Us' },
  { value: 'contact', label: 'Contact Page' },
  { value: 'booking-wizard', label: 'Booking Wizard' },
  { value: 'dashboard', label: 'Customer Dashboard' },
  { value: 'admin', label: 'Admin Dashboard' },
  { value: '__custom__', label: 'Custom External URL (https://...)' },
];

const ICON_OPTIONS: { value: HeaderMenuIcon; label: string }[] = [
  { value: 'home', label: 'Home' },
  { value: 'venues', label: 'Venues' },
  { value: 'catering', label: 'Catering' },
  { value: 'event-management', label: 'Events' },
  { value: 'gallery', label: 'Gallery' },
  { value: 'about', label: 'Info / About' },
  { value: 'contact', label: 'Map / Contact' },
  { value: 'booking', label: 'Booking' },
  { value: 'calendar', label: 'Calendar' },
  { value: 'star', label: 'Highlight Star' },
];

function createEmptyItem(nextOrder: number): HeaderMenuItem {
  return {
    id: `nav-${Math.random().toString(36).slice(2, 9)}`,
    label: '',
    targetTab: 'venues',
    subtitle: '',
    badge: '',
    icon: 'star',
    visible: true,
    sortOrder: nextOrder,
  };
}

function getTargetDisplay(targetTab: string): string {
  const preset = TARGET_PRESETS.find((p) => p.value === targetTab);
  if (preset) return preset.label;
  return targetTab;
}

/**
 * Removes uniform light/off-white backgrounds from an uploaded logo using
 * corner-sampled Euclidean color distance + edge un-premultiplication, then
 * trims empty transparent margins for a crisp header logo PNG.
 */
async function removeLightBackgroundToPng(file: File): Promise<File> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not decode uploaded logo image.'));
      el.src = objectUrl;
    });

    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (!w || !h) return file;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0);
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;

    // Sample average background RGB from 4 corners
    const coords = [
      [Math.min(2, w - 1), Math.min(2, h - 1)],
      [Math.max(0, w - 3), Math.min(2, h - 1)],
      [Math.min(2, w - 1), Math.max(0, h - 3)],
      [Math.max(0, w - 3), Math.max(0, h - 3)],
    ];
    let br = 0;
    let bg = 0;
    let bb = 0;
    let opaqueCorners = 0;
    for (const [cx, cy] of coords) {
      const idx = (cy * w + cx) * 4;
      if (data[idx + 3] > 200) {
        br += data[idx];
        bg += data[idx + 1];
        bb += data[idx + 2];
        opaqueCorners += 1;
      }
    }

    // If corners are already transparent, keep alpha and just trim margins
    const shouldStripBg = opaqueCorners >= 3;
    if (shouldStripBg) {
      br /= opaqueCorners;
      bg /= opaqueCorners;
      bb /= opaqueCorners;
      const lum = 0.299 * br + 0.587 * bg + 0.114 * bb;
      if (lum > 180) {
        const low = 16;
        const high = 72;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i + 3] === 0) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const dist = Math.hypot(r - br, g - bg, b - bb);
          if (dist <= low) {
            data[i] = 0;
            data[i + 1] = 0;
            data[i + 2] = 0;
            data[i + 3] = 0;
          } else if (dist < high) {
            const alpha = (dist - low) / (high - low);
            const inv = 1 / Math.max(alpha, 0.15);
            data[i] = Math.max(0, Math.min(255, Math.round((r - (1 - alpha) * br) * inv)));
            data[i + 1] = Math.max(0, Math.min(255, Math.round((g - (1 - alpha) * bg) * inv)));
            data[i + 2] = Math.max(0, Math.min(255, Math.round((b - (1 - alpha) * bb) * inv)));
            data[i + 3] = Math.round(alpha * 255);
          }
        }
        ctx.putImageData(imageData, 0, 0);
      }
    }

    // Find bounding box of visible pixels to trim blank margins
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        if (data[(y * w + x) * 4 + 3] > 10) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    let outCanvas = canvas;
    if (maxX >= minX && maxY >= minY) {
      const pad = 10;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(w - sx, maxX - minX + 1 + pad * 2);
      const sh = Math.min(h - sy, maxY - minY + 1 + pad * 2);
      outCanvas = document.createElement('canvas');
      outCanvas.width = sw;
      outCanvas.height = sh;
      const octx = outCanvas.getContext('2d');
      if (octx) {
        octx.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
      }
    }

    const blob = await new Promise<Blob | null>((resolve) =>
      outCanvas.toBlob(resolve, 'image/png')
    );
    if (!blob) return file;
    const baseName = file.name.replace(/\.[^.]+$/, '') || 'logo';
    return new File([blob], `${baseName}-transparent.png`, { type: 'image/png' });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export const HeaderMenuManager: React.FC<HeaderMenuManagerProps> = ({
  token,
  siteSettings,
  onRefresh,
  onToast,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [brandName, setBrandName] = useState(siteSettings.brandName ?? '');
  const [headerSubBrand, setHeaderSubBrand] = useState(siteSettings.headerSubBrand ?? '');
  const [tagline, setTagline] = useState(siteSettings.tagline ?? '');
  const [showBrandNameInHeader, setShowBrandNameInHeader] = useState(
    Boolean(siteSettings.showBrandNameInHeader)
  );
  const [showSubBrandInHeader, setShowSubBrandInHeader] = useState(
    Boolean(siteSettings.showSubBrandInHeader)
  );
  const [showHeaderTagline, setShowHeaderTagline] = useState(
    Boolean(siteSettings.showHeaderTagline)
  );
  const [autoRemoveBg, setAutoRemoveBg] = useState(true);
  const [logoUrl, setLogoUrl] = useState(siteSettings.logoUrl || '');
  const [logoUrlInput, setLogoUrlInput] = useState('');
  const [menuItems, setMenuItems] = useState<HeaderMenuItem[]>(
    siteSettings.headerMenu && siteSettings.headerMenu.length > 0
      ? [...siteSettings.headerMenu].sort((a, b) => a.sortOrder - b.sortOrder)
      : structuredClone(DEFAULT_HEADER_MENU)
  );

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [removingLogo, setRemovingLogo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);

  // Add / Edit Menu Item modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftItem, setDraftItem] = useState<HeaderMenuItem>(createEmptyItem(1));
  const [useCustomUrl, setUseCustomUrl] = useState(false);

  useEffect(() => {
    setBrandName(siteSettings.brandName ?? '');
    setHeaderSubBrand(siteSettings.headerSubBrand ?? '');
    setTagline(siteSettings.tagline ?? '');
    setShowBrandNameInHeader(Boolean(siteSettings.showBrandNameInHeader));
    setShowSubBrandInHeader(Boolean(siteSettings.showSubBrandInHeader));
    setShowHeaderTagline(Boolean(siteSettings.showHeaderTagline));
    setLogoUrl(siteSettings.logoUrl || '');
    setMenuItems(
      siteSettings.headerMenu && siteSettings.headerMenu.length > 0
        ? [...siteSettings.headerMenu].sort((a, b) => a.sortOrder - b.sortOrder)
        : structuredClone(DEFAULT_HEADER_MENU)
    );
  }, [siteSettings]);

  const handleUploadLogoFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadingLogo(true);
    try {
      let processedFile = file;
      if (autoRemoveBg && /^image\/(jpeg|png|webp)$/.test(file.type)) {
        processedFile = await removeLightBackgroundToPng(file).catch(() => file);
      }
      const uploaded = await uploadAdminImage(token, processedFile);
      await updateAdminHeader(token, { logoUrl: uploaded.url });
      setLogoUrl(uploaded.url);
      onToast(
        'success',
        autoRemoveBg
          ? 'Logo background removed and published clearly to the header!'
          : 'Logo uploaded and published to the storefront header.'
      );
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Logo upload failed.');
    } finally {
      setUploadingLogo(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleApplyLogoUrl = async () => {
    const trimmed = logoUrlInput.trim();
    if (!trimmed) return;
    setUploadingLogo(true);
    try {
      await updateAdminHeader(token, { logoUrl: trimmed });
      setLogoUrl(trimmed);
      setLogoUrlInput('');
      onToast('success', 'Logo URL saved and published.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Invalid logo URL.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    setRemovingLogo(true);
    try {
      await updateAdminHeader(token, { logoUrl: '' });
      setLogoUrl('');
      onToast('success', 'Logo removed. Default SR emblem restored.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to remove logo.');
    } finally {
      setRemovingLogo(false);
    }
  };

  const openAddItem = () => {
    setEditingIndex(null);
    setDraftItem(createEmptyItem(menuItems.length + 1));
    setUseCustomUrl(false);
    setModalOpen(true);
  };

  const openEditItem = (index: number) => {
    const item = menuItems[index];
    const isPreset = TARGET_PRESETS.some(
      (p) => p.value !== '__custom__' && p.value === item.targetTab
    );
    setEditingIndex(index);
    setDraftItem({ ...item });
    setUseCustomUrl(!isPreset);
    setModalOpen(true);
  };

  const handleSaveMenuItemModal = (e: React.FormEvent) => {
    e.preventDefault();
    const label = draftItem.label.trim();
    const targetTab = draftItem.targetTab.trim();
    if (!label || !targetTab) {
      onToast('error', 'Menu label and destination are required.');
      return;
    }
    if (useCustomUrl && !/^https?:\/\//i.test(targetTab)) {
      onToast('error', 'Custom URL must start with https:// or http://');
      return;
    }

    const cleaned: HeaderMenuItem = {
      ...draftItem,
      label,
      targetTab,
      subtitle: (draftItem.subtitle || '').trim(),
      badge: (draftItem.badge || '').trim(),
    };

    const next = [...menuItems];
    if (editingIndex === null) {
      next.push(cleaned);
    } else {
      next[editingIndex] = cleaned;
    }
    setMenuItems(next.map((item, idx) => ({ ...item, sortOrder: idx + 1 })));
    setModalOpen(false);
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= menuItems.length) return;
    const next = [...menuItems];
    const temp = next[index];
    next[index] = next[targetIdx];
    next[targetIdx] = temp;
    setMenuItems(next.map((item, idx) => ({ ...item, sortOrder: idx + 1 })));
  };

  const toggleVisible = (index: number) => {
    setMenuItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, visible: !item.visible } : item))
    );
  };

  const removeItem = (index: number) => {
    if (menuItems.length <= 1) {
      onToast('error', 'At least one menu item is required.');
      return;
    }
    setMenuItems((prev) =>
      prev.filter((_, idx) => idx !== index).map((item, idx) => ({ ...item, sortOrder: idx + 1 }))
    );
  };

  const handleSaveAll = async () => {
    const visibleCount = menuItems.filter((i) => i.visible).length;
    if (visibleCount === 0) {
      onToast('error', 'Keep at least one header menu link visible.');
      return;
    }
    setSaving(true);
    try {
      await updateAdminHeader(token, {
        brandName: brandName.trim(),
        headerSubBrand: headerSubBrand.trim(),
        tagline: tagline.trim(),
        showBrandNameInHeader,
        showSubBrandInHeader,
        showHeaderTagline,
        logoUrl,
        headerMenu: menuItems.map((item, idx) => ({ ...item, sortOrder: idx + 1 })),
      });
      onToast('success', 'Header menu and branding published to the live storefront.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save header settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaultMenu = async () => {
    setResetting(true);
    try {
      await resetAdminHeaderMenu(token);
      onToast('success', 'Header menu restored to default links.');
      await onRefresh();
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to reset menu.');
    } finally {
      setResetting(false);
    }
  };

  const initials = (brandName || 'SR')
    .split(/\s+/)
    .map((w) => w[0] || '')
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'SR';

  const visibleMenu = menuItems.filter((i) => i.visible);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-bold text-stone-900">Header Menu &amp; Logo</h2>
          <p className="text-sm text-stone-600 mt-0.5">
            Upload or remove your storefront logo and manage desktop &amp; mobile navigation links.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleSaveAll()}
          disabled={saving}
          className="inline-flex items-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap disabled:opacity-60 self-start sm:self-auto"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save &amp; Publish Header
        </button>
      </div>

      {/* Live Preview Strip */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-4 py-2 border-b border-stone-100 bg-stone-50 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-stone-600 uppercase tracking-wide">
            Live Header Preview
          </span>
          <span className="text-[11px] text-stone-500">
            {visibleMenu.length} visible links · {menuItems.length - visibleMenu.length} hidden
          </span>
        </div>
        <div className="bg-[#FFFDF8] px-5 py-3 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-3 shrink-0">
            {logoUrl ? (
              <SafeImage
                src={logoUrl}
                alt={brandName || 'Brand Logo'}
                fallbackLabel={initials}
                className="h-14 w-auto max-w-[200px] object-contain shrink-0"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#7A1020] to-[#3B0B12] border-2 border-[#C99A3A] flex items-center justify-center text-amber-200 font-serif font-bold text-sm shrink-0">
                {initials}
              </div>
            )}
            {(showBrandNameInHeader || showSubBrandInHeader || showHeaderTagline) && (
              <div>
                <div className="flex items-baseline gap-1.5">
                  {showBrandNameInHeader && brandName && (
                    <span className="font-serif text-lg font-extrabold text-[#7A1020] whitespace-nowrap">
                      {brandName}
                    </span>
                  )}
                  {showSubBrandInHeader && headerSubBrand && (
                    <span className="text-[10px] uppercase tracking-widest font-semibold text-[#C99A3A] whitespace-nowrap">
                      {headerSubBrand}
                    </span>
                  )}
                </div>
                {showHeaderTagline && tagline && (
                  <p className="font-cursive text-xs text-[#8B6B23] -mt-0.5 whitespace-nowrap">
                    {tagline}
                  </p>
                )}
              </div>
            )}
          </div>

          <nav className="flex items-center gap-4 shrink-0">
            {visibleMenu.map((item) => (
              <span
                key={item.id}
                className="text-xs font-medium text-stone-700 whitespace-nowrap"
              >
                {item.label}
              </span>
            ))}
          </nav>
        </div>
      </div>

      {/* Logo Upload & Remove + Branding */}
      <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-[#7A1020]" />
            <h3 className="font-serif text-lg font-bold text-stone-900">Storefront Logo &amp; Brand</h3>
          </div>
          {logoUrl && (
            <button
              type="button"
              disabled={removingLogo}
              onClick={() => void handleRemoveLogo()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-xs font-semibold disabled:opacity-60"
            >
              {removingLogo ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
              Remove Logo
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Current Logo Preview */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="h-36 rounded-xl border border-stone-200 bg-[#FCFAF7] flex flex-col items-center justify-center p-4 gap-2">
              {logoUrl ? (
                <>
                  <SafeImage
                    src={logoUrl}
                    alt="Current Brand Logo"
                    fallbackLabel="Logo"
                    className="max-h-20 max-w-full object-contain"
                  />
                  <span className="text-[11px] text-emerald-700 font-medium">
                    Custom logo active ({logoUrl.startsWith('/uploads/') ? 'Uploaded file' : 'URL'})
                  </span>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#7A1020] to-[#3B0B12] border-2 border-[#C99A3A] flex items-center justify-center text-amber-200 font-serif font-bold text-xl">
                    {initials}
                  </div>
                  <span className="text-[11px] text-stone-500">Using default monogram emblem</span>
                </>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={(e) => void handleUploadLogoFile(e.target.files?.[0])}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingLogo}
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#3B0B12] hover:bg-[#5A0815] text-amber-100 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-60"
            >
              {uploadingLogo ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 text-[#DFBE72]" />
              )}
              {logoUrl ? 'Upload New Logo' : 'Upload Logo File'}
            </button>
            <label className="flex items-center justify-center gap-2 text-[11px] font-medium text-stone-700 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={autoRemoveBg}
                onChange={(e) => setAutoRemoveBg(e.target.checked)}
                className="rounded border-stone-300 accent-[#7A1020]"
              />
              Auto-remove light background (transparent PNG)
            </label>
            <p className="text-[11px] text-stone-500 text-center">
              PNG, JPEG, WebP or GIF (max 8 MB). Blank margins are trimmed automatically.
            </p>
          </div>

          {/* URL option + Brand Text */}
          <div className="lg:col-span-8 space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-stone-700 mb-1">
                Or Paste Direct Logo Image URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={logoUrlInput}
                  onChange={(e) => setLogoUrlInput(e.target.value)}
                  placeholder="https://example.com/logo.png"
                  className="flex-1 border border-stone-300 rounded-lg px-3 py-2"
                />
                <button
                  type="button"
                  disabled={uploadingLogo || !logoUrlInput.trim()}
                  onClick={() => void handleApplyLogoUrl()}
                  className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold disabled:opacity-50 whitespace-nowrap"
                >
                  Apply URL
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-stone-100">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-stone-700">Brand Name (optional)</label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showBrandNameInHeader}
                      onChange={(e) => setShowBrandNameInHeader(e.target.checked)}
                      className="rounded border-stone-300 accent-[#7A1020]"
                    />
                    Show in header
                  </label>
                </div>
                <input
                  type="text"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="Optional (leave blank if in logo)"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-stone-700">Sub-Brand Label (optional)</label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showSubBrandInHeader}
                      onChange={(e) => setShowSubBrandInHeader(e.target.checked)}
                      className="rounded border-stone-300 accent-[#7A1020]"
                    />
                    Show in header
                  </label>
                </div>
                <input
                  type="text"
                  value={headerSubBrand}
                  onChange={(e) => setHeaderSubBrand(e.target.value)}
                  placeholder="Optional (e.g. Marriage Lawn)"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-stone-700">Header Tagline (optional)</label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-stone-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showHeaderTagline}
                      onChange={(e) => setShowHeaderTagline(e.target.checked)}
                      className="rounded border-stone-300 accent-[#7A1020]"
                    />
                    Show below logo
                  </label>
                </div>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="Optional (e.g. Where Dreams Meet Celebrations)"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Header Navigation Menu Links */}
      <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-lg font-bold text-stone-900">Header Menu Links</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Reorder, hide/show, rename, add, or delete navigation links across desktop and mobile
              headers. Click <strong>Save &amp; Publish Header</strong> after editing.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={resetting}
              onClick={() => void handleResetDefaultMenu()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 disabled:opacity-50"
            >
              {resetting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RotateCcw className="w-3.5 h-3.5" />
              )}
              Reset Default
            </button>
            <button
              type="button"
              onClick={openAddItem}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#7A1020] hover:bg-[#5A0815] text-white text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Menu Link
            </button>
          </div>
        </div>

        <div className="divide-y divide-stone-100">
          {menuItems.map((item, idx) => {
            const isExternal = /^https?:\/\//i.test(item.targetTab);
            return (
              <div
                key={item.id}
                className={`px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  item.visible ? 'bg-white' : 'bg-stone-50/70 opacity-70'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-md bg-stone-100 text-stone-600 text-[11px] font-bold flex items-center justify-center tabular-nums shrink-0">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-stone-900">{item.label}</span>
                      {!item.visible && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-stone-200 text-stone-700">
                          Hidden
                        </span>
                      )}
                      {item.badge && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded border border-[#E8E2DA] bg-[#FCFAF7] text-stone-600">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-stone-500 flex items-center gap-1 truncate">
                      {isExternal && <ExternalLink className="w-3 h-3 shrink-0" />}
                      <span className="truncate">
                        {getTargetDisplay(item.targetTab)}
                        {item.subtitle ? ` · ${item.subtitle}` : ''}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0 self-end sm:self-auto">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    title="Move up"
                    className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === menuItems.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    title="Move down"
                    className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleVisible(idx)}
                    title={item.visible ? 'Hide from header' : 'Show in header'}
                    className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                  >
                    {item.visible ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditItem(idx)}
                    title="Edit link"
                    className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    title="Delete link"
                    className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="px-6 py-4 border-t border-stone-200 bg-stone-50 flex justify-end">
          <button
            type="button"
            onClick={() => void handleSaveAll()}
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#7A1020] hover:bg-[#5A0815] text-white px-5 py-2.5 rounded-lg text-xs font-semibold disabled:opacity-60"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save &amp; Publish Header
          </button>
        </div>
      </div>

      {/* Add / Edit Menu Item Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveMenuItemModal}
            className="bg-white rounded-xl border border-stone-200 w-full max-w-md overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-stone-900">
                {editingIndex === null ? 'Add Header Menu Link' : 'Edit Header Menu Link'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-stone-700 mb-1">Menu Label *</label>
                <input
                  type="text"
                  required
                  maxLength={40}
                  value={draftItem.label}
                  onChange={(e) => setDraftItem({ ...draftItem, label: e.target.value })}
                  placeholder="e.g. Packages, Weddings, Gallery"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2"
                />
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">Destination *</label>
                <select
                  value={useCustomUrl ? '__custom__' : draftItem.targetTab}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') {
                      setUseCustomUrl(true);
                      setDraftItem({
                        ...draftItem,
                        targetTab: draftItem.targetTab.startsWith('http')
                          ? draftItem.targetTab
                          : 'https://',
                      });
                    } else {
                      setUseCustomUrl(false);
                      setDraftItem({ ...draftItem, targetTab: e.target.value });
                    }
                  }}
                  className="w-full border border-stone-300 rounded-lg px-3 py-2 bg-white"
                >
                  {TARGET_PRESETS.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              {useCustomUrl && (
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Custom External URL *
                  </label>
                  <input
                    type="url"
                    required
                    value={draftItem.targetTab}
                    onChange={(e) => setDraftItem({ ...draftItem, targetTab: e.target.value })}
                    placeholder="https://example.com/brochure"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">Mobile Icon</label>
                  <select
                    value={draftItem.icon || 'star'}
                    onChange={(e) =>
                      setDraftItem({ ...draftItem, icon: e.target.value as HeaderMenuIcon })
                    }
                    className="w-full border border-stone-300 rounded-lg px-3 py-2 bg-white"
                  >
                    {ICON_OPTIONS.map((ic) => (
                      <option key={ic.value} value={ic.value}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-stone-700 mb-1">
                    Mobile Badge (optional)
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={draftItem.badge || ''}
                    onChange={(e) => setDraftItem({ ...draftItem, badge: e.target.value })}
                    placeholder="e.g. New, Hot"
                    className="w-full border border-stone-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-stone-700 mb-1">
                  Mobile Drawer Subtitle (optional)
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={draftItem.subtitle || ''}
                  onChange={(e) => setDraftItem({ ...draftItem, subtitle: e.target.value })}
                  placeholder="Short description shown on mobile menu"
                  className="w-full border border-stone-300 rounded-lg px-3 py-2"
                />
              </div>

              <label className="inline-flex items-center gap-2 font-semibold text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draftItem.visible}
                  onChange={(e) => setDraftItem({ ...draftItem, visible: e.target.checked })}
                  className="rounded border-stone-300 accent-[#7A1020]"
                />
                Visible in storefront header
              </label>
            </div>

            <div className="px-5 py-3.5 border-t border-stone-200 bg-stone-50 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-stone-300 bg-white text-xs font-semibold text-stone-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#7A1020] hover:bg-[#5A0815] text-white text-xs font-semibold"
              >
                {editingIndex === null ? 'Add to Menu' : 'Apply Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
