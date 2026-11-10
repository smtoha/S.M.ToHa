import React from 'react';
import { Award, Plus, Trash2, Zap } from 'lucide-react';
import {
  ClientTestimonialItem,
  DEFAULT_CLIENT_TESTIMONIALS,
  DEFAULT_SPRINT_PACKAGES,
  SprintPackageItem,
} from '../lib/conversion-hub';
import type { SiteCmsSnapshot } from '../lib/cms-store';

interface AdminConversionEditorProps {
  cmsSnapshot: SiteCmsSnapshot;
  updateCms: (updater: (draft: SiteCmsSnapshot) => SiteCmsSnapshot) => void;
  onShowToast?: (msg: string) => void;
}

export const AdminConversionEditor: React.FC<AdminConversionEditorProps> = ({
  cmsSnapshot,
  updateCms,
  onShowToast,
}) => {
  const sprints =
    cmsSnapshot.sprintPackages && cmsSnapshot.sprintPackages.length > 0
      ? cmsSnapshot.sprintPackages
      : DEFAULT_SPRINT_PACKAGES;

  const testimonials =
    cmsSnapshot.testimonials && cmsSnapshot.testimonials.length > 0
      ? cmsSnapshot.testimonials
      : DEFAULT_CLIENT_TESTIMONIALS;

  const cardClass =
    'paper-card rounded-2xl p-5 sm:p-6 border border-[#DFD5C7] dark:border-[#342C25]';
  const labelClass =
    'block text-[11px] font-bold uppercase tracking-wider text-[#6E452F] dark:text-[#D89D70] mb-1';
  const inputClass =
    'w-full px-3.5 py-2 rounded-xl bg-[#F4EEE5] dark:bg-[#25201B] border border-[#DCD2C2] dark:border-[#3A312A] text-xs text-[#171512] dark:text-[#F5EFE6] focus:outline-none focus:border-[#6E452F] dark:focus:border-[#D89D70]';

  return (
    <div className="space-y-6 mt-6">
      {/* 1. Productized Fixed-Scope Sprint Packages Editor */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
              FIXED-SCOPE SPRINT PACKAGES ({sprints.length} PACKAGES)
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6] flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#6B4423] dark:text-[#D89D70]" />
              <span>Productized Engineering Sprints &amp; Pricing Tiers</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              const newPkg: SprintPackageItem = {
                id: `sprint-${Date.now().toString(36)}`,
                venture: 'GiKPiK.tech',
                badge: 'CUSTOM SPRINT',
                title: '2-Week Custom Engineering Sprint',
                subtitle: 'Rapid architecture, implementation, and production deployment.',
                duration: '2 Weeks Fixed-Scope',
                priceUsd: '$1,400',
                priceBdt: '৳1,65,000',
                roiHighlight: 'Fast-Track Production Delivery',
                deliverables: [
                  'System Architecture & API Contract',
                  'Production Frontend & Admin Dashboard',
                  'Automated QA & Deployment Handover',
                ],
                stack: ['React', 'TypeScript', 'Node.js'],
                featured: false,
              };
              updateCms((draft) => {
                const current = draft.sprintPackages?.length
                  ? [...draft.sprintPackages]
                  : [...DEFAULT_SPRINT_PACKAGES];
                draft.sprintPackages = [...current, newPkg];
                return draft;
              });
              onShowToast?.('Added new Fixed-Scope Sprint Package.');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Sprint Package</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {sprints.map((pkg, idx) => (
            <div
              key={pkg.id}
              className="p-4 rounded-2xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#6E452F] dark:text-[#D89D70]">
                  Sprint #{idx + 1} · {pkg.priceUsd}
                </span>
                {sprints.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateCms((draft) => {
                        const current = draft.sprintPackages?.length
                          ? [...draft.sprintPackages]
                          : [...DEFAULT_SPRINT_PACKAGES];
                        draft.sprintPackages = current.filter((x) => x.id !== pkg.id);
                        return draft;
                      })
                    }
                    className="p-1 rounded-lg bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] cursor-pointer"
                    aria-label={`Delete ${pkg.title}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div>
                <label className={labelClass}>Sprint Title</label>
                <input
                  type="text"
                  value={pkg.title}
                  onChange={(e) =>
                    updateCms((draft) => {
                      const list = draft.sprintPackages?.length
                        ? [...draft.sprintPackages]
                        : [...DEFAULT_SPRINT_PACKAGES];
                      list[idx] = { ...list[idx], title: e.target.value };
                      draft.sprintPackages = list;
                      return draft;
                    })
                  }
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelClass}>Price (USD)</label>
                  <input
                    type="text"
                    value={pkg.priceUsd}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.sprintPackages?.length
                          ? [...draft.sprintPackages]
                          : [...DEFAULT_SPRINT_PACKAGES];
                        list[idx] = { ...list[idx], priceUsd: e.target.value };
                        draft.sprintPackages = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Price (BDT)</label>
                  <input
                    type="text"
                    value={pkg.priceBdt}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.sprintPackages?.length
                          ? [...draft.sprintPackages]
                          : [...DEFAULT_SPRINT_PACKAGES];
                        list[idx] = { ...list[idx], priceBdt: e.target.value };
                        draft.sprintPackages = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelClass}>Duration</label>
                  <input
                    type="text"
                    value={pkg.duration}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.sprintPackages?.length
                          ? [...draft.sprintPackages]
                          : [...DEFAULT_SPRINT_PACKAGES];
                        list[idx] = { ...list[idx], duration: e.target.value };
                        draft.sprintPackages = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ROI Highlight</label>
                  <input
                    type="text"
                    value={pkg.roiHighlight}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.sprintPackages?.length
                          ? [...draft.sprintPackages]
                          : [...DEFAULT_SPRINT_PACKAGES];
                        list[idx] = { ...list[idx], roiHighlight: e.target.value };
                        draft.sprintPackages = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Deliverables (1 per line)</label>
                <textarea
                  rows={3}
                  value={pkg.deliverables.join('\n')}
                  onChange={(e) =>
                    updateCms((draft) => {
                      const list = draft.sprintPackages?.length
                        ? [...draft.sprintPackages]
                        : [...DEFAULT_SPRINT_PACKAGES];
                      list[idx] = {
                        ...list[idx],
                        deliverables: e.target.value
                          .split('\n')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      };
                      draft.sprintPackages = list;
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

      {/* 2. Verified Client Proof & "Before → After" ROI Testimonials Editor */}
      <div className={cardClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8E0D4] dark:border-[#2C2621] pb-4 mb-5">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#B86B35] dark:text-[#D89D70]">
              CLIENT PROOF &amp; BEFORE → AFTER ROI ({testimonials.length} ENDORSEMENTS)
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-[#171512] dark:text-[#F5EFE6] flex items-center gap-2">
              <Award className="w-4 h-4 text-[#6B4423] dark:text-[#D89D70]" />
              <span>Verified Client Testimonials, Category Filters &amp; Social Proof</span>
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              const newItem: ClientTestimonialItem = {
                id: `proof-${Date.now().toString(36)}`,
                clientName: 'Client / Partner Name',
                role: 'CTO / Project Lead',
                organization: 'Partner Organization',
                venture: 'GiKPiK.tech',
                category: 'Web',
                rating: 5,
                quote:
                  'Delivered production-ready architecture ahead of schedule with measurable performance gains.',
                beforeMetric: 'Manual legacy workflow',
                afterMetric: 'Automated < 45ms cloud pipeline',
                roiDelta: '5× Faster Delivery',
                projectTag: 'Custom Engineering Sprint',
                projectUrl: 'https://github.com/toha129',
                verified: true,
                submittedAt: new Date().toISOString().slice(0, 10),
              };
              updateCms((draft) => {
                const current = draft.testimonials?.length
                  ? [...draft.testimonials]
                  : [...DEFAULT_CLIENT_TESTIMONIALS];
                draft.testimonials = [...current, newItem];
                return draft;
              });
              onShowToast?.('Added new Client ROI Testimonial.');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#6E452F] dark:bg-[#D89D70] text-[#FBF7F0] dark:text-[#171512] text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Client Proof</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {testimonials.map((item, idx) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-[#F4EEE5]/60 dark:bg-[#221D19] border border-[#E2D8C8] dark:border-[#342C25] space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-[#6E452F] dark:text-[#D89D70]">
                    Proof #{idx + 1} · {item.roiDelta}
                  </span>
                  <label className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2E6B47] dark:text-[#4EA470] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={item.verified !== false}
                      onChange={(e) =>
                        updateCms((draft) => {
                          const list = draft.testimonials?.length
                            ? [...draft.testimonials]
                            : [...DEFAULT_CLIENT_TESTIMONIALS];
                          list[idx] = { ...list[idx], verified: e.target.checked };
                          draft.testimonials = list;
                          return draft;
                        })
                      }
                    />
                    <span>Verified</span>
                  </label>
                </div>
                {testimonials.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      updateCms((draft) => {
                        const current = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        draft.testimonials = current.filter((x) => x.id !== item.id);
                        return draft;
                      })
                    }
                    className="p-1 rounded-lg bg-[#C93B2B]/15 text-[#C93B2B] dark:text-[#F87171] cursor-pointer"
                    aria-label={`Delete ${item.clientName}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className={labelClass}>Client Name</label>
                  <input
                    type="text"
                    value={item.clientName}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], clientName: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Role / Title</label>
                  <input
                    type="text"
                    value={item.role}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], role: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Organization</label>
                  <input
                    type="text"
                    value={item.organization}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], organization: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className={labelClass}>Domain Category</label>
                  <select
                    value={item.category || 'Web'}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = {
                          ...list[idx],
                          category: e.target.value as 'Web' | 'AI' | 'IoT' | 'Research',
                        };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  >
                    <option value="Web">Web / SaaS</option>
                    <option value="AI">AI &amp; Automation</option>
                    <option value="IoT">IoT &amp; Hardware</option>
                    <option value="Research">Research</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Venture</label>
                  <select
                    value={item.venture}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = {
                          ...list[idx],
                          venture: e.target.value as 'GiKPiK.tech' | 'BuildIoT BD',
                        };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  >
                    <option value="GiKPiK.tech">GiKPiK.tech</option>
                    <option value="BuildIoT BD">BuildIoT BD</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Rating (1–5)</label>
                  <select
                    value={item.rating ?? 5}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], rating: Number(e.target.value) };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  >
                    <option value={5}>5 Stars (★★★★★)</option>
                    <option value={4}>4 Stars (★★★★☆)</option>
                    <option value={3}>3 Stars (★★★☆☆)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className={labelClass}>Before Metric</label>
                  <input
                    type="text"
                    value={item.beforeMetric}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], beforeMetric: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>After Metric</label>
                  <input
                    type="text"
                    value={item.afterMetric}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], afterMetric: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>ROI Delta</label>
                  <input
                    type="text"
                    value={item.roiDelta}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], roiDelta: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div>
                  <label className={labelClass}>Project Tag</label>
                  <input
                    type="text"
                    value={item.projectTag}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], projectTag: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Project URL (Optional)</label>
                  <input
                    type="text"
                    value={item.projectUrl || ''}
                    onChange={(e) =>
                      updateCms((draft) => {
                        const list = draft.testimonials?.length
                          ? [...draft.testimonials]
                          : [...DEFAULT_CLIENT_TESTIMONIALS];
                        list[idx] = { ...list[idx], projectUrl: e.target.value };
                        draft.testimonials = list;
                        return draft;
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Endorsement Quote</label>
                <textarea
                  rows={3}
                  value={item.quote}
                  onChange={(e) =>
                    updateCms((draft) => {
                      const list = draft.testimonials?.length
                        ? [...draft.testimonials]
                        : [...DEFAULT_CLIENT_TESTIMONIALS];
                      list[idx] = { ...list[idx], quote: e.target.value };
                      draft.testimonials = list;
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
    </div>
  );
};
