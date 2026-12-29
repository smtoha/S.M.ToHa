import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Cpu,
  Download,
  Eye,
  FileCode2,
  FolderGit2,
  GraduationCap,
  Inbox,
  Layers,
  Mail,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Sparkles,
  Star,
  Trash2,
  Upload,
  UserCheck,
  Wrench,
  BookOpen,
  BarChart3,
  Columns3,
  Lock,
  ShieldCheck,
  HardDrive,
} from 'lucide-react';
import { useLanguage, useSiteCms } from '../context/language-context';
import {
  Project,
  ProjectBadgeType,
  ProjectLifecycleStatus,
  ProjectCollaborationType,
  ExperienceItem,
  ServiceItem,
  SkillItem,
  ResearchItem,
  RoadmapItem,
} from '../types/project';
import { ADMIN_UNLOCK_SESSION_KEY, DEFAULT_ADMIN_PASSCODE } from '../lib/analytics-store';
import { adminFetch, clearAdminSessionToken, getAdminSessionToken } from '../lib/admin-session';
import {
  CMS_AUDIT_EVENT_NAME,
  loadLocalAuditLog,
} from '../lib/audit-log-store';
import {
  AdminPasscodeGate,
  AdminImageDropzone,
  AdminCaseStudyEditor,
  AdminAnalyticsPanel,
  AdminAuditLogPanel,
  AdminLivePreviewPane,
} from '../components/admin-studio-extras';
import { AdminConversionEditor } from '../components/admin-conversion-editor';
import { AdminGitHubImport } from '../components/admin-github-import';
import { AdminPwaStatusCard } from '../components/pwa-install-banner';
import { ResumeStudioSection } from '../components/resume-studio-section';

interface AdminPageProps {
  onNavigate: (page: string) => void;
}

type AdminTabId =
  | 'hero'
  | 'projects'
  | 'experience'
  | 'services'
  | 'testimonials'
  | 'offline'
  | 'skills'
  | 'about'
  | 'research'
  | 'resume'
  | 'analytics'
  | 'audit'
  | 'settings';

interface StoredInquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export const AdminPage: React.FC<AdminPageProps> = ({ onNavigate }) => {
  const { language, setLanguage } = useLanguage();
  const { cmsSnapshot, syncStatus, updateCms, replaceCms, resetCms } = useSiteCms();

  const [activeTab, setActiveTab] = useState<AdminTabId>('hero');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    () => cmsSnapshot.projects[0]?.id || ''
  );
  const [projectSearch, setProjectSearch] = useState('');
  const [skillCategoryFilter, setSkillCategoryFilter] = useState<string>('All');
  const [inquiries, setInquiries] = useState<StoredInquiry[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showSplitPreview, setShowSplitPreview] = useState<boolean>(false);
  const [auditCount, setAuditCount] = useState<number>(
    () => loadLocalAuditLog().entries.length
  );
  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return (
        window.sessionStorage.getItem(ADMIN_UNLOCK_SESSION_KEY) === '1' && Boolean(getAdminSessionToken())
      );
    } catch {
      return false;
    }
  });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const fetchInquiries = async () => {
    setLoadingInquiries(true);
    try {
      const res = await adminFetch('/api/contact');
      const data = await res.json();
      if (data?.ok && Array.isArray(data.inquiries)) {
        setInquiries(data.inquiries);
      }
    } catch {
      // Ignore fetch errors
    } finally {
      setLoadingInquiries(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
    const onAuditUpdate = () => {
      setAuditCount(loadLocalAuditLog().entries.length);
    };
    window.addEventListener(CMS_AUDIT_EVENT_NAME, onAuditUpdate);
    return () => {
      window.removeEventListener(CMS_AUDIT_EVENT_NAME, onAuditUpdate);
    };
  }, []);

  const handleDeleteInquiry = async (id: string) => {
    try {
      const res = await adminFetch(`/api/contact/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data?.ok && Array.isArray(data.inquiries)) {
        setInquiries(data.inquiries);
        showToast('Inquiry deleted.');
      }
    } catch {
      // Ignore error
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(cmsSnapshot, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sm-toha-portfolio-cms-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported complete portfolio configuration JSON.');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && typeof parsed === 'object') {
          replaceCms(parsed);
          showToast('Imported configuration and updated live portfolio!');
        }
      } catch {
        showToast('Invalid JSON file. Please select a valid portfolio export.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const tabs: Array<{
    id: AdminTabId;
    label: string;
    count?: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'hero',
      label: 'Hero & Identity',
      icon: <UserCheck className="w-4 h-4" />,
    },
    {
      id: 'projects',
      label: 'Projects',
      count: cmsSnapshot.projects.length,
      icon: <FolderGit2 className="w-4 h-4" />,
    },
    {
      id: 'experience',
      label: 'Experience & Workflow',
      count: cmsSnapshot.experienceItems.length,
      icon: <GraduationCap className="w-4 h-4" />,
    },
    {
      id: 'services',
      label: 'Services ("What I Build")',
      count: cmsSnapshot.serviceItems.length,
      icon: <Layers className="w-4 h-4" />,
    },
    {
      id: 'testimonials',
      label: 'Testimonials & Proof',
      count: cmsSnapshot.testimonials?.length ?? 4,
      icon: <Star className="w-4 h-4" />,
    },
    {
      id: 'offline',
      label: 'Offline Management',
      count: 7,
      icon: <HardDrive className="w-4 h-4" />,
    },
    {
      id: 'skills',
      label: 'Skills & Toolkit',
      count: cmsSnapshot.skillItems.length,
      icon: <Wrench className="w-4 h-4" />,
    },
    {
      id: 'about',
      label: 'About & Principles',
      count: cmsSnapshot.principles.length,
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'research',
      label: 'Research & GitHub',
      count: cmsSnapshot.researchItems.length,
      icon: <Cpu className="w-4 h-4" />,
    },
    {
      id: 'resume',
      label: 'Resume Builder',
      icon: <FileCode2 className="w-4 h-4" />,
    },
    {
      id: 'analytics',
      label: 'Analytics & Security',
      icon: <BarChart3 className="w-4 h-4" />,
    },
    {
      id: 'audit',
      label: 'Audit Log',
      count: auditCount,
      icon: <ShieldCheck className="w-4 h-4" />,
    },
    {
      id: 'settings',
      label: 'Nav, Footer & Inbox',
      count: inquiries.length,
      icon: <Settings className="w-4 h-4" />,
    },
  ];

  const meta = cmsSnapshot.siteMetadata;
  const en = cmsSnapshot.translations.en;
  const bn = cmsSnapshot.translations.bn;

  const filteredProjects = cmsSnapshot.projects.filter(
    (p) =>
      p.name.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.id.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(projectSearch.toLowerCase()) ||
      p.tags.some((t) => t.toLowerCase().includes(projectSearch.toLowerCase()))
  );

  const activeProject =
    cmsSnapshot.projects.find((p) => p.id === selectedProjectId) ||
    cmsSnapshot.projects[0] ||
    null;

  // Helpers to move array items up/down
  const moveItem = <T,>(arr: T[], index: number, direction: -1 | 1): T[] => {
    const target = index + direction;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    const [removed] = copy.splice(index, 1);
    copy.splice(target, 0, removed);
    return copy;
  };

  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#231E1A] border border-[#DDD2C2] dark:border-[#362E28] text-xs sm:text-[13px] text-[#171512] dark:text-[#F5EFE6] focus:outline-none focus:border-[#B86B35] dark:focus:border-[#D89D70] transition-colors';
  const labelClass =
    'block text-[11px] font-bold uppercase tracking-wider text-[#5C5349] dark:text-[#B8AFA4] mb-1.5';
  const cardClass =
    'bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-5 shadow-xs';

  if (!isUnlocked) {
    return (
      <AdminPasscodeGate
        expectedPasscode={cmsSnapshot.adminPasscode || DEFAULT_ADMIN_PASSCODE}
        onUnlock={() => {
          setIsUnlocked(true);
          try {
            window.sessionStorage.setItem(ADMIN_UNLOCK_SESSION_KEY, '1');
          } catch {
            // Ignore session storage errors
          }
        }}
        onExit={() => onNavigate('home')}
      />
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-8 pt-16 sm:pt-20 pb-8">
      {/* Top Admin Control Bar */}
      <div className="bg-[#191614] dark:bg-[#1E1A16] text-[#F5EFE6] border border-[#2E2721] rounded-2xl p-4 sm:p-6 mb-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#27221E] hover:bg-[#342D27] border border-[#3E352E] text-xs font-semibold text-[#F5EFE6] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#D89D70]" />
              <span>Exit to Live Site</span>
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-[#438A60] animate-pulse" />
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-[#D89D70]">
                  PORTFOLIO CMS  ·  REAL-TIME ITEM EDITOR
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight text-white mt-0.5">
                Admin Control Panel
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Live Split-Screen Preview Toggle */}
            <button
              type="button"
              onClick={() => setShowSplitPreview((prev) => !prev)}
              aria-pressed={showSplitPreview}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-[11px] font-bold transition-colors cursor-pointer ${
                showSplitPreview
                  ? 'bg-[#D89D70] border-[#D89D70] text-[#171512]'
                  : 'bg-[#27221E] hover:bg-[#342D27] border-[#3E352E] text-[#F5EFE6]'
              }`}
            >
              <Columns3 className="w-3.5 h-3.5" />
              <span>{showSplitPreview ? 'Hide Split Preview' : 'Live Split Preview'}</span>
            </button>

            {/* Live Sync Indicator */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#241F1B] border border-[#383029] text-[11px] font-medium text-[#D6CCC0]">
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  syncStatus === 'saving'
                    ? 'text-[#D89D70] animate-spin'
                    : 'text-[#438A60]'
                }`}
              />
              <span>
                {syncStatus === 'saving'
                  ? 'Saving changes...'
                  : 'All changes synced live'}
              </span>
            </div>

            {/* Preview Language Switcher */}
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#27221E] hover:bg-[#342D27] border border-[#3E352E] text-[11px] font-bold text-[#F5EFE6] cursor-pointer"
              title="Switch active site language"
            >
              <span>Site Lang: {language === 'en' ? 'English (EN)' : 'বাংলা (BN)'}</span>
            </button>

            {/* Lock Admin Session */}
            <button
              type="button"
              onClick={() => {
                setIsUnlocked(false);
                clearAdminSessionToken();
                try {
                  window.sessionStorage.removeItem(ADMIN_UNLOCK_SESSION_KEY);
                } catch {
                  // Ignore errors
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#27221E] hover:bg-[#342D27] border border-[#3E352E] text-[11px] font-bold text-[#F5EFE6] cursor-pointer"
              title="Lock Admin Studio"
            >
              <Lock className="w-3.5 h-3.5 text-[#D89D70]" />
              <span>Lock</span>
            </button>

            {/* Export JSON */}
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#27221E] hover:bg-[#342D27] border border-[#3E352E] text-[11px] font-bold text-[#F5EFE6] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#D89D70]" />
              <span>Export JSON</span>
            </button>

            {/* Import JSON */}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#27221E] hover:bg-[#342D27] border border-[#3E352E] text-[11px] font-bold text-[#F5EFE6] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#D89D70]" />
              <span>Import JSON</span>
            </button>

            {/* Reset to Default */}
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#3A201E] hover:bg-[#4D2926] border border-[#6B3834] text-[11px] font-bold text-[#FCA5A5] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 bg-[#3A201E] border border-[#EF4444] rounded-full px-3 py-1">
                <span className="text-[11px] font-bold text-[#FCA5A5]">Confirm reset?</span>
                <button
                  type="button"
                  onClick={async () => {
                    await resetCms();
                    setConfirmReset(false);
                    showToast('Reset all portfolio items to factory defaults.');
                  }}
                  className="px-2 py-0.5 rounded-full bg-[#EF4444] text-white text-[10px] font-bold cursor-pointer"
                >
                  Yes, Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2 py-0.5 rounded-full bg-[#27221E] text-[#D6CCC0] text-[10px] font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Page Preview Jump Bar */}
        <div className="mt-4 pt-3.5 border-t border-[#2E2721] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-[#A89F94] font-semibold flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-[#D89D70]" />
              <span>Preview Live Page:</span>
            </span>
            {(['home', 'projects', 'about', 'experience', 'research', 'contact'] as const).map(
              (pageId) => (
                <button
                  key={pageId}
                  type="button"
                  onClick={() => onNavigate(pageId)}
                  className="px-2.5 py-1 rounded-lg bg-[#25201B] hover:bg-[#322B24] border border-[#383029] text-[11px] font-semibold text-[#E6DDD0] capitalize transition-colors cursor-pointer"
                >
                  {pageId}
                </button>
              )
            )}
          </div>
          <div className="text-[11px] text-[#A89F94]">
            Every change you type below is saved automatically and updates the entire website immediately.
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#191614] text-[#FBF7F0] border border-[#B86B35] shadow-2xl text-xs font-semibold">
          <Sparkles className="w-4 h-4 text-[#D89D70]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Layout: Sidebar Tabs + Active Editor (+ Optional Live Split Preview) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Tabs */}
        <aside
          className={`${
            showSplitPreview ? 'lg:col-span-2' : 'lg:col-span-3'
          } lg:sticky lg:top-20 space-y-1.5 bg-[#FBF7F0] dark:bg-[#1B1815] border border-[#E5DDD0] dark:border-[#2C2621] rounded-2xl p-3 shadow-xs`}
        >
          <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#8C8277] dark:text-[#A89F94]">
            Select Section to Edit
          </div>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-xs'
                    : 'text-[#3E3832] dark:text-[#D6CCC0] hover:bg-[#EFE7DA] dark:hover:bg-[#25201B]'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {tab.icon}
                  <span className="truncate">{tab.label}</span>
                </span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                      isActive
                        ? 'bg-black/20 text-white dark:text-[#171512]'
                        : 'bg-[#EAE1D3] dark:bg-[#2A241E] text-[#6E452F] dark:text-[#D89D70]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Center/Right Content Area */}
        <div className={`${showSplitPreview ? 'lg:col-span-5' : 'lg:col-span-9'} space-y-6`}>
          {/* =====================================================================
              TAB 1: HERO & IDENTITY
             ===================================================================== */}
          {activeTab === 'hero' && (
            <div className="space-y-6">
              <div className={cardClass}>
                <div className="flex items-center justify-between border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                      01 · IDENTITY & PROFILE METADATA
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      Personal Brand, Links & Availability
                    </h2>
                  </div>
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none px-3.5 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DDD2C2] dark:border-[#362E28]">
                    <input
                      type="checkbox"
                      checked={meta.availableForOpportunities}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.availableForOpportunities = e.target.checked;
                          return draft;
                        })
                      }
                      className="accent-[#438A60] w-4 h-4"
                    />
                    <span className="text-xs font-bold text-[#171512] dark:text-[#F5EFE6]">
                      Available Badge Active
                    </span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className={labelClass}>Hero Display Name (2 Lines)</label>
                    <input
                      type="text"
                      value={meta.name}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.name = e.target.value;
                          return draft;
                        })
                      }
                      placeholder="S.M. TOHA"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Short Name (Header & Footer)</label>
                    <input
                      type="text"
                      value={meta.shortName}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.shortName = e.target.value;
                          return draft;
                        })
                      }
                      placeholder="S.M. Toha"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Monogram</label>
                    <input
                      type="text"
                      value={meta.monogram}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.monogram = e.target.value;
                          return draft;
                        })
                      }
                      placeholder="T."
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className={labelClass}>Direct Email</label>
                    <input
                      type="email"
                      value={meta.email}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.email = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>GitHub Username</label>
                    <input
                      type="text"
                      value={meta.githubUsername}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.githubUsername = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>GitHub Profile URL</label>
                    <input
                      type="url"
                      value={meta.githubUrl}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.githubUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>LinkedIn URL</label>
                    <input
                      type="url"
                      value={meta.linkedinUrl}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.linkedinUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Twitter / X URL</label>
                    <input
                      type="url"
                      value={meta.twitterUrl}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.twitterUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>CV / Resume PDF URL</label>
                    <input
                      type="text"
                      value={meta.cvUrl}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.cvUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Hero Cutout Portrait URL (Light)</label>
                    <input
                      type="text"
                      value={meta.heroCompositeUrl}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.heroCompositeUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Standard Portrait URL</label>
                    <input
                      type="text"
                      value={meta.portraitUrl}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.portraitUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>GitHub Repositories URL</label>
                    <input
                      type="url"
                      value={meta.githubReposUrl}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.githubReposUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Brand Logo URL (Header, Footer & Dossier)</label>
                    <input
                      type="text"
                      value={meta.logoUrl || '/assets/aistudio/image_b12b8459.png'}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.logoUrl = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* Drag & Drop Portrait & Brand Logo Image Uploaders */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-[#E8E0D4] dark:border-[#2C2621]">
                  <AdminImageDropzone
                    label="Brand Logo Crest (Drag & Drop Upload)"
                    currentUrl={meta.logoUrl || '/assets/aistudio/image_b12b8459.png'}
                    onUploaded={(url) => {
                      updateCms((draft) => {
                        draft.siteMetadata.logoUrl = url;
                        return draft;
                      });
                      showToast('Uploaded and applied new SMT Brand Logo!');
                    }}
                  />
                  <AdminImageDropzone
                    label="Hero Cutout Portrait (Drag & Drop Upload)"
                    currentUrl={meta.heroCompositeUrl}
                    onUploaded={(url) => {
                      updateCms((draft) => {
                        draft.siteMetadata.heroCompositeUrl = url;
                        return draft;
                      });
                      showToast('Uploaded and applied new Hero cutout portrait!');
                    }}
                  />
                  <AdminImageDropzone
                    label="Standard Portrait Photo (Drag & Drop Upload)"
                    currentUrl={meta.portraitUrl}
                    onUploaded={(url) => {
                      updateCms((draft) => {
                        draft.siteMetadata.portraitUrl = url;
                        return draft;
                      });
                      showToast('Uploaded and applied new Standard portrait!');
                    }}
                  />
                </div>
              </div>

              {/* Hero Headlines & Copy (EN & BN) */}
              <div className={cardClass}>
                <div className="border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    02 · HERO SECTION HEADLINES & VALUE PROPOSITION (EN & বাংলা)
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    Left Identity Column & Right Engineering Value Column
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Left Eyebrow (English)</label>
                    <input
                      type="text"
                      value={meta.eyebrow}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.eyebrow = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Left Eyebrow (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.hero.eyebrow}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.hero.eyebrow = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Hero Intro Paragraph (English)</label>
                    <textarea
                      rows={3}
                      value={meta.heroIntro}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.heroIntro = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Hero Intro Paragraph (বাংলা)</label>
                    <textarea
                      rows={3}
                      value={bn.hero.intro}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.hero.intro = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Right Value Eyebrow (English)</label>
                    <input
                      type="text"
                      value={meta.valueEyebrow}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.valueEyebrow = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Right Value Eyebrow (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.hero.valueEyebrow}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.hero.valueEyebrow = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Right Value Headline Prefix (EN)</label>
                    <input
                      type="text"
                      value={meta.valueHeadlinePrefix}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.valueHeadlinePrefix = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Right Value Headline Prefix (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.hero.valueHeadlinePrefix}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.hero.valueHeadlinePrefix = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Right Value Accent Word (EN)</label>
                    <input
                      type="text"
                      value={meta.valueHeadlineAccent}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.valueHeadlineAccent = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Right Value Accent Word (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.hero.valueHeadlineAccent}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.hero.valueHeadlineAccent = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Right Supporting Copy (English)</label>
                    <textarea
                      rows={3}
                      value={meta.valueSupporting}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.valueSupporting = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Right Supporting Copy (বাংলা)</label>
                    <textarea
                      rows={3}
                      value={bn.hero.valueSupporting}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.hero.valueSupporting = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Primary CTA Button Label (EN / BN)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={en.hero.viewWork}
                        onChange={(e) =>
                          updateCms((draft) => {
                            draft.translations.en.hero.viewWork = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={bn.hero.viewWork}
                        onChange={(e) =>
                          updateCms((draft) => {
                            draft.translations.bn.hero.viewWork = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelClass}>Download CV Button Label (EN / BN)</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={en.hero.downloadCv}
                        onChange={(e) =>
                          updateCms((draft) => {
                            draft.translations.en.hero.downloadCv = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={bn.hero.downloadCv}
                        onChange={(e) =>
                          updateCms((draft) => {
                            draft.translations.bn.hero.downloadCv = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Hero Stats & Footer Stats */}
              <div className={cardClass}>
                <div className="border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    03 · HERO & FOOTER SUMMARY METRICS
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    Hero Count-Up Metrics & Footer Summary Counters
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
                  {meta.heroStats.map((stat, idx) => {
                    const bnKey =
                      idx === 0 ? 'projects' : idx === 1 ? 'technologies' : 'yearsLearning';
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono uppercase font-bold text-[#6E452F] dark:text-[#D89D70]">
                            Hero Stat #{idx + 1}
                          </span>
                          <label className="inline-flex items-center gap-1.5 text-[11px] cursor-pointer">
                            <input
                              type="checkbox"
                              checked={stat.accent}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.siteMetadata.heroStats[idx].accent = e.target.checked;
                                  return draft;
                                })
                              }
                            />
                            <span>Copper Accent</span>
                          </label>
                        </div>
                        <div>
                          <label className={labelClass}>Value (e.g. 4, 18)</label>
                          <input
                            type="text"
                            value={stat.value}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.siteMetadata.heroStats[idx].value = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Label (EN)</label>
                          <input
                            type="text"
                            value={stat.label}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.siteMetadata.heroStats[idx].label = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Label (বাংলা)</label>
                          <input
                            type="text"
                            value={bn.hero.stats[bnKey]}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.translations.bn.hero.stats[bnKey] = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {meta.footerStats.map((stat, idx) => {
                    const bnFooterKey =
                      idx === 0
                        ? 'projectsCompleted'
                        : idx === 1
                          ? 'technologies'
                          : 'alwaysLearning';
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-2.5"
                      >
                        <span className="text-[10px] font-mono uppercase font-bold text-[#6E452F] dark:text-[#D89D70]">
                          Footer Stat #{idx + 1}
                        </span>
                        <div>
                          <label className={labelClass}>Value (e.g. 4, 18, 2)</label>
                          <input
                            type="text"
                            value={stat.value}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.siteMetadata.footerStats[idx].value = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Label (EN)</label>
                          <input
                            type="text"
                            value={stat.label}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.siteMetadata.footerStats[idx].label = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Label (বাংলা)</label>
                          <input
                            type="text"
                            value={bn.footer[bnFooterKey]}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.translations.bn.footer[bnFooterKey] = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 2: PROJECTS (ALL ITEMS + VISUAL SHOWCASE TELEMETRY)
             ===================================================================== */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              {/* Pick repositories from GitHub, review the cards, then confirm to publish */}
              <AdminGitHubImport
                defaultUsername={cmsSnapshot.siteMetadata.githubUsername}
                projects={cmsSnapshot.projects}
                onImport={(imported) => {
                  updateCms((draft) => {
                    draft.projects.unshift(...imported);
                    return draft;
                  });
                  if (imported[0]) setSelectedProjectId(imported[0].id);
                }}
                onResync={(projectId, fresh) => {
                  let conflictNote = '';
                  updateCms((draft) => {
                    const target = draft.projects.find((p) => p.id === projectId);
                    if (target) {
                      // Preserve manually curated fields (description, highlights, role, lifecycleStatus, teamMembers, contributions, demoUrl)
                      if (target.demoUrl && fresh.demoUrl && target.demoUrl !== fresh.demoUrl) {
                        conflictNote = `Kept curated live URL (${target.demoUrl}) instead of GitHub homepage (${fresh.demoUrl}).`;
                      }
                      target.stars = fresh.stars;
                      if (!target.language && fresh.language) target.language = fresh.language;
                      target.githubRepo = fresh.githubRepo;
                      if (!target.repoUrl && fresh.repoUrl) target.repoUrl = fresh.repoUrl;
                      if (!target.demoUrl && fresh.demoUrl) target.demoUrl = fresh.demoUrl;
                    }
                    return draft;
                  });
                  if (conflictNote) showToast(conflictNote);
                }}
                onShowToast={showToast}
                inputClass={inputClass}
                labelClass={labelClass}
                cardClass={cardClass}
              />

              {/* Project Selector Bar & Add New Project */}
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                      PORTFOLIO PROJECTS ({cmsSnapshot.projects.length} TOTAL)
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      Select, Reorder, Add or Delete Any Project
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newId = `project-${Date.now().toString(36)}`;
                      const newProj: Project = {
                        id: newId,
                        name: 'New System Project',
                        description: 'Short summary of your new engineering project.',
                        longDescription:
                          'Detailed architectural breakdown explaining the stack, problem solved, and measurable impact.',
                        highlights: [
                          'Primary architectural highlight and system throughput',
                          'End-to-end deployment and testing pipeline',
                          'Clean user interface with responsive telemetry',
                        ],
                        repoUrl: cmsSnapshot.siteMetadata.githubUrl,
                        image: '/images/projects/portfolio-platform.svg',
                        tags: ['React', 'TypeScript', 'Node.js'],
                        category: 'Web',
                        badgeType: 'code',
                        featured: true,
                        stars: 0,
                        language: 'TypeScript',
                        status: 'Public Repository',
                        metricValue: 'TypeScript',
                        metricLabel: 'Primary language',
                        archTag: 'React · TypeScript · Node.js',
                        latencyOrStat: 'In progress',
                      };
                      updateCms((draft) => {
                        draft.projects.unshift(newProj);
                        return draft;
                      });
                      setSelectedProjectId(newId);
                      showToast('Added new project! Customize its details below.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold shadow-xs hover:opacity-95 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Project</span>
                  </button>
                </div>

                {/* Search Input */}
                <div className="relative mb-3">
                  <Search className="w-4 h-4 text-[#8C8277] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder="Filter projects by name, category, or tag..."
                    className={`${inputClass} pl-9`}
                  />
                </div>

                {/* Project Pills / Reorder List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {filteredProjects.map((proj) => {
                    const realIdx = cmsSnapshot.projects.findIndex((p) => p.id === proj.id);
                    const isSelected = activeProject?.id === proj.id;
                    return (
                      <div
                        key={proj.id}
                        onClick={() => setSelectedProjectId(proj.id)}
                        className={`flex items-center justify-between gap-2 p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#6E452F] dark:bg-[#D89D70] border-[#6E452F] dark:border-[#D89D70] text-[#FBF7F0] dark:text-[#171512] shadow-sm'
                            : 'bg-[#F4EEE5]/75 dark:bg-[#231E1A] border-[#E0D6C6] dark:border-[#362E28] text-[#171512] dark:text-[#F5EFE6] hover:border-[#B86B35]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-extrabold truncate">{proj.name}</span>
                            {proj.featured && (
                              <Star className="w-3 h-3 fill-current shrink-0 opacity-90" />
                            )}
                          </div>
                          <div
                            className={`text-[10px] font-mono truncate ${
                              isSelected
                                ? 'text-[#F5EFE6]/80 dark:text-[#171512]/75'
                                : 'text-[#7A7167] dark:text-[#A89F94]'
                            }`}
                          >
                            {proj.category} · ★ {proj.stars}
                          </div>
                        </div>

                        <div
                          className="flex items-center gap-1 shrink-0"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            disabled={realIdx <= 0}
                            onClick={() =>
                              updateCms((draft) => {
                                draft.projects = moveItem(draft.projects, realIdx, -1);
                                return draft;
                              })
                            }
                            title="Move earlier"
                            className="p-1 rounded-lg bg-black/10 hover:bg-black/20 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={realIdx >= cmsSnapshot.projects.length - 1}
                            onClick={() =>
                              updateCms((draft) => {
                                draft.projects = moveItem(draft.projects, realIdx, 1);
                                return draft;
                              })
                            }
                            title="Move later"
                            className="p-1 rounded-lg bg-black/10 hover:bg-black/20 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Project Deep Editor */}
              {activeProject && (
                <div className={cardClass}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                        EDITING PROJECT ITEM · ID: {activeProject.id}
                      </span>
                      <h3 className="text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        {activeProject.name}
                      </h3>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeProject.featured}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const target = draft.projects.find(
                                (p) => p.id === activeProject.id
                              );
                              if (target) target.featured = e.target.checked;
                              return draft;
                            })
                          }
                          className="accent-[#B86B35] w-4 h-4"
                        />
                        <span>Featured on Home Deck</span>
                      </label>

                      {cmsSnapshot.projects.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            const idToDelete = activeProject.id;
                            const remaining = cmsSnapshot.projects.filter(
                              (p) => p.id !== idToDelete
                            );
                            updateCms((draft) => {
                              draft.projects = draft.projects.filter(
                                (p) => p.id !== idToDelete
                              );
                              return draft;
                            });
                            if (remaining[0]) setSelectedProjectId(remaining[0].id);
                            showToast(`Deleted project "${activeProject.name}".`);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] border border-[#C93B2B]/30 text-xs font-bold hover:bg-[#C93B2B]/25 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete Project</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Core Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                    <div>
                      <label className={labelClass}>Project Name</label>
                      <input
                        type="text"
                        value={activeProject.name}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.name = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Category</label>
                      <select
                        value={activeProject.category}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p)
                              p.category = e.target.value as Project['category'];
                            return draft;
                          })
                        }
                        className={inputClass}
                      >
                        <option value="Web">Web</option>
                        <option value="AI">AI</option>
                        <option value="IoT">IoT</option>
                        <option value="Systems">Systems</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Primary Language</label>
                      <input
                        type="text"
                        value={activeProject.language}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.language = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>GitHub Stars Count</label>
                      <input
                        type="number"
                        value={activeProject.stars}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.stars = Number(e.target.value) || 0;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>GitHub Repository URL</label>
                      <input
                        type="url"
                        value={activeProject.repoUrl}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.repoUrl = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Live Demo / Case Study URL</label>
                      <input
                        type="url"
                        value={activeProject.demoUrl || ''}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.demoUrl = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Preview Image URL</label>
                      <input
                        type="text"
                        value={activeProject.image}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.image = e.target.value;
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Badge Schematic Icon</label>
                      <select
                        value={activeProject.badgeType}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.badgeType = e.target.value as ProjectBadgeType;
                            return draft;
                          })
                        }
                        className={inputClass}
                      >
                        <option value="cart">E-Commerce (cart)</option>
                        <option value="spark">Trading / AI (spark)</option>
                        <option value="doc">Document / PDF (doc)</option>
                        <option value="iot">ESP32 / IoT (iot)</option>
                        <option value="code">Compiler / Code (code)</option>
                        <option value="brain">Knowledge / Study (brain)</option>
                      </select>
                    </div>
                  </div>

                  {/* Drag & Drop Project Image Uploader */}
                  <div className="mb-4">
                    <AdminImageDropzone
                      label={`Cover / Preview Image for ${activeProject.name}`}
                      currentUrl={activeProject.image}
                      onUploaded={(url) => {
                        updateCms((draft) => {
                          const p = draft.projects.find((x) => x.id === activeProject.id);
                          if (p) p.image = url;
                          return draft;
                        });
                        showToast(`Updated preview image for ${activeProject.name}!`);
                      }}
                    />
                  </div>

                  {/* Tags & Repository Status */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>
                        Tech Stack Tags (Comma-separated, e.g. Next.js, Node.js, MongoDB)
                      </label>
                      <input
                        type="text"
                        value={activeProject.tags.join(', ')}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) {
                              p.tags = e.target.value
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean);
                            }
                            return draft;
                          })
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Repository Status</label>
                      <select
                        value={activeProject.status}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.status = e.target.value as Project['status'];
                            return draft;
                          })
                        }
                        className={inputClass}
                      >
                        <option value="Public Repository">Public Repository</option>
                        <option value="Case Study">Case Study</option>
                        <option value="Team Project">Team Project</option>
                      </select>
                    </div>
                  </div>

                  {/* Lifecycle Status, Collaboration Scope, Role & Team Members */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
                    <div>
                      <label className={labelClass}>Lifecycle Status</label>
                      <select
                        value={activeProject.lifecycleStatus || 'Prototype'}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) {
                              p.lifecycleStatus = e.target.value as ProjectLifecycleStatus;
                              p.isLive = e.target.value === 'Live';
                            }
                            return draft;
                          })
                        }
                        className={inputClass}
                      >
                        <option value="Live">Live</option>
                        <option value="Completed">Completed</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Prototype">Prototype</option>
                        <option value="Research">Research</option>
                        <option value="Planned">Planned</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Project Scope</label>
                      <select
                        value={activeProject.collaborationType || 'Individual'}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) {
                              p.collaborationType = e.target.value as ProjectCollaborationType;
                            }
                            return draft;
                          })
                        }
                        className={inputClass}
                      >
                        <option value="Individual">Individual</option>
                        <option value="Academic">Academic</option>
                        <option value="Company">Company</option>
                        <option value="Team">Team</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>My Role</label>
                      <input
                        type="text"
                        value={activeProject.role || ''}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.role = e.target.value;
                            return draft;
                          })
                        }
                        placeholder="e.g. CTO / Lead Developer"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Development Period</label>
                      <input
                        type="text"
                        value={activeProject.developmentPeriod || ''}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) p.developmentPeriod = e.target.value;
                            return draft;
                          })
                        }
                        placeholder="e.g. Apr 2026"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
                    <div>
                      <label className={labelClass}>
                        Individual Contributions (1 per line)
                      </label>
                      <textarea
                        rows={3}
                        value={(activeProject.contributions || []).join('\n')}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) {
                              p.contributions = e.target.value
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean);
                            }
                            return draft;
                          })
                        }
                        placeholder="List only verified individual contributions..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Team Members (1 per line: Name | Role)
                      </label>
                      <textarea
                        rows={3}
                        value={(activeProject.teamMembers || [])
                          .map((m) => (m.role ? `${m.name} | ${m.role}` : m.name))
                          .join('\n')}
                        onChange={(e) =>
                          updateCms((draft) => {
                            const p = draft.projects.find((x) => x.id === activeProject.id);
                            if (p) {
                              p.teamMembers = e.target.value
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean)
                                .map((line) => {
                                  const [name, role] = line.split('|').map((s) => s.trim());
                                  return role ? { name, role } : { name };
                                });
                            }
                            return draft;
                          })
                        }
                        placeholder="S.M. Toha | Developer"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Interactive Deck & SVG Plate Telemetry */}
                  <div className="p-4 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] mb-5">
                    <div className="text-[10px] font-mono uppercase tracking-widest font-bold text-[#6E452F] dark:text-[#D89D70] mb-3">
                      INTERACTIVE SHOWCASE DECK & SVG SCHEMATIC TELEMETRY BADGES
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                      <div>
                        <label className={labelClass}>Metric Value (e.g. 99.9%, &lt; 12ms)</label>
                        <input
                          type="text"
                          value={activeProject.metricValue || ''}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const p = draft.projects.find((x) => x.id === activeProject.id);
                              if (p) p.metricValue = e.target.value;
                              return draft;
                            })
                          }
                          placeholder="99.9%"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Metric Label (e.g. Edge Cache Hit)</label>
                        <input
                          type="text"
                          value={activeProject.metricLabel || ''}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const p = draft.projects.find((x) => x.id === activeProject.id);
                              if (p) p.metricLabel = e.target.value;
                              return draft;
                            })
                          }
                          placeholder="Edge Cache Hit"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Architecture Tag</label>
                        <input
                          type="text"
                          value={activeProject.archTag || ''}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const p = draft.projects.find((x) => x.id === activeProject.id);
                              if (p) p.archTag = e.target.value;
                              return draft;
                            })
                          }
                          placeholder="Multi-Vendor SSR · Edge Commerce"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Latency / Performance Pill</label>
                        <input
                          type="text"
                          value={activeProject.latencyOrStat || ''}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const p = draft.projects.find((x) => x.id === activeProject.id);
                              if (p) p.latencyOrStat = e.target.value;
                              return draft;
                            })
                          }
                          placeholder="TTFB < 38ms"
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Descriptions & Highlights (EN & BN) */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3.5">
                      <div>
                        <label className={labelClass}>Short Description (English)</label>
                        <textarea
                          rows={2}
                          value={activeProject.description}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const p = draft.projects.find((x) => x.id === activeProject.id);
                              if (p) p.description = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Long Architectural Description (English)
                        </label>
                        <textarea
                          rows={4}
                          value={activeProject.longDescription}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const p = draft.projects.find((x) => x.id === activeProject.id);
                              if (p) p.longDescription = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Engineering Highlights (English — 1 bullet per line)
                        </label>
                        <textarea
                          rows={4}
                          value={activeProject.highlights.join('\n')}
                          onChange={(e) =>
                            updateCms((draft) => {
                              const p = draft.projects.find((x) => x.id === activeProject.id);
                              if (p) {
                                p.highlights = e.target.value
                                  .split('\n')
                                  .map((line) => line.trim())
                                  .filter(Boolean);
                              }
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      <div>
                        <label className={labelClass}>Short Description (বাংলা)</label>
                        <textarea
                          rows={2}
                          value={
                            bn.projectsSection.items[activeProject.id]?.description ||
                            activeProject.description
                          }
                          onChange={(e) =>
                            updateCms((draft) => {
                              if (!draft.translations.bn.projectsSection.items[activeProject.id]) {
                                draft.translations.bn.projectsSection.items[activeProject.id] = {
                                  description: activeProject.description,
                                  longDescription: activeProject.longDescription,
                                  highlights: [...activeProject.highlights],
                                  statusLabel: activeProject.status,
                                };
                              }
                              draft.translations.bn.projectsSection.items[
                                activeProject.id
                              ].description = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Long Architectural Description (বাংলা)
                        </label>
                        <textarea
                          rows={4}
                          value={
                            bn.projectsSection.items[activeProject.id]?.longDescription ||
                            activeProject.longDescription
                          }
                          onChange={(e) =>
                            updateCms((draft) => {
                              if (!draft.translations.bn.projectsSection.items[activeProject.id]) {
                                draft.translations.bn.projectsSection.items[activeProject.id] = {
                                  description: activeProject.description,
                                  longDescription: activeProject.longDescription,
                                  highlights: [...activeProject.highlights],
                                  statusLabel: activeProject.status,
                                };
                              }
                              draft.translations.bn.projectsSection.items[
                                activeProject.id
                              ].longDescription = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Engineering Highlights (বাংলা — 1 bullet per line)
                        </label>
                        <textarea
                          rows={4}
                          value={(
                            bn.projectsSection.items[activeProject.id]?.highlights ||
                            activeProject.highlights
                          ).join('\n')}
                          onChange={(e) =>
                            updateCms((draft) => {
                              if (!draft.translations.bn.projectsSection.items[activeProject.id]) {
                                draft.translations.bn.projectsSection.items[activeProject.id] = {
                                  description: activeProject.description,
                                  longDescription: activeProject.longDescription,
                                  highlights: [...activeProject.highlights],
                                  statusLabel: activeProject.status,
                                };
                              }
                              draft.translations.bn.projectsSection.items[
                                activeProject.id
                              ].highlights = e.target.value
                                .split('\n')
                                .map((line) => line.trim())
                                .filter(Boolean);
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Deep-Dive Case Study & Interactive System Architecture Nodes Editor */}
                  <AdminCaseStudyEditor
                    project={activeProject}
                    onUpdateProject={(updater) =>
                      updateCms((draft) => {
                        const target = draft.projects.find((x) => x.id === activeProject.id);
                        if (target) updater(target);
                        return draft;
                      })
                    }
                  />
                </div>
              )}
            </div>
          )}

          {/* =====================================================================
              TAB 3: EXPERIENCE & WORKFLOW
             ===================================================================== */}
          {activeTab === 'experience' && (
            <div className="space-y-6">
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                      EXPERIENCE & EDUCATION TIMELINE ({cmsSnapshot.experienceItems.length} ITEMS)
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      Timeline Roles, Organizations & Detailed Highlights
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newId = `exp-${Date.now().toString(36)}`;
                      const newExp: ExperienceItem = {
                        id: newId,
                        period: '2024 – Present',
                        role: 'Software Engineer',
                        organization: 'Organization / Lab',
                        description:
                          'Key responsibilities across full-stack web, AI automation, and systems.',
                        type: 'freelance',
                      };
                      updateCms((draft) => {
                        draft.experienceItems.unshift(newExp);
                        return draft;
                      });
                      showToast('Added new Experience timeline item.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Experience Item</span>
                  </button>
                </div>

                <div className="space-y-5">
                  {cmsSnapshot.experienceItems.map((exp, idx) => {
                    const bnExp = bn.middleSection.experienceItems[exp.id] || {
                      period: exp.period,
                      role: exp.role,
                      organization: exp.organization,
                      description: exp.description,
                    };
                    const enHighlights = en.pages.experience.highlights[exp.id] || [];
                    const bnHighlights = bn.pages.experience.highlights[exp.id] || [];

                    return (
                      <div
                        key={exp.id}
                        className="p-4 rounded-2xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#6E452F] text-white text-[10px] font-mono font-bold">
                              #{idx + 1}
                            </span>
                            <span className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                              {exp.role}
                            </span>
                            <span className="text-xs text-[#7A7167]">({exp.period})</span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                updateCms((draft) => {
                                  draft.experienceItems = moveItem(
                                    draft.experienceItems,
                                    idx,
                                    -1
                                  );
                                  return draft;
                                })
                              }
                              className="p-1.5 rounded-lg bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === cmsSnapshot.experienceItems.length - 1}
                              onClick={() =>
                                updateCms((draft) => {
                                  draft.experienceItems = moveItem(
                                    draft.experienceItems,
                                    idx,
                                    1
                                  );
                                  return draft;
                                })
                              }
                              className="p-1.5 rounded-lg bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            {cmsSnapshot.experienceItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateCms((draft) => {
                                    draft.experienceItems = draft.experienceItems.filter(
                                      (x) => x.id !== exp.id
                                    );
                                    return draft;
                                  })
                                }
                                className="p-1.5 rounded-lg bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] hover:bg-[#C93B2B]/25 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div>
                            <label className={labelClass}>Role Title (EN)</label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.experienceItems[idx].role = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Period (EN)</label>
                            <input
                              type="text"
                              value={exp.period}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.experienceItems[idx].period = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Organization (EN)</label>
                            <input
                              type="text"
                              value={exp.organization || ''}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.experienceItems[idx].organization = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Type</label>
                            <select
                              value={exp.type}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.experienceItems[idx].type = e.target
                                    .value as ExperienceItem['type'];
                                  return draft;
                                })
                              }
                              className={inputClass}
                            >
                              <option value="leadership">Leadership / Company Role</option>
                              <option value="education">Education</option>
                              <option value="freelance">Freelance / Work</option>
                              <option value="research">Research</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className={labelClass}>Organization Website URL (Optional)</label>
                          <input
                            type="url"
                            value={exp.organizationUrl || ''}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.experienceItems[idx].organizationUrl = e.target.value;
                                return draft;
                              })
                            }
                            placeholder="https://gikpik.tech/ or https://buildiotbd.com/"
                            className={inputClass}
                          />
                        </div>

                        {/* Bangla Role / Period / Org */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div>
                            <label className={labelClass}>Role Title (বাংলা)</label>
                            <input
                              type="text"
                              value={bnExp.role}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (!draft.translations.bn.middleSection.experienceItems[exp.id]) {
                                    draft.translations.bn.middleSection.experienceItems[exp.id] = {
                                      ...bnExp,
                                    };
                                  }
                                  draft.translations.bn.middleSection.experienceItems[exp.id].role =
                                    e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Period (বাংলা)</label>
                            <input
                              type="text"
                              value={bnExp.period}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (!draft.translations.bn.middleSection.experienceItems[exp.id]) {
                                    draft.translations.bn.middleSection.experienceItems[exp.id] = {
                                      ...bnExp,
                                    };
                                  }
                                  draft.translations.bn.middleSection.experienceItems[
                                    exp.id
                                  ].period = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Organization (বাংলা)</label>
                            <input
                              type="text"
                              value={bnExp.organization || ''}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (!draft.translations.bn.middleSection.experienceItems[exp.id]) {
                                    draft.translations.bn.middleSection.experienceItems[exp.id] = {
                                      ...bnExp,
                                    };
                                  }
                                  draft.translations.bn.middleSection.experienceItems[
                                    exp.id
                                  ].organization = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Summary Description (EN)</label>
                            <textarea
                              rows={2}
                              value={exp.description}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.experienceItems[idx].description = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Summary Description (বাংলা)</label>
                            <textarea
                              rows={2}
                              value={bnExp.description}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (!draft.translations.bn.middleSection.experienceItems[exp.id]) {
                                    draft.translations.bn.middleSection.experienceItems[exp.id] = {
                                      ...bnExp,
                                    };
                                  }
                                  draft.translations.bn.middleSection.experienceItems[
                                    exp.id
                                  ].description = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>
                              Detailed Bullet Highlights (EN — 1 per line)
                            </label>
                            <textarea
                              rows={3}
                              value={enHighlights.join('\n')}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.translations.en.pages.experience.highlights[exp.id] =
                                    e.target.value
                                      .split('\n')
                                      .map((s) => s.trim())
                                      .filter(Boolean);
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>
                              Detailed Bullet Highlights (বাংলা — 1 per line)
                            </label>
                            <textarea
                              rows={3}
                              value={bnHighlights.join('\n')}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.translations.bn.pages.experience.highlights[exp.id] =
                                    e.target.value
                                      .split('\n')
                                      .map((s) => s.trim())
                                      .filter(Boolean);
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4-Step Delivery Workflow */}
              <div className={cardClass}>
                <div className="border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    ENGINEERING & DELIVERY WORKFLOW STEPS
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    4-Step Delivery Process on Experience Page
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {en.pages.experience.workflowSteps.map((stepObj, idx) => {
                    const bnStep = bn.pages.experience.workflowSteps[idx] || stepObj;
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-mono font-bold text-[#6E452F] dark:text-[#D89D70]">
                            Step {stepObj.step}
                          </span>
                        </div>
                        <div>
                          <label className={labelClass}>Step Title (EN)</label>
                          <input
                            type="text"
                            value={stepObj.title}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.translations.en.pages.experience.workflowSteps[idx].title =
                                  e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Step Description (EN)</label>
                          <textarea
                            rows={2}
                            value={stepObj.description}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.translations.en.pages.experience.workflowSteps[
                                  idx
                                ].description = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Step Title (বাংলা)</label>
                          <input
                            type="text"
                            value={bnStep.title}
                            onChange={(e) =>
                              updateCms((draft) => {
                                if (draft.translations.bn.pages.experience.workflowSteps[idx]) {
                                  draft.translations.bn.pages.experience.workflowSteps[idx].title =
                                    e.target.value;
                                }
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Step Description (বাংলা)</label>
                          <textarea
                            rows={2}
                            value={bnStep.description}
                            onChange={(e) =>
                              updateCms((draft) => {
                                if (draft.translations.bn.pages.experience.workflowSteps[idx]) {
                                  draft.translations.bn.pages.experience.workflowSteps[
                                    idx
                                  ].description = e.target.value;
                                }
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 4: SERVICES ("WHAT I BUILD")
             ===================================================================== */}
          {activeTab === 'services' && (
            <div className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    SERVICES & CAPABILITIES ({cmsSnapshot.serviceItems.length} ITEMS)
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    "What I Build" Cards & Key Deliverables
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newId = `service-${Date.now().toString(36)}`;
                    const newSvc: ServiceItem = {
                      id: newId,
                      title: 'Custom Engineering Service',
                      description: 'End-to-end architecture and reliable production delivery.',
                      icon: 'web',
                      deliverables: ['System Architecture', 'API Integration', 'Cloud Deployment'],
                    };
                    updateCms((draft) => {
                      draft.serviceItems.push(newSvc);
                      return draft;
                    });
                    showToast('Added new Service item.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Service</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {cmsSnapshot.serviceItems.map((svc, idx) => {
                  const bnSvc = bn.middleSection.services[svc.id] || {
                    title: svc.title,
                    description: svc.description,
                  };
                  return (
                    <div
                      key={svc.id}
                      className="p-4 rounded-2xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-[#6E452F] dark:text-[#D89D70]">
                          Service #{idx + 1} · {svc.title}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateCms((draft) => {
                                draft.serviceItems = moveItem(draft.serviceItems, idx, -1);
                                return draft;
                              })
                            }
                            className="p-1 rounded-lg bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cmsSnapshot.serviceItems.length - 1}
                            onClick={() =>
                              updateCms((draft) => {
                                draft.serviceItems = moveItem(draft.serviceItems, idx, 1);
                                return draft;
                              })
                            }
                            className="p-1 rounded-lg bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          {cmsSnapshot.serviceItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateCms((draft) => {
                                  draft.serviceItems = draft.serviceItems.filter(
                                    (s) => s.id !== svc.id
                                  );
                                  return draft;
                                })
                              }
                              className="p-1 rounded-lg bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Title (English)</label>
                          <input
                            type="text"
                            value={svc.title}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.serviceItems[idx].title = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Icon Type</label>
                          <select
                            value={svc.icon}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.serviceItems[idx].icon = e.target
                                  .value as ServiceItem['icon'];
                                return draft;
                              })
                            }
                            className={inputClass}
                          >
                            <option value="web">Web (web)</option>
                            <option value="automation">Automation (automation)</option>
                            <option value="iot">IoT / Hardware (iot)</option>
                            <option value="ai">AI / Data (ai)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Title (বাংলা)</label>
                        <input
                          type="text"
                          value={bnSvc.title}
                          onChange={(e) =>
                            updateCms((draft) => {
                              if (!draft.translations.bn.middleSection.services[svc.id]) {
                                draft.translations.bn.middleSection.services[svc.id] = {
                                  ...bnSvc,
                                };
                              }
                              draft.translations.bn.middleSection.services[svc.id].title =
                                e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Description (English)</label>
                        <textarea
                          rows={2}
                          value={svc.description}
                          onChange={(e) =>
                            updateCms((draft) => {
                              draft.serviceItems[idx].description = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>Description (বাংলা)</label>
                        <textarea
                          rows={2}
                          value={bnSvc.description}
                          onChange={(e) =>
                            updateCms((draft) => {
                              if (!draft.translations.bn.middleSection.services[svc.id]) {
                                draft.translations.bn.middleSection.services[svc.id] = {
                                  ...bnSvc,
                                };
                              }
                              draft.translations.bn.middleSection.services[svc.id].description =
                                e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className={labelClass}>
                          Deliverables List (1 per line — shown on About page)
                        </label>
                        <textarea
                          rows={3}
                          value={svc.deliverables.join('\n')}
                          onChange={(e) =>
                            updateCms((draft) => {
                              draft.serviceItems[idx].deliverables = e.target.value
                                .split('\n')
                                .map((d) => d.trim())
                                .filter(Boolean);
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <AdminConversionEditor
                cmsSnapshot={cmsSnapshot}
                updateCms={updateCms}
                onShowToast={showToast}
              />
            </div>
          )}

          {/* =====================================================================
              TAB 5: SKILLS & TECHNICAL TOOLKIT
             ===================================================================== */}
          {activeTab === 'skills' && (
            <div className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    TECHNICAL TOOLKIT ({cmsSnapshot.skillItems.length} TECHNOLOGIES)
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    Manage All Skills, Categories & Core Badge Visibility
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const newSkill: SkillItem = {
                      name: 'New Technology',
                      category: 'Frontend',
                      iconKey: 'code',
                      featured: true,
                    };
                    updateCms((draft) => {
                      draft.skillItems.unshift(newSkill);
                      return draft;
                    });
                    showToast('Added new technology skill.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Skill</span>
                </button>
              </div>

              {/* Category Filter Bar */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {(
                  [
                    'All',
                    'Frontend',
                    'Backend',
                    'Databases',
                    'AI & Data',
                    'Embedded & Tools',
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSkillCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                      skillCategoryFilter === cat
                        ? 'bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512]'
                        : 'bg-[#F4EEE5] dark:bg-[#231E1A] text-[#5C5349] dark:text-[#B8AFA4]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {cmsSnapshot.skillItems.map((skill, idx) => {
                  if (
                    skillCategoryFilter !== 'All' &&
                    skill.category !== skillCategoryFilter
                  ) {
                    return null;
                  }
                  return (
                    <div
                      key={`${skill.iconKey}-${idx}`}
                      className="p-3.5 rounded-xl bg-[#F4EEE5]/65 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#6E452F] dark:text-[#D89D70] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={skill.featured}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.skillItems[idx].featured = e.target.checked;
                                return draft;
                              })
                            }
                            className="accent-[#6E452F]"
                          />
                          <span>Core Highlight</span>
                        </label>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateCms((draft) => {
                                draft.skillItems = moveItem(draft.skillItems, idx, -1);
                                return draft;
                              })
                            }
                            className="p-1 rounded bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === cmsSnapshot.skillItems.length - 1}
                            onClick={() =>
                              updateCms((draft) => {
                                draft.skillItems = moveItem(draft.skillItems, idx, 1);
                                return draft;
                              })
                            }
                            className="p-1 rounded bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateCms((draft) => {
                                draft.skillItems.splice(idx, 1);
                                return draft;
                              })
                            }
                            className="p-1 rounded bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className={labelClass}>Skill Name</label>
                        <input
                          type="text"
                          value={skill.name}
                          onChange={(e) =>
                            updateCms((draft) => {
                              draft.skillItems[idx].name = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className={labelClass}>Category</label>
                          <select
                            value={skill.category}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.skillItems[idx].category = e.target
                                  .value as SkillItem['category'];
                                return draft;
                              })
                            }
                            className={inputClass}
                          >
                            <option value="Frontend">Frontend</option>
                            <option value="Backend">Backend</option>
                            <option value="Databases">Databases</option>
                            <option value="AI & Data">AI & Data</option>
                            <option value="Embedded & Tools">Embedded & Tools</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}>Icon Key</label>
                          <input
                            type="text"
                            value={skill.iconKey}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.skillItems[idx].iconKey = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 6: ABOUT & PRINCIPLES
             ===================================================================== */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className={cardClass}>
                <div className="border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    BIOGRAPHY & PROFILE CARDS (EN & বাংলা)
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    About Copy, Extended Bio & Location/University Cards
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Core About Copy (English)</label>
                    <textarea
                      rows={4}
                      value={meta.aboutCopy}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.siteMetadata.aboutCopy = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Core About Copy (বাংলা)</label>
                    <textarea
                      rows={4}
                      value={bn.middleSection.aboutCopy}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.middleSection.aboutCopy = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>About Page Bio Heading (EN)</label>
                    <input
                      type="text"
                      value={en.pages.about.bioHeading}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.pages.about.bioHeading = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>About Page Bio Heading (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.pages.about.bioHeading}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.pages.about.bioHeading = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Extended Biography (EN)</label>
                    <textarea
                      rows={4}
                      value={en.pages.about.bioExtended}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.pages.about.bioExtended = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Extended Biography (বাংলা)</label>
                    <textarea
                      rows={4}
                      value={bn.pages.about.bioExtended}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.pages.about.bioExtended = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
                  <div>
                    <label className={labelClass}>Location (EN / BN)</label>
                    <input
                      type="text"
                      value={en.pages.about.locationValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.pages.about.locationValue = e.target.value;
                          return draft;
                        })
                      }
                      className={`${inputClass} mb-2`}
                    />
                    <input
                      type="text"
                      value={bn.pages.about.locationValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.pages.about.locationValue = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>University / Affiliation (EN / BN)</label>
                    <input
                      type="text"
                      value={en.pages.about.affiliationValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.pages.about.affiliationValue = e.target.value;
                          return draft;
                        })
                      }
                      className={`${inputClass} mb-2`}
                    />
                    <input
                      type="text"
                      value={bn.pages.about.affiliationValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.pages.about.affiliationValue = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Core Focus (EN / BN)</label>
                    <input
                      type="text"
                      value={en.pages.about.focusValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.pages.about.focusValue = e.target.value;
                          return draft;
                        })
                      }
                      className={`${inputClass} mb-2`}
                    />
                    <input
                      type="text"
                      value={bn.pages.about.focusValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.pages.about.focusValue = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              {/* Engineering Principles */}
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                      CORE ENGINEERING PRINCIPLES ({cmsSnapshot.principles.length} ITEMS)
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      Principles Shown in About Drawer & About Page
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      updateCms((draft) => {
                        draft.principles.push({
                          title: 'New Engineering Principle',
                          subtitle: 'Core philosophy',
                          description:
                            'Designing resilient, observable systems with clean abstractions.',
                        });
                        draft.translations.bn.middleSection.principles.push({
                          title: 'নতুন প্রকৌশল নীতি',
                          subtitle: 'মূল দর্শন',
                          description: 'নির্ভরযোগ্য এবং পরিচ্ছন্ন আর্কিটেকচার নির্মাণ।',
                        });
                        return draft;
                      });
                      showToast('Added new Engineering Principle.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Principle</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cmsSnapshot.principles.map((p, idx) => {
                    const bnPrin = bn.middleSection.principles[idx] || p;
                    return (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#6E452F] dark:text-[#D89D70]">
                            Principle #{idx + 1}
                          </span>
                          {cmsSnapshot.principles.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                updateCms((draft) => {
                                  draft.principles.splice(idx, 1);
                                  draft.translations.bn.middleSection.principles.splice(idx, 1);
                                  return draft;
                                })
                              }
                              className="p-1 rounded bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={labelClass}>Title (EN)</label>
                            <input
                              type="text"
                              value={p.title}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.principles[idx].title = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Subtitle (EN)</label>
                            <input
                              type="text"
                              value={p.subtitle}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.principles[idx].subtitle = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Description (EN)</label>
                          <textarea
                            rows={2}
                            value={p.description}
                            onChange={(e) =>
                              updateCms((draft) => {
                                draft.principles[idx].description = e.target.value;
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className={labelClass}>Title (বাংলা)</label>
                            <input
                              type="text"
                              value={bnPrin.title}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (draft.translations.bn.middleSection.principles[idx]) {
                                    draft.translations.bn.middleSection.principles[idx].title =
                                      e.target.value;
                                  }
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Subtitle (বাংলা)</label>
                            <input
                              type="text"
                              value={bnPrin.subtitle}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (draft.translations.bn.middleSection.principles[idx]) {
                                    draft.translations.bn.middleSection.principles[idx].subtitle =
                                      e.target.value;
                                  }
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelClass}>Description (বাংলা)</label>
                          <textarea
                            rows={2}
                            value={bnPrin.description}
                            onChange={(e) =>
                              updateCms((draft) => {
                                if (draft.translations.bn.middleSection.principles[idx]) {
                                  draft.translations.bn.middleSection.principles[idx].description =
                                    e.target.value;
                                }
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* =====================================================================
              TAB 7: RESEARCH LAB & GITHUB
             ===================================================================== */}
          {activeTab === 'research' && (
            <div className="space-y-6">
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                      RESEARCH LABORATORY ITEMS ({cmsSnapshot.researchItems.length} TOPICS)
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      Research Interests, Methodologies & Keywords
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newId = `research-${Date.now().toString(36)}`;
                      const newRes: ResearchItem = {
                        id: newId,
                        title: 'New Applied Research Topic',
                        shortTitle: 'New Research Topic',
                        description: 'Investigating intelligent embedded and AI systems.',
                        details:
                          'Detailed methodology, dataset design, and experimental evaluation metrics.',
                        status: 'In progress',
                        icon: 'nilm',
                        featured: true,
                      };
                      updateCms((draft) => {
                        draft.researchItems.push(newRes);
                        return draft;
                      });
                      showToast('Added new Research item.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Research Topic</span>
                  </button>
                </div>

                <div className="space-y-5">
                  {cmsSnapshot.researchItems.map((item, idx) => {
                    const bnRes = bn.lowerSection.researchItems[item.id] || {
                      title: item.title,
                      description: item.description,
                      details: item.details,
                      status: item.status,
                    };
                    const keywords = en.pages.research.keywords[item.id] || [];

                    return (
                      <div
                        key={item.id}
                        className="p-4 rounded-2xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="px-2.5 py-0.5 rounded-full bg-[#6E452F] text-white text-[10px] font-mono font-bold">
                              #{idx + 1}
                            </span>
                            <span className="text-sm font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                              {item.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer">
                              <input
                                type="checkbox"
                                checked={item.featured}
                                onChange={(e) =>
                                  updateCms((draft) => {
                                    draft.researchItems[idx].featured = e.target.checked;
                                    return draft;
                                  })
                                }
                              />
                              <span>Featured</span>
                            </label>
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() =>
                                updateCms((draft) => {
                                  draft.researchItems = moveItem(draft.researchItems, idx, -1);
                                  return draft;
                                })
                              }
                              className="p-1 rounded bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === cmsSnapshot.researchItems.length - 1}
                              onClick={() =>
                                updateCms((draft) => {
                                  draft.researchItems = moveItem(draft.researchItems, idx, 1);
                                  return draft;
                                })
                              }
                              className="p-1 rounded bg-[#E6DDD0] dark:bg-[#2E2721] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            {cmsSnapshot.researchItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateCms((draft) => {
                                    draft.researchItems = draft.researchItems.filter(
                                      (r) => r.id !== item.id
                                    );
                                    return draft;
                                  })
                                }
                                className="p-1 rounded bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-2">
                            <label className={labelClass}>Research Title (EN)</label>
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.researchItems[idx].title = e.target.value;
                                  draft.researchItems[idx].shortTitle = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Status</label>
                            <select
                              value={item.status}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.researchItems[idx].status = e.target
                                    .value as ResearchItem['status'];
                                  return draft;
                                })
                              }
                              className={inputClass}
                            >
                              <option value="In progress">In progress</option>
                              <option value="Research interest">Research interest</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelClass}>Schematic Icon</label>
                            <select
                              value={item.icon}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.researchItems[idx].icon = e.target
                                    .value as ResearchItem['icon'];
                                  return draft;
                                })
                              }
                              className={inputClass}
                            >
                              <option value="nilm">NILM / Energy (nilm)</option>
                              <option value="agri">Smart Agri (agri)</option>
                              <option value="vision">Computer Vision (vision)</option>
                              <option value="wireless">Wireless Sensing (wireless)</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Research Title (বাংলা)</label>
                            <input
                              type="text"
                              value={bnRes.title}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (!draft.translations.bn.lowerSection.researchItems[item.id]) {
                                    draft.translations.bn.lowerSection.researchItems[item.id] = {
                                      ...bnRes,
                                    };
                                  }
                                  draft.translations.bn.lowerSection.researchItems[item.id].title =
                                    e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>
                              Keywords (Comma-separated, e.g. Deep Learning, ESP32)
                            </label>
                            <input
                              type="text"
                              value={keywords.join(', ')}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  const kw = e.target.value
                                    .split(',')
                                    .map((k) => k.trim())
                                    .filter(Boolean);
                                  draft.translations.en.pages.research.keywords[item.id] = kw;
                                  draft.translations.bn.pages.research.keywords[item.id] = kw;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div>
                            <label className={labelClass}>Summary Description (EN)</label>
                            <textarea
                              rows={2}
                              value={item.description}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.researchItems[idx].description = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Summary Description (বাংলা)</label>
                            <textarea
                              rows={2}
                              value={bnRes.description}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (!draft.translations.bn.lowerSection.researchItems[item.id]) {
                                    draft.translations.bn.lowerSection.researchItems[item.id] = {
                                      ...bnRes,
                                    };
                                  }
                                  draft.translations.bn.lowerSection.researchItems[
                                    item.id
                                  ].description = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Methodology & Details (EN)</label>
                            <textarea
                              rows={3}
                              value={item.details}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  draft.researchItems[idx].details = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className={labelClass}>Methodology & Details (বাংলা)</label>
                            <textarea
                              rows={3}
                              value={bnRes.details}
                              onChange={(e) =>
                                updateCms((draft) => {
                                  if (!draft.translations.bn.lowerSection.researchItems[item.id]) {
                                    draft.translations.bn.lowerSection.researchItems[item.id] = {
                                      ...bnRes,
                                    };
                                  }
                                  draft.translations.bn.lowerSection.researchItems[
                                    item.id
                                  ].details = e.target.value;
                                  return draft;
                                })
                              }
                              className={inputClass}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Future Projects & Roadmap Manager */}
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                      PLANNED INITIATIVES ({(cmsSnapshot.roadmapItems || []).length} ITEMS)
                    </span>
                    <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                      Future Projects &amp; Roadmap (Strictly Separated from Completed Work)
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const newRoadmap: RoadmapItem = {
                        id: `roadmap-${Date.now().toString(36)}`,
                        title: 'New Planned Initiative',
                        category: 'AI',
                        status: 'Planned',
                        description: 'Concept stage initiative scheduled for future R&D.',
                        tags: ['R&D', 'Planned'],
                      };
                      updateCms((draft) => {
                        draft.roadmapItems = [...(draft.roadmapItems || []), newRoadmap];
                        return draft;
                      });
                      showToast('Added new Roadmap item.');
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Roadmap Item</span>
                  </button>
                </div>

                <div className="space-y-4">
                  {(cmsSnapshot.roadmapItems || []).map((rm, idx) => (
                    <div
                      key={rm.id}
                      className="p-4 rounded-2xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                          #{idx + 1} · {rm.title}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateCms((draft) => {
                              draft.roadmapItems = (draft.roadmapItems || []).filter(
                                (item) => item.id !== rm.id
                              );
                              return draft;
                            })
                          }
                          className="p-1 rounded bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] cursor-pointer"
                          title="Delete roadmap item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2">
                          <label className={labelClass}>Title</label>
                          <input
                            type="text"
                            value={rm.title}
                            onChange={(e) =>
                              updateCms((draft) => {
                                if (draft.roadmapItems?.[idx]) {
                                  draft.roadmapItems[idx].title = e.target.value;
                                }
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Category</label>
                          <select
                            value={rm.category}
                            onChange={(e) =>
                              updateCms((draft) => {
                                if (draft.roadmapItems?.[idx]) {
                                  draft.roadmapItems[idx].category = e.target
                                    .value as RoadmapItem['category'];
                                }
                                return draft;
                              })
                            }
                            className={inputClass}
                          >
                            <option value="Web">Web</option>
                            <option value="AI">AI</option>
                            <option value="IoT">IoT</option>
                            <option value="Systems">Systems</option>
                          </select>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className={labelClass}>Description</label>
                          <textarea
                            rows={2}
                            value={rm.description}
                            onChange={(e) =>
                              updateCms((draft) => {
                                if (draft.roadmapItems?.[idx]) {
                                  draft.roadmapItems[idx].description = e.target.value;
                                }
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className={labelClass}>Tags (Comma-separated)</label>
                          <input
                            type="text"
                            value={rm.tags.join(', ')}
                            onChange={(e) =>
                              updateCms((draft) => {
                                if (draft.roadmapItems?.[idx]) {
                                  draft.roadmapItems[idx].tags = e.target.value
                                    .split(',')
                                    .map((t) => t.trim())
                                    .filter(Boolean);
                                }
                                return draft;
                              })
                            }
                            className={inputClass}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 8: NAVIGATION, FOOTER & CONTACT INQUIRIES INBOX
             ===================================================================== */}
          {activeTab === 'settings' && (
            <div className="space-y-6">
              {/* Contact Inquiries Inbox */}
              <div className={cardClass}>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <div className="flex items-center gap-2.5">
                    <Inbox className="w-5 h-5 text-[#B86B35] dark:text-[#D89D70]" />
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                        DIRECT CONTACT FORM SUBMISSIONS ({inquiries.length})
                      </span>
                      <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                        Contact Inquiries Inbox
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={fetchInquiries}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DDD2C2] dark:border-[#362E28] text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${loadingInquiries ? 'animate-spin' : ''}`}
                    />
                    <span>Refresh</span>
                  </button>
                </div>

                {inquiries.length === 0 ? (
                  <div className="p-8 text-center rounded-xl bg-[#F4EEE5]/50 dark:bg-[#221D19] border border-dashed border-[#D8CBB8] dark:border-[#362E28]">
                    <Mail className="w-6 h-6 text-[#8C8277] mx-auto mb-2" />
                    <p className="text-xs font-semibold text-[#5C5349] dark:text-[#B8AFA4]">
                      No contact inquiries submitted yet. Messages sent via the Contact Modal or Contact Page appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="p-4 rounded-xl bg-[#F4EEE5]/70 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                              {inq.name}
                            </span>
                            <a
                              href={`mailto:${inq.email}`}
                              className="text-xs font-mono text-[#B86B35] dark:text-[#D89D70] hover:underline"
                            >
                              &lt;{inq.email}&gt;
                            </a>
                            <span className="text-[10px] font-mono text-[#8C8277]">
                              {new Date(inq.createdAt).toLocaleString()}
                            </span>
                          </div>
                          {inq.subject && (
                            <div className="text-xs font-bold text-[#4A433C] dark:text-[#D6CCC0]">
                              Subject: {inq.subject}
                            </div>
                          )}
                          <p className="text-xs text-[#3E3832] dark:text-[#C8BEB3] whitespace-pre-wrap leading-relaxed pt-1">
                            {inq.message}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <a
                            href={`mailto:${inq.email}?subject=Re: ${encodeURIComponent(
                              inq.subject || 'Portfolio Inquiry'
                            )}`}
                            className="px-3 py-1.5 rounded-full bg-[#6E452F] text-white text-[11px] font-bold"
                          >
                            Reply
                          </a>
                          <button
                            type="button"
                            onClick={() => handleDeleteInquiry(inq.id)}
                            className="p-1.5 rounded-full bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] hover:bg-[#C93B2B]/25 cursor-pointer"
                            title="Delete inquiry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Navigation Bar Labels */}
              <div className={cardClass}>
                <div className="border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    HEADER NAVIGATION LABELS (EN & বাংলা)
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    Customize Top Navigation Menu & Availability Pill Text
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {(
                    [
                      'home',
                      'about',
                      'projects',
                      'experience',
                      'research',
                      'contact',
                      'available',
                      'availableMobile',
                    ] as const
                  ).map((navKey) => (
                    <div
                      key={navKey}
                      className="p-3 rounded-xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-2"
                    >
                      <span className="text-[10px] font-mono uppercase font-bold text-[#6E452F] dark:text-[#D89D70]">
                        nav.{navKey}
                      </span>
                      <div>
                        <label className={labelClass}>English</label>
                        <input
                          type="text"
                          value={en.nav[navKey]}
                          onChange={(e) =>
                            updateCms((draft) => {
                              draft.translations.en.nav[navKey] = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>বাংলা</label>
                        <input
                          type="text"
                          value={bn.nav[navKey]}
                          onChange={(e) =>
                            updateCms((draft) => {
                              draft.translations.bn.nav[navKey] = e.target.value;
                              return draft;
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Footer & Contact Call-To-Action Copy */}
              <div className={cardClass}>
                <div className="border-b border-[#E8E0D4] dark:border-[#2C2621] pb-3.5 mb-4">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
                    FOOTER & CONTACT SECTION HEADLINES (EN & বাংলা)
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6]">
                    Footer Call-To-Action & Contact Page Copy
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Footer Eyebrow (EN)</label>
                    <input
                      type="text"
                      value={en.footer.eyebrow}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.footer.eyebrow = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Footer Eyebrow (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.footer.eyebrow}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.footer.eyebrow = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Footer Headline (EN)</label>
                    <input
                      type="text"
                      value={en.footer.headline}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.footer.headline = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Footer Headline (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.footer.headline}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.footer.headline = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Footer Supporting Copy (EN)</label>
                    <textarea
                      rows={2}
                      value={en.footer.supporting}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.footer.supporting = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Footer Supporting Copy (বাংলা)</label>
                    <textarea
                      rows={2}
                      value={bn.footer.supporting}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.footer.supporting = e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Contact Page Availability Status (EN)</label>
                    <input
                      type="text"
                      value={en.pages.contact.availabilityCardValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.en.pages.contact.availabilityCardValue =
                            e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Contact Page Availability Status (বাংলা)</label>
                    <input
                      type="text"
                      value={bn.pages.contact.availabilityCardValue}
                      onChange={(e) =>
                        updateCms((draft) => {
                          draft.translations.bn.pages.contact.availabilityCardValue =
                            e.target.value;
                          return draft;
                        })
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =====================================================================
              TAB 9: ANALYTICS, TELEMETRY & PASSCODE SECURITY
             ===================================================================== */}
          {activeTab === 'analytics' && (
            <AdminAnalyticsPanel
              projects={cmsSnapshot.projects}
              adminPasscode={cmsSnapshot.adminPasscode || DEFAULT_ADMIN_PASSCODE}
              onUpdatePasscode={(newPin) =>
                updateCms((draft) => {
                  draft.adminPasscode = newPin;
                  return draft;
                })
              }
              onShowToast={showToast}
            />
          )}

          {/* =====================================================================
              TAB 10: REAL-TIME CMS SECURITY & CHANGE AUDIT LOG
             ===================================================================== */}
          {activeTab === 'audit' && <AdminAuditLogPanel onShowToast={showToast} />}

          {/* =====================================================================
              TAB 11: INTERACTIVE RESUME & CV BUILDER STUDIO (ADMIN ONLY)
             ===================================================================== */}
          {activeTab === 'resume' && (
            <ResumeStudioSection mode="admin-builder" onShowToast={showToast} />
          )}

          {/* =====================================================================
              TAB 12: TESTIMONIALS, SPRINT PACKAGES & SOCIAL PROOF
             ===================================================================== */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6">
              <AdminConversionEditor
                cmsSnapshot={cmsSnapshot}
                updateCms={updateCms}
                onShowToast={showToast}
              />
            </div>
          )}

          {/* =====================================================================
              TAB 13: OFFLINE MANAGEMENT & GLOBAL CACHE REFRESH FOR ALL USERS
             ===================================================================== */}
          {activeTab === 'offline' && (
            <AdminPwaStatusCard onShowToast={showToast} />
          )}
        </div>

        {/* Live Split-Screen Preview Column */}
        {showSplitPreview && (
          <div className="lg:col-span-5">
            <AdminLivePreviewPane
              activeTab={activeTab}
              onNavigateSite={(p) => onNavigate(p)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
