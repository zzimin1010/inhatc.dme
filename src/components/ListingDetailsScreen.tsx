import { useState } from 'react';
import {
  ArrowLeft,
  Share2,
  ShieldCheck,
  Flame,
  Heart,
  MessageCircle,
  CalendarCheck,
  Video,
  Scale,
  Handshake,
  BadgeCheck,
  RefreshCw,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import type { Listing, UserProfile } from '../types/market';
import { SAFE_ZONES, formatKrw, formatRelativeTime } from '../data/campusData';
import { ImageWithFallback } from './ImageWithFallback';

interface ListingDetailsScreenProps {
  listing: Listing;
  userProfile: UserProfile;
  isLiked: boolean;
  onBack: () => void;
  onToggleLike: (id: string) => void;
  onOpenChat: (listing: Listing, selectedZone: string, reserved?: boolean) => void;
  onNotify: (msg: string) => void;
}

export function ListingDetailsScreen({
  listing,
  userProfile,
  isLiked,
  onBack,
  onToggleLike,
  onOpenChat,
  onNotify,
}: ListingDetailsScreenProps) {
  const [selectedZoneId, setSelectedZoneId] = useState(SAFE_ZONES[0].id);
  const [isReserved, setIsReserved] = useState(false);

  const selectedZone =
    SAFE_ZONES.find((z) => z.id === selectedZoneId) || SAFE_ZONES[0];

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
      onNotify('매물 링크가 클립보드에 복사되었습니다.');
    } catch {
      onNotify('매물 공유 링크가 준비되었습니다.');
    }
  };

  const handleReserve = () => {
    setIsReserved(true);
    onNotify(`${selectedZone.name} 안심 직거래 예약이 완료되었습니다!`);
  };

  return (
    <div className="pb-24 lg:pb-8">
      {/* Sub-header */}
      <div className="flex items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="뒤로 가기"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
          물품 상세 정보
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="매물 공유"
          >
            <Share2 className="w-4 h-4" />
          </button>
          <img
            src={userProfile.avatarUrl}
            alt={userProfile.name}
            referrerPolicy="no-referrer"
            className="w-10 h-10 rounded-full object-cover border border-slate-200 hidden sm:block"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Photo, Seller & Description */}
        <div className="lg:col-span-7 space-y-5">
          {/* Main Image */}
          <div className="relative rounded-3xl overflow-hidden bg-slate-100 border border-slate-200/80 aspect-[4/3]">
            <ImageWithFallback
              src={listing.image_url}
              alt={listing.title}
              fallbackLabel={listing.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-slate-900/75 backdrop-blur-xs text-white text-xs font-semibold flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              재학생 인증 매물
            </div>
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-xl bg-slate-900/75 backdrop-blur-xs text-white text-xs font-mono-num">
              1 / 1
            </div>
          </div>

          {/* Seller Profile Card */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative shrink-0">
                <img
                  src="/src/assets/images/student_avatar_1796112748325.jpg"
                  alt={listing.seller_name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#4F46E5] text-white flex items-center justify-center ring-2 ring-white">
                  <BadgeCheck className="w-3.5 h-3.5" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm sm:text-base font-bold text-slate-900 truncate">
                    {listing.seller_name}
                  </p>
                  <span className="text-[11px] font-semibold text-[#4F46E5]">
                    인증학생
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5 truncate">
                  인하공업전문대학 · 학생증 인증완료
                </p>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
                A+
              </span>
              <p className="text-xs text-slate-500 mt-1 font-mono-num">
                매너학점 <strong className="text-slate-900">4.35</strong>/4.5
              </p>
            </div>
          </div>

          {/* Live Interest Banner */}
          <div className="rounded-2xl bg-orange-50 border border-orange-200/70 px-4 py-3 flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-[#d84323]">
            <Flame className="w-4 h-4 shrink-0 text-[#FF5A36]" />
            <span>현재 동일 학과 학생 2명이 실시간 문의 중입니다</span>
          </div>

          {/* Title, Price & Description */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                {listing.title}
              </h2>

              <div className="mt-2.5 flex flex-wrap items-baseline gap-2.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-mono-num">
                  {formatKrw(listing.price_krw)}
                </span>
                <span className="text-xs font-bold text-[#FF5A36] bg-orange-50 px-2.5 py-1 rounded-lg">
                  정가 대비 약 60% 절약
                </span>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-slate-500 font-mono-num">
                <span className="text-[#4F46E5] font-semibold">
                  {listing.category}
                </span>
                <span aria-hidden="true">·</span>
                <span>{formatRelativeTime(listing.created_at)}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  86
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" />
                  {isLiked ? 15 : 14}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 text-sm sm:text-base text-slate-700 leading-relaxed space-y-3">
              <p>
                이번 학기 수업에서 사용했던 상태 좋은 물품입니다. 학우분들이 중간/기말
                및 실습 준비하실 때 바로 활용하실 수 있도록 깔끔하게 관리했습니다.
              </p>
              <p>
                희망 거래 구역은 <strong>{listing.campus_zone}</strong>이며, 수업
                전후 10분 공강 시간이나 점심시간에 맞춰 바로 직거래 가능합니다.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-2 text-xs text-slate-600">
              <span className="bg-slate-100 px-3 py-1.5 rounded-lg font-medium">
                상태: 매우 깨끗함 (A)
              </span>
              <span className="bg-slate-100 px-3 py-1.5 rounded-lg font-medium">
                거래: {listing.campus_zone}
              </span>
              {listing.urgency_badge && (
                <span className="bg-indigo-50 text-[#4F46E5] px-3 py-1.5 rounded-lg font-semibold">
                  {listing.urgency_badge}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Official CCTV Safe Zone & Trust Guarantees */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-indigo-50/60 rounded-3xl p-5 border border-indigo-100 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#4F46E5] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  인하공전 공식 CCTV 안전거래 구역
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  캠퍼스 종합상황실과 연계되어 CCTV가 24시간 실시간 녹화되는 안심
                  스팟입니다.
                </p>
              </div>
            </div>

            {/* Interactive Map Schematic */}
            <div className="relative h-28 rounded-2xl bg-gradient-to-br from-indigo-100/80 via-white to-slate-100 border border-indigo-200/70 flex flex-col items-center justify-center p-3 overflow-hidden">
              <div
                className="absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    'radial-gradient(#4F46E5 1px, transparent 1px)',
                  backgroundSize: '16px 16px',
                }}
              />
              <div className="relative flex flex-col items-center gap-1.5">
                <span className="w-4 h-4 rounded-full bg-[#4F46E5] ring-4 ring-indigo-300/60" />
                <div className="px-3 py-1 rounded-xl bg-white shadow-xs border border-slate-200 text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-[#4F46E5]" />
                  {selectedZone.buildingCode}
                </div>
              </div>
            </div>

            {/* Selectable CCTV Zones */}
            <div className="space-y-2.5">
              {SAFE_ZONES.map((zone) => {
                const active = zone.id === selectedZoneId;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => setSelectedZoneId(zone.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-white border-[#4F46E5] ring-2 ring-indigo-100 shadow-xs'
                        : 'bg-white/80 border-slate-200/80 hover:border-indigo-200'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span
                        className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          active ? 'border-[#4F46E5]' : 'border-slate-300'
                        }`}
                      >
                        {active && (
                          <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900">
                          {zone.name}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {zone.description}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                        zone.badge.includes('안심')
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {zone.badge}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* No-show Warning */}
            <div className="p-3.5 rounded-2xl bg-white/90 border border-indigo-100 flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed">
              <Scale className="w-4 h-4 text-[#FF5A36] shrink-0 mt-0.5" />
              <span>
                거래 약속 불이행(노쇼) 시 학사 시스템 상호 연동 규정에 따라{' '}
                <strong className="text-[#FF5A36]">매너학점 F 처리</strong> 및 30일간
                마켓 이용이 제한됩니다.
              </span>
            </div>
          </div>

          {/* 3 Trust Pillars */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 text-center">
              <Handshake className="w-5 h-5 text-[#4F46E5] mx-auto mb-1.5" />
              <p className="text-xs font-bold text-slate-900">대면 직거래</p>
              <p className="text-[11px] text-slate-500 mt-0.5">수수료 0원</p>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 text-center">
              <BadgeCheck className="w-5 h-5 text-emerald-600 mx-auto mb-1.5" />
              <p className="text-xs font-bold text-slate-900">학생증 인증</p>
              <p className="text-[11px] text-slate-500 mt-0.5">100% 실명 보장</p>
            </div>
            <div className="bg-white rounded-2xl p-3 border border-slate-200/80 text-center">
              <RefreshCw className="w-5 h-5 text-[#FF5A36] mx-auto mb-1.5" />
              <p className="text-xs font-bold text-slate-900">안심 송금</p>
              <p className="text-[11px] text-slate-500 mt-0.5">물품 확인 후 전달</p>
            </div>
          </div>

          {/* Desktop Action Bar */}
          <div className="hidden lg:flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onToggleLike(listing.id)}
              className={`min-w-[52px] h-[52px] rounded-2xl border flex items-center justify-center transition-colors ${
                isLiked
                  ? 'bg-orange-50 border-[#FF5A36] text-[#FF5A36]'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
              aria-label="관심 매물 찜하기"
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => onOpenChat(listing, selectedZone.name, isReserved)}
              className="min-w-[52px] h-[52px] px-4 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] font-bold text-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-5 h-5" />
              채팅
            </button>
            {!isReserved ? (
              <button
                type="button"
                onClick={handleReserve}
                className="flex-1 h-[52px] px-5 rounded-2xl bg-[#FF5A36] hover:bg-[#eb4b27] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
              >
                <CalendarCheck className="w-5 h-5" />
                안전 직거래 예약하기 ({formatKrw(listing.price_krw)})
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenChat(listing, selectedZone.name, true)}
                className="flex-1 h-[52px] px-5 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors whitespace-nowrap"
              >
                <CheckCircle2 className="w-5 h-5" />
                예약 완료! 공강 시간 채팅하기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onToggleLike(listing.id)}
          className={`min-w-[48px] h-12 rounded-2xl border flex items-center justify-center transition-colors shrink-0 ${
            isLiked
              ? 'bg-orange-50 border-[#FF5A36] text-[#FF5A36]'
              : 'bg-slate-50 border-slate-200 text-slate-600'
          }`}
          aria-label="관심 매물 찜하기"
        >
          <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
        </button>

        <button
          type="button"
          onClick={() => onOpenChat(listing, selectedZone.name, isReserved)}
          className="min-w-[48px] h-12 rounded-2xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0"
          aria-label="판매자와 채팅하기"
        >
          <MessageCircle className="w-5 h-5" />
        </button>

        {!isReserved ? (
          <button
            type="button"
            onClick={handleReserve}
            className="flex-1 h-12 px-4 rounded-2xl bg-[#FF5A36] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-transform whitespace-nowrap truncate"
          >
            <CalendarCheck className="w-4 h-4 shrink-0" />
            <span>안전 직거래 예약하기 ({formatKrw(listing.price_krw)})</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onOpenChat(listing, selectedZone.name, true)}
            className="flex-1 h-12 px-4 rounded-2xl bg-[#4F46E5] active:scale-[0.99] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-transform whitespace-nowrap truncate"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>예약 완료 · 채팅으로 약속잡기</span>
          </button>
        )}
      </div>
    </div>
  );
}
