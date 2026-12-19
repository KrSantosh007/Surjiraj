import React, { useRef, useState } from 'react';
import { Upload, Link as LinkIcon, Loader2, X } from 'lucide-react';
import { uploadAdminImage } from '../../lib/api';
import { SafeImage } from '../common/SafeImage';

interface ImageUploadFieldProps {
  token: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  token,
  label,
  value,
  onChange,
  helperText = 'Upload JPEG, PNG, WebP, or GIF up to 8 MB, or paste an image URL.',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const result = await uploadAdminImage(token, file);
      onChange(result.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold text-stone-700">{label}</label>
        <div className="inline-flex items-center bg-stone-100 p-0.5 rounded-lg text-xs">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
              mode === 'upload'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Upload className="w-3 h-3" />
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2.5 py-1 rounded-md font-medium transition-colors flex items-center gap-1 whitespace-nowrap ${
              mode === 'url'
                ? 'bg-white text-stone-900 shadow-2xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <LinkIcon className="w-3 h-3" />
            Image URL
          </button>
        </div>
      </div>

      {value && (
        <div className="relative h-40 w-full rounded-lg overflow-hidden border border-stone-200 bg-stone-100">
          <SafeImage
            src={value}
            alt="Preview"
            fallbackLabel="Preview unavailable"
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Remove selected image"
            className="absolute top-2 right-2 p-1.5 rounded-md bg-black/70 text-white hover:bg-black transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="absolute bottom-2 left-2 bg-black/70 text-white text-[11px] px-2 py-0.5 rounded">
            {value.startsWith('/uploads/') || value.startsWith('/branding/')
              ? 'Bundled asset'
              : value.includes('firebasestorage.googleapis.com')
                ? 'Firebase Storage'
                : 'External URL'}
          </div>
        </div>
      )}

      {mode === 'upload' ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            void handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => !uploading && inputRef.current?.click()}
          className={`border border-dashed rounded-lg px-4 py-5 text-center cursor-pointer transition-colors ${
            dragActive
              ? 'border-[#7A1020] bg-[#FFF2F2]/60'
              : 'border-stone-300 bg-stone-50 hover:border-[#7A1020]/60'
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={(e) => void handleFile(e.target.files?.[0])}
            className="hidden"
          />
          {uploading ? (
            <div className="flex items-center justify-center gap-2 text-xs font-medium text-[#7A1020]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Uploading image to Firebase Storage...</span>
            </div>
          ) : (
            <div className="space-y-1">
              <Upload className="w-5 h-5 text-[#7A1020] mx-auto" />
              <p className="text-xs font-semibold text-stone-800">
                Click to choose a file or drag and drop
              </p>
              <p className="text-[11px] text-stone-500">{helperText}</p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-1">
          <input
            type="url"
            value={value}
            onChange={(e) => {
              setError(null);
              onChange(e.target.value);
            }}
            placeholder="https://example.com/photo.jpg"
            className="w-full bg-white border border-stone-300 rounded-lg px-3 py-2 text-xs text-stone-900 focus:outline-hidden focus:border-[#7A1020]"
          />
          <p className="text-[11px] text-stone-500">
            Paste a direct HTTPS image link or switch to Upload File to store an image on the server.
          </p>
        </div>
      )}

      {error && <p className="text-xs text-red-700 font-medium">{error}</p>}
    </div>
  );
};
