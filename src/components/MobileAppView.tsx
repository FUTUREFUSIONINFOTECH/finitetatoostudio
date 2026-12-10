import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bell,
  Calendar,
  Check,
  Compass,
  CreditCard,
  Layers,
  LogOut,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import { useInkStudio } from '../context/InkStudioContext';
import {
  ALL_BODY_PLACEMENTS,
  BODY_PLACEMENT_GROUPS,
  BodyPlacement,
  CategoryName,
  ComboLayout,
  DemoPlatform,
  InkMode,
  TattooDesign,
  TattooSize,
} from '../types/inkstudio';
import {
  BodyPlacementPreview,
  CombinedTattooCanvas,
  TattooIllustration,
} from './TattooArtwork';
import { BrandLogo } from './BrandLogo';
import { PhoneAuthPanel } from './PhoneAuthPanel';
import { ThemePicker } from './ThemePicker';

type MobileTab = 'explore' | 'preview' | 'bookings' | 'profile';
type ProfileSubTab = 'overview' | 'alerts' | 'payments';
type BookingSubTab = 'appointments' | 'enquiries' | 'new-enquiry';

const SIZES: TattooSize[] = ['Small', 'Medium', 'Large'];

const BUDGET_RANGES = [
  '₹1,500 – ₹3,000',
  '₹3,000 – ₹6,000',
  '₹6,000 – ₹12,000',
  '₹12,000+',
];

export const MobileAppView: React.FC<{ onNavigatePlatform?: (p: DemoPlatform) => void }> = ({
  onNavigatePlatform,
}) => {
  const {
    state,
    currentUser,
    calculateQuote,
    loginDemoUser,
    updateCurrentProfile,
    logoutCustomer,
    createAppointment,
    createEnquiry,
    markNotificationRead,
    markAllNotificationsRead,
  } = useInkStudio();

  const scrollRef = useRef<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useState<MobileTab>('explore');
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('overview');
  const [bookingSubTab, setBookingSubTab] = useState<BookingSubTab>('appointments');

  // Catalogue Filters & Sorting (1:1 Parity with Customer Website)
  const [category, setCategory] = useState<'All' | CategoryName>('All');
  const [inkFilter, setInkFilter] = useState<'all' | 'color' | 'bw'>('all');
  const [artistFilter, setArtistFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc'>('popular');
  const [search, setSearch] = useState('');

  // Preview & Quote Studio state
  const activeDesigns = useMemo(
    () => state.designs.filter((d) => d.active),
    [state.designs]
  );
  const [selectedDesignId, setSelectedDesignId] = useState(
    activeDesigns[0]?.id ?? state.designs[0].id
  );
  const selectedDesign =
    state.designs.find((d) => d.id === selectedDesignId) ?? activeDesigns[0] ?? state.designs[0];

  const [sheetDesign, setSheetDesign] = useState<TattooDesign | null>(null);
  const [zoneGroup, setZoneGroup] = useState<string>('All');
  const [placement, setPlacement] = useState<BodyPlacement>('Forearm');
  const [size, setSize] = useState<TattooSize>('Medium');
  const [inkMode, setInkMode] = useState<InkMode>('color');
  const [comboEnabled, setComboEnabled] = useState(false);
  const [companionIds, setCompanionIds] = useState<string[]>([]);
  const [comboLayout, setComboLayout] = useState<ComboLayout>('layered');
  const [promoCode, setPromoCode] = useState('');
  const [photoConsent, setPhotoConsent] = useState(false);
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);

  // Booking Bottom Sheet state
  const [bookingSheetOpen, setBookingSheetOpen] = useState(false);
  const [artistId, setArtistId] = useState(selectedDesign.artistId || state.artists[0].id);
  const [date, setDate] = useState('2026-12-13');
  const [slot, setSlot] = useState('03:30 PM');
  const [payAdvance, setPayAdvance] = useState(true);
  const [notes, setNotes] = useState('');
  const [consentSigned, setConsentSigned] = useState(true);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [mobileBookedId, setMobileBookedId] = useState<string | null>(null);

  // Consultation Enquiry state
  const [enqName, setEnqName] = useState(currentUser?.name ?? '');
  const [enqPhone, setEnqPhone] = useState(currentUser?.phone ?? '');
  const [enqIdea, setEnqIdea] = useState('');
  const [enqBudget, setEnqBudget] = useState(BUDGET_RANGES[1]);
  const [enqPlacement, setEnqPlacement] = useState<BodyPlacement>('Forearm');
  const [enqMessage, setEnqMessage] = useState('');
  const [enqSentId, setEnqSentId] = useState<string | null>(null);

  // Profile Edit state
  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(currentUser?.name ?? '');
  const [editPhone, setEditPhone] = useState(currentUser?.phone ?? '');
  const [editCity, setEditCity] = useState(currentUser?.city ?? '');

  const navigateTab = (tab: MobileTab, nextProfileSub?: ProfileSubTab) => {
    setActiveTab(tab);
    if (nextProfileSub) setProfileSubTab(nextProfileSub);
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filteredDesigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeDesigns
      .filter((d) => {
        if (category !== 'All' && d.category !== category) return false;
        if (inkFilter === 'bw' && d.inkPalette !== 'Black & Grey') return false;
        if (inkFilter === 'color' && d.inkPalette === 'Black & Grey') return false;
        if (artistFilter !== 'all' && d.artistId !== artistFilter) return false;
        if (
          q &&
          !d.title.toLowerCase().includes(q) &&
          !d.category.toLowerCase().includes(q) &&
          !d.styleNote.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.basePrice - b.basePrice;
        if (sortBy === 'price-desc') return b.basePrice - a.basePrice;
        return b.popularity - a.popularity;
      });
  }, [activeDesigns, category, inkFilter, artistFilter, search, sortBy]);

  const visiblePlacements = useMemo(() => {
    if (zoneGroup === 'All') return ALL_BODY_PLACEMENTS;
    return BODY_PLACEMENT_GROUPS.find((g) => g.label === zoneGroup)?.zones ?? ALL_BODY_PLACEMENTS;
  }, [zoneGroup]);

  const companionDesigns = useMemo(
    () =>
      comboEnabled
        ? companionIds
            .map((id) => state.designs.find((d) => d.id === id))
            .filter((d): d is TattooDesign => Boolean(d))
            .filter((d) => d.id !== selectedDesign.id)
        : [],
    [comboEnabled, companionIds, state.designs, selectedDesign.id]
  );

  const combinedTitle =
    companionDesigns.length > 0
      ? `${selectedDesign.title} + ${companionDesigns.map((d) => d.title).join(' + ')}`
      : selectedDesign.title;

  const quote = calculateQuote(
    selectedDesign.basePrice,
    size,
    placement,
    promoCode,
    companionDesigns.map((d) => d.basePrice)
  );

  const userAppointments = useMemo(
    () =>
      currentUser
        ? state.appointments.filter((a) => a.customerId === currentUser.id)
        : [],
    [state.appointments, currentUser]
  );

  const userEnquiries = useMemo(
    () =>
      currentUser
        ? state.enquiries.filter((e) => e.customerId === currentUser.id)
        : [],
    [state.enquiries, currentUser]
  );

  const userPayments = useMemo(
    () =>
      currentUser
        ? state.payments.filter((p) => p.customerId === currentUser.id)
        : [],
    [state.payments, currentUser]
  );

  const userNotifications = useMemo(
    () =>
      currentUser
        ? state.notifications.filter((n) => n.userId === currentUser.id)
        : [],
    [state.notifications, currentUser]
  );

  const unreadCount = userNotifications.filter((n) => !n.read).length;

  const selectedArtist =
    state.artists.find((a) => a.id === artistId) ?? state.artists[0];
  const blocked = selectedArtist.blockedSlotsByDate[date] ?? [];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhotoUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleCompanion = (design: TattooDesign) => {
    if (design.id === selectedDesign.id) return;
    setComboEnabled(true);
    setCompanionIds((prev) => {
      if (prev.includes(design.id)) {
        const next = prev.filter((id) => id !== design.id);
        if (next.length === 0) setComboEnabled(false);
        return next;
      }
      if (prev.length >= 2) {
        return [prev[0], design.id];
      }
      return [...prev, design.id];
    });
  };

  const handleSelectDesignForPreview = (design: TattooDesign) => {
    setSelectedDesignId(design.id);
    setArtistId(design.artistId || state.artists[0].id);
    setInkMode(design.inkPalette === 'Black & Grey' ? 'bw' : 'color');
    if (design.recommendedPlacements[0]) {
      setPlacement(design.recommendedPlacements[0]);
    }
    setSheetDesign(null);
    navigateTab('preview');
  };

  const handleMobileBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!consentSigned) return;
    const created = createAppointment({
      designId: selectedDesign.id,
      combinedDesignIds: companionDesigns.map((d) => d.id),
      inkMode,
      comboLayout,
      artistId: selectedArtist.id,
      placement,
      size,
      date,
      slot,
      referenceNotes: notes,
      discountCode: promoCode,
      payAdvanceOnline: payAdvance,
      consentSigned,
      customerOverride: currentUser
        ? undefined
        : {
            name: guestName.trim() || 'Walk-in Guest',
            phone: guestPhone.trim() || '+91 90000 00000',
          },
    });
    setBookingSheetOpen(false);
    setMobileBookedId(created.id);
    setNotes('');
    navigateTab('bookings');
    setBookingSubTab('appointments');
  };

  const handleMobileEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedName = enqName.trim() || currentUser?.name || '';
    const resolvedPhone = enqPhone.trim() || currentUser?.phone || '';
    if (!resolvedName || !resolvedPhone || !enqIdea.trim()) return;
    const created = createEnquiry({
      name: resolvedName,
      phone: resolvedPhone,
      tattooIdea: enqIdea,
      budgetRange: enqBudget,
      message: enqMessage,
      preferredPlacement: enqPlacement,
    });
    setEnqSentId(created.id);
    setEnqIdea('');
    setEnqMessage('');
    setBookingSubTab('enquiries');
  };

  const tabTitle =
    activeTab === 'explore'
      ? 'Explore'
      : activeTab === 'preview'
        ? 'Placement Studio'
        : activeTab === 'bookings'
          ? 'Sessions'
          : 'Profile';

  return (
    <div className="h-full bg-[var(--ink-canvas)] text-[#111111] flex flex-col relative overflow-hidden">
      {/* Compact Sticky Top Bar (50px -> within <=15% total sticky chrome budget) */}
      <header className="h-[50px] shrink-0 ink-hero-surface text-white px-3.5 flex items-center justify-between gap-2 border-b border-black/15">
        <button
          type="button"
          onClick={() => navigateTab('explore')}
          className="flex items-center gap-2 min-w-0 cursor-pointer"
        >
          <BrandLogo size="sm" />
          <div className="min-w-0 text-left">
            <span className="block font-display text-sm font-bold text-white truncate leading-none">
              Finite Tattoo
            </span>
            <span className="block text-[9px] uppercase tracking-[0.14em] text-white/75 mt-0.5 leading-none">
              {tabTitle}
            </span>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => navigateTab('profile', 'alerts')}
            aria-label="Open alerts inside Profile"
            className="min-w-[40px] min-h-[40px] px-2 rounded-lg flex items-center justify-center gap-1 text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="font-mono text-[11px] font-bold text-[var(--ink-on-dark)] tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => navigateTab('profile', 'overview')}
            aria-label="Open Profile"
            className="min-h-[36px] px-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-[11px] font-semibold text-white whitespace-nowrap transition-colors cursor-pointer"
          >
            {currentUser ? currentUser.name.split(' ')[0] : 'Sign In'}
          </button>
        </div>
      </header>

      {/* Main Scrollable App Body */}
      <main ref={scrollRef} className="flex-1 overflow-y-auto no-scrollbar pb-5">
        {/* ================= TAB 1: HOME & FLASH EXPLORE ================= */}
        {activeTab === 'explore' && (
          <div className="divide-y divide-[var(--ink-border)]">
            {/* Compact Studio Hero + Featured Flash */}
            <section className="ink-hero-surface text-white px-4 py-4 space-y-3.5">
              <div className="flex items-center gap-3">
                <BrandLogo size="md" className="border-white/25" />
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-on-dark)]">
                    Chennai &amp; Bengaluru
                  </p>
                  <h1 className="font-display text-xl font-bold leading-tight text-white">
                    Bespoke ink, previewed before you book.
                  </h1>
                </div>
              </div>

              {/* Featured Flash Spotlight */}
              <div className="bg-white text-[#111111] rounded-xl p-3 flex items-center gap-3">
                <div className="w-16 h-16 bg-[var(--ink-surface-muted)] rounded-lg flex items-center justify-center p-1.5 shrink-0">
                  <TattooIllustration
                    artworkKey={selectedDesign.artworkKey}
                    imageUrl={selectedDesign.customImageUrl}
                    alt={selectedDesign.title}
                    className="w-13 h-13"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--ink-accent)]">
                    Featured Flash · {selectedDesign.estimatedMinutes}m
                  </p>
                  <p className="font-display text-base font-bold truncate">
                    {selectedDesign.title}
                  </p>
                  <p className="font-mono text-xs font-semibold tabular-nums text-[#57534E]">
                    ₹{selectedDesign.basePrice.toLocaleString('en-IN')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTab('preview')}
                  className="px-3 min-h-[38px] text-[11px] font-semibold ink-gradient-bar text-white rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Try Skin
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => navigateTab('preview')}
                  className="min-h-[42px] px-3 text-xs font-semibold bg-white text-[#111111] rounded-lg flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Try Body Preview</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigateTab('bookings');
                    setBookingSubTab('new-enquiry');
                  }}
                  className="min-h-[42px] px-3 text-xs font-semibold border border-white/35 text-white rounded-lg cursor-pointer"
                >
                  Custom Idea Enquiry
                </button>
              </div>
            </section>

            {/* Search + Filters + Catalogue Grid */}
            <section className="px-3.5 py-4 space-y-3">
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-accent)]">
                    Flash &amp; Signature Ink
                  </p>
                  <h2 className="font-display text-2xl font-semibold leading-tight">
                    Design Gallery ({filteredDesigns.length})
                  </h2>
                </div>
                <span className="text-[11px] font-mono text-[#6E6A63]">
                  27 Body Zones
                </span>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#6E6A63] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Search ${activeDesigns.length} color & B&W designs...`}
                  className="w-full pl-9 pr-3 py-2.5 text-xs bg-white border border-[var(--ink-border)] rounded-xl focus:outline-none focus:border-[var(--ink-primary)]"
                />
              </div>

              {/* Artist Filter & Sort Dropdowns (1:1 Website Parity) */}
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={artistFilter}
                  onChange={(e) => setArtistFilter(e.target.value)}
                  aria-label="Filter by artist"
                  className="w-full px-2.5 py-2 text-xs bg-white border border-[var(--ink-border)] rounded-xl"
                >
                  <option value="all">All Artists</option>
                  {state.artists.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'popular' | 'price-asc' | 'price-desc')
                  }
                  aria-label="Sort designs"
                  className="w-full px-2.5 py-2 text-xs bg-white border border-[var(--ink-border)] rounded-xl"
                >
                  <option value="popular">Sort: Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>

              {/* Ink Palette Segmented Bar */}
              <div className="grid grid-cols-3 gap-1 bg-[var(--ink-surface-muted)] p-1 rounded-xl border border-[var(--ink-border)]">
                {(
                  [
                    ['all', `All (${activeDesigns.length})`],
                    ['color', 'Color Ink'],
                    ['bw', 'Black & Grey'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setInkFilter(k)}
                    className={`min-h-[34px] px-2 text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      inkFilter === k
                        ? 'bg-[#111111] text-white'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              {/* Category Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {(
                  ['All', 'Minimal', 'Floral', 'Geometric', 'Traditional', 'Realistic'] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 min-h-[34px] text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                      category === cat
                        ? 'ink-gradient-bar text-white'
                        : 'bg-white text-[#57534E] border border-[var(--ink-border)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Active Mix Floating Banner */}
              {comboEnabled && companionDesigns.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigateTab('preview')}
                  className="w-full py-2.5 px-3 text-xs font-semibold bg-[#991B1B] text-white rounded-xl flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Preview {1 + companionDesigns.length}-Design Mix on Body</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              )}

              {/* 2-Column Clean Editorial Design Cards */}
              {filteredDesigns.length === 0 ? (
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-6 text-center space-y-2.5">
                  <p className="text-xs font-semibold">No designs match these filters.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCategory('All');
                      setInkFilter('all');
                      setArtistFilter('all');
                      setSearch('');
                    }}
                    className="px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {filteredDesigns.map((design) => {
                    const artist = state.artists.find((a) => a.id === design.artistId);
                    const isSelected = design.id === selectedDesign.id;
                    const isCombined = companionIds.includes(design.id) && comboEnabled;
                    const isBW = design.inkPalette === 'Black & Grey';

                    return (
                      <article
                        key={design.id}
                        className={`bg-white rounded-xl border flex flex-col justify-between overflow-hidden ${
                          isSelected
                            ? 'border-[#111111] ring-1 ring-[#111111]'
                            : isCombined
                              ? 'border-[#991B1B] ring-1 ring-[#991B1B]'
                              : 'border-[var(--ink-border)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSheetDesign(design)}
                          className="aspect-square bg-[var(--ink-surface-muted)] flex items-center justify-center p-3 relative cursor-pointer"
                        >
                          <TattooIllustration
                            artworkKey={design.artworkKey}
                            imageUrl={design.customImageUrl}
                            alt={design.title}
                            className="w-24 h-24"
                          />
                          <span className="absolute top-2 right-2 text-[9px] font-mono font-bold uppercase tracking-wider text-[#57534E]">
                            {isBW ? 'B&W' : 'Color'}
                          </span>
                        </button>

                        <div className="p-2.5 space-y-2">
                          <div>
                            <div className="flex items-center justify-between text-[10px] text-[#6E6A63]">
                              <span className="truncate">{design.category}</span>
                              <span className="font-mono shrink-0">{design.estimatedMinutes}m</span>
                            </div>
                            <h3 className="text-xs font-semibold text-[#111111] truncate mt-0.5">
                              {design.title}
                            </h3>
                            <p className="text-[10px] text-[#6E6A63] truncate">
                              {artist?.name.split(' ')[0] ?? 'Studio'}
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#F0EDE6] flex items-center justify-between gap-1">
                            <span className="font-mono text-xs font-semibold tabular-nums text-[#111111]">
                              ₹{design.basePrice.toLocaleString('en-IN')}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => handleToggleCompanion(design)}
                                disabled={isSelected}
                                className={`px-2 py-1 text-[10px] font-semibold rounded border cursor-pointer disabled:opacity-35 ${
                                  isCombined
                                    ? 'bg-[#991B1B] text-white border-[#991B1B]'
                                    : 'border-[#D6D3CD] text-[#111111]'
                                }`}
                              >
                                {isCombined ? 'Mixed' : '+ Mix'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSelectDesignForPreview(design)}
                                className="px-2 py-1 text-[10px] font-semibold bg-[#111111] text-white rounded cursor-pointer"
                              >
                                Try
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Resident Artists Showcase (1:1 Website Parity) */}
            <section className="px-3.5 py-4 space-y-3 bg-white">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E6A63]">
                  Resident Specialists
                </p>
                <h2 className="font-display text-2xl font-semibold leading-tight">
                  Book With Our Artists
                </h2>
              </div>

              <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                {state.artists
                  .filter((a) => a.active)
                  .map((artist) => (
                    <div
                      key={artist.id}
                      className="w-56 shrink-0 bg-[var(--ink-canvas)] border border-[var(--ink-border)] rounded-xl p-3.5 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-[#6E6A63] font-mono">
                          <span>{artist.experienceYears} yrs exp</span>
                          <span>{artist.defaultSlots.length} slots</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold mt-1 truncate">
                          {artist.name}
                        </h3>
                        <p className="text-[11px] font-medium text-[var(--ink-accent)] truncate">
                          {artist.roleTitle}
                        </p>
                        <p className="text-[11px] text-[#57534E] mt-1.5 line-clamp-2">
                          {artist.specialties.join(' · ')}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setArtistId(artist.id);
                          if (artist.defaultSlots[0]) setSlot(artist.defaultSlots[0]);
                          setBookingSheetOpen(true);
                        }}
                        className="w-full min-h-[38px] text-[11px] font-semibold border border-[#111111] text-[#111111] rounded-lg hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
                      >
                        Book with {artist.name.split(' ')[0]}
                      </button>
                    </div>
                  ))}
              </div>
            </section>
          </div>
        )}

        {/* ================= TAB 2: BODY PLACEMENT PREVIEW & QUOTE ================= */}
        {activeTab === 'preview' && (
          <div className="p-3.5 space-y-3.5">
            {/* Primary Design + Single / Combine 2–3 Toggle */}
            <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6A63]">
                    Primary Design
                  </p>
                  <select
                    value={selectedDesign.id}
                    onChange={(e) => {
                      const next = state.designs.find((d) => d.id === e.target.value);
                      setSelectedDesignId(e.target.value);
                      if (next) {
                        setInkMode(next.inkPalette === 'Black & Grey' ? 'bw' : 'color');
                        setArtistId(next.artistId || state.artists[0].id);
                      }
                    }}
                    aria-label="Mobile select design"
                    className="w-full text-sm font-semibold bg-transparent focus:outline-none truncate pt-0.5"
                  >
                    {activeDesigns.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.title} {d.inkPalette === 'Black & Grey' ? '(B&W)' : ''} — ₹{d.basePrice.toLocaleString('en-IN')}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !comboEnabled;
                    setComboEnabled(next);
                    if (next && companionIds.length === 0) {
                      const second = activeDesigns.find((d) => d.id !== selectedDesign.id);
                      if (second) setCompanionIds([second.id]);
                    }
                  }}
                  className={`px-2.5 min-h-[36px] text-[11px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    comboEnabled
                      ? 'bg-[#991B1B] text-white'
                      : 'bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] text-[#111111]'
                  }`}
                >
                  {comboEnabled ? 'Combined (2–3)' : '+ Combine'}
                </button>
              </div>

              {comboEnabled && (
                <div className="pt-2.5 border-t border-[#F0EDE6] space-y-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-lg p-1 shrink-0">
                      <CombinedTattooCanvas
                        artworkKeys={[
                          selectedDesign.artworkKey,
                          ...companionDesigns.map((d) => d.artworkKey),
                        ]}
                        artworkImageUrls={[
                          selectedDesign.customImageUrl,
                          ...companionDesigns.map((d) => d.customImageUrl),
                        ]}
                        inkMode={inkMode}
                        comboLayout={comboLayout}
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold">Custom Combined Stencil</p>
                      <p className="text-[10px] text-[#6E6A63] truncate">{combinedTitle}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={companionIds[0] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompanionIds((prev) =>
                          val ? [val, ...(prev[1] ? [prev[1]] : [])] : prev[1] ? [prev[1]] : []
                        );
                      }}
                      aria-label="Companion design 2"
                      className="px-2 py-2 text-[11px] bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-lg"
                    >
                      <option value="">Design 2: None</option>
                      {activeDesigns
                        .filter((d) => d.id !== selectedDesign.id)
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            + {d.title} (+₹{Math.round(d.basePrice * 0.5)})
                          </option>
                        ))}
                    </select>
                    <select
                      value={companionIds[1] ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setCompanionIds((prev) => {
                          const first = prev[0] ? [prev[0]] : [];
                          return val ? [...first, val] : first;
                        });
                      }}
                      aria-label="Companion design 3"
                      className="px-2 py-2 text-[11px] bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-lg"
                    >
                      <option value="">Design 3: None</option>
                      {activeDesigns
                        .filter((d) => d.id !== selectedDesign.id && d.id !== companionIds[0])
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            + {d.title} (+₹{Math.round(d.basePrice * 0.5)})
                          </option>
                        ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        ['layered', 'Layered'],
                        ['vertical', 'Vertical Flow'],
                        ['horizontal', 'Side-by-Side'],
                      ] as [ComboLayout, string][]
                    ).map(([k, lbl]) => (
                      <button
                        key={k}
                        type="button"
                        onClick={() => setComboLayout(k)}
                        className={`min-h-[34px] text-[11px] font-semibold rounded-lg border cursor-pointer ${
                          comboLayout === k
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white text-[#57534E] border-[var(--ink-border)]'
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Interactive Anatomical Preview */}
            <BodyPlacementPreview
              placement={placement}
              size={size}
              artworkKey={selectedDesign.artworkKey}
              imageUrl={selectedDesign.customImageUrl}
              combinedArtworkKeys={[
                selectedDesign.artworkKey,
                ...companionDesigns.map((d) => d.artworkKey),
              ]}
              combinedImageUrls={[
                selectedDesign.customImageUrl,
                ...companionDesigns.map((d) => d.customImageUrl),
              ]}
              inkMode={inkMode}
              onChangeInkMode={setInkMode}
              comboLayout={comboLayout}
              designTitle={combinedTitle}
              onSelectPlacement={setPlacement}
              uploadedPhotoUrl={photoConsent ? uploadedPhotoUrl : null}
            />

            {/* Upload Own Body Photo with Privacy Consent (1:1 Website Parity) */}
            <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3 space-y-2.5">
              <label className="flex items-start gap-2.5 text-xs text-[#44403C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={photoConsent}
                  onChange={(e) => {
                    setPhotoConsent(e.target.checked);
                    if (!e.target.checked) setUploadedPhotoUrl(null);
                  }}
                  className="mt-0.5 accent-[#991B1B]"
                />
                <span>
                  I consent to previewing this stencil over my local photo in browser memory only.
                </span>
              </label>
              {photoConsent && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  <label className="inline-flex items-center gap-1.5 px-3 min-h-[38px] text-xs font-semibold border border-[#D6D3CD] rounded-lg hover:border-[#111111] cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadedPhotoUrl ? 'Replace Photo' : 'Upload Own Body Photo'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                  {uploadedPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => setUploadedPhotoUrl(null)}
                      className="text-xs font-semibold text-[#991B1B] underline cursor-pointer"
                    >
                      Reset Model
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Grouped Body Zone Picker (All 27 Anatomical Spots + Surcharge Price) */}
            <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#111111]">
                  1. Body Zone ({ALL_BODY_PLACEMENTS.length} spots)
                </p>
                <span className="text-xs font-semibold text-[#991B1B]">{placement}</span>
              </div>
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                <button
                  type="button"
                  onClick={() => setZoneGroup('All')}
                  className={`px-2.5 min-h-[30px] text-[10px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                    zoneGroup === 'All'
                      ? 'bg-[#991B1B] text-white'
                      : 'bg-[var(--ink-surface-muted)] text-[#57534E]'
                  }`}
                >
                  All ({ALL_BODY_PLACEMENTS.length})
                </button>
                {BODY_PLACEMENT_GROUPS.map((g) => (
                  <button
                    key={g.label}
                    type="button"
                    onClick={() => setZoneGroup(g.label)}
                    className={`px-2.5 min-h-[30px] text-[10px] font-semibold rounded-lg whitespace-nowrap shrink-0 cursor-pointer ${
                      zoneGroup === g.label
                        ? 'bg-[#991B1B] text-white'
                        : 'bg-[var(--ink-surface-muted)] text-[#57534E]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {visiblePlacements.map((p) => {
                  const extra = state.pricing.placementCharges[p] ?? 0;
                  const active = placement === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPlacement(p)}
                      className={`px-3 py-2 text-left rounded-xl whitespace-nowrap shrink-0 border cursor-pointer ${
                        active
                          ? 'bg-[#111111] text-white border-[#111111]'
                          : 'bg-[var(--ink-surface-muted)] border-[var(--ink-border)] text-[#111111]'
                      }`}
                    >
                      <div className="text-xs font-semibold">{p}</div>
                      <div
                        className={`font-mono text-[10px] ${
                          active ? 'text-white/75' : 'text-[#6E6A63]'
                        }`}
                      >
                        {extra === 0 ? 'Standard' : `+₹${extra}`}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Scale & Dimensions */}
              <div className="pt-2 border-t border-[#F0EDE6]">
                <p className="text-xs font-semibold text-[#111111] mb-2">
                  2. Scale &amp; Dimensions
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {SIZES.map((s) => {
                    const extra = state.pricing.sizeCharges[s] ?? 0;
                    const active = size === s;
                    const dim = s === 'Small' ? '2–3 in' : s === 'Medium' ? '4–6 in' : '7+ in';
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setSize(s)}
                        className={`px-2.5 py-2 text-left rounded-xl border cursor-pointer ${
                          active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-[var(--ink-surface-muted)] border-[var(--ink-border)] text-[#111111]'
                        }`}
                      >
                        <div className="text-xs font-semibold">{s}</div>
                        <div
                          className={`text-[10px] font-mono ${
                            active ? 'text-white/75' : 'text-[#6E6A63]'
                          }`}
                        >
                          {dim} · {extra === 0 ? 'Incl.' : `+₹${extra}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Promo Code + Full Itemized Quote Summary */}
            <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo code (e.g. FIRSTINK10)"
                  className="flex-1 px-3 py-2 text-xs font-mono uppercase bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-lg"
                />
                {quote.discountCode ? (
                  <span className="text-[11px] font-mono font-semibold text-[#166534] whitespace-nowrap">
                    {quote.discountCode} Applied
                  </span>
                ) : (
                  <span className="text-[10px] text-[#6E6A63] whitespace-nowrap">
                    Try <span className="font-mono text-[#111111]">FIRSTINK10</span>
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-xs pt-2 border-t border-[#F0EDE6]">
                <div className="flex justify-between">
                  <span className="text-[#6E6A63]">Base design</span>
                  <span className="font-mono tabular-nums">
                    ₹{quote.basePrice.toLocaleString('en-IN')}
                  </span>
                </div>
                {quote.comboCharge > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#6E6A63]">
                      Combined motif blend ({companionDesigns.length} added)
                    </span>
                    <span className="font-mono tabular-nums">
                      ₹{quote.comboCharge.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#6E6A63]">
                    {size} + {placement}
                  </span>
                  <span className="font-mono tabular-nums">
                    ₹{(quote.sizeCharge + quote.placementCharge).toLocaleString('en-IN')}
                  </span>
                </div>
                {quote.discountAmount > 0 && (
                  <div className="flex justify-between text-[#166534] font-medium">
                    <span>Discount ({quote.discountCode})</span>
                    <span className="font-mono tabular-nums">
                      -₹{quote.discountAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                {quote.taxRatePercent > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#6E6A63]">
                      {quote.taxName} ({quote.taxRatePercent}%)
                    </span>
                    <span className="font-mono tabular-nums">
                      ₹{quote.taxAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between pt-2 border-t border-[#F0EDE6] text-sm font-semibold">
                  <span>Estimated Total</span>
                  <span className="font-mono tabular-nums text-[#991B1B]">
                    ₹{quote.total.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setArtistId(selectedDesign.artistId || state.artists[0].id);
                setBookingSheetOpen(true);
              }}
              className="w-full h-12 ink-gradient-bar text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <span>Proceed to Book Session · ₹{quote.total.toLocaleString('en-IN')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= TAB 3: BOOKINGS & CONSULTATION ================= */}
        {activeTab === 'bookings' && (
          <div className="p-3.5 space-y-3.5">
            {mobileBookedId && (
              <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-xs text-[#166534] flex items-center justify-between gap-2">
                <span>
                  Appointment <span className="font-mono font-semibold">{mobileBookedId}</span> submitted! Check Profile → Alerts for studio confirmation.
                </span>
                <button
                  type="button"
                  onClick={() => setMobileBookedId(null)}
                  className="font-semibold underline shrink-0 cursor-pointer"
                >
                  OK
                </button>
              </div>
            )}

            {enqSentId && (
              <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-xl text-xs text-[#166534] flex items-center justify-between gap-2">
                <span>
                  Enquiry <span className="font-mono font-semibold">{enqSentId}</span> received by studio!
                </span>
                <button
                  type="button"
                  onClick={() => setEnqSentId(null)}
                  className="font-semibold underline shrink-0 cursor-pointer"
                >
                  OK
                </button>
              </div>
            )}

            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-xl">
              {(
                [
                  ['appointments', `Bookings (${userAppointments.length})`],
                  ['enquiries', `Enquiries (${userEnquiries.length})`],
                  ['new-enquiry', 'Consult'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setBookingSubTab(key)}
                  className={`min-h-[38px] text-[11px] font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                    bookingSubTab === key
                      ? 'bg-white text-[#111111] shadow-xs'
                      : 'text-[#57534E]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {bookingSubTab === 'appointments' && (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setBookingSheetOpen(true)}
                  className="w-full min-h-[42px] px-4 text-xs font-semibold bg-[#111111] text-white rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Book New Tattoo Session</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                {userAppointments.length === 0 ? (
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-6 text-center space-y-2">
                    <p className="text-sm font-semibold">No bookings yet</p>
                    <p className="text-xs text-[#6E6A63]">
                      {currentUser
                        ? 'Preview any flash tattoo and reserve a slot in seconds.'
                        : 'Sign in inside Profile or submit a booking from Preview.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTab('preview')}
                      className="mt-1 px-4 py-2 text-xs font-semibold ink-gradient-bar text-white rounded-lg cursor-pointer"
                    >
                      Open Body Preview
                    </button>
                  </div>
                ) : (
                  userAppointments.map((apt) => {
                    const artist = state.artists.find((a) => a.id === apt.artistId);
                    const balance = Math.max(0, apt.quote.total - apt.totalPaid);
                    return (
                      <div
                        key={apt.id}
                        className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-2"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-[#111111]">{apt.id}</span>
                          <span className="font-semibold text-[#991B1B]">{apt.status}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold leading-snug">{apt.designTitle}</p>
                          <p className="text-xs text-[#6E6A63] mt-0.5">
                            {apt.inkMode === 'bw' ? 'Black & Grey' : 'Color Tattoo'} · {apt.placement} · {apt.size}
                          </p>
                          <p className="text-xs font-mono text-[#57534E] mt-0.5">
                            {artist?.name} · {apt.date} at {apt.slot}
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
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {bookingSubTab === 'enquiries' && (
              <div className="space-y-2.5">
                {userEnquiries.length === 0 ? (
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-6 text-center space-y-2">
                    <p className="text-xs text-[#6E6A63]">No consultation enquiries yet.</p>
                    <button
                      type="button"
                      onClick={() => setBookingSubTab('new-enquiry')}
                      className="px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                    >
                      Request Consultation
                    </button>
                  </div>
                ) : (
                  userEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-semibold">{enq.id}</span>
                        <span className="font-semibold text-[#991B1B]">{enq.status}</span>
                      </div>
                      <p className="text-sm font-semibold">{enq.tattooIdea}</p>
                      <p className="text-xs text-[#6E6A63]">
                        Budget: {enq.budgetRange}
                        {enq.preferredPlacement ? ` · ${enq.preferredPlacement}` : ''}
                      </p>
                      {enq.followUpNote && (
                        <p className="text-xs text-[#44403C] bg-[var(--ink-surface-muted)] p-2.5 rounded-lg mt-1">
                          Studio note: {enq.followUpNote}
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {bookingSubTab === 'new-enquiry' && (
              <div className="space-y-3">
                <form
                  onSubmit={handleMobileEnquiry}
                  className="bg-white border border-[var(--ink-border)] rounded-xl p-4 space-y-3"
                >
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#991B1B]">
                      Custom Idea &amp; Cover-Up Desk
                    </p>
                    <h2 className="font-display text-xl font-semibold">
                      Request a Studio Consultation
                    </h2>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={enqName || currentUser?.name || ''}
                        onChange={(e) => setEnqName(e.target.value)}
                        placeholder="Full name"
                        className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={enqPhone || currentUser?.phone || ''}
                        onChange={(e) => setEnqPhone(e.target.value)}
                        placeholder="+91 98400 00000"
                        className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                      Tattoo Concept / Idea
                    </label>
                    <input
                      type="text"
                      required
                      value={enqIdea}
                      onChange={(e) => setEnqIdea(e.target.value)}
                      placeholder="e.g. Custom botanical sleeve or cover-up"
                      className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Budget Range
                      </label>
                      <select
                        value={enqBudget}
                        onChange={(e) => setEnqBudget(e.target.value)}
                        className="w-full px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                      >
                        {BUDGET_RANGES.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                        Placement Idea
                      </label>
                      <select
                        value={enqPlacement}
                        onChange={(e) => setEnqPlacement(e.target.value as BodyPlacement)}
                        aria-label="Preferred tattoo placement"
                        className="w-full px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                      >
                        {BODY_PLACEMENT_GROUPS.map((group) => (
                          <optgroup key={group.label} label={group.label}>
                            {group.zones.map((z) => (
                              <option key={z} value={z}>
                                {z}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#44403C] mb-1">
                      Notes &amp; Timing
                    </label>
                    <textarea
                      rows={2}
                      value={enqMessage}
                      onChange={(e) => setEnqMessage(e.target.value)}
                      placeholder="Preferred style, color vs B&W, or dates..."
                      className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full h-11 ink-gradient-bar text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Send Consultation Enquiry
                  </button>
                </form>

                {/* Studio Process & Flagships (1:1 Website Parity) */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-4 space-y-2">
                  <h3 className="font-display text-lg font-semibold">What Happens Next</h3>
                  <ul className="space-y-1.5 text-xs text-[#57534E]">
                    <li>1. Coordinator calls or WhatsApps within 24 hours.</li>
                    <li>2. Resident artist sketches a custom placement concept.</li>
                    <li>3. Approved concept converts directly to a booked slot.</li>
                  </ul>
                  <div className="pt-2 border-t border-[#F0EDE6] flex items-start gap-2 text-xs text-[#44403C]">
                    <MapPin className="w-4 h-4 text-[#991B1B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold">Chennai (Alwarpet) · Bengaluru (Indiranagar)</p>
                      <p className="text-[11px] text-[#6E6A63]">Tue–Sun · 10:30 AM – 08:30 PM</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: PROFILE (HOUSES ACCOUNT, ALERTS & RECEIPTS) ================= */}
        {activeTab === 'profile' && (
          <div className="p-3.5 space-y-3.5">
            {/* Sub-Navigation inside Profile: Account | Alerts | Receipts */}
            <div className="grid grid-cols-3 gap-1 p-1 bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-xl">
              {(
                [
                  ['overview', 'Account'],
                  ['alerts', `Alerts${unreadCount > 0 ? ` (${unreadCount})` : ''}`],
                  ['payments', `Receipts (${userPayments.length})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProfileSubTab(key)}
                  className={`min-h-[38px] text-[11px] font-semibold rounded-lg whitespace-nowrap cursor-pointer ${
                    profileSubTab === key
                      ? 'bg-white text-[#111111] shadow-xs'
                      : 'text-[#57534E]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {profileSubTab === 'overview' && (
              <div className="space-y-3.5">
                {!currentUser ? (
                  <PhoneAuthPanel role="customer" compact />
                ) : (
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-4 space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-full bg-[#111111] text-white flex items-center justify-center font-display text-xl shrink-0">
                          {currentUser.name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{currentUser.name}</p>
                          <p className="text-xs font-mono text-[#6E6A63] truncate">
                            {currentUser.phone}
                          </p>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            {currentUser.email}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditName(currentUser.name);
                            setEditPhone(currentUser.phone);
                            setEditCity(currentUser.city ?? '');
                            setEditingProfile(!editingProfile);
                          }}
                          className="px-2.5 py-1.5 text-[11px] font-semibold border border-[var(--ink-border)] rounded-lg cursor-pointer"
                        >
                          {editingProfile ? 'Cancel' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={logoutCustomer}
                          aria-label="Logout"
                          className="px-2.5 py-1.5 text-[11px] font-semibold text-[#991B1B] border border-[#991B1B]/30 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Logout</span>
                        </button>
                      </div>
                    </div>

                    {editingProfile ? (
                      <div className="space-y-2 pt-3 border-t border-[#F0EDE6]">
                        <input
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Full name"
                          className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            placeholder="Phone number"
                            className="w-full px-3 py-2 text-xs font-mono border border-[#D6D3CD] rounded-lg"
                          />
                          <input
                            type="text"
                            value={editCity}
                            onChange={(e) => setEditCity(e.target.value)}
                            placeholder="City"
                            className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-lg"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            updateCurrentProfile({
                              name: editName,
                              phone: editPhone,
                              city: editCity,
                            });
                            setEditingProfile(false);
                          }}
                          className="w-full h-10 bg-[#111111] text-white rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Save Profile Changes
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#F0EDE6] text-center">
                        <button
                          type="button"
                          onClick={() => {
                            navigateTab('bookings');
                            setBookingSubTab('appointments');
                          }}
                          className="bg-[var(--ink-surface-muted)] rounded-lg py-2 cursor-pointer"
                        >
                          <span className="block font-mono text-sm font-semibold tabular-nums">
                            {userAppointments.length}
                          </span>
                          <span className="block text-[10px] text-[#6E6A63]">Bookings</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setProfileSubTab('alerts')}
                          className="bg-[var(--ink-surface-muted)] rounded-lg py-2 cursor-pointer"
                        >
                          <span className="block font-mono text-sm font-semibold tabular-nums text-[#991B1B]">
                            {userNotifications.length}
                          </span>
                          <span className="block text-[10px] text-[#6E6A63]">Alerts</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setProfileSubTab('payments')}
                          className="bg-[var(--ink-surface-muted)] rounded-lg py-2 cursor-pointer"
                        >
                          <span className="block font-mono text-sm font-semibold tabular-nums text-[#166534]">
                            {userPayments.length}
                          </span>
                          <span className="block text-[10px] text-[#6E6A63]">Receipts</span>
                        </button>
                      </div>
                    )}

                    {/* Quick Studio Alerts Row inside Profile */}
                    <button
                      type="button"
                      onClick={() => setProfileSubTab('alerts')}
                      className="w-full p-3 bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-xl flex items-center justify-between gap-2 text-left cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Bell className="w-4 h-4 text-[var(--ink-accent)] shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#111111]">
                            Studio Alerts &amp; Updates
                          </p>
                          <p className="text-[11px] text-[#6E6A63] truncate">
                            {unreadCount > 0
                              ? `${unreadCount} unread studio notification${unreadCount > 1 ? 's' : ''}`
                              : `${userNotifications.length} total notifications`}
                          </p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[#57534E] shrink-0" />
                    </button>

                    {/* Quick Demo Account Switcher */}
                    <div className="space-y-1.5 pt-2 border-t border-[#F0EDE6]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6E6A63]">
                        Switch Customer Profile
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {state.users.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => loginDemoUser(u.id)}
                            className={`px-2.5 py-1 text-[11px] rounded-lg border cursor-pointer ${
                              currentUser.id === u.id
                                ? 'bg-[var(--ink-primary)] text-white border-[var(--ink-primary)]'
                                : 'bg-[var(--ink-surface-muted)] text-[#111111] border-[var(--ink-border)]'
                            }`}
                          >
                            {u.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-[#6E6A63]">
                      <ShieldCheck className="w-4 h-4 text-[var(--ink-primary)] shrink-0" />
                      <span>City: {currentUser.city || 'Chennai'} · Verified account</span>
                    </div>
                  </div>
                )}

                {/* App Color Theme Selector */}
                <div className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5">
                  <ThemePicker variant="card" />
                </div>

                {onNavigatePlatform && (
                  <button
                    type="button"
                    onClick={() => onNavigatePlatform('website')}
                    className="w-full h-11 border border-[#111111] text-[#111111] rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Switch to Customer Website
                  </button>
                )}
              </div>
            )}

            {/* ALERTS INSIDE PROFILE */}
            {profileSubTab === 'alerts' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#44403C]">
                    Studio Alerts &amp; Updates ({userNotifications.length})
                  </p>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs text-[#991B1B] font-semibold cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                {!currentUser ? (
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-5 text-center space-y-2">
                    <p className="text-xs text-[#6E6A63]">
                      Sign in on the Account tab to receive live booking and enquiry updates from Shop Admin.
                    </p>
                    <button
                      type="button"
                      onClick={() => setProfileSubTab('overview')}
                      className="px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                    >
                      Open Account Sign In
                    </button>
                  </div>
                ) : userNotifications.length === 0 ? (
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-6 text-center">
                    <p className="text-xs text-[#6E6A63]">
                      No alerts yet. Confirmations, reschedules, and payment receipts appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {userNotifications.map((notif) => (
                      <button
                        key={notif.id}
                        type="button"
                        onClick={() => markNotificationRead(notif.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          notif.read
                            ? 'bg-white border-[var(--ink-border)]'
                            : 'bg-[#FEF2F2] border-[#FECACA]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#111111]">
                            {notif.title}
                          </span>
                          {!notif.read && (
                            <span className="text-[10px] font-semibold text-[#991B1B] shrink-0">
                              Unread
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                          {notif.body}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PAYMENT RECEIPTS INSIDE PROFILE */}
            {profileSubTab === 'payments' && (
              <div className="space-y-2.5">
                {!currentUser ? (
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-5 text-center space-y-2">
                    <p className="text-xs text-[#6E6A63]">
                      Sign in on the Account tab to view your Razorpay and studio UPI/Cash receipts.
                    </p>
                    <button
                      type="button"
                      onClick={() => setProfileSubTab('overview')}
                      className="px-4 py-2 text-xs font-semibold bg-[#111111] text-white rounded-lg cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                ) : userPayments.length === 0 ? (
                  <div className="bg-white border border-[var(--ink-border)] rounded-xl p-6 text-center">
                    <p className="text-xs text-[#6E6A63]">No payments recorded yet.</p>
                  </div>
                ) : (
                  userPayments.map((pay) => (
                    <div
                      key={pay.id}
                      className="bg-white border border-[var(--ink-border)] rounded-xl p-3.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {pay.designTitle} ({pay.type})
                        </p>
                        <p className="text-[11px] font-mono text-[#6E6A63] truncate">
                          {pay.method} · {pay.gatewayRef}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#166534] shrink-0">
                        ₹{pay.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Fixed Bottom Navigation (56px height · 4 clear tabs: Explore, Preview, Bookings, Profile) */}
      <nav className="h-[56px] shrink-0 bg-white/95 backdrop-blur-md border-t border-[var(--ink-border)] grid grid-cols-4 items-center px-1">
        {(
          [
            ['explore', 'Explore', Compass],
            ['preview', 'Preview', Layers],
            ['bookings', 'Bookings', Calendar],
            ['profile', 'Profile', User],
          ] as const
        ).map(([tabKey, label, Icon]) => {
          const active = activeTab === tabKey;
          return (
            <button
              key={tabKey}
              type="button"
              onClick={() => navigateTab(tabKey)}
              className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 relative cursor-pointer ${
                active ? 'text-[var(--ink-accent)] font-semibold' : 'text-[#6E6A63]'
              }`}
            >
              <div className="relative">
                <Icon className="w-[18px] h-[18px]" />
                {tabKey === 'profile' && unreadCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-1 rounded-full bg-[#991B1B] text-white font-mono text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-medium whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile Bottom Sheet: Design Detail */}
      {sheetDesign && (
        <div
          className="absolute inset-0 z-40 bg-black/45 flex items-end"
          onClick={() => setSheetDesign(null)}
        >
          <div
            className="w-full bg-white rounded-t-3xl p-5 space-y-3.5 max-h-[86%] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#6E6A63]">
                  {sheetDesign.category} · {sheetDesign.styleNote}
                </p>
                <h3 className="font-display text-2xl font-semibold">
                  {sheetDesign.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSheetDesign(null)}
                aria-label="Close design detail"
                className="min-w-[40px] min-h-[40px] flex items-center justify-end text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[var(--ink-surface-muted)] rounded-2xl p-5 flex items-center justify-center relative">
              <TattooIllustration
                artworkKey={sheetDesign.artworkKey}
                imageUrl={sheetDesign.customImageUrl}
                alt={sheetDesign.title}
                className="w-36 h-36"
              />
              <span className="absolute bottom-2 right-3 font-mono text-[10px] font-semibold text-[#57534E]">
                {sheetDesign.inkPalette}
              </span>
            </div>

            <p className="text-xs text-[#44403C] leading-relaxed">
              {sheetDesign.description}
            </p>

            <div className="space-y-1.5 text-xs pt-2 border-t border-[#F0EDE6]">
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Resident Artist</span>
                <span className="font-medium">
                  {state.artists.find((a) => a.id === sheetDesign.artistId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Duration</span>
                <span className="font-mono tabular-nums">{sheetDesign.estimatedMinutes} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Base Price</span>
                <span className="font-mono font-semibold tabular-nums">
                  ₹{sheetDesign.basePrice.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  handleToggleCompanion(sheetDesign);
                  setSheetDesign(null);
                }}
                disabled={sheetDesign.id === selectedDesign.id}
                className="min-h-[46px] text-xs font-semibold border border-[#D6D3CD] rounded-xl disabled:opacity-40 cursor-pointer"
              >
                {companionIds.includes(sheetDesign.id) && comboEnabled ? 'Mixed' : '+ Mix'}
              </button>
              <button
                type="button"
                onClick={() => handleSelectDesignForPreview(sheetDesign)}
                className="col-span-2 min-h-[46px] ink-gradient-bar text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Preview on Body →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet: Full Session Booking (1:1 Website Checkout Parity) */}
      {bookingSheetOpen && (
        <div
          className="absolute inset-0 z-40 bg-black/45 flex items-end"
          onClick={() => setBookingSheetOpen(false)}
        >
          <form
            onSubmit={handleMobileBook}
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white rounded-t-3xl p-5 space-y-3.5 max-h-[90%] overflow-y-auto"
          >
            <div className="w-10 h-1 bg-[#D6D3CD] rounded-full mx-auto" />
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#991B1B]">
                  Appointment Checkout
                </p>
                <h3 className="font-display text-xl font-semibold leading-snug">
                  Reserve Session
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setBookingSheetOpen(false)}
                aria-label="Close booking form"
                className="min-w-[36px] min-h-[36px] flex items-center justify-end text-[#6E6A63] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Visual Session Summary */}
            <div className="p-3 bg-[var(--ink-surface-muted)] border border-[var(--ink-border)] rounded-xl flex items-center gap-3">
              <div className="w-12 h-12 bg-white rounded-lg p-1 shrink-0 flex items-center justify-center">
                <CombinedTattooCanvas
                  artworkKeys={[
                    selectedDesign.artworkKey,
                    ...companionDesigns.map((d) => d.artworkKey),
                  ]}
                  artworkImageUrls={[
                    selectedDesign.customImageUrl,
                    ...companionDesigns.map((d) => d.customImageUrl),
                  ]}
                  inkMode={inkMode}
                  comboLayout={comboLayout}
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold truncate">{combinedTitle}</p>
                <p className="text-[11px] text-[#6E6A63] truncate">
                  {inkMode === 'color' ? 'Color' : 'B&W'} · {placement} · {size}
                </p>
                <p className="text-[11px] font-mono font-semibold text-[#991B1B] mt-0.5">
                  Total ₹{quote.total.toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Guest Name & Phone if Logged Out */}
            {!currentUser && (
              <div className="p-3 bg-[var(--ink-canvas)] border border-[var(--ink-border)] rounded-xl space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold">Guest Details</span>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingSheetOpen(false);
                      navigateTab('profile', 'overview');
                    }}
                    className="font-semibold text-[#991B1B] underline cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-lg"
                  />
                  <input
                    type="tel"
                    required
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+91 98400 00000"
                    className="w-full px-2.5 py-2 text-xs font-mono bg-white border border-[#D6D3CD] rounded-lg"
                  />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Resident Artist</label>
                <select
                  value={selectedArtist.id}
                  onChange={(e) => {
                    const nextA = state.artists.find((a) => a.id === e.target.value);
                    setArtistId(e.target.value);
                    if (nextA && nextA.defaultSlots[0]) setSlot(nextA.defaultSlots[0]);
                  }}
                  className="w-full px-2.5 py-2 text-xs bg-white border border-[#D6D3CD] rounded-xl"
                >
                  {state.artists
                    .filter((a) => a.active)
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Preferred Date</label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-[#D6D3CD] rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold mb-1">Available Slots</label>
              <div className="flex flex-wrap gap-1.5">
                {selectedArtist.defaultSlots.map((s) => {
                  const isBlocked = blocked.includes(s);
                  const active = slot === s && !isBlocked;
                  return (
                    <button
                      key={s}
                      type="button"
                      disabled={isBlocked}
                      onClick={() => setSlot(s)}
                      className={`px-2.5 min-h-[34px] text-xs font-mono rounded-lg border cursor-pointer ${
                        isBlocked
                          ? 'bg-[#F5F3EE] text-[#A8A29E] border-[#E5E2DC] line-through cursor-not-allowed'
                          : active
                            ? 'bg-[#111111] text-white border-[#111111]'
                            : 'bg-white border-[#D6D3CD]'
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>

            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Orientation, skin sensitivity, or custom lettering notes..."
              className="w-full px-3 py-2 text-xs border border-[#D6D3CD] rounded-xl"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayAdvance(true)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  payAdvance
                    ? 'bg-white border-[var(--ink-primary)] ring-1 ring-[var(--ink-primary)]'
                    : 'bg-[var(--ink-surface-muted)] border-[var(--ink-border)]'
                }`}
              >
                <div className="text-xs font-semibold text-[#111111] flex items-center justify-between">
                  <span>Razorpay Adv.</span>
                  <CreditCard className="w-3.5 h-3.5 text-[#991B1B]" />
                </div>
                <p className="text-[10px] font-mono text-[#6E6A63] mt-0.5">
                  ₹{quote.recommendedAdvance.toLocaleString('en-IN')} now
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPayAdvance(false)}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  !payAdvance
                    ? 'bg-white border-[var(--ink-primary)] ring-1 ring-[var(--ink-primary)]'
                    : 'bg-[var(--ink-surface-muted)] border-[var(--ink-border)]'
                }`}
              >
                <div className="text-xs font-semibold text-[#111111]">Pay Full Studio</div>
                <p className="text-[10px] text-[#6E6A63] mt-0.5">Cash, Card, or UPI</p>
              </button>
            </div>

            <label className="flex items-start gap-2 text-[11px] text-[#44403C] cursor-pointer">
              <input
                type="checkbox"
                checked={consentSigned}
                onChange={(e) => setConsentSigned(e.target.checked)}
                className="mt-0.5 accent-[#991B1B]"
              />
              <span>
                I confirm I am 18+ years old and agree to Finite Tattoo Studio&apos;s hygiene and consent policy.
              </span>
            </label>

            <button
              type="submit"
              disabled={!consentSigned}
              className="w-full h-12 ink-gradient-bar text-white rounded-xl text-sm font-semibold disabled:opacity-40 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>
                {payAdvance
                  ? `Pay ₹${quote.recommendedAdvance.toLocaleString('en-IN')} Advance & Book`
                  : 'Confirm Appointment Request'}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
