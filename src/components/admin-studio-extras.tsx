import React, { useState, useEffect, useRef } from 'react';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  Clock,
  Cpu,
  Crop,
  Download,
  Eye,
  FileSearch,
  ImagePlus,
  KeyRound,
  Lock,
  Monitor,
  Move,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Terminal,
  Trash2,
  Upload,
  UserCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  Project,
  ProjectArchitectureNode,
  ProjectBenchmark,
} from '../types/project';
import {
  PortfolioAnalyticsState,
  ANALYTICS_STORAGE_KEY,
  DEFAULT_ADMIN_PASSCODE,
  createInitialAnalyticsState,
  getTopViewedProjects,
  loadLocalAnalytics,
  verifyAdminPasscode,
} from '../lib/analytics-store';
import {
  AuditActionType,
  AuditActorIdentity,
  AuditSectionType,
  CMS_AUDIT_EVENT_NAME,
  CMS_AUDIT_STORAGE_KEY,
  CmsAuditLogState,
  createInitialAuditLogState,
  filterAuditLogEntries,
  loadAuditActor,
  loadLocalAuditLog,
  recordCmsAuditMutation,
  saveAuditActor,
} from '../lib/audit-log-store';
import { getProjectCaseStudy } from '../lib/case-study-data';
import {
  CROP_PRESET_OPTIONS,
  CropPreset,
  CropTransform,
  clampCropTransform,
  computeSourceCropRect,
  createInitialCropTransform,
} from '../lib/image-crop';
import { HeroSection } from './hero-section';
import { ProjectGrid } from './project-grid';
import { BentoMiddleRow } from './bento-middle-row';
import { LowerSplitRow } from './lower-split-row';
import { ProjectsPage } from '../pages/projects-page';
import { AboutPage } from '../pages/about-page';
import { ExperiencePage } from '../pages/experience-page';
import { ResearchPage } from '../pages/research-page';

/* ============================================================================
   1. ADMIN PASSCODE LOCK GATE
   ============================================================================ */
interface AdminPasscodeGateProps {
  expectedPasscode: string;
  onUnlock: () => void;
  onExit: () => void;
}

export const AdminPasscodeGate: React.FC<AdminPasscodeGateProps> = ({
  expectedPasscode,
  onUnlock,
  onExit,
}) => {
  const [passcode, setPasscode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifying(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      if (res.ok) {
        onUnlock();
        return;
      }
      if (res.status === 401 || res.status === 400) {
        setError('Incorrect passcode. Please check your administrator passcode and try again.');
        return;
      }
    } catch {
      // Offline / static dev fallback
    } finally {
      setVerifying(false);
    }

    if (verifyAdminPasscode(passcode, expectedPasscode)) {
      onUnlock();
    } else {
      setError('Incorrect passcode. Please check your administrator passcode and try again.');
    }
  };

  return (
    <div className="min-h-[76vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#DFD5C7] dark:border-[#342C25] rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
            <Lock className="w-4 h-4" />
            <span>ADMIN SECURITY GATE</span>
          </span>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C554E] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Site</span>
          </button>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#171512] dark:text-[#F5EFE6]">
            Unlock Admin Studio
          </h1>
          <p className="text-xs sm:text-sm text-[#5C554E] dark:text-[#B5ABA0] mt-1.5 leading-relaxed">
            Enter your administrator passcode to edit portfolio items, upload media assets, or inspect visitor telemetry.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-passcode-input"
              className="block text-[11px] font-bold uppercase tracking-wider text-[#5C5349] dark:text-[#B8AFA4] mb-1.5"
            >
              Admin Passcode
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 text-[#8C8277] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-passcode-input"
                type="password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter admin passcode"
                autoFocus
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#DDD2C2] dark:border-[#362E28] text-sm font-mono text-[#171512] dark:text-[#F5EFE6] focus:outline-none focus:border-[#B86B35] dark:focus:border-[#D89D70]"
              />
            </div>
            {error && (
              <p role="alert" className="text-xs font-semibold text-[#C93B2B] dark:text-[#F87171] mt-2">
                {error}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-[11px] font-mono text-[#716B64] dark:text-[#9E9488]">
              Protected admin session
            </span>
            <button
              type="submit"
              disabled={verifying}
              className="px-5 py-2.5 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-extrabold hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
            >
              {verifying ? 'Verifying...' : 'Unlock Control Panel'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/* ============================================================================
   2. DRAG-AND-DROP IMAGE UPLOADER WITH INTERACTIVE CROP STUDIO
   ============================================================================ */
interface AdminImageDropzoneProps {
  label: string;
  currentUrl: string;
  onUploaded: (newUrl: string) => void;
}

interface PendingCropSource {
  src: string;
  filename: string;
  naturalWidth: number;
  naturalHeight: number;
  isSvg: boolean;
}

async function readFileAsDataUrlWithDims(file: File): Promise<PendingCropSource> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const resultStr = String(reader.result || '');
      if (file.type === 'image/svg+xml') {
        resolve({
          src: resultStr,
          filename: file.name,
          naturalWidth: 800,
          naturalHeight: 600,
          isSvg: true,
        });
        return;
      }
      const img = new Image();
      img.onerror = () =>
        resolve({
          src: resultStr,
          filename: file.name,
          naturalWidth: 800,
          naturalHeight: 600,
          isSvg: false,
        });
      img.onload = () => {
        resolve({
          src: resultStr,
          filename: file.name,
          naturalWidth: Math.max(1, img.naturalWidth || img.width || 800),
          naturalHeight: Math.max(1, img.naturalHeight || img.height || 600),
          isSvg: false,
        });
      };
      img.src = resultStr;
    };
    reader.readAsDataURL(file);
  });
}

async function loadExistingUrlForCrop(
  url: string,
  fallbackLabel: string
): Promise<PendingCropSource> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => reject(new Error('Could not load image for cropping'));
    img.onload = () => {
      const cleanName =
        url.split('/').pop()?.split('?')[0] ||
        `${fallbackLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.webp`;
      resolve({
        src: url,
        filename: cleanName,
        naturalWidth: Math.max(1, img.naturalWidth || img.width || 800),
        naturalHeight: Math.max(1, img.naturalHeight || img.height || 600),
        isSvg: url.endsWith('.svg') || url.startsWith('data:image/svg+xml'),
      });
    };
    img.src = url;
  });
}

async function renderCroppedImageToDataUrl(
  source: PendingCropSource,
  transform: CropTransform,
  maxOutputDimension = 1200
): Promise<{ dataUrl: string; outputWidth: number; outputHeight: number }> {
  if (source.isSvg) {
    return {
      dataUrl: source.src,
      outputWidth: source.naturalWidth,
      outputHeight: source.naturalHeight,
    };
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () =>
      resolve({
        dataUrl: source.src,
        outputWidth: source.naturalWidth,
        outputHeight: source.naturalHeight,
      });
    img.onload = () => {
      const natW = Math.max(1, img.naturalWidth || img.width || source.naturalWidth);
      const natH = Math.max(1, img.naturalHeight || img.height || source.naturalHeight);
      const safeTransform = clampCropTransform(transform);
      const rect = computeSourceCropRect(
        natW,
        natH,
        safeTransform,
        maxOutputDimension
      );

      // Step 1: Draw rotated source onto an intermediate canvas so crop coordinates align cleanly
      const rotCanvas = document.createElement('canvas');
      rotCanvas.width = rect.rotatedWidth;
      rotCanvas.height = rect.rotatedHeight;
      const rotCtx = rotCanvas.getContext('2d');
      if (!rotCtx) {
        resolve({
          dataUrl: source.src,
          outputWidth: rect.outputWidth,
          outputHeight: rect.outputHeight,
        });
        return;
      }

      rotCtx.save();
      rotCtx.translate(rect.rotatedWidth / 2, rect.rotatedHeight / 2);
      rotCtx.rotate((safeTransform.rotationDeg * Math.PI) / 180);
      rotCtx.drawImage(img, -natW / 2, -natH / 2, natW, natH);
      rotCtx.restore();

      // Step 2: Extract cropped region into target output canvas
      const outCanvas = document.createElement('canvas');
      outCanvas.width = rect.outputWidth;
      outCanvas.height = rect.outputHeight;
      const outCtx = outCanvas.getContext('2d');
      if (!outCtx) {
        resolve({
          dataUrl: source.src,
          outputWidth: rect.outputWidth,
          outputHeight: rect.outputHeight,
        });
        return;
      }

      outCtx.imageSmoothingEnabled = true;
      outCtx.imageSmoothingQuality = 'high';
      outCtx.drawImage(
        rotCanvas,
        rect.sx,
        rect.sy,
        rect.sWidth,
        rect.sHeight,
        0,
        0,
        rect.outputWidth,
        rect.outputHeight
      );

      resolve({
        dataUrl: outCanvas.toDataURL('image/webp', 0.88),
        outputWidth: rect.outputWidth,
        outputHeight: rect.outputHeight,
      });
    };
    img.src = source.src;
  });
}

export const AdminImageDropzone: React.FC<AdminImageDropzoneProps> = ({
  label,
  currentUrl,
  onUploaded,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pendingCrop, setPendingCrop] = useState<PendingCropSource | null>(null);
  const [cropTransform, setCropTransform] = useState<CropTransform>(() =>
    createInitialCropTransform(label)
  );
  const [livePreviewUrl, setLivePreviewUrl] = useState<string | null>(null);
  const [isPointerPanning, setIsPointerPanning] = useState(false);
  const pointerStartRef = useRef<{
    clientX: number;
    clientY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const openCropForFile = async (file: File) => {
    if (!file.type.startsWith('image/')) return;
    try {
      const loaded = await readFileAsDataUrlWithDims(file);
      const initial = createInitialCropTransform(label);
      setCropTransform(initial);
      setPendingCrop(loaded);
    } catch {
      // Fallback noop if unreadable
    }
  };

  const openCropForExisting = async () => {
    if (!currentUrl) return;
    try {
      const loaded = await loadExistingUrlForCrop(currentUrl, label);
      const initial = createInitialCropTransform(label);
      setCropTransform(initial);
      setPendingCrop(loaded);
    } catch {
      // Fallback noop
    }
  };

  // Update live preview thumbnail whenever pendingCrop or cropTransform changes
  useEffect(() => {
    if (!pendingCrop) {
      setLivePreviewUrl(null);
      return;
    }
    let cancelled = false;
    renderCroppedImageToDataUrl(pendingCrop, cropTransform, 480).then((res) => {
      if (!cancelled) {
        setLivePreviewUrl(res.dataUrl);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [pendingCrop, cropTransform]);

  const finalizeUpload = async (transformToApply: CropTransform, wasCropped: boolean) => {
    if (!pendingCrop) return;
    setUploading(true);
    try {
      const rendered = await renderCroppedImageToDataUrl(
        pendingCrop,
        transformToApply,
        1200
      );
      const res = await fetch('/api/cms/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: pendingCrop.filename,
          dataUrl: rendered.dataUrl,
        }),
      });
      const payload = await res.json();
      const cropSummarySuffix = wasCropped
        ? ` [crop: ${transformToApply.preset}, zoom: ${transformToApply.zoom.toFixed(2)}x, rot: ${transformToApply.rotationDeg}°, ${rendered.outputWidth}×${rendered.outputHeight}px]`
        : ` [original ratio, ${rendered.outputWidth}×${rendered.outputHeight}px]`;

      if (payload?.ok && typeof payload.url === 'string') {
        recordCmsAuditMutation({
          action: 'UPDATE',
          section: 'Security & System',
          targetLabel: label,
          fieldPath: `mediaUpload.${label}`,
          summary: `Uploaded media asset "${pendingCrop.filename}" for ${label}${cropSummarySuffix}`,
          previousValue: currentUrl || '(none)',
          nextValue: payload.url,
        });
        onUploaded(payload.url);
      } else {
        onUploaded(rendered.dataUrl);
      }
      setPendingCrop(null);
    } catch {
      const fallback = await renderCroppedImageToDataUrl(
        pendingCrop,
        transformToApply,
        1200
      );
      onUploaded(fallback.dataUrl);
      setPendingCrop(null);
    } finally {
      setUploading(false);
    }
  };

  const cropRect = pendingCrop
    ? computeSourceCropRect(
        pendingCrop.naturalWidth,
        pendingCrop.naturalHeight,
        cropTransform,
        1200
      )
    : null;

  // Compute percentage box of crop window inside rotated image for visual overlay
  const overlayLeftPct = cropRect
    ? (cropRect.sx / cropRect.rotatedWidth) * 100
    : 0;
  const overlayTopPct = cropRect
    ? (cropRect.sy / cropRect.rotatedHeight) * 100
    : 0;
  const overlayWidthPct = cropRect
    ? (cropRect.sWidth / cropRect.rotatedWidth) * 100
    : 100;
  const overlayHeightPct = cropRect
    ? (cropRect.sHeight / cropRect.rotatedHeight) * 100
    : 100;

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files?.[0];
          if (file) openCropForFile(file);
        }}
        className={`p-3.5 rounded-xl border border-dashed transition-colors flex flex-wrap items-center justify-between gap-3 ${
          isDragging
            ? 'border-[#B86B35] bg-[#B86B35]/10'
            : 'border-[#D8CBB8] dark:border-[#3A312A] bg-[#F4EEE5]/60 dark:bg-[#221D19]'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#DFD5C7] dark:border-[#342C25] bg-[#191614] shrink-0 flex items-center justify-center">
            {currentUrl ? (
              <img
                src={currentUrl}
                alt={label}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            ) : (
              <ImagePlus className="w-4 h-4 text-[#D89D70]" />
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6] truncate">
              {label}
            </div>
            <div className="text-[11px] text-[#5C554E] dark:text-[#A89F94] truncate">
              {uploading
                ? 'Rendering crop & uploading image...'
                : 'Drag & drop to crop & upload, or adjust current image'}
            </div>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) openCropForFile(file);
            e.target.value = '';
          }}
          className="hidden"
        />

        <div className="flex items-center gap-2 shrink-0">
          {currentUrl && (
            <button
              type="button"
              onClick={openCropForExisting}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#FBF7F0] dark:bg-[#191614] border border-[#D8CBB8] dark:border-[#3A312A] text-[#6E452F] dark:text-[#D89D70] text-[11px] font-bold hover:border-[#B86B35] transition-colors cursor-pointer"
              title="Open interactive crop studio to adjust framing, aspect ratio, or zoom"
            >
              <Crop className="w-3.5 h-3.5" />
              <span>Crop / Adjust</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-[11px] font-bold hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          </button>
        </div>
      </div>

      {/* INTERACTIVE IMAGE CROP & FRAMING STUDIO MODAL WORKBENCH */}
      {pendingCrop && cropRect && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Image Crop Studio for ${label}`}
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/75"
        >
          <div className="max-w-3xl w-full rounded-2xl border border-[#C9B8A3] dark:border-[#3F352C] bg-[#FBF7F0] dark:bg-[#1A1714] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            {/* Studio Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E6DDD0] dark:border-[#2C2621] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#6E452F]/15 dark:bg-[#D89D70]/15 text-[#6E452F] dark:text-[#D89D70]">
                  <Crop className="w-4 h-4" />
                </span>
                <div>
                  <div className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    Interactive Crop & Framing Studio · {label}
                  </div>
                  <div className="text-[11px] font-mono text-[#6E655C] dark:text-[#A3988D]">
                    Source: {pendingCrop.naturalWidth}×{pendingCrop.naturalHeight}px → Output:{' '}
                    <strong className="text-[#6E452F] dark:text-[#D89D70]">
                      {cropRect.outputWidth}×{cropRect.outputHeight}px WEBP
                    </strong>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPendingCrop(null)}
                disabled={uploading}
                aria-label="Cancel crop"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#6E655C] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6] bg-[#EFE7DA]/70 dark:bg-[#25201B] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>

            {/* Aspect Ratio Preset Selector Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10.5px] font-mono uppercase tracking-wider font-bold text-[#6E655C] dark:text-[#A89F94] mr-1">
                  Aspect Ratio:
                </span>
                {CROP_PRESET_OPTIONS.map((opt) => {
                  const active = cropTransform.preset === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setCropTransform((prev) =>
                          clampCropTransform({ ...prev, preset: opt.id })
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                          : 'bg-[#EFE7DA] dark:bg-[#25201B] text-[#4A433C] dark:text-[#C5BBB0] hover:border-[#B86B35]'
                      }`}
                    >
                      {opt.label}{' '}
                      <span className="opacity-75 font-normal text-[10.5px]">
                        ({opt.hint})
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCropTransform((prev) =>
                      clampCropTransform({
                        ...prev,
                        rotationDeg: (((prev.rotationDeg + 90) % 360) as
                          | 0
                          | 90
                          | 180
                          | 270),
                      })
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#25201B] text-[#171512] dark:text-[#F5EFE6] text-xs font-bold hover:opacity-90 cursor-pointer"
                  title="Rotate 90 degrees clockwise"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70]" />
                  <span>Rotate 90° ({cropTransform.rotationDeg}°)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCropTransform(createInitialCropTransform(label))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EFE7DA] dark:bg-[#25201B] text-[#5C554E] dark:text-[#B5ABA0] text-xs font-semibold hover:text-[#171512] dark:hover:text-[#F5EFE6] cursor-pointer"
                  title="Reset crop adjustments"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Main Interactive Split: Left Drag-to-Crop Canvas Viewport + Right Sliders & Live Result Preview */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
              {/* Left: Interactive Source Viewport with Rule-of-Thirds Crop Window */}
              <div className="md:col-span-7 flex flex-col">
                <div
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setIsPointerPanning(true);
                    pointerStartRef.current = {
                      clientX: e.clientX,
                      clientY: e.clientY,
                      startPanX: cropTransform.panX,
                      startPanY: cropTransform.panY,
                    };
                  }}
                  onPointerMove={(e) => {
                    if (!isPointerPanning || !pointerStartRef.current) return;
                    const dx = e.clientX - pointerStartRef.current.clientX;
                    const dy = e.clientY - pointerStartRef.current.clientY;
                    const deltaPanX = dx / 120;
                    const deltaPanY = dy / 120;
                    setCropTransform((prev) =>
                      clampCropTransform({
                        ...prev,
                        panX: pointerStartRef.current!.startPanX + deltaPanX,
                        panY: pointerStartRef.current!.startPanY + deltaPanY,
                      })
                    );
                  }}
                  onPointerUp={() => {
                    setIsPointerPanning(false);
                    pointerStartRef.current = null;
                  }}
                  onPointerCancel={() => {
                    setIsPointerPanning(false);
                    pointerStartRef.current = null;
                  }}
                  className="relative w-full h-72 sm:h-80 rounded-xl overflow-hidden bg-[#14110F] border border-[#342C25] flex items-center justify-center p-3 select-none cursor-grab active:cursor-grabbing touch-none"
                >
                  {/* Inner stage aspect-matched to rotated image */}
                  <div
                    style={{
                      aspectRatio: `${cropRect.rotatedWidth} / ${cropRect.rotatedHeight}`,
                    }}
                    className="relative max-w-full max-h-full h-full flex items-center justify-center overflow-hidden rounded-md"
                  >
                    <img
                      src={pendingCrop.src}
                      alt="Crop source preview"
                      referrerPolicy="no-referrer"
                      draggable={false}
                      style={{
                        transform: `rotate(${cropTransform.rotationDeg}deg)`,
                      }}
                      className="w-full h-full object-contain pointer-events-none"
                    />

                    {/* Highlighted Active Crop Box with Rule-of-Thirds Grid & Exterior Mask */}
                    <div
                      style={{
                        left: `${overlayLeftPct}%`,
                        top: `${overlayTopPct}%`,
                        width: `${overlayWidthPct}%`,
                        height: `${overlayHeightPct}%`,
                      }}
                      className="absolute border-2 border-[#D89D70] shadow-[0_0_0_600px_rgba(12,10,9,0.68)] pointer-events-none overflow-hidden"
                    >
                      {/* Rule-of-thirds grid lines */}
                      <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                        <div className="border-r border-b border-white/35" />
                        <div className="border-r border-b border-white/35" />
                        <div className="border-b border-white/35" />
                        <div className="border-r border-b border-white/35" />
                        <div className="border-r border-b border-white/35" />
                        <div className="border-b border-white/35" />
                        <div className="border-r border-white/35" />
                        <div className="border-r border-white/35" />
                        <div />
                      </div>
                      {/* Corner handles */}
                      <div className="absolute top-0 left-0 w-3.5 h-3.5 border-t-2 border-l-2 border-white" />
                      <div className="absolute top-0 right-0 w-3.5 h-3.5 border-t-2 border-r-2 border-white" />
                      <div className="absolute bottom-0 left-0 w-3.5 h-3.5 border-b-2 border-l-2 border-white" />
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 border-b-2 border-r-2 border-white" />
                    </div>
                  </div>

                  <div className="absolute bottom-2.5 left-3 px-2.5 py-1 rounded-md bg-black/80 text-[10.5px] font-mono text-[#F5EFE6] flex items-center gap-1.5 pointer-events-none border border-white/10">
                    <Move className="w-3 h-3 text-[#D89D70] shrink-0" />
                    <span>Drag inside stage to reposition crop frame</span>
                  </div>
                </div>
              </div>

              {/* Right: Precision Sliders & Live Cropped Output Preview */}
              <div className="md:col-span-5 flex flex-col justify-between space-y-3.5">
                {/* Sliders Card */}
                <div className="p-4 rounded-xl bg-[#F4EEE5]/90 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider font-bold text-[#6E452F] dark:text-[#D89D70]">
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Precision Framing Controls</span>
                  </div>

                  {/* Zoom Slider */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#171512] dark:text-[#F5EFE6] mb-1">
                      <span className="inline-flex items-center gap-1.5">
                        <ZoomIn className="w-3.5 h-3.5 text-[#6E452F] dark:text-[#D89D70]" />
                        <span>Zoom Scale</span>
                      </span>
                      <span className="font-mono text-xs text-[#6E452F] dark:text-[#D89D70]">
                        {Math.round(cropTransform.zoom * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Crop Zoom"
                      min={1}
                      max={3}
                      step={0.02}
                      value={cropTransform.zoom}
                      onChange={(e) =>
                        setCropTransform((prev) =>
                          clampCropTransform({
                            ...prev,
                            zoom: parseFloat(e.target.value) || 1,
                          })
                        )
                      }
                      className="w-full accent-[#6E452F] dark:accent-[#D89D70] cursor-pointer"
                    />
                  </div>

                  {/* Horizontal Pan X */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#171512] dark:text-[#F5EFE6] mb-1">
                      <span>Horizontal Offset (Pan X)</span>
                      <span className="font-mono text-xs text-[#6E655C] dark:text-[#A89F94]">
                        {Math.round(cropTransform.panX * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Horizontal Offset Pan X"
                      min={-1}
                      max={1}
                      step={0.02}
                      value={cropTransform.panX}
                      onChange={(e) =>
                        setCropTransform((prev) =>
                          clampCropTransform({
                            ...prev,
                            panX: parseFloat(e.target.value) || 0,
                          })
                        )
                      }
                      className="w-full accent-[#6E452F] dark:accent-[#D89D70] cursor-pointer"
                    />
                  </div>

                  {/* Vertical Pan Y */}
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[#171512] dark:text-[#F5EFE6] mb-1">
                      <span>Vertical Offset (Pan Y)</span>
                      <span className="font-mono text-xs text-[#6E655C] dark:text-[#A89F94]">
                        {Math.round(cropTransform.panY * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      aria-label="Vertical Offset Pan Y"
                      min={-1}
                      max={1}
                      step={0.02}
                      value={cropTransform.panY}
                      onChange={(e) =>
                        setCropTransform((prev) =>
                          clampCropTransform({
                            ...prev,
                            panY: parseFloat(e.target.value) || 0,
                          })
                        )
                      }
                      className="w-full accent-[#6E452F] dark:accent-[#D89D70] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Live Cropped Output Preview */}
                <div className="p-3.5 rounded-xl bg-[#F4EEE5]/90 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#C9B8A3] dark:border-[#3F352C] bg-[#14110F] shrink-0 flex items-center justify-center">
                    {livePreviewUrl && (
                      <img
                        src={livePreviewUrl}
                        alt="Live cropped preview"
                        className="w-full h-full object-contain"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      Live Cropped Result Preview
                    </div>
                    <div className="text-[11px] font-mono text-[#6E655C] dark:text-[#A89F94] mt-0.5">
                      Preset: {cropTransform.preset.toUpperCase()} ·{' '}
                      {cropRect.outputWidth}×{cropRect.outputHeight}px
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6DDD0] dark:border-[#2C2621]">
              <button
                type="button"
                disabled={uploading}
                onClick={() =>
                  finalizeUpload(
                    {
                      zoom: 1,
                      panX: 0,
                      panY: 0,
                      rotationDeg: 0,
                      preset: 'free',
                    },
                    false
                  )
                }
                className="px-3.5 py-2 rounded-xl bg-[#EFE7DA] dark:bg-[#25201B] text-[#4A433C] dark:text-[#C5BBB0] text-xs font-bold hover:opacity-90 cursor-pointer"
              >
                Upload Full Image (Skip Crop)
              </button>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => setPendingCrop(null)}
                  className="px-4 py-2 rounded-xl border border-[#D8CBB8] dark:border-[#3A312A] text-xs font-bold text-[#5C554E] dark:text-[#A89F94] hover:text-[#171512] dark:hover:text-[#F5EFE6] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => finalizeUpload(cropTransform, true)}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-extrabold hover:opacity-95 transition-opacity cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {uploading ? 'Applying Crop & Uploading...' : 'Apply Crop & Upload'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
   3. CASE-STUDY & INTERACTIVE SYSTEM ARCHITECTURE NODES EDITOR
   ============================================================================ */
interface AdminCaseStudyEditorProps {
  project: Project;
  onUpdateProject: (updater: (target: Project) => void) => void;
}

export const AdminCaseStudyEditor: React.FC<AdminCaseStudyEditorProps> = ({
  project,
  onUpdateProject,
}) => {
  const resolved = getProjectCaseStudy(project);
  const challenge = project.challenge ?? resolved.challenge;
  const tradeoffs = project.tradeoffs ?? resolved.tradeoffs;
  const benchmarks = project.benchmarks ?? resolved.benchmarks;
  const nodes = project.architectureNodes ?? resolved.architectureNodes;

  const inputClass =
    'w-full px-3 py-2 rounded-xl bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#DDD2C2] dark:border-[#362E28] text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none focus:border-[#B86B35] dark:focus:border-[#D89D70]';
  const labelClass =
    'block text-[10.5px] font-bold uppercase tracking-wider text-[#5C5349] dark:text-[#B8AFA4] mb-1';

  return (
    <div className="mt-6 pt-5 border-t border-[#E8E0D4] dark:border-[#2C2621] space-y-5">
      <div>
        <span className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#B86B35] dark:text-[#D89D70]">
          DEEP-DIVE CASE STUDY DRAWER & INTERACTIVE ARCHITECTURE NODES
        </span>
        <h4 className="text-sm sm:text-base font-extrabold text-[#171512] dark:text-[#F5EFE6]">
          Customize Problem Statement, Trade-offs, Benchmarks & Clickable Pipeline Stages
        </h4>
      </div>

      {/* Challenge & Tradeoffs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
          <label className={labelClass}>Problem & Engineering Challenge</label>
          <textarea
            rows={4}
            value={challenge}
            onChange={(e) =>
              onUpdateProject((p) => {
                p.challenge = e.target.value;
              })
            }
            className={inputClass}
          />
        </div>

        <div className="p-4 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
          <label className={labelClass}>
            Architectural Trade-offs & Decisions (1 bullet per line)
          </label>
          <textarea
            rows={4}
            value={tradeoffs.join('\n')}
            onChange={(e) =>
              onUpdateProject((p) => {
                p.tradeoffs = e.target.value
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean);
              })
            }
            className={inputClass}
          />
        </div>
      </div>

      {/* Interactive 4-Stage Architecture Nodes */}
      <div className="p-4 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#B86B35] dark:text-[#D89D70]" />
            <span className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              Interactive System Architecture Pipeline Stages ({nodes.length} Nodes)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {nodes.map((node: ProjectArchitectureNode, idx: number) => (
            <div
              key={node.id || idx}
              className="p-3.5 rounded-xl bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#DFD5C7] dark:border-[#342C25] space-y-2.5"
            >
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelClass}>Stage Label</label>
                  <input
                    type="text"
                    value={node.stage}
                    onChange={(e) =>
                      onUpdateProject((p) => {
                        const list = [...(p.architectureNodes || resolved.architectureNodes)];
                        list[idx] = { ...list[idx], stage: e.target.value };
                        p.architectureNodes = list;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Telemetry Metric</label>
                  <input
                    type="text"
                    value={node.metric}
                    onChange={(e) =>
                      onUpdateProject((p) => {
                        const list = [...(p.architectureNodes || resolved.architectureNodes)];
                        list[idx] = { ...list[idx], metric: e.target.value };
                        p.architectureNodes = list;
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className={labelClass}>Subsystem Node Title</label>
                  <input
                    type="text"
                    value={node.title}
                    onChange={(e) =>
                      onUpdateProject((p) => {
                        const list = [...(p.architectureNodes || resolved.architectureNodes)];
                        list[idx] = { ...list[idx], title: e.target.value };
                        p.architectureNodes = list;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Runtime / Protocol Stack</label>
                  <input
                    type="text"
                    value={node.protocol}
                    onChange={(e) =>
                      onUpdateProject((p) => {
                        const list = [...(p.architectureNodes || resolved.architectureNodes)];
                        list[idx] = { ...list[idx], protocol: e.target.value };
                        p.architectureNodes = list;
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Node Specification Description</label>
                <textarea
                  rows={2}
                  value={node.description}
                  onChange={(e) =>
                    onUpdateProject((p) => {
                      const list = [...(p.architectureNodes || resolved.architectureNodes)];
                      list[idx] = { ...list[idx], description: e.target.value };
                      p.architectureNodes = list;
                    })
                  }
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quantitative Benchmarks Editor */}
      <div className="p-4 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
            Quantitative Benchmarks Table ({benchmarks.length} Rows)
          </span>
          <button
            type="button"
            onClick={() =>
              onUpdateProject((p) => {
                const list = [...(p.benchmarks || resolved.benchmarks)];
                list.push({
                  metric: 'New Subsystem Metric',
                  baseline: '250 ms',
                  engineered: '18 ms',
                  delta: '13.8× faster',
                });
                p.benchmarks = list;
              })
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-[11px] font-bold cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            <span>Add Benchmark Row</span>
          </button>
        </div>

        <div className="space-y-2">
          {benchmarks.map((row: ProjectBenchmark, idx: number) => (
            <div
              key={idx}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#DFD5C7] dark:border-[#342C25]"
            >
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={row.metric}
                  placeholder="Metric name"
                  onChange={(e) =>
                    onUpdateProject((p) => {
                      const list = [...(p.benchmarks || resolved.benchmarks)];
                      list[idx] = { ...list[idx], metric: e.target.value };
                      p.benchmarks = list;
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-3">
                <input
                  type="text"
                  value={row.baseline}
                  placeholder="Baseline"
                  onChange={(e) =>
                    onUpdateProject((p) => {
                      const list = [...(p.benchmarks || resolved.benchmarks)];
                      list[idx] = { ...list[idx], baseline: e.target.value };
                      p.benchmarks = list;
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={row.engineered}
                  placeholder="Engineered"
                  onChange={(e) =>
                    onUpdateProject((p) => {
                      const list = [...(p.benchmarks || resolved.benchmarks)];
                      list[idx] = { ...list[idx], engineered: e.target.value };
                      p.benchmarks = list;
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  type="text"
                  value={row.delta}
                  placeholder="Delta"
                  onChange={(e) =>
                    onUpdateProject((p) => {
                      const list = [...(p.benchmarks || resolved.benchmarks)];
                      list[idx] = { ...list[idx], delta: e.target.value };
                      p.benchmarks = list;
                    })
                  }
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-1 flex justify-end">
                {benchmarks.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateProject((p) => {
                        const list = [...(p.benchmarks || resolved.benchmarks)];
                        list.splice(idx, 1);
                        p.benchmarks = list;
                      })
                    }
                    className="p-1.5 rounded-lg text-[#C93B2B] hover:bg-[#C93B2B]/15 cursor-pointer"
                    title="Remove row"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4. VISITOR & PROJECT TELEMETRY ANALYTICS PANEL
   ============================================================================ */
interface AdminAnalyticsPanelProps {
  projects: Project[];
  adminPasscode: string;
  onUpdatePasscode: (newPasscode: string) => void;
  onShowToast: (msg: string) => void;
}

export const AdminAnalyticsPanel: React.FC<AdminAnalyticsPanelProps> = ({
  projects,
  adminPasscode,
  onUpdatePasscode,
  onShowToast,
}) => {
  const [analytics, setAnalytics] = useState<PortfolioAnalyticsState>(() =>
    loadLocalAnalytics()
  );
  const [loading, setLoading] = useState(false);
  const [passcodeDraft, setPasscodeDraft] = useState(adminPasscode || DEFAULT_ADMIN_PASSCODE);

  const fetchServerAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/analytics');
      const data = await res.json();
      if (data?.ok && data.analytics) {
        setAnalytics(data.analytics);
      } else {
        setAnalytics(loadLocalAnalytics());
      }
    } catch {
      setAnalytics(loadLocalAnalytics());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServerAnalytics();
  }, []);

  const handleResetAnalytics = async () => {
    const fresh = createInitialAnalyticsState();
    setAnalytics(fresh);
    try {
      window.localStorage.setItem(ANALYTICS_STORAGE_KEY, JSON.stringify(fresh));
      await fetch('/api/analytics/reset', { method: 'POST' });
    } catch {
      // Ignore errors
    }
    onShowToast('Reset visitor and project telemetry counters to baseline.');
  };

  const rankedProjects = getTopViewedProjects(analytics, projects);
  const totalCaseStudyOpens = Object.values(analytics.projectViews).reduce(
    (acc, v) => acc + v,
    0
  );
  const totalNodeInspections = Object.values(analytics.architectureNodeClicks).reduce(
    (acc, v) => acc + v,
    0
  );
  const totalRepoClicks = Object.values(analytics.repoClicks).reduce(
    (acc, v) => acc + v,
    0
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Row */}
      <div className="bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
              REAL-TIME PORTFOLIO TELEMETRY & ENGAGEMENT
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              Project Case-Study Opens, Architecture Inspections & Visitor Metrics
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchServerAnalytics}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleResetAnalytics}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold text-[#6E452F] dark:text-[#D89D70] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Counters</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Total Page Views
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-1">
              {analytics.totalPageViews}
            </div>
            <div className="text-[11px] text-[#6E452F] dark:text-[#D89D70] mt-1">
              Across {Object.keys(analytics.pageViewsByRoute).length} routes
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Case-Study Opens
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#6E452F] dark:text-[#D89D70] mt-1">
              {totalCaseStudyOpens}
            </div>
            <div className="text-[11px] text-[#5C554E] dark:text-[#A89F94] mt-1">
              Deep-Dive Drawer launches
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Architecture Inspections
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#438A60] dark:text-[#58B37C] mt-1">
              {totalNodeInspections}
            </div>
            <div className="text-[11px] text-[#5C554E] dark:text-[#A89F94] mt-1">
              Interactive pipeline clicks
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Repo & Demo Clicks
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-1">
              {totalRepoClicks}
            </div>
            <div className="text-[11px] text-[#6E452F] dark:text-[#D89D70] mt-1">
              Outbound GitHub / Live links
            </div>
          </div>
        </div>

        {/* Ranked Project Telemetry Table */}
        <div className="overflow-x-auto rounded-xl border border-[#E5DDD0] dark:border-[#2C2621]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4EEE5] dark:bg-[#221D19] border-b border-[#E5DDD0] dark:border-[#2C2621] text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
                <th className="py-3 px-4 font-bold">Project Name</th>
                <th className="py-3 px-3 font-bold">Category</th>
                <th className="py-3 px-3 font-bold text-right">Case-Study Opens</th>
                <th className="py-3 px-3 font-bold text-right">Node Clicks</th>
                <th className="py-3 px-3 font-bold text-right">Repo Clicks</th>
                <th className="py-3 px-4 font-bold text-right">Total Engagement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE4D8] dark:divide-[#28221D] text-xs tabular-nums">
              {rankedProjects.map((item) => (
                <tr key={item.id} className="hover:bg-[#F4EEE5]/40 dark:hover:bg-[#221D19]/40">
                  <td className="py-3 px-4 font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {item.name}
                  </td>
                  <td className="py-3 px-3 font-mono text-[#5C554E] dark:text-[#A89F94]">
                    {item.category}
                  </td>
                  <td className="py-3 px-3 font-mono text-right font-bold text-[#6E452F] dark:text-[#D89D70]">
                    {item.caseStudyOpens}
                  </td>
                  <td className="py-3 px-3 font-mono text-right text-[#438A60] dark:text-[#58B37C]">
                    {item.nodeInspections}
                  </td>
                  <td className="py-3 px-3 font-mono text-right text-[#171512] dark:text-[#F5EFE6]">
                    {item.repoClicks}
                  </td>
                  <td className="py-3 px-4 font-mono text-right font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    {item.totalEngagement}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Telemetry Activity Stream & Admin Passcode Security Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#B86B35] dark:text-[#D89D70]" />
              <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                Recent Visitor Interaction Stream
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#716B64] dark:text-[#A89F94]">
              Last {analytics.recentEvents.length} events
            </span>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {analytics.recentEvents.map((evt) => (
              <div
                key={evt.id}
                className="p-3 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-bold text-[#171512] dark:text-[#F5EFE6] truncate">
                    {evt.label}
                  </div>
                  <div className="text-[11px] text-[#5C554E] dark:text-[#A89F94] truncate">
                    {evt.detail || evt.type}
                  </div>
                </div>
                <span className="text-[10.5px] font-mono text-[#716B64] dark:text-[#9E9488] shrink-0 tabular-nums">
                  {new Date(evt.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Admin Passcode Security Configuration */}
        <div className="lg:col-span-5 bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3">
            <ShieldCheck className="w-4 h-4 text-[#438A60] dark:text-[#58B37C]" />
            <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              Admin Passcode & Access Control
            </h3>
          </div>

          <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
            Configure the passcode required to unlock <code className="font-mono">/admin</code>. Changes are persisted to your CMS snapshot immediately.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C5349] dark:text-[#B8AFA4] mb-1.5">
                Active Admin Passcode
              </label>
              <input
                type="text"
                value={passcodeDraft}
                onChange={(e) => setPasscodeDraft(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-mono text-[#171512] dark:text-[#F5EFE6]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const cleaned = passcodeDraft.trim() || DEFAULT_ADMIN_PASSCODE;
                setPasscodeDraft(cleaned);
                onUpdatePasscode(cleaned);
                onShowToast('Updated Admin passcode.');
              }}
              className="w-full py-2.5 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-extrabold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Save New Passcode
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   4B. REAL-TIME CMS SECURITY & CHANGE AUDIT LOG PANEL
   ============================================================================ */
interface AdminAuditLogPanelProps {
  onShowToast: (msg: string) => void;
}

const AUDIT_ACTION_BADGE_STYLES: Record<AuditActionType, string> = {
  UPDATE:
    'bg-[#B86B35]/15 text-[#8A4A1C] dark:bg-[#D89D70]/20 dark:text-[#E8B790] border-[#B86B35]/30',
  CREATE:
    'bg-[#3E8A60]/15 text-[#2D6E4A] dark:bg-[#58A87A]/20 dark:text-[#7CD1A0] border-[#3E8A60]/30',
  DELETE:
    'bg-[#C93B2B]/15 text-[#A1281B] dark:bg-[#F87171]/20 dark:text-[#FCA5A5] border-[#C93B2B]/30',
  SECURITY:
    'bg-[#5072A7]/15 text-[#375585] dark:bg-[#7A9FD4]/20 dark:text-[#A6C4F0] border-[#5072A7]/30',
  RESET:
    'bg-[#8A6D3B]/15 text-[#6E5326] dark:bg-[#D6B06A]/20 dark:text-[#EDD098] border-[#8A6D3B]/30',
  IMPORT:
    'bg-[#6B5B95]/15 text-[#4E3F75] dark:bg-[#9E8DC9]/20 dark:text-[#C5B8E8] border-[#6B5B95]/30',
};

const ALL_AUDIT_SECTIONS: Array<AuditSectionType | 'ALL'> = [
  'ALL',
  'Hero & Identity',
  'Projects',
  'Experience',
  'Services',
  'Skills',
  'About & Philosophy',
  'Research',
  'Nav & Contact',
  'Security & System',
];

const ALL_AUDIT_ACTIONS: Array<AuditActionType | 'ALL'> = [
  'ALL',
  'UPDATE',
  'CREATE',
  'DELETE',
  'SECURITY',
  'RESET',
  'IMPORT',
];

export const AdminAuditLogPanel: React.FC<AdminAuditLogPanelProps> = ({
  onShowToast,
}) => {
  const [auditState, setAuditState] = useState<CmsAuditLogState>(() =>
    loadLocalAuditLog()
  );
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState<AuditSectionType | 'ALL'>('ALL');
  const [actionFilter, setActionFilter] = useState<AuditActionType | 'ALL'>('ALL');
  const [actorDraft, setActorDraft] = useState<AuditActorIdentity>(() =>
    loadAuditActor()
  );

  const syncAuditLogFromStorageOrServer = async () => {
    setLoading(true);
    try {
      const local = loadLocalAuditLog();
      const res = await fetch('/api/cms/audit');
      const data = await res.json();
      if (data?.ok && data.auditLog && Array.isArray(data.auditLog.entries)) {
        // Merge unique entries by ID or prefer whichever has the latest additions
        const byId = new Map<string, CmsAuditLogState['entries'][number]>();
        for (const item of [...local.entries, ...data.auditLog.entries]) {
          byId.set(item.id, item);
        }
        const mergedEntries = Array.from(byId.values()).sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
        );
        const mergedState: CmsAuditLogState = {
          entries: mergedEntries,
          updatedAt: mergedEntries[0]?.timestamp || new Date().toISOString(),
        };
        setAuditState(mergedState);
        window.localStorage.setItem(CMS_AUDIT_STORAGE_KEY, JSON.stringify(mergedState));
      } else {
        setAuditState(local);
      }
    } catch {
      setAuditState(loadLocalAuditLog());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    syncAuditLogFromStorageOrServer();

    const handleRealtimeUpdate = (evt: Event) => {
      const custom = evt as CustomEvent<CmsAuditLogState>;
      if (custom.detail && Array.isArray(custom.detail.entries)) {
        setAuditState(custom.detail);
      } else {
        setAuditState(loadLocalAuditLog());
      }
    };

    const handleStorageEvent = (evt: StorageEvent) => {
      if (evt.key === CMS_AUDIT_STORAGE_KEY) {
        setAuditState(loadLocalAuditLog());
      }
    };

    window.addEventListener(CMS_AUDIT_EVENT_NAME, handleRealtimeUpdate);
    window.addEventListener('storage', handleStorageEvent);
    return () => {
      window.removeEventListener(CMS_AUDIT_EVENT_NAME, handleRealtimeUpdate);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, []);

  const handleResetAuditLog = async () => {
    const fresh = createInitialAuditLogState();
    setAuditState(fresh);
    try {
      window.localStorage.setItem(CMS_AUDIT_STORAGE_KEY, JSON.stringify(fresh));
      window.dispatchEvent(new CustomEvent(CMS_AUDIT_EVENT_NAME, { detail: fresh }));
      await fetch('/api/cms/audit/reset', { method: 'POST' });
    } catch {
      // Ignore errors
    }
    onShowToast('Reset CMS security audit log to baseline ledger.');
  };

  const handleExportAuditJson = () => {
    const blob = new Blob([JSON.stringify(auditState, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sm-toha-cms-audit-log-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Exported CMS Security Audit Log as JSON.');
  };

  const handleRecordSecurityCheckpoint = () => {
    const updated = recordCmsAuditMutation({
      action: 'SECURITY',
      section: 'Security & System',
      targetLabel: 'Manual Security Integrity Checkpoint',
      fieldPath: 'security.integrityCheck',
      summary: `Verified CMS snapshot integrity & operator session (${actorDraft.name})`,
      previousValue: 'Verified',
      nextValue: `Checkpoint OK · ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })}`,
    });
    setAuditState(updated);
    onShowToast('Recorded manual security integrity checkpoint in Audit Log.');
  };

  const filteredEntries = filterAuditLogEntries(auditState.entries, {
    section: sectionFilter,
    action: actionFilter,
    searchQuery,
  });

  const distinctSectionsCount = new Set(auditState.entries.map((e) => e.section)).size;
  const securityEventsCount = auditState.entries.filter(
    (e) => e.action === 'SECURITY' || e.action === 'RESET' || e.action === 'IMPORT'
  ).length;
  const latestEntry = auditState.entries[0];

  return (
    <div className="space-y-6" data-testid="admin-audit-log-panel">
      {/* Top KPI Summary Row (Matches AdminAnalyticsPanel Styling) */}
      <div className="bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-5 shadow-xs space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                REAL-TIME CMS SECURITY & CHANGE OBSERVABILITY
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#3E8A60]/15 text-[#2D6E4A] dark:bg-[#58A87A]/20 dark:text-[#7CD1A0]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3E8A60] dark:bg-[#58A87A] animate-pulse" />
                LIVE STREAM
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              CMS Audit Log — Real-Time Who, What & When Mutation Ledger
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRecordSecurityCheckpoint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#3E8A60]/15 dark:bg-[#58A87A]/20 border border-[#3E8A60]/30 text-xs font-bold text-[#2D6E4A] dark:text-[#7CD1A0] cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Stamp Checkpoint</span>
            </button>
            <button
              type="button"
              onClick={handleExportAuditJson}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit JSON</span>
            </button>
            <button
              type="button"
              onClick={syncAuditLogFromStorageOrServer}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleResetAuditLog}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EFE7DA] dark:bg-[#2A241E] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold text-[#6E452F] dark:text-[#D89D70] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Ledger</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Total CMS Changes
            </div>
            <div
              className="text-2xl sm:text-3xl font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-1"
              data-testid="audit-total-count"
            >
              {auditState.entries.length}
            </div>
            <div className="text-[11px] text-[#6E452F] dark:text-[#D89D70] mt-1">
              Across {distinctSectionsCount} CMS modules
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Active Operator (Who)
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-[#6E452F] dark:text-[#D89D70] mt-1 truncate">
              {actorDraft.name}
            </div>
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94] mt-1 truncate">
              {actorDraft.email}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Security & System Ops
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-[#438A60] dark:text-[#58B37C] mt-1">
              {securityEventsCount}
            </div>
            <div className="text-[11px] text-[#5C554E] dark:text-[#A89F94] mt-1">
              Passcode, Checkpoint & Snapshot ops
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#F4EEE5]/75 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
            <div className="text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
              Latest Mutation (When)
            </div>
            <div className="text-lg sm:text-xl font-extrabold text-[#171512] dark:text-[#F5EFE6] mt-1">
              {latestEntry
                ? new Date(latestEntry.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })
                : '—'}
            </div>
            <div className="text-[11px] text-[#6E452F] dark:text-[#D89D70] mt-1 truncate">
              {latestEntry ? `${latestEntry.section} · ${latestEntry.action}` : 'No changes recorded'}
            </div>
          </div>
        </div>

        {/* Search & Section / Action Filter Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25]">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-[#716B64] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter audit log by actor, field path, project, or before/after value..."
              aria-label="Search CMS Audit Log"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#DDD2C2] dark:border-[#362E28] text-xs text-[#171512] dark:text-[#F5EFE6]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value as AuditSectionType | 'ALL')}
              aria-label="Filter by CMS Section"
              className="px-3 py-1.5 rounded-lg bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold text-[#171512] dark:text-[#F5EFE6]"
            >
              {ALL_AUDIT_SECTIONS.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === 'ALL' ? 'All Sections' : sec}
                </option>
              ))}
            </select>

            <div className="flex flex-wrap items-center gap-1">
              {ALL_AUDIT_ACTIONS.map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() => setActionFilter(act)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-mono font-bold transition-colors cursor-pointer ${
                    actionFilter === act
                      ? 'bg-[#191614] text-[#FBF7F0] dark:bg-[#D89D70] dark:text-[#171512]'
                      : 'bg-[#EFE7DA] dark:bg-[#2A241E] text-[#5C554E] dark:text-[#A89F94]'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Real-Time Who / What / When Audit Ledger Table */}
        <div className="overflow-x-auto rounded-xl border border-[#E5DDD0] dark:border-[#2C2621]">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F4EEE5] dark:bg-[#221D19] border-b border-[#E5DDD0] dark:border-[#2C2621] text-[11px] font-mono text-[#5C554E] dark:text-[#A89F94]">
                <th className="py-3 px-4 font-bold">When (Timestamp)</th>
                <th className="py-3 px-3 font-bold">Who (Operator Identity)</th>
                <th className="py-3 px-3 font-bold">Action & Module</th>
                <th className="py-3 px-4 font-bold">What Changed (Target & Value Diff)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE4D8] dark:divide-[#28221D] text-xs tabular-nums">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 px-4 text-center text-xs font-semibold text-[#5C5349] dark:text-[#B8AFA4]"
                  >
                    No CMS audit entries match the active filter criteria.
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="hover:bg-[#F4EEE5]/40 dark:hover:bg-[#221D19]/40 align-top"
                  >
                    <td className="py-3.5 px-4 font-mono whitespace-nowrap">
                      <div className="font-bold text-[#171512] dark:text-[#F5EFE6]">
                        {new Date(entry.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                        })}
                      </div>
                      <div className="text-[10.5px] text-[#716B64] dark:text-[#9E9488]">
                        {new Date(entry.timestamp).toLocaleDateString([], {
                          month: 'short',
                          day: '2-digit',
                          year: 'numeric',
                        })}
                      </div>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        {entry.actor.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#6E452F] dark:text-[#D89D70]">
                        {entry.actor.email}
                      </div>
                      <div className="text-[10px] font-mono text-[#716B64] dark:text-[#9E9488]">
                        {entry.actor.role} · {entry.actor.session}
                      </div>
                    </td>

                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-mono font-bold ${
                          AUDIT_ACTION_BADGE_STYLES[entry.action] || AUDIT_ACTION_BADGE_STYLES.UPDATE
                        }`}
                      >
                        {entry.action}
                      </span>
                      <div className="text-[11px] font-mono font-semibold text-[#5C554E] dark:text-[#A89F94] mt-1">
                        {entry.section}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        {entry.summary}
                      </div>
                      <div className="text-[11px] font-mono text-[#6E452F] dark:text-[#D89D70] mt-0.5">
                        {entry.targetLabel}{' '}
                        <span className="text-[#8C8277]">({entry.fieldPath})</span>
                      </div>
                      {(entry.previousValue !== undefined || entry.nextValue !== undefined) && (
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
                          <span className="px-2 py-0.5 rounded bg-[#C93B2B]/10 text-[#9E2B1E] dark:bg-[#F87171]/15 dark:text-[#FCA5A5] line-through">
                            {entry.previousValue || '—'}
                          </span>
                          <span className="text-[#8C8277]">→</span>
                          <span className="px-2 py-0.5 rounded bg-[#3E8A60]/12 text-[#2A6B47] dark:bg-[#58A87A]/15 dark:text-[#86E0AC] font-semibold">
                            {entry.nextValue || '—'}
                          </span>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Bottom Split Row: Live Mutation Stream & Active Operator Identity (Matches AdminAnalyticsPanel) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#B86B35] dark:text-[#D89D70]" />
              <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                Real-Time CMS Mutation Feed
              </h3>
            </div>
            <span className="text-[11px] font-mono text-[#716B64] dark:text-[#A89F94]">
              Showing {Math.min(filteredEntries.length, 12)} of {filteredEntries.length} events
            </span>
          </div>

          <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
            {filteredEntries.slice(0, 12).map((evt) => (
              <div
                key={`feed_${evt.id}`}
                className="p-3 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex items-start justify-between gap-3 text-xs"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-1.5 py-0.5 rounded border text-[9.5px] font-mono font-bold ${
                        AUDIT_ACTION_BADGE_STYLES[evt.action] || AUDIT_ACTION_BADGE_STYLES.UPDATE
                      }`}
                    >
                      {evt.action}
                    </span>
                    <span className="font-bold text-[#171512] dark:text-[#F5EFE6]">
                      {evt.summary}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#5C554E] dark:text-[#A89F94] font-mono truncate">
                    Who: {evt.actor.name} ({evt.actor.email}) · Field: {evt.fieldPath}
                  </div>
                </div>
                <span className="text-[10.5px] font-mono text-[#716B64] dark:text-[#9E9488] shrink-0 tabular-nums">
                  {new Date(evt.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Operator Attribution & Session Security Card */}
        <div className="lg:col-span-5 bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3">
            <UserCheck className="w-4 h-4 text-[#438A60] dark:text-[#58B37C]" />
            <h3 className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
              Operator Attribution & Session Context
            </h3>
          </div>

          <p className="text-xs text-[#5C554E] dark:text-[#B5ABA0] leading-relaxed">
            Configure the administrator identity stamped onto every real-time CMS modification in the Audit Log for security accountability.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C5349] dark:text-[#B8AFA4] mb-1">
                Operator Name (Who)
              </label>
              <input
                type="text"
                value={actorDraft.name}
                onChange={(e) =>
                  setActorDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                aria-label="Audit Operator Name"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-mono text-[#171512] dark:text-[#F5EFE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C5349] dark:text-[#B8AFA4] mb-1">
                Operator Email
              </label>
              <input
                type="email"
                value={actorDraft.email}
                onChange={(e) =>
                  setActorDraft((prev) => ({ ...prev, email: e.target.value }))
                }
                aria-label="Audit Operator Email"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-mono text-[#171512] dark:text-[#F5EFE6]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#5C5349] dark:text-[#B8AFA4] mb-1">
                Security Role / Session Label
              </label>
              <input
                type="text"
                value={actorDraft.role}
                onChange={(e) =>
                  setActorDraft((prev) => ({ ...prev, role: e.target.value }))
                }
                aria-label="Audit Operator Role"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-mono text-[#171512] dark:text-[#F5EFE6]"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                const saved = saveAuditActor(actorDraft);
                setActorDraft(saved);
                const updated = recordCmsAuditMutation(
                  {
                    action: 'SECURITY',
                    section: 'Security & System',
                    targetLabel: 'Audit Operator Identity',
                    fieldPath: 'auditActor',
                    summary: `Updated active CMS operator attribution to ${saved.name} (${saved.email})`,
                    previousValue: 'Previous Operator Session',
                    nextValue: `${saved.name} · ${saved.role}`,
                  },
                  saved
                );
                setAuditState(updated);
                onShowToast(`Updated Audit Log operator identity to "${saved.name}".`);
              }}
              className="w-full py-2.5 rounded-xl bg-[#191614] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-extrabold hover:opacity-90 transition-opacity cursor-pointer"
            >
              Save Operator Attribution
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
   5. LIVE SPLIT-SCREEN PREVIEW PANE INSIDE ADMIN PANEL
   ============================================================================ */
interface AdminLivePreviewPaneProps {
  activeTab: string;
  onNavigateSite: (pageId: string) => void;
}

export const AdminLivePreviewPane: React.FC<AdminLivePreviewPaneProps> = ({
  activeTab,
  onNavigateSite,
}) => {
  const [viewportMode, setViewportMode] = useState<'desktop' | 'mobile'>('desktop');
  const [previewSection, setPreviewSection] = useState<
    'home' | 'projects' | 'about' | 'experience' | 'research'
  >('home');

  // Automatically sync preview section when admin switches tabs
  useEffect(() => {
    if (activeTab === 'projects') setPreviewSection('projects');
    else if (activeTab === 'about') setPreviewSection('about');
    else if (activeTab === 'experience') setPreviewSection('experience');
    else if (activeTab === 'research') setPreviewSection('research');
    else if (activeTab === 'hero' || activeTab === 'services' || activeTab === 'skills') {
      setPreviewSection('home');
    }
  }, [activeTab]);

  return (
    <div className="bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#DFD5C7] dark:border-[#342C25] rounded-2xl overflow-hidden shadow-xl lg:sticky lg:top-20 flex flex-col max-h-[85vh]">
      {/* Top Preview Toolbar */}
      <div className="px-4 py-3 bg-[#191614] text-[#F5EFE6] border-b border-[#2E2721] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Eye className="w-3.5 h-3.5 text-[#D89D70]" />
          <span className="text-xs font-extrabold tracking-tight">Live Split Preview</span>
        </div>

        {/* Section Switcher */}
        <div className="flex items-center gap-1 bg-[#25201B] p-1 rounded-lg border border-[#383029]">
          {(['home', 'projects', 'about', 'experience', 'research'] as const).map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => setPreviewSection(sec)}
              className={`px-2 py-0.5 rounded text-[10.5px] font-bold capitalize cursor-pointer ${
                previewSection === sec
                  ? 'bg-[#D89D70] text-[#171512]'
                  : 'text-[#C8BEB3] hover:text-white'
              }`}
            >
              {sec}
            </button>
          ))}
        </div>

        {/* Viewport Width Toggle */}
        <div className="flex items-center gap-1 bg-[#25201B] p-1 rounded-lg border border-[#383029]">
          <button
            type="button"
            onClick={() => setViewportMode('desktop')}
            aria-label="Desktop preview width"
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer ${
              viewportMode === 'desktop'
                ? 'bg-[#D89D70] text-[#171512]'
                : 'text-[#C8BEB3] hover:text-white'
            }`}
          >
            <Monitor className="w-3 h-3" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setViewportMode('mobile')}
            aria-label="Mobile preview width"
            className={`px-2 py-0.5 rounded text-[10.5px] font-bold inline-flex items-center gap-1 cursor-pointer ${
              viewportMode === 'mobile'
                ? 'bg-[#D89D70] text-[#171512]'
                : 'text-[#C8BEB3] hover:text-white'
            }`}
          >
            <Smartphone className="w-3 h-3" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      {/* Scrollable Live Rendered Viewport */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden bg-[#EDE5D8] dark:bg-[#0E0C0A] p-3">
        <div
          style={viewportMode === 'desktop' ? { zoom: 0.46 } : undefined}
          className={`mx-auto bg-[#F5EFE6] dark:bg-[#12100E] text-[#171512] dark:text-[#F5EFE6] rounded-xl border border-[#DFD5C7] dark:border-[#2C2621] overflow-hidden shadow-inner transition-all ${
            viewportMode === 'mobile' ? 'max-w-[390px]' : 'w-[1240px] max-w-full'
          }`}
        >
          {previewSection === 'home' && (
            <div>
              <HeroSection
                onViewWork={() => setPreviewSection('projects')}
                onOpenContact={() => onNavigateSite('contact')}
                theme="light"
              />
              <ProjectGrid />
              <BentoMiddleRow />
              <LowerSplitRow />
            </div>
          )}
          {previewSection === 'projects' && (
            <ProjectsPage onNavigate={(p) => onNavigateSite(p)} />
          )}
          {previewSection === 'about' && (
            <AboutPage onNavigate={(p) => onNavigateSite(p)} theme="light" />
          )}
          {previewSection === 'experience' && (
            <ExperiencePage onNavigate={(p) => onNavigateSite(p)} />
          )}
          {previewSection === 'research' && (
            <ResearchPage onNavigate={(p) => onNavigateSite(p)} />
          )}
        </div>
      </div>
    </div>
  );
};
