import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CalendarCheck,
  Check,
  CreditCard,
  Download,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Sliders,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import { ThemePicker } from './ThemePicker';
import { BrandLogo } from './BrandLogo';
import { TattooIllustration } from './TattooArtwork';
import { readAndCompressDesignImage } from '../utils/imageUpload';
import {
  ALL_BODY_PLACEMENTS,
  Appointment,
  AppointmentStatus,
  Artist,
  ArtworkKey,
  BODY_PLACEMENT_GROUPS,
  BodyPlacement,
  CategoryName,
  DemoPlatform,
  Enquiry,
  EnquiryStatus,
  InkPalette,
  PaymentMethod,
  PaymentType,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';

type AdminMobileTab = 'dashboard' | 'appointments' | 'enquiries' | 'studio' | 'finance';
type StudioSubTab = 'catalogue' | 'artists' | 'pricing';
type FinanceSubTab = 'payments' | 'reports';

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contact Pending',
  'Contacted',
  'Discussion',
  'Interested',
  'Converted',
  'Closed / Not Interested',
];

const APPOINTMENT_STATUSES: AppointmentStatus[] = [
  'Pending confirmation',
  'Confirmed',
  'Rescheduled',
  'Completed',
  'Cancelled',
];

const ARTWORK_OPTIONS: { key: ArtworkKey; label: string }[] = [
  { key: 'crescent_wave', label: 'Crescent Tide (Color)' },
  { key: 'peony_botanical', label: 'Crimson Peony (Color)' },
  { key: 'sacred_mandala', label: 'Chakra Mandala (Color)' },
  { key: 'dagger_rose', label: 'Dagger & Rose (Color)' },
  { key: 'koi_ink', label: 'Watercolor Koi (Color)' },
  { key: 'geometric_wolf', label: 'Prism Wolf (Color)' },
  { key: 'fineline_lotus', label: 'Magenta Lotus (Color)' },
  { key: 'neotrad_swallow', label: 'Azure Swallow (Color)' },
  { key: 'minimal_compass', label: 'North Compass (Color)' },
  { key: 'realistic_owl', label: 'Nocturne Owl (Color)' },
  { key: 'sun_moon_celestial', label: 'Solstice Sun & Moon (Color)' },
  { key: 'sakura_constellation', label: 'Sakura Branch (Color)' },
  { key: 'wildflower_bouquet', label: 'Meadow Wildflowers (Color)' },
  { key: 'hummingbird_hibiscus', label: 'Emerald Hummingbird (Color)' },
  { key: 'geometric_phoenix', label: 'Solar Phoenix (Color)' },
  { key: 'traditional_tiger', label: 'Royal Bengal Tiger (Color)' },
  { key: 'watercolor_butterfly', label: 'Monarch Butterfly (Color)' },
  { key: 'dragon_scroll', label: 'Jade Dragon (Color)' },
  { key: 'prism_whale', label: 'Ocean Prism Whale (Color)' },
  { key: 'phoenix_feather', label: 'Phoenix Feather (Color)' },
  { key: 'emerald_fern', label: 'Emerald Fern (Color)' },
  { key: 'celestial_saturn', label: 'Cosmic Saturn (Color)' },
  { key: 'golden_lion_crest', label: 'Sovereign Lion (Color)' },
  { key: 'indigo_crane', label: 'Azure Crane (Color)' },
  { key: 'bw_mandala', label: 'Obsidian Sacred Mandala (B&W)' },
  { key: 'bw_skull_dagger', label: 'Shadow Skull & Dagger (B&W)' },
  { key: 'bw_botanical_fern', label: 'Ink Fern & Crescent (B&W)' },
  { key: 'bw_geometric_stag', label: 'Monochrome Stag Crest (B&W)' },
  { key: 'bw_black_rose', label: 'Midnight Blackwork Rose (B&W)' },
  { key: 'bw_lion_portrait', label: 'Charcoal Lion Realism (B&W)' },
  { key: 'bw_mountain_compass', label: 'Alpine Peak Compass (B&W)' },
  { key: 'bw_serpent_sword', label: 'Serpent & Blade (B&W)' },
  { key: 'bw_stipple_owl', label: 'Dotwork Night Owl (B&W)' },
  { key: 'bw_line_wings', label: 'Fine-Line Angel Wings (B&W)' },
];

const ARTIST_SPECIALTY_OPTIONS: CategoryName[] = [
  'Minimal',
  'Floral',
  'Geometric',
  'Traditional',
  'Realistic',
];

const DEFAULT_SLOT_PRESETS = [
  '10:30 AM',
  '11:00 AM',
  '12:00 PM',
  '12:30 PM',
  '01:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '05:00 PM',
  '05:30 PM',
  '07:00 PM',
  '07:30 PM',
];

export const AdminMobileAppView: React.FC<{
  onNavigatePlatform?: (p: DemoPlatform) => void;
}> = ({ onNavigatePlatform }) => {
  const {
    state,
    currentAdmin,
    logoutAdmin,
    updateAppointmentStatus,
    updateEnquiry,
    convertEnquiryToAppointment,
    recordPayment,
    saveDesign,
    toggleDesignActive,
    updatePricing,
    addDiscount,
    toggleDiscountActive,
    saveArtist,
    toggleArtistActive,
    toggleArtistSlotBlock,
  } = useInkStudio();

  const scrollRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<AdminMobileTab>('dashboard');
  const [studioSubTab, setStudioSubTab] = useState<StudioSubTab>('catalogue');
  const [financeSubTab, setFinanceSubTab] = useState<FinanceSubTab>('payments');
  const [accountSheetOpen, setAccountSheetOpen] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Appointments filters & search
  const [aptSearch, setAptSearch] = useState('');
  const [aptFilter, setAptFilter] = useState<'All' | AppointmentStatus>('All');

  // Enquiries filters & search
  const [enqSearch, setEnqSearch] = useState('');
  const [enqFilter, setEnqFilter] = useState<'All' | EnquiryStatus>('All');

  // Catalogue filters
  const [catFilter, setCatFilter] = useState<'All' | CategoryName>('All');
  const [inkFilter, setInkFilter] = useState<'all' | 'color' | 'bw'>('all');

  // Pricing filter & Promo form
  const [pricingZoneGroup, setPricingZoneGroup] = useState<string>('Head & Neck');
  const [newPromoCode, setNewPromoCode] = useState('');
  const [newPromoLabel, setNewPromoLabel] = useState('');
  const [newPromoType, setNewPromoType] = useState<'percent' | 'flat'>('percent');
  const [newPromoValue, setNewPromoValue] = useState('10');

  // Artist schedule date
  const [slotDate, setSlotDate] = useState('2026-12-10');

  // Payment Bottom Sheet State
  const [paySheetOpen, setPaySheetOpen] = useState(false);
  const [payAptId, setPayAptId] = useState(state.appointments[0]?.id ?? '');
  const [payAmount, setPayAmount] = useState('500');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI');
  const [payType, setPayType] = useState<PaymentType>('Balance');
  const [payRef, setPayRef] = useState('');

  // Reschedule Bottom Sheet State
  const [reschedTarget, setReschedTarget] = useState<Appointment | null>(null);
  const [reschedDate, setReschedDate] = useState('');
  const [reschedSlot, setReschedSlot] = useState('');

  // Convert Enquiry Bottom Sheet State
  const [convertTarget, setConvertTarget] = useState<Enquiry | null>(null);
  const [convDesignId, setConvDesignId] = useState(state.designs[0]?.id ?? '');
  const [convArtistId, setConvArtistId] = useState(state.artists[0]?.id ?? '');
  const [convPlacement, setConvPlacement] = useState<BodyPlacement>('Forearm');
  const [convSize, setConvSize] = useState<TattooSize>('Medium');
  const [convDate, setConvDate] = useState('2026-12-15');
  const [convSlot, setConvSlot] = useState('03:30 PM');

  // Add / Edit Design Bottom Sheet State (1:1 Website Parity)
  const [designSheetOpen, setDesignSheetOpen] = useState(false);
  const [editingDesignId, setEditingDesignId] = useState<string | undefined>(undefined);
  const [mTitle, setMTitle] = useState('');
  const [mCategory, setMCategory] = useState<CategoryName>('Minimal');
  const [mInkPalette, setMInkPalette] = useState<InkPalette>('Full Color');
  const [mStyleNote, setMStyleNote] = useState('Custom Studio Upload');
  const [mArtistId, setMArtistId] = useState(state.artists[0]?.id ?? '');
  const [mPrice, setMPrice] = useState('');
  const [mMinutes, setMMinutes] = useState('75');
  const [mArtworkSource, setMArtworkSource] = useState<'upload' | 'preset'>('upload');
  const [mArtwork, setMArtwork] = useState<ArtworkKey>('crescent_wave');
  const [mCustomImageUrl, setMCustomImageUrl] = useState('');
  const [mImageUrlInput, setMImageUrlInput] = useState('');
  const [mUploadFileName, setMUploadFileName] = useState('');
  const [mPlacements, setMPlacements] = useState<BodyPlacement[]>(['Forearm', 'Upper Arm']);
  const [mDesc, setMDesc] = useState('');
  const [mUploadError, setMUploadError] = useState<string | null>(null);
  const [mUploading, setMUploading] = useState(false);

  // Add / Edit Artist Bottom Sheet State (1:1 Website Parity)
  const [artistSheetOpen, setArtistSheetOpen] = useState(false);
  const [editingArtistId, setEditingArtistId] = useState<string | undefined>(undefined);
  const [maName, setMaName] = useState('');
  const [maRoleTitle, setMaRoleTitle] = useState('');
  const [maExperience, setMaExperience] = useState('');
  const [maWorkingHours, setMaWorkingHours] = useState('Tue–Sun · 11:00 AM – 8:00 PM');
  const [maSpecialties, setMaSpecialties] = useState<CategoryName[]>(['Minimal', 'Floral']);
  const [maSlots, setMaSlots] = useState<string[]>([
    '11:00 AM',
    '01:00 PM',
    '03:30 PM',
    '05:30 PM',
  ]);
  const [maCustomSlot, setMaCustomSlot] = useState('');
  const [maBio, setMaBio] = useState('');
  const [maError, setMaError] = useState<string | null>(null);

  const navigateAdmin = (
    tab: AdminMobileTab,
    studioSub?: StudioSubTab,
    financeSub?: FinanceSubTab
  ) => {
    setActiveTab(tab);
    if (studioSub) setStudioSubTab(studioSub);
    if (financeSub) setFinanceSubTab(financeSub);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2800);
  };

  const pendingAptsCount = state.appointments.filter(
    (a) => a.status === 'Pending confirmation'
  ).length;
  const openEnqCount = state.enquiries.filter(
    (e) => e.status !== 'Converted' && e.status !== 'Closed / Not Interested'
  ).length;

  const totalCollected = useMemo(
    () =>
      state.payments
        .filter((p) => p.status === 'Verified')
        .reduce((sum, p) => sum + p.amount, 0),
    [state.payments]
  );

  const totalOutstanding = useMemo(
    () =>
      state.appointments
        .filter((a) => a.status !== 'Cancelled')
        .reduce((sum, a) => sum + Math.max(0, a.quote.total - a.totalPaid), 0),
    [state.appointments]
  );

  const methodTotals = useMemo(() => {
    const map: Record<PaymentMethod, number> = {
      Razorpay: 0,
      UPI: 0,
      Cash: 0,
      'Card/POS': 0,
    };
    state.payments.forEach((p) => {
      if (p.status === 'Verified') {
        map[p.method] = (map[p.method] ?? 0) + p.amount;
      }
    });
    return map;
  }, [state.payments]);

  const filteredAppointments = useMemo(() => {
    const q = aptSearch.trim().toLowerCase();
    return state.appointments.filter((a) => {
      if (aptFilter !== 'All' && a.status !== aptFilter) return false;
      if (
        q &&
        !a.id.toLowerCase().includes(q) &&
        !a.customerName.toLowerCase().includes(q) &&
        !a.designTitle.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.appointments, aptSearch, aptFilter]);

  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase();
    return state.enquiries.filter((e) => {
      if (enqFilter !== 'All' && e.status !== enqFilter) return false;
      if (
        q &&
        !e.id.toLowerCase().includes(q) &&
        !e.name.toLowerCase().includes(q) &&
        !e.tattooIdea.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.enquiries, enqSearch, enqFilter]);

  const filteredDesigns = useMemo(
    () =>
      state.designs
        .filter((d) => catFilter === 'All' || d.category === catFilter)
        .filter((d) => {
          if (inkFilter === 'bw') return d.inkPalette === 'Black & Grey';
          if (inkFilter === 'color') return d.inkPalette !== 'Black & Grey';
          return true;
        }),
    [state.designs, catFilter, inkFilter]
  );

  const openPaySheet = (apt?: Appointment) => {
    const target = apt ?? state.appointments[0];
    if (!target) return;
    const balance = Math.max(0, target.quote.total - target.totalPaid);
    setPayAptId(target.id);
    setPayAmount(String(balance > 0 ? balance : target.quote.recommendedAdvance));
    setPayMethod('UPI');
    setPayType(target.totalPaid === 0 ? 'Advance' : 'Balance');
    setPayRef(`UPI-${Math.floor(100000 + Math.random() * 899999)}`);
    setPaySheetOpen(true);
  };

  const handlePaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = parseInt(payAmount, 10) || 0;
    if (!payAptId || numericAmt <= 0) return;
    recordPayment({
      appointmentId: payAptId,
      amount: numericAmt,
      method: payMethod,
      type: payType,
      gatewayRef: payRef.trim() || `${payMethod.toUpperCase()}-${Date.now()}`,
    });
    showToast(`Recorded ₹${numericAmt.toLocaleString('en-IN')} (${payMethod})`);
    setPaySheetOpen(false);
  };

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reschedTarget || !reschedDate || !reschedSlot) return;
    updateAppointmentStatus(reschedTarget.id, 'Rescheduled', reschedDate, reschedSlot);
    showToast(`Rescheduled ${reschedTarget.id} to ${reschedDate}`);
    setReschedTarget(null);
  };

  const handleConvertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!convertTarget) return;
    const created = convertEnquiryToAppointment(convertTarget.id, {
      designId: convDesignId,
      artistId: convArtistId,
      placement: convPlacement,
      size: convSize,
      date: convDate,
      slot: convSlot,
    });
    if (created) {
      showToast(`Converted to booking ${created.id}`);
    }
    setConvertTarget(null);
    navigateAdmin('appointments');
  };

  const openMobileDesignSheet = (design?: TattooDesign) => {
    setMUploadError(null);
    if (design) {
      setEditingDesignId(design.id);
      setMTitle(design.title);
      setMCategory(design.category);
      setMInkPalette(design.inkPalette ?? 'Full Color');
      setMStyleNote(design.styleNote);
      setMArtistId(design.artistId);
      setMPrice(String(design.basePrice));
      setMMinutes(String(design.estimatedMinutes));
      setMArtwork(design.artworkKey);
      if (design.customImageUrl) {
        setMArtworkSource('upload');
        setMCustomImageUrl(design.customImageUrl);
        setMImageUrlInput(
          design.customImageUrl.startsWith('data:') ? '' : design.customImageUrl
        );
        setMUploadFileName(
          design.customImageUrl.startsWith('data:') ? 'Uploaded Design Image' : 'External Image URL'
        );
      } else {
        setMArtworkSource('preset');
        setMCustomImageUrl('');
        setMImageUrlInput('');
        setMUploadFileName('');
      }
      setMPlacements(
        design.recommendedPlacements.length > 0
          ? design.recommendedPlacements
          : ['Forearm', 'Upper Arm']
      );
      setMDesc(design.description);
    } else {
      setEditingDesignId(undefined);
      setMTitle('');
      setMCategory('Minimal');
      setMInkPalette('Full Color');
      setMStyleNote('Custom Studio Upload');
      setMArtistId(state.artists[0]?.id ?? '');
      setMPrice('');
      setMMinutes('75');
      setMArtworkSource('upload');
      setMArtwork('crescent_wave');
      setMCustomImageUrl('');
      setMImageUrlInput('');
      setMUploadFileName('');
      setMPlacements(['Forearm', 'Upper Arm']);
      setMDesc('');
    }
    setDesignSheetOpen(true);
  };

  const handleMobileDesignFile = async (file?: File | null) => {
    if (!file) return;
    setMUploadError(null);
    setMUploading(true);
    try {
      const processed = await readAndCompressDesignImage(file);
      setMArtworkSource('upload');
      setMCustomImageUrl(processed.dataUrl);
      setMUploadFileName(processed.fileName);
      setMImageUrlInput('');
      if (!mTitle.trim()) {
        const cleanName = file.name
          .replace(/\.[^.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        if (cleanName) {
          setMTitle(cleanName.replace(/\b\w/g, (ch) => ch.toUpperCase()));
        }
      }
    } catch (err) {
      setMUploadError(
        err instanceof Error ? err.message : 'Unable to upload design image.'
      );
    } finally {
      setMUploading(false);
    }
  };

  const handleApplyDesignImageUrl = () => {
    const trimmed = mImageUrlInput.trim();
    if (!trimmed) {
      setMUploadError('Paste a valid image URL first.');
      return;
    }
    if (!/^https?:\/\/|^data:image\//i.test(trimmed)) {
      setMUploadError('URL must start with https:// or http://');
      return;
    }
    setMUploadError(null);
    setMArtworkSource('upload');
    setMCustomImageUrl(trimmed);
    setMUploadFileName('External Image URL');
  };

  const handleMobileDesignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) return;
    if (mArtworkSource === 'upload' && !mCustomImageUrl.trim()) {
      setMUploadError(
        'Please upload a design image, paste a URL, or switch to Built-in Flash Motif.'
      );
      return;
    }
    saveDesign({
      id: editingDesignId,
      title: mTitle.trim(),
      category: mCategory,
      styleNote: mStyleNote.trim() || 'Studio Flash',
      inkPalette: mInkPalette,
      artistId: mArtistId || state.artists[0]?.id || 'art_1',
      description: mDesc.trim() || 'Custom studio tattoo composition.',
      artworkKey: mArtwork,
      customImageUrl: mArtworkSource === 'upload' ? mCustomImageUrl.trim() : undefined,
      basePrice: parseInt(mPrice, 10) || 2500,
      estimatedMinutes: parseInt(mMinutes, 10) || 60,
      active: true,
      recommendedPlacements: mPlacements.length > 0 ? mPlacements : ['Forearm', 'Upper Arm'],
    });
    showToast(
      editingDesignId
        ? `Updated "${mTitle.trim()}"`
        : `Published "${mTitle.trim()}" to Catalogue`
    );
    setDesignSheetOpen(false);
  };

  const openMobileArtistSheet = (artist?: Artist) => {
    setMaError(null);
    setMaCustomSlot('');
    if (artist) {
      setEditingArtistId(artist.id);
      setMaName(artist.name);
      setMaRoleTitle(artist.roleTitle);
      setMaExperience(String(artist.experienceYears));
      setMaWorkingHours(artist.workingHours);
      setMaSpecialties(artist.specialties.length > 0 ? artist.specialties : ['Minimal']);
      setMaSlots(
        artist.defaultSlots.length > 0
          ? artist.defaultSlots
          : ['11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM']
      );
      setMaBio(artist.bio);
    } else {
      setEditingArtistId(undefined);
      setMaName('');
      setMaRoleTitle('');
      setMaExperience('');
      setMaWorkingHours('Tue–Sun · 11:00 AM – 8:00 PM');
      setMaSpecialties(['Minimal', 'Floral']);
      setMaSlots(['11:00 AM', '01:00 PM', '03:30 PM', '05:30 PM']);
      setMaBio('');
    }
    setArtistSheetOpen(true);
  };

  const handleMobileArtistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maName.trim()) {
      setMaError('Enter artist full name.');
      return;
    }
    if (!maRoleTitle.trim()) {
      setMaError('Enter artist role or specialization.');
      return;
    }
    if (maSpecialties.length === 0) {
      setMaError('Select at least one specialty.');
      return;
    }
    if (maSlots.length === 0) {
      setMaError('Select or add at least one daily booking slot.');
      return;
    }
    const saved = saveArtist({
      id: editingArtistId,
      name: maName.trim(),
      roleTitle: maRoleTitle.trim(),
      experienceYears: Math.max(0, parseInt(maExperience, 10) || 1),
      workingHours: maWorkingHours.trim() || 'Tue–Sun · 11:00 AM – 8:00 PM',
      specialties: maSpecialties,
      defaultSlots: maSlots,
      bio: maBio.trim() || `${maRoleTitle.trim()} at Finite Tattoo Studio.`,
      active: true,
    });
    showToast(
      editingArtistId ? `Updated ${saved.name}` : `Onboarded ${saved.name}`
    );
    setArtistSheetOpen(false);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Customer', 'Design', 'Method', 'Type', 'Amount', 'Reference', 'Date'];
    const rows = state.payments.map((p) => [
      p.id,
      `"${p.customerName}"`,
      `"${p.designTitle}"`,
      p.method,
      p.type,
      String(p.amount),
      p.gatewayRef,
      p.paidAt.slice(0, 10),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'finite_tattoo_studio_collections_report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast('Collections CSV downloaded');
  };

  if (!currentAdmin) {
    return (
      <div className="h-full bg-[var(--ink-canvas)] text-[#111111] flex flex-col relative overflow-hidden">
        <header className="h-[50px] shrink-0 ink-sidebar-surface text-white px-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <BrandLogo size="sm" />
            <div className="min-w-0">
              <span className="block font-display text-sm font-bold tracking-tight truncate leading-none">
                Finite Tattoo
              </span>
              <span className="block text-[9px] uppercase tracking-[0.14em] text-white/75 mt-0.5 leading-none">
                Super Admin App
              </span>
            </div>
          </div>
          <span className="text-[11px] text-[var(--ink-on-dark)] font-medium whitespace-nowrap">
            Sign In Required
          </span>
        </header>
        <main className="flex-1 overflow-y-auto no-scrollbar p-3.5">
          <PhoneAuthPanel role="admin" compact />
        </main>
      </div>
    );
  }

  const screenLabel =
    activeTab === 'dashboard'
      ? 'Dashboard'
      : activeTab === 'appointments'
        ? 'Appointments'
        : activeTab === 'enquiries'
          ? 'Enquiries'
          : activeTab === 'studio'
            ? studioSubTab === 'catalogue'
              ? 'Design Catalogue'
              : studioSubTab === 'artists'
                ? 'Artists & Slots'
                : 'Pricing & Offers'
            : financeSubTab === 'payments'
              ? 'Payments'
              : 'Reports';

  return (
    <div className="h-full bg-[var(--ink-canvas)] text-[#111111] flex flex-col relative overflow-hidden">
      {/* Compact Sticky Admin Header (50px -> <=15% chrome combined with bottom bar) */}
      <header className="h-[50px] shrink-0 ink-sidebar-surface text-white px-3.5 flex items-center justify-between gap-2 border-b border-black/15">
        <button
          type="button"
          onClick={() => navigateAdmin('dashboard')}
          className="flex items-center gap-2 min-w-0 cursor-pointer"
        >
          <BrandLogo size="sm" />
          <div className="min-w-0 text-left">
            <span className="block font-display text-sm font-bold truncate leading-none">
              Finite Admin
            </span>
            <span className="block text-[9px] uppercase tracking-[0.12em] text-white/75 mt-0.5 leading-none truncate">
              {screenLabel}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openMobileDesignSheet()}
            className="min-h-[34px] px-2.5 ink-gradient-bar text-white rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Design</span>
          </button>
          <button
            type="button"
            onClick={() => setAccountSheetOpen(true)}
            aria-label="Open Admin Profile & Settings"
            className="min-w-[36px] min-h-[36px] px-2 rounded-lg bg-white/12 hover:bg-white/20 text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      {toastMsg && (
        <div className="mx-3 mt-2 px-3 py-2 bg-[#166534] text-white text-xs rounded-xl flex items-center justify-between shadow-sm">
          <span className="truncate">{toastMsg}</span>
          <button
            type="button"
            onClick={() => setToastMsg(null)}
            className="text-white/80 shrink-0 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Scrollable Admin Body */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar pb-5">
        {/* ================= MODULE 1: EXECUTIVE DASHBOARD ================= */}
        {activeTab === 'dashboard' && (
          <div className="p-3.5 space-y-3.5">
            {/* 4 KPI Summary Cards (1:1 Website Parity) */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigateAdmin('appointments')}
                className="bg-white border border-[var(--ink-border)] rounded-xl p-3 text-left cursor-pointer"
              >
                <p className="text-[11px] text-[#6E6A63]">Total Appointments</p>
                <p className="font-mono text-xl font-semibold tabular-nums mt-0.5">
                  {state.appointments.length}
                </p>
                <p className="text-[11px] text-[#991B1B] mt-0.5">
                  {pendingAptsCount} awaiting confirmation
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigateAdmin('enquiries')}
                className="bg-white border border-[var(--ink-border)] rounded-xl p-3 text-left cursor-pointer"
              >
                <p className="text-[11px] text-[#6E6A63]">Open Enquiries</p>
                <p className="font-mono text-xl font-semibold tabular-nums mt-0.5">
                  {openEnqCount}
                </p>
                <p className="text-[11px] text-[#6E6A63] mt-0.5">
                  {state.enquiries.filter((e) => e.status === 'Converted').length} converted
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigateAdmin('finance', undefined, 'payments')}
                className="bg-white border border-[var(--ink-border)] rounded-xl p-3 text-left cursor-pointer"
              >
                <p className="text-[11px] text-[#6E6A63]">Collections</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#166534] mt-0.5">
                  ₹{totalCollected.toLocaleString('en-IN')}
                </p>
                <p className="text-[10px] font-mono tabular-nums text-[#B45309] mt-0.5">
                  ₹{totalOutstanding.toLocaleString('en-IN')} balance
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigateAdmin('studio', 'catalogue')}
                className="bg-white border border-[var(--ink-border)] rounded-xl p-3 text-left cursor-pointer"
              >
                <p className="text-[11px] text-[#6E6A63]">Design Catalogue</p>
                <p className="font-mono text-lg font-semibold tabular-nums mt-0.5">
                  {state.designs.filter((d) => d.active).length} / {state.designs.length}
                </p>
                <p className="text-[10px] text-[#6E6A63] mt-0.5">
                  {state.artists.filter((a) => a.active).length} active artists
                </p>
              </button>
            </div>

            {/* Collections by Payment Mode */}
            <div className="bg-white border border-[var(--ink-border)] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold">Collections by Payment Mode</h2>
                <button
                  type="button"
                  onClick={() => navigateAdmin('finance', undefined, 'payments')}
                  className="text-xs font-semibold text-[#991B1B] cursor-pointer"
                >
                  Ledger →
                </button>
              </div>
              <div className="space-y-2 text-xs">
                {(Object.keys(methodTotals) as PaymentMethod[]).map((m) => {
                  const amount = methodTotals[m];
                  const pct = totalCollected > 0 ? Math.round((amount / totalCollected) * 100) : 0;
                  return (
                    <div key={m} className="space-y-1">
                      <div className="flex justify-between">
                        <span className="font-medium">{m}</span>
                        <span className="font-mono tabular-nums">
                          ₹{amount.toLocaleString('en-IN')} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 bg-[#F0EDE6] rounded-full overflow-hidden">
                        <div className="h-full bg-[#111111]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Appointment Queue */}
            <div className="bg-white border border-[var(--ink-border)] rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-[#ECE9E2] flex items-center justify-between">
                <h2 className="text-xs font-semibold">Appointment Queue</h2>
                <button
                  type="button"
                  onClick={() => navigateAdmin('appointments')}
                  className="text-xs font-semibold text-[#991B1B] cursor-pointer"
                >
                  View All →
                </button>
              </div>
              <div className="divide-y divide-[#F0EDE6]">
                {state.appointments.slice(0, 4).map((apt) => {
                  const balance = Math.max(0, apt.quote.total - apt.totalPaid);
                  return (
                    <div key={apt.id} className="p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[#6E6A63]">
                        <span className="font-mono font-semibold text-[#111111]">
                          {apt.id} · {apt.customerName}
                        </span>
                        <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                      </div>
                      <p className="text-xs font-semibold">{apt.designTitle}</p>
                      <p className="text-[11px] font-mono tabular-nums text-[#6E6A63]">
                        {apt.date} {apt.slot} · Bal ₹{balance.toLocaleString('en-IN')}
                      </p>
                      {(apt.status === 'Pending confirmation' ||
                        (balance > 0 && apt.status !== 'Cancelled')) && (
                        <div className="flex gap-2 pt-0.5">
                          {apt.status === 'Pending confirmation' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateAppointmentStatus(apt.id, 'Confirmed');
                                showToast(`Confirmed ${apt.id}`);
                              }}
                              className="px-3 min-h-[34px] text-[11px] font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          {balance > 0 && (
                            <button
                              type="button"
                              onClick={() => openPaySheet(apt)}
                              className="px-3 min-h-[34px] text-[11px] font-semibold border border-[#D6D3CD] rounded-lg cursor-pointer"
                            >
                              Collect
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Open Enquiries Preview */}
            <div className="bg-white border border-[var(--ink-border)] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-semibold">Recent Enquiries</h2>
                <button
                  type="button"
                  onClick={() => navigateAdmin('enquiries')}
                  className="text-xs font-semibold text-[#991B1B] cursor-pointer"
                >
                  Manage →
                </button>
              </div>
              <div className="divide-y divide-[#F0EDE6]">
                {state.enquiries.slice(0, 3).map((enq) => (
                  <div key={enq.id} className="py-2 first:pt-0 last:pb-0">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold">{enq.name}</span>
                      <span className="font-semibold text-[var(--ink-accent)]">{enq.status}</span>
                    </div>
                    <p className="text-[11px] text-[#57534E] truncate mt-0.5">{enq.tattooIdea}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Shortcuts to Pricing & Reports */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigateAdmin('studio', 'pricing')}
                className="min-h-[44px] bg-white border border-[var(--ink-border)] rounded-xl px-3 text-xs font-semibold text-[#111111] cursor-pointer"
              >
                Pricing &amp; Promo Codes
              </button>
              <button
                type="button"
                onClick={() => navigateAdmin('finance', undefined, 'reports')}
                className="min-h-[44px] bg-white border border-[var(--ink-border)] rounded-xl px-3 text-xs font-semibold text-[#111111] cursor-pointer"
              >
                Reports &amp; Export CSV
              </button>
            </div>
          </div>
        )}

        {/* ================= MODULE 2: APPOINTMENTS ================= */}
        {activeTab === 'appointments' && (
          <div className="p-3.5 space-y-3">
            {/* Search Input (1:1 Website Parity) */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={aptSearch}
                onChange={(e) => setAptSearch(e.target.value)}
                placeholder="Search ID, customer, or design..."
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-[var(--ink-border)] rounded-xl focus:outline-none focus:border-[#111111]"
              />
            </div>

            {/* Status Chips including Cancelled */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(['All', ...APPOINTMENT_STATUSES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setAptFilter(st)}
                  className={`px-3 min-h-[34px] text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    aptFilter === st
                      ? 'bg-[#111111] text-white'
                      : 'bg-white border border-[var(--ink-border)] text-[#57534E]'
                  }`}
                >
                  {st === 'Pending confirmation' ? 'Pending' : st}
                </button>
              ))}
            </div>

            {filteredAppointments.length === 0 ? (
              <div className="bg-white border border-[var(--ink-border)] rounded-xl p-6 text-center text-xs text-[#6E6A63]">
                No bookings match this search/filter.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredAppointments.map((apt) => {
                  const artist = state.artists.find((a) => a.id === apt.artistId);
                  const balance = Math.max(0, apt.quote.total - apt.totalPaid);
                  return (
                    <div
                      key={apt.id}
                      className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold text-[#111111]">
                          {apt.id} · {apt.customerName}
                        </span>
                        <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                      </div>

                      <div>
                        <p className="text-sm font-semibold leading-snug">{apt.designTitle}</p>
                        <p className="text-xs text-[#6E6A63] mt-0.5">
                          {apt.inkMode === 'bw' ? 'Black & Grey' : 'Color'} · {apt.placement} · {apt.size}
                          {apt.combinedDesignIds && apt.combinedDesignIds.length > 0
                            ? ` · ${1 + apt.combinedDesignIds.length}-motif blend`
                            : ''}
                        </p>
                        <p className="text-xs font-mono text-[#57534E] mt-0.5">
                          {artist?.name} · {apt.date} {apt.slot} · {apt.customerPhone}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-[#F0EDE6] flex justify-between text-xs font-mono tabular-nums">
                        <span className="text-[#166534]">
                          Paid ₹{apt.totalPaid.toLocaleString('en-IN')}
                        </span>
                        <span className={balance > 0 ? 'text-[#B45309]' : 'text-[#6E6A63]'}>
                          Balance ₹{balance.toLocaleString('en-IN')}
                        </span>
                      </div>

                      {apt.status !== 'Cancelled' && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {apt.status === 'Pending confirmation' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateAppointmentStatus(apt.id, 'Confirmed');
                                showToast(`Confirmed ${apt.id}`);
                              }}
                              className="px-3 min-h-[36px] text-[11px] font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                            >
                              Confirm
                            </button>
                          )}
                          {apt.status !== 'Completed' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setReschedTarget(apt);
                                  setReschedDate(apt.date);
                                  setReschedSlot(apt.slot);
                                }}
                                className="px-2.5 min-h-[36px] text-[11px] font-medium border border-[#D6D3CD] rounded-lg cursor-pointer"
                              >
                                Reschedule
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateAppointmentStatus(apt.id, 'Completed');
                                  showToast(`Marked ${apt.id} completed`);
                                }}
                                className="px-2.5 min-h-[36px] text-[11px] font-medium border border-[#166534] text-[#166534] rounded-lg cursor-pointer"
                              >
                                Complete
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  updateAppointmentStatus(apt.id, 'Cancelled');
                                  showToast(`Cancelled ${apt.id}`);
                                }}
                                className="px-2.5 min-h-[36px] text-[11px] font-medium border border-[#991B1B]/40 text-[#991B1B] rounded-lg cursor-pointer"
                              >
                                Cancel
                              </button>
                            </>
                          )}
                          {balance > 0 && (
                            <button
                              type="button"
                              onClick={() => openPaySheet(apt)}
                              className="px-3 min-h-[36px] text-[11px] font-semibold bg-[#991B1B] text-white rounded-lg cursor-pointer"
                            >
                              + Payment
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= MODULE 3: ENQUIRIES ================= */}
        {activeTab === 'enquiries' && (
          <div className="p-3.5 space-y-3">
            {/* Search Enquiries */}
            <div className="relative">
              <Search className="w-4 h-4 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={enqSearch}
                onChange={(e) => setEnqSearch(e.target.value)}
                placeholder="Search enquiry ID, customer, or idea..."
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-[var(--ink-border)] rounded-xl focus:outline-none focus:border-[#111111]"
              />
            </div>

            {/* All Status Filters (1:1 Website Parity) */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {(['All', ...ENQUIRY_STATUSES] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setEnqFilter(st)}
                  className={`px-3 min-h-[34px] text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    enqFilter === st
                      ? 'bg-[#111111] text-white'
                      : 'bg-white border border-[var(--ink-border)] text-[#57534E]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {filteredEnquiries.length === 0 ? (
              <div className="bg-white border border-[var(--ink-border)] rounded-xl p-6 text-center text-xs text-[#6E6A63]">
                No enquiries match this filter.
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold">
                        {enq.id} · {enq.name}
                      </span>
                      <span className="font-mono text-[#6E6A63]">{enq.phone}</span>
                    </div>

                    <div>
                      <p className="text-sm font-semibold">{enq.tattooIdea}</p>
                      <p className="text-xs text-[#57534E] mt-0.5">
                        Budget: {enq.budgetRange}
                        {enq.preferredPlacement ? ` · ${enq.preferredPlacement}` : ''}
                      </p>
                      {enq.message && (
                        <p className="text-xs text-[#6E6A63] mt-1">{enq.message}</p>
                      )}
                    </div>

                    <input
                      type="text"
                      value={enq.followUpNote}
                      onChange={(e) =>
                        updateEnquiry(enq.id, { followUpNote: e.target.value })
                      }
                      placeholder="Add staff follow-up note..."
                      className="w-full px-3 py-2 text-xs bg-[var(--ink-surface-muted)] border border-[#D6D3CD] rounded-lg"
                    />

                    {/* Assign Artist + Status + Convert */}
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={enq.assignedArtistId ?? ''}
                        onChange={(e) =>
                          updateEnquiry(enq.id, { assignedArtistId: e.target.value })
                        }
                        aria-label={`Assign artist for ${enq.id}`}
                        className="px-2.5 min-h-[38px] text-xs bg-white border border-[#D6D3CD] rounded-lg"
                      >
                        <option value="">Assign Artist...</option>
                        {state.artists.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={enq.status}
                        onChange={(e) =>
                          updateEnquiry(enq.id, {
                            status: e.target.value as EnquiryStatus,
                          })
                        }
                        aria-label={`Status for ${enq.id}`}
                        className="px-2.5 min-h-[38px] text-xs font-semibold bg-white border border-[#D6D3CD] rounded-lg"
                      >
                        {ENQUIRY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    {enq.status !== 'Converted' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConvertTarget(enq);
                          setConvArtistId(enq.assignedArtistId || state.artists[0]?.id || '');
                          setConvPlacement(enq.preferredPlacement || 'Forearm');
                        }}
                        className="w-full min-h-[40px] text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                      >
                        Convert to Appointment
                      </button>
                    ) : (
                      <p className="font-mono text-xs font-semibold text-[#166534]">
                        Linked {enq.convertedAppointmentId}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= MODULE 4: STUDIO OPS (CATALOGUE, ARTISTS, PRICING & OFFERS) ================= */}
        {activeTab === 'studio' && (
          <div className="p-3.5 space-y-3.5">
            {/* Segmented Switcher for 3 Studio Modules */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-xl">
              {(
                [
                  ['catalogue', 'Catalogue'],
                  ['artists', 'Artists'],
                  ['pricing', 'Pricing & Offers'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStudioSubTab(key)}
                  className={`min-h-[38px] text-[11px] font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                    studioSubTab === key
                      ? 'bg-white text-[#111111] shadow-xs'
                      : 'text-[#57534E]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* SUB-TAB A: FULL DESIGN CATALOGUE MANAGEMENT */}
            {studioSubTab === 'catalogue' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 bg-[var(--ink-surface-muted)] p-0.5 rounded-lg border border-[var(--ink-border)]">
                    {(
                      [
                        ['all', 'All Ink'],
                        ['color', 'Color'],
                        ['bw', 'B&W'],
                      ] as const
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setInkFilter(k)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded cursor-pointer ${
                          inkFilter === k ? 'bg-[#111111] text-white' : 'text-[#57534E]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => openMobileDesignSheet()}
                    className="px-3 min-h-[36px] text-xs font-semibold bg-[#111111] text-white rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Design</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {(
                    ['All', 'Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as const
                  ).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCatFilter(cat)}
                      className={`px-3 min-h-[32px] text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                        catFilter === cat
                          ? 'bg-[#111111] text-white'
                          : 'bg-white border border-[var(--ink-border)] text-[#57534E]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {filteredDesigns.map((design) => {
                    const artist = state.artists.find((a) => a.id === design.artistId);
                    const isBW = design.inkPalette === 'Black & Grey';
                    return (
                      <div
                        key={design.id}
                        className={`bg-white border border-[var(--ink-border)] rounded-xl p-3 flex items-center gap-3 ${
                          design.active ? '' : 'opacity-60'
                        }`}
                      >
                        <div className="w-14 h-14 bg-[var(--ink-surface-muted)] rounded-lg flex items-center justify-center shrink-0 p-1">
                          <TattooIllustration
                            artworkKey={design.artworkKey}
                            imageUrl={design.customImageUrl}
                            alt={design.title}
                            className="w-11 h-11"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-[#6E6A63] truncate">
                              {design.category} · {isBW ? 'B&W' : 'Color'} · {design.active ? 'Active' : 'Off'}
                            </span>
                            <span className="font-mono text-xs font-semibold tabular-nums shrink-0">
                              ₹{design.basePrice.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <p className="text-xs font-semibold truncate mt-0.5">{design.title}</p>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            {artist?.name.split(' ')[0]} · {design.estimatedMinutes}m
                          </p>
                          <div className="flex items-center gap-1.5 mt-2">
                            <button
                              type="button"
                              onClick={() => openMobileDesignSheet(design)}
                              className="px-2.5 py-1 text-[11px] font-medium border border-[#D6D3CD] rounded-md cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                toggleDesignActive(design.id);
                                showToast(
                                  `${design.active ? 'Disabled' : 'Enabled'} ${design.title}`
                                );
                              }}
                              className="px-2.5 py-1 text-[11px] font-medium border border-[#D6D3CD] rounded-md cursor-pointer"
                            >
                              {design.active ? 'Disable' : 'Enable'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SUB-TAB B: FULL ARTIST MANAGEMENT & SLOT CONTROLS */}
            {studioSubTab === 'artists' && (
              <div className="space-y-3">
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] text-[#6E6A63] shrink-0">Slot Date:</span>
                    <input
                      type="date"
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      className="px-2 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => openMobileArtistSheet()}
                    className="px-3 min-h-[36px] text-xs font-semibold bg-[#111111] text-white rounded-lg inline-flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Artist</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {state.artists.map((artist) => {
                    const blocked = artist.blockedSlotsByDate[slotDate] ?? [];
                    return (
                      <div
                        key={artist.id}
                        className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold truncate">{artist.name}</h3>
                            <p className="text-xs text-[#6E6A63] truncate">
                              {artist.roleTitle} · {artist.experienceYears} yrs
                            </p>
                            <p className="text-[11px] text-[#57534E] mt-0.5">
                              {artist.workingHours}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => openMobileArtistSheet(artist)}
                              className="px-2.5 py-1 text-[11px] font-medium border border-[#D6D3CD] rounded-lg cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                toggleArtistActive(artist.id);
                                showToast(
                                  `${artist.name} is now ${artist.active ? 'Inactive' : 'Active'}`
                                );
                              }}
                              className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
                                artist.active
                                  ? 'bg-[#111111] text-white border-[#111111]'
                                  : 'bg-white text-[#6E6A63] border-[#D6D3CD]'
                              }`}
                            >
                              {artist.active ? 'Active' : 'Off'}
                            </button>
                          </div>
                        </div>

                        <p className="text-[11px] text-[#57534E]">
                          Specialties: {artist.specialties.join(', ')}
                        </p>

                        <div className="pt-2 border-t border-[#F0EDE6] space-y-1.5">
                          <p className="text-[11px] font-semibold text-[#44403C]">
                            Tap slot on {slotDate} to Block/Unblock
                          </p>
                          <div className="grid grid-cols-3 gap-1.5">
                            {artist.defaultSlots.map((sl) => {
                              const isBlocked = blocked.includes(sl);
                              return (
                                <button
                                  key={sl}
                                  type="button"
                                  onClick={() => {
                                    toggleArtistSlotBlock(artist.id, slotDate, sl);
                                    showToast(
                                      `${isBlocked ? 'Unblocked' : 'Blocked'} ${sl} for ${artist.name}`
                                    );
                                  }}
                                  className={`min-h-[36px] text-[11px] font-mono rounded-lg border cursor-pointer ${
                                    isBlocked
                                      ? 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA] line-through'
                                      : 'bg-[var(--ink-surface-muted)] text-[#111111] border-[var(--ink-border)]'
                                  }`}
                                >
                                  {sl}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SUB-TAB C: PRICING RULES & PROMO OFFERS (1:1 Website Parity) */}
            {studioSubTab === 'pricing' && (
              <div className="space-y-3.5">
                {/* Size Charges */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-2.5">
                  <p className="text-xs font-semibold">Size Charges (₹)</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Small', 'Medium', 'Large'] as TattooSize[]).map((sz) => (
                      <div key={sz}>
                        <label className="block text-[11px] text-[#6E6A63] mb-1">{sz}</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={String(state.pricing.sizeCharges[sz])}
                          onChange={(e) =>
                            updatePricing({
                              ...state.pricing,
                              sizeCharges: {
                                ...state.pricing.sizeCharges,
                                [sz]: Math.max(0, parseInt(e.target.value.replace(/\D/g, ''), 10) || 0),
                              },
                            })
                          }
                          className="w-full px-2.5 py-2 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* All 27 Placement Charges grouped cleanly */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">
                      Body Placement Surcharges ({ALL_BODY_PLACEMENTS.length})
                    </p>
                  </div>
                  <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                    {BODY_PLACEMENT_GROUPS.map((g) => (
                      <button
                        key={g.label}
                        type="button"
                        onClick={() => setPricingZoneGroup(g.label)}
                        className={`px-2.5 min-h-[30px] text-[10px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                          pricingZoneGroup === g.label
                            ? 'bg-[#111111] text-white'
                            : 'bg-[var(--ink-surface-muted)] text-[#57534E]'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      BODY_PLACEMENT_GROUPS.find((g) => g.label === pricingZoneGroup)?.zones ??
                      ALL_BODY_PLACEMENTS
                    ).map((pl) => (
                      <div key={pl}>
                        <label className="block text-[11px] text-[#6E6A63] mb-1 truncate">
                          {pl}
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={String(state.pricing.placementCharges[pl] ?? 0)}
                          onChange={(e) =>
                            updatePricing({
                              ...state.pricing,
                              placementCharges: {
                                ...state.pricing.placementCharges,
                                [pl]: Math.max(0, parseInt(e.target.value.replace(/\D/g, ''), 10) || 0),
                              },
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Tax & Advance */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-3">
                  <p className="text-xs font-semibold">Tax &amp; Advance Rules</p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">Tax Name</label>
                      <input
                        type="text"
                        value={state.pricing.taxName}
                        onChange={(e) =>
                          updatePricing({ ...state.pricing, taxName: e.target.value })
                        }
                        className="w-full px-2.5 py-1.5 text-xs border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">Tax %</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(state.pricing.taxRatePercent)}
                        onChange={(e) =>
                          updatePricing({
                            ...state.pricing,
                            taxRatePercent: Math.max(
                              0,
                              parseInt(e.target.value.replace(/\D/g, ''), 10) || 0
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#6E6A63] mb-1">Advance %</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={String(state.pricing.advancePercent)}
                        onChange={(e) =>
                          updatePricing({
                            ...state.pricing,
                            advancePercent: Math.min(
                              100,
                              Math.max(5, parseInt(e.target.value.replace(/\D/g, ''), 10) || 25)
                            ),
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={state.pricing.taxActive}
                      onChange={(e) =>
                        updatePricing({ ...state.pricing, taxActive: e.target.checked })
                      }
                      className="accent-[#991B1B]"
                    />
                    <span>Enable tax calculation on customer quotes</span>
                  </label>
                </div>

                {/* Discounts & Promo Codes */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-3">
                  <p className="text-xs font-semibold">Discounts &amp; Studio Promo Codes</p>
                  <div className="space-y-2">
                    {state.discounts.map((disc) => (
                      <div
                        key={disc.id}
                        className="p-2.5 border border-[var(--ink-border)] rounded-lg flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-semibold">
                            {disc.code} ({disc.type === 'percent' ? `${disc.value}%` : `₹${disc.value}`})
                          </p>
                          <p className="text-[11px] text-[#6E6A63] truncate">{disc.label}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleDiscountActive(disc.id)}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded border shrink-0 cursor-pointer ${
                            disc.active
                              ? 'bg-[#111111] text-white border-[#111111]'
                              : 'bg-white text-[#6E6A63] border-[#D6D3CD]'
                          }`}
                        >
                          {disc.active ? 'Active' : 'Off'}
                        </button>
                      </div>
                    ))}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newPromoCode.trim()) return;
                      addDiscount({
                        code: newPromoCode,
                        label: newPromoLabel || 'Studio Offer',
                        type: newPromoType,
                        value: parseInt(newPromoValue, 10) || 10,
                        active: true,
                        validUntil: '2026-12-31',
                      });
                      showToast(`Added promo ${newPromoCode.toUpperCase()}`);
                      setNewPromoCode('');
                      setNewPromoLabel('');
                    }}
                    className="pt-3 border-t border-[#F0EDE6] space-y-2"
                  >
                    <p className="text-[11px] font-semibold">Create Promo Code</p>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        value={newPromoCode}
                        onChange={(e) => setNewPromoCode(e.target.value)}
                        placeholder="CODE (e.g. INK20)"
                        className="px-2.5 py-2 text-xs font-mono uppercase border border-[#D6D3CD] rounded-lg"
                      />
                      <input
                        type="text"
                        value={newPromoLabel}
                        onChange={(e) => setNewPromoLabel(e.target.value)}
                        placeholder="Offer label"
                        className="px-2.5 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={newPromoType}
                        onChange={(e) => setNewPromoType(e.target.value as 'percent' | 'flat')}
                        className="px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                      >
                        <option value="percent">Percentage (%)</option>
                        <option value="flat">Flat Amount (₹)</option>
                      </select>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={newPromoValue}
                        onChange={(e) => setNewPromoValue(e.target.value.replace(/\D/g, ''))}
                        placeholder="Value"
                        className="px-2.5 py-2 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full h-10 bg-[#111111] text-white rounded-lg text-xs font-semibold cursor-pointer"
                    >
                      Create Discount Rule
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= MODULE 5: FINANCE HUB (PAYMENTS & REPORTS) ================= */}
        {activeTab === 'finance' && (
          <div className="p-3.5 space-y-3.5">
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-xl">
              {(
                [
                  ['payments', 'Payments'],
                  ['reports', 'Reports & CSV'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFinanceSubTab(key)}
                  className={`min-h-[38px] text-xs font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                    financeSubTab === key
                      ? 'bg-white text-[#111111] shadow-xs'
                      : 'text-[#57534E]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {financeSubTab === 'payments' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5">
                    <p className="text-[11px] text-[#6E6A63]">Collected</p>
                    <p className="font-mono text-lg font-semibold tabular-nums text-[#166534] mt-0.5">
                      ₹{totalCollected.toLocaleString('en-IN')}
                    </p>
                  </div>
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5">
                    <p className="text-[11px] text-[#6E6A63]">Outstanding</p>
                    <p className="font-mono text-lg font-semibold tabular-nums text-[#B45309] mt-0.5">
                      ₹{totalOutstanding.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>

                {state.appointments.length > 0 && (
                  <button
                    type="button"
                    onClick={() => openPaySheet()}
                    className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    + Record Cash / UPI / Card Payment
                  </button>
                )}

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#44403C]">
                    Verified Payments ({state.payments.length})
                  </p>
                  {state.payments.map((pay) => (
                    <div
                      key={pay.id}
                      className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {pay.customerName} · {pay.method}
                        </p>
                        <p className="text-[11px] text-[#6E6A63] truncate">
                          {pay.designTitle} ({pay.type}) · {pay.appointmentId}
                        </p>
                        <p className="font-mono text-[10px] text-[#6E6A63]">{pay.gatewayRef}</p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#166534] shrink-0">
                        ₹{pay.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {financeSubTab === 'reports' && (
              <div className="space-y-3.5">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Export Collections CSV</span>
                </button>

                {/* Artist Activity Breakdown */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#991B1B]" />
                    <h3 className="text-xs font-semibold">Artist Activity &amp; Revenue</h3>
                  </div>
                  <div className="divide-y divide-[#F0EDE6] text-xs">
                    {state.artists.map((artist) => {
                      const apts = state.appointments.filter(
                        (a) => a.artistId === artist.id && a.status !== 'Cancelled'
                      );
                      const billed = apts.reduce((s, a) => s + a.quote.total, 0);
                      return (
                        <div key={artist.id} className="py-2.5 flex items-center justify-between">
                          <div className="min-w-0 pr-2">
                            <p className="font-semibold truncate">{artist.name}</p>
                            <p className="text-[11px] text-[#6E6A63] truncate">
                              {artist.specialties.join(', ')}
                            </p>
                          </div>
                          <div className="text-right font-mono tabular-nums shrink-0">
                            <p className="font-semibold">{apts.length} bookings</p>
                            <p className="text-[11px] text-[#6E6A63]">
                              ₹{billed.toLocaleString('en-IN')}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Outstanding Customer Balances */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-semibold">Outstanding Customer Balances</h3>
                  <div className="divide-y divide-[#F0EDE6] text-xs">
                    {state.appointments
                      .filter((a) => a.status !== 'Cancelled' && a.quote.total > a.totalPaid)
                      .map((apt) => {
                        const bal = apt.quote.total - apt.totalPaid;
                        return (
                          <div
                            key={apt.id}
                            className="py-2.5 flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold truncate">
                                {apt.customerName} · <span className="font-mono">{apt.id}</span>
                              </p>
                              <p className="text-[11px] text-[#6E6A63] truncate">
                                {apt.designTitle} ({apt.status})
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <span className="font-mono font-semibold text-[#B45309] tabular-nums">
                                ₹{bal.toLocaleString('en-IN')}
                              </span>
                              <button
                                type="button"
                                onClick={() => openPaySheet(apt)}
                                className="px-2.5 py-1 text-[11px] font-semibold bg-[#111111] text-white rounded cursor-pointer"
                              >
                                Settle
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Fixed Bottom Thumb-Zone Navigation (56px · 5 modules) */}
      <nav className="h-[56px] shrink-0 bg-white/95 backdrop-blur-md border-t border-[var(--ink-border)] grid grid-cols-5 items-center px-0.5">
        {(
          [
            ['dashboard', 'Dash', LayoutDashboard],
            ['appointments', 'Bookings', CalendarCheck],
            ['enquiries', 'Enquiries', MessageSquare],
            ['studio', 'Studio', Sliders],
            ['finance', 'Finance', CreditCard],
          ] as const
        ).map(([tabKey, label, Icon]) => {
          const active = activeTab === tabKey;
          const badge =
            tabKey === 'appointments'
              ? pendingAptsCount
              : tabKey === 'enquiries'
                ? openEnqCount
                : 0;
          return (
            <button
              key={tabKey}
              type="button"
              onClick={() => navigateAdmin(tabKey)}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                active ? 'text-[var(--ink-accent)] font-semibold' : 'text-[#6E6A63]'
              }`}
            >
              <div className="relative">
                <Icon className="w-[18px] h-[18px]" />
                {badge > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-1 rounded-full bg-[#991B1B] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Sheet: Admin Profile, Theme Picker & Website Switch */}
      {accountSheetOpen && (
        <div
          className="absolute inset-0 z-40 bg-black/45 flex items-end"
          onClick={() => setAccountSheetOpen(false)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 space-y-4 max-h-[85%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#991B1B]">
                  Signed-In Super Admin
                </p>
                <h3 className="font-display text-xl font-semibold mt-0.5">
                  {currentAdmin.name}
                </h3>
                <p className="text-xs font-mono text-[#6E6A63]">{currentAdmin.phone}</p>
              </div>
              <button
                type="button"
                onClick={() => setAccountSheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <ThemePicker variant="card" />

            <div className="grid grid-cols-2 gap-2.5">
              {onNavigatePlatform && (
                <button
                  type="button"
                  onClick={() => {
                    setAccountSheetOpen(false);
                    onNavigatePlatform('admin');
                  }}
                  className="h-11 border border-[#111111] text-[#111111] rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Open Admin Website
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAccountSheetOpen(false);
                  logoutAdmin();
                }}
                className="h-11 border border-[#991B1B]/40 text-[#991B1B] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout Admin</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Sheet: Record Payment (with Appointment selector) */}
      {paySheetOpen && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex items-end"
          onClick={() => setPaySheetOpen(false)}
        >
          <form
            onSubmit={handlePaySubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[86%] overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">Record Payment Collection</h3>
              <button
                type="button"
                onClick={() => setPaySheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Appointment</label>
              <select
                value={payAptId}
                onChange={(e) => {
                  const found = state.appointments.find((a) => a.id === e.target.value);
                  setPayAptId(e.target.value);
                  if (found) {
                    const bal = Math.max(0, found.quote.total - found.totalPaid);
                    setPayAmount(String(bal > 0 ? bal : found.quote.recommendedAdvance));
                    setPayType(found.totalPaid === 0 ? 'Advance' : 'Balance');
                  }
                }}
                className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
              >
                {state.appointments.map((a) => {
                  const bal = Math.max(0, a.quote.total - a.totalPaid);
                  return (
                    <option key={a.id} value={a.id}>
                      {a.id} · {a.customerName} (Bal ₹{bal})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Amount (₹)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={payAmount}
                  onChange={(e) => setPayAmount(e.target.value.replace(/\D/g, ''))}
                  placeholder="Amount"
                  className="w-full px-3 py-2 text-sm font-mono border border-[#D6D3CD] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-xl"
                >
                  <option value="UPI">UPI</option>
                  <option value="Cash">Cash</option>
                  <option value="Card/POS">Card/POS</option>
                  <option value="Razorpay">Razorpay</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Type</label>
                <select
                  value={payType}
                  onChange={(e) => setPayType(e.target.value as PaymentType)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#D6D3CD] rounded-xl"
                >
                  <option value="Advance">Advance</option>
                  <option value="Balance">Balance</option>
                  <option value="Full">Full</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Reference</label>
                <input
                  type="text"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Save Payment Record
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Reschedule */}
      {reschedTarget && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex items-end"
          onClick={() => setReschedTarget(null)}
        >
          <form
            onSubmit={handleRescheduleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 space-y-3.5"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">
                Reschedule {reschedTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setReschedTarget(null)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="date"
              required
              value={reschedDate}
              onChange={(e) => setReschedDate(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono border border-[#D6D3CD] rounded-xl"
            />
            <select
              value={reschedSlot}
              onChange={(e) => setReschedSlot(e.target.value)}
              className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-[#D6D3CD] rounded-xl"
            >
              {(
                state.artists.find((a) => a.id === reschedTarget.artistId)?.defaultSlots ?? [
                  '10:30 AM',
                  '12:30 PM',
                  '03:30 PM',
                  '06:00 PM',
                ]
              ).map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Update &amp; Notify Customer
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Convert Enquiry */}
      {convertTarget && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex items-end"
          onClick={() => setConvertTarget(null)}
        >
          <form
            onSubmit={handleConvertSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[88%] overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold">
                Convert {convertTarget.id}
              </h3>
              <button
                type="button"
                onClick={() => setConvertTarget(null)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#57534E]">
              <span className="font-semibold text-[#111111]">{convertTarget.name}</span> —{' '}
              {convertTarget.tattooIdea}
            </p>
            <select
              value={convDesignId}
              onChange={(e) => setConvDesignId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
            >
              {state.designs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title} (₹{d.basePrice})
                </option>
              ))}
            </select>
            <select
              value={convArtistId}
              onChange={(e) => setConvArtistId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
            >
              {state.artists.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={convPlacement}
                onChange={(e) => setConvPlacement(e.target.value as BodyPlacement)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
              >
                {BODY_PLACEMENT_GROUPS.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.zones.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              <select
                value={convSize}
                onChange={(e) => setConvSize(e.target.value as TattooSize)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
              >
                <option value="Small">Small</option>
                <option value="Medium">Medium</option>
                <option value="Large">Large</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={convDate}
                onChange={(e) => setConvDate(e.target.value)}
                className="px-2.5 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
              />
              <input
                type="text"
                value={convSlot}
                onChange={(e) => setConvSlot(e.target.value)}
                className="px-2.5 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
              />
            </div>
            <button
              type="submit"
              className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Convert &amp; Confirm Appointment</span>
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Add / Edit Design (Full Upload / URL / Flash + Plain Text Base Price) */}
      {designSheetOpen && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex items-end"
          onClick={() => setDesignSheetOpen(false)}
        >
          <form
            onSubmit={handleMobileDesignSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[92%] overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  {editingDesignId ? 'Edit Tattoo Design' : 'Add New Tattoo Design'}
                </h3>
                <p className="text-[11px] text-[#6E6A63]">
                  Upload from gallery/folder or choose a flash motif
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDesignSheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Source Switcher: Upload vs Flash */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-[var(--ink-surface-muted)] rounded-xl border border-[var(--ink-border)]">
              <button
                type="button"
                onClick={() => {
                  setMArtworkSource('upload');
                  setMUploadError(null);
                }}
                className={`py-1.5 text-xs font-semibold rounded-lg flex items-center justify-center gap-1 cursor-pointer ${
                  mArtworkSource === 'upload' ? 'bg-[#111111] text-white' : 'text-[#57534E]'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload / URL</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMArtworkSource('preset');
                  setMUploadError(null);
                }}
                className={`py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                  mArtworkSource === 'preset' ? 'bg-[#111111] text-white' : 'text-[#57534E]'
                }`}
              >
                Flash Motif
              </button>
            </div>

            {mArtworkSource === 'upload' ? (
              <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl p-3 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 bg-white border border-[#E5E2DC] rounded-xl flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                    {mCustomImageUrl ? (
                      <img
                        src={mCustomImageUrl}
                        alt="Design preview"
                        className={`w-full h-full object-contain ${
                          mInkPalette === 'Black & Grey' ? 'grayscale contrast-125' : ''
                        }`}
                      />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-[#A8A29E]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <label className="w-full py-2 px-3 bg-white border border-dashed border-[#991B1B]/60 rounded-lg text-xs font-semibold text-[#111111] flex items-center justify-center gap-1.5 cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-[#991B1B]" />
                      <span>
                        {mUploading
                          ? 'Optimizing...'
                          : mCustomImageUrl
                            ? 'Change Image'
                            : 'Choose File'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          void handleMobileDesignFile(f);
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                    </label>
                    {mCustomImageUrl && (
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="truncate text-[#166534] font-medium">
                          {mUploadFileName || 'Loaded'}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setMCustomImageUrl('');
                            setMImageUrlInput('');
                            setMUploadFileName('');
                          }}
                          className="text-[#991B1B] inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" /> Remove
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <div className="relative flex-1">
                    <Link2 className="w-3.5 h-3.5 text-[#6E6A63] absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="url"
                      value={mImageUrlInput}
                      onChange={(e) => setMImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL (https://...)"
                      className="w-full pl-8 pr-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyDesignImageUrl}
                    className="px-2.5 py-2 text-xs font-semibold border border-[#D6D3CD] bg-white rounded-lg shrink-0 cursor-pointer"
                  >
                    Use
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-[#FAF9F7] border border-[#E5E2DC] rounded-xl p-3 flex items-center gap-3">
                <div
                  className={`w-16 h-16 bg-white border border-[#E5E2DC] rounded-xl flex items-center justify-center p-1.5 shrink-0 ${
                    mInkPalette === 'Black & Grey' ? 'grayscale contrast-125' : ''
                  }`}
                >
                  <TattooIllustration artworkKey={mArtwork} className="w-12 h-12" />
                </div>
                <select
                  value={mArtwork}
                  onChange={(e) => setMArtwork(e.target.value as ArtworkKey)}
                  className="flex-1 px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                >
                  {ARTWORK_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {mUploadError && (
              <p className="text-[11px] font-medium text-[#991B1B]">{mUploadError}</p>
            )}

            <input
              type="text"
              required
              value={mTitle}
              onChange={(e) => setMTitle(e.target.value)}
              placeholder="Design title"
              className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
            />

            <div className="grid grid-cols-2 gap-2">
              <select
                value={mCategory}
                onChange={(e) => setMCategory(e.target.value as CategoryName)}
                className="px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
              >
                <option value="Minimal">Minimal</option>
                <option value="Floral">Floral</option>
                <option value="Geometric">Geometric</option>
                <option value="Traditional">Traditional</option>
                <option value="Realistic">Realistic</option>
              </select>
              <select
                value={mInkPalette}
                onChange={(e) => setMInkPalette(e.target.value as InkPalette)}
                className="px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
              >
                <option value="Full Color">Full Color</option>
                <option value="Black & Grey">Black &amp; Grey (B&amp;W)</option>
                <option value="Watercolor">Watercolor</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="numeric"
                required
                value={mPrice}
                onChange={(e) => setMPrice(e.target.value.replace(/\D/g, ''))}
                placeholder="Base Price ₹ (e.g. 2500)"
                className="px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
              />
              <input
                type="text"
                inputMode="numeric"
                required
                value={mMinutes}
                onChange={(e) => setMMinutes(e.target.value.replace(/\D/g, ''))}
                placeholder="Minutes (e.g. 75)"
                className="px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={mArtistId}
                onChange={(e) => setMArtistId(e.target.value)}
                className="px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
              >
                {state.artists.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <select
                value={mPlacements[0] ?? 'Forearm'}
                onChange={(e) => setMPlacements([e.target.value as BodyPlacement])}
                className="px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
              >
                {BODY_PLACEMENT_GROUPS.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.zones.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <input
              type="text"
              value={mStyleNote}
              onChange={(e) => setMStyleNote(e.target.value)}
              placeholder="Style note (e.g. Fine-Line Dotwork)"
              className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
            />

            <textarea
              rows={2}
              value={mDesc}
              onChange={(e) => setMDesc(e.target.value)}
              placeholder="Design description & shading notes..."
              className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
            />

            <button
              type="submit"
              disabled={mUploading}
              className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {mUploading
                ? 'Processing...'
                : editingDesignId
                  ? 'Update Catalogue Design'
                  : 'Publish to Design Catalogue'}
            </button>
          </form>
        </div>
      )}

      {/* Bottom Sheet: Add / Edit Artist (Full Parity with Website) */}
      {artistSheetOpen && (
        <div
          className="absolute inset-0 z-40 bg-black/50 flex items-end"
          onClick={() => setArtistSheetOpen(false)}
        >
          <form
            onSubmit={handleMobileArtistSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 space-y-3 max-h-[92%] overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-xl font-semibold">
                  {editingArtistId ? 'Edit Tattoo Artist' : 'Onboard New Artist'}
                </h3>
                <p className="text-[11px] text-[#6E6A63]">
                  Immediately available on Customer Website &amp; App
                </p>
              </div>
              <button
                type="button"
                onClick={() => setArtistSheetOpen(false)}
                className="p-1 text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {maError && (
              <p className="text-[11px] font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                {maError}
              </p>
            )}

            <input
              type="text"
              required
              value={maName}
              onChange={(e) => setMaName(e.target.value)}
              placeholder="Artist full name (e.g. Karthik Sundar)"
              className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
            />

            <input
              type="text"
              required
              value={maRoleTitle}
              onChange={(e) => setMaRoleTitle(e.target.value)}
              placeholder="Role / specialization (e.g. Fine-Line & Blackwork Artist)"
              className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="numeric"
                value={maExperience}
                onChange={(e) => setMaExperience(e.target.value.replace(/\D/g, ''))}
                placeholder="Experience (years)"
                className="px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
              />
              <input
                type="text"
                value={maWorkingHours}
                onChange={(e) => setMaWorkingHours(e.target.value)}
                placeholder="Working hours"
                className="px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
              />
            </div>

            <div>
              <p className="text-[11px] font-semibold mb-1.5">Specialties</p>
              <div className="flex flex-wrap gap-1.5">
                {ARTIST_SPECIALTY_OPTIONS.map((cat) => {
                  const selected = maSpecialties.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() =>
                        setMaSpecialties((prev) =>
                          prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
                        )
                      }
                      className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
                        selected
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FAF9F7] text-[#57534E] border-[#E5E2DC]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold mb-1.5">Daily Booking Slots</p>
              <div className="grid grid-cols-3 gap-1.5">
                {Array.from(new Set([...DEFAULT_SLOT_PRESETS, ...maSlots])).map((sl) => {
                  const selected = maSlots.includes(sl);
                  return (
                    <button
                      key={sl}
                      type="button"
                      onClick={() =>
                        setMaSlots((prev) =>
                          prev.includes(sl) ? prev.filter((s) => s !== sl) : [...prev, sl]
                        )
                      }
                      className={`py-1.5 text-[11px] font-mono rounded-lg border cursor-pointer ${
                        selected
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[#FAF9F7] text-[#57534E] border-[#E5E2DC]'
                      }`}
                    >
                      {sl}
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5 mt-2">
                <input
                  type="text"
                  value={maCustomSlot}
                  onChange={(e) => setMaCustomSlot(e.target.value)}
                  placeholder="Add custom slot (e.g. 08:30 PM)"
                  className="flex-1 px-2.5 py-1.5 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => {
                    const trimmed = maCustomSlot.trim().toUpperCase();
                    if (trimmed && !maSlots.includes(trimmed)) {
                      setMaSlots((prev) => [...prev, trimmed]);
                    }
                    setMaCustomSlot('');
                  }}
                  className="px-3 py-1.5 text-xs font-semibold border border-[#D6D3CD] rounded-lg cursor-pointer"
                >
                  + Add
                </button>
              </div>
            </div>

            <textarea
              rows={2}
              value={maBio}
              onChange={(e) => setMaBio(e.target.value)}
              placeholder="Short bio / portfolio background..."
              className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
            />

            <button
              type="submit"
              className="w-full h-11 bg-[#111111] text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              {editingArtistId ? 'Save Artist Profile' : 'Add Artist to Studio'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
