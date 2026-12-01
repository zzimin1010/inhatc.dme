import { useMemo, useState } from 'react';
import {
  MapPin,
  ChevronDown,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  ArrowRight,
  Heart,
  MessageCircle,
  BookOpen,
  Cpu,
  Home,
  Shirt,
  LayoutGrid,
  X,
} from 'lucide-react';
import type { Listing } from '../types/market';
import {
  CAMPUS_REGIONS,
  CATEGORIES,
  SAFE_ZONES,
  formatKrw,
  formatRelativeTime,
} from '../data/campusData';
import { ImageWithFallback } from './ImageWithFallback';

interface HomeMarketScreenProps {
  listings: Listing[];
  likedIds: string[];
  mode: 'home' | 'categories';
  onSelectListing: (listing: Listing) => void;
  onToggleLike: (id: string) => void;
  onSwitchToHome: () => void;
}

export function HomeMarketScreen({
  listings,
  likedIds,
  mode,
  onSelectListing,
  onToggleLike,
  onSwitchToHome,
}: HomeMarketScreenProps) {
  const [selectedRegion, setSelectedRegion] = useState(CAMPUS_REGIONS[0]);
  const [showRegionMenu, setShowRegionMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [sortBy, setSortBy] = useState<'latest' | 'price_asc'>('latest');
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [maxPriceFilter, setMaxPriceFilter] = useState<number | null>(null);
  const [showSafeZoneModal, setShowSafeZoneModal] = useState(false);

  const filteredListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = listings.filter((item) => {
      const matchCategory =
        selectedCategory === '전체' || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.seller_name.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const matchPrice =
        maxPriceFilter === null || item.price_krw <= maxPriceFilter;
      return matchCategory && matchQuery && matchPrice;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price_krw - b.price_krw);
    }
    return [...list].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
  }, [listings, searchQuery, selectedCategory, sortBy, maxPriceFilter]);

  const categorySummary = useMemo(() => {
    const iconMap: Record<string, typeof BookOpen> = {
      '전공서적·족보': BookOpen,
      '실습 기자재/노트북': Cpu,
      '자취용품/원룸': Home,
      '유니폼/실습복': Shirt,
    };
    return CATEGORIES.filter((c) => c !== '전체').map((cat) => ({
      name: cat,
      count: listings.filter((l) => l.category === cat).length,
      Icon: iconMap[cat] || LayoutGrid,
    }));
  }, [listings]);

  if (mode === 'categories') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            캠퍼스 거래 카테고리
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            학과별 전공서적부터 실습 기자재, 원룸 퇴실 용품까지 한눈에 찾아보세요.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categorySummary.map(({ name, count, Icon }) => (
            <button
              key={name}
              type="button"
              onClick={() => {
                setSelectedCategory(name);
                onSwitchToHome();
              }}
              className="bg-white hover:border-[#4F46E5] rounded-2xl p-5 border border-slate-200/90 shadow-sm text-left transition-all group"
            >
              <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-[#4F46E5] group-hover:bg-[#4F46E5] group-hover:text-white flex items-center justify-center transition-colors mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <p className="text-base font-bold text-slate-900">{name}</p>
              <p className="text-xs text-slate-500 mt-1 font-mono-num">
                현재 등록 매물 {count}건
              </p>
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-3">
            인기 학과별 빠른 검색
          </h2>
          <div className="flex flex-wrap gap-2">
            {[
              '항공운항과',
              '컴퓨터정보공학과',
              '기계설계공학과',
              '실내건축과',
              '아두이노',
              '자바',
              '원룸',
            ].map((keyword) => (
              <button
                key={keyword}
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setSearchQuery(keyword);
                  onSwitchToHome();
                }}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 hover:text-[#4F46E5] text-slate-700 text-sm font-medium transition-colors"
              >
                {keyword}
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Location Selector & Verified Row */}
      <div className="flex items-center justify-between gap-2 relative">
        <button
          type="button"
          onClick={() => setShowRegionMenu((v) => !v)}
          className="min-h-[44px] flex items-center gap-2 text-left group"
        >
          <span className="w-8 h-8 rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </span>
          <span className="text-base sm:text-lg font-bold text-slate-900 truncate">
            {selectedRegion}
          </span>
          <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
        </button>

        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 whitespace-nowrap shrink-0">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          재학 인증완료
        </span>

        {showRegionMenu && (
          <div className="absolute left-0 top-12 z-30 w-72 bg-white rounded-2xl border border-slate-200 shadow-lg p-1.5">
            {CAMPUS_REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => {
                  setSelectedRegion(region);
                  setShowRegionMenu(false);
                }}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  selectedRegion === region
                    ? 'bg-indigo-50 text-[#4F46E5] font-bold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search Bar & Filter */}
      <div className="flex items-center gap-2">
        <div className="flex-1 flex items-center bg-white border border-slate-200/90 focus-within:border-[#4F46E5] focus-within:ring-2 focus-within:ring-indigo-100 rounded-2xl px-3.5 h-12 shadow-xs transition-all">
          <Search className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="전공교재, 아두이노 실습키트, 자취방 꿀템 검색"
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600"
              aria-label="검색어 지우기"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => setShowFilterSheet((v) => !v)}
          className={`min-w-[48px] h-12 rounded-2xl border flex items-center justify-center transition-colors shrink-0 ${
            maxPriceFilter !== null
              ? 'bg-[#4F46E5] border-[#4F46E5] text-white'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
          aria-label="가격 필터"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Optional Filter Strip */}
      {showFilterSheet && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-bold text-slate-700">가격대 빠른 필터</span>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: '전체 가격', value: null },
              { label: '2만원 이하', value: 20000 },
              { label: '3만원 이하', value: 30000 },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setMaxPriceFilter(opt.value)}
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  maxPriceFilter === opt.value
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Promo Banner (Violet/Indigo Gradient) */}
      <div className="rounded-3xl bg-gradient-to-r from-[#4F46E5] via-[#5B46F6] to-[#6366F1] text-white p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="px-3 py-2 rounded-2xl bg-white/15 backdrop-blur-xs text-xs font-bold leading-tight shrink-0">
            HOT 꿀거래
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold leading-snug">
              시험기간 전공서적 급상승!
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100 mt-0.5 font-mono-num">
              오늘만 학우 간 142건 매칭 성사 완료
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setSelectedCategory('전공서적·족보')}
          className="self-start sm:self-auto min-h-[44px] px-4 py-2 rounded-xl bg-white text-[#4F46E5] hover:bg-indigo-50 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
        >
          실시간 A급
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#4F46E5] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200/80 hover:border-indigo-300'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Count & Sort Bar */}
      <div className="flex items-center justify-between gap-2 pt-1">
        <p className="text-sm font-bold text-slate-800">
          캠퍼스 등록 매물{' '}
          <span className="text-[#4F46E5] font-mono-num">
            {filteredListings.length}
          </span>
          건
        </p>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSortBy('latest')}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              sortBy === 'latest'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            최신순
          </button>
          <button
            type="button"
            onClick={() => setSortBy('price_asc')}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
              sortBy === 'price_asc'
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            낮은가격순
          </button>
        </div>
      </div>

      {/* Listings Feed (Responsive: Horizontal rows on mobile matching Homemarket.png, 2-col/3-col grid on tablet/desktop) */}
      {filteredListings.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80">
          <p className="text-base font-bold text-slate-900">
            조건에 맞는 캠퍼스 매물이 없습니다
          </p>
          <p className="text-sm text-slate-500 mt-1">
            검색어나 카테고리를 초기화해 보세요.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('전체');
              setMaxPriceFilter(null);
            }}
            className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold"
          >
            전체 매물 보기
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredListings.map((item) => {
            const isLiked = likedIds.includes(item.id);
            const isUrgent =
              item.urgency_badge?.includes('급처') ||
              item.urgency_badge?.includes('조회');

            return (
              <article
                key={item.id}
                onClick={() => onSelectListing(item)}
                className="bg-white rounded-2xl p-3.5 sm:p-4 border border-slate-200/80 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all cursor-pointer flex md:flex-col gap-3.5"
              >
                {/* Thumbnail */}
                <div className="relative w-28 h-28 sm:w-32 sm:h-32 md:w-full md:h-48 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <ImageWithFallback
                    src={item.image_url}
                    alt={item.title}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover"
                  />
                  {item.urgency_badge && (
                    <span
                      className={`absolute top-2 left-2 px-2 py-1 rounded-lg text-[11px] font-bold text-white shadow-xs ${
                        isUrgent ? 'bg-[#FF5A36]' : 'bg-[#4F46E5]'
                      }`}
                    >
                      {item.urgency_badge}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 line-clamp-2 leading-snug">
                      {item.title}
                    </h3>

                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span
                        className={`text-base sm:text-lg font-extrabold font-mono-num ${
                          isUrgent ? 'text-[#FF5A36]' : 'text-slate-900'
                        }`}
                      >
                        {formatKrw(item.price_krw)}
                      </span>
                      <span className="text-xs text-slate-400 truncate">
                        {item.category}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
                      <span className="font-semibold text-[#4F46E5]">
                        {item.seller_name}
                      </span>
                      <span aria-hidden="true" className="text-slate-300">
                        ·
                      </span>
                      <span className="text-emerald-700 font-medium truncate">
                        {item.campus_zone}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono-num">
                      {formatRelativeTime(item.created_at)}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleLike(item.id);
                        }}
                        className={`flex items-center gap-1 font-mono-num transition-colors ${
                          isLiked
                            ? 'text-[#FF5A36] font-semibold'
                            : 'text-slate-400 hover:text-slate-600'
                        }`}
                        aria-label="관심 매물 찜하기"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`}
                        />
                        {isLiked ? 13 : 12}
                      </button>
                      <span className="flex items-center gap-1 font-mono-num">
                        <MessageCircle className="w-3.5 h-3.5" />4
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Safe Trade Info Banner */}
      <button
        type="button"
        onClick={() => setShowSafeZoneModal(true)}
        className="w-full bg-white hover:bg-indigo-50/40 rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between gap-3 text-left transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900">
              인하 안심 직거래 존 안내
            </p>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              학생회관 1층 로비 및 도서관 광장 안심부스 이용 권장
            </p>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
      </button>

      {/* Safe Zone Modal */}
      {showSafeZoneModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                교내 CCTV 안심 직거래 존
              </h3>
              <button
                type="button"
                onClick={() => setShowSafeZoneModal(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              {SAFE_ZONES.map((z) => (
                <div
                  key={z.id}
                  className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{z.name}</span>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      {z.badge}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{z.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
