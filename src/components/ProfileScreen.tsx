import { useEffect, useState } from 'react';
import {
  Settings,
  GraduationCap,
  QrCode,
  Award,
  Clock,
  CheckSquare,
  Zap,
  BookOpen,
  Wrench,
  BadgeCheck,
  X,
  LogOut,
  ShieldCheck,
} from 'lucide-react';
import type { UserProfile } from '../types/market';

interface ProfileScreenProps {
  userProfile: UserProfile;
  onLogout: () => void;
  onNotify: (msg: string) => void;
}

export function ProfileScreen({
  userProfile,
  onLogout,
  onNotify,
}: ProfileScreenProps) {
  const [showQrModal, setShowQrModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [qrCountdown, setQrCountdown] = useState(180);
  const [pushEnabled, setPushEnabled] = useState(true);

  useEffect(() => {
    if (!showQrModal) {
      setQrCountdown(180);
      return;
    }
    const timer = window.setInterval(() => {
      setQrCountdown((prev) => (prev <= 1 ? 180 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showQrModal]);

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = Math.min(1, userProfile.mannerScore / 4.5);
  const strokeDashoffset = circumference * (1 - progressRatio);

  const minutesLeft = Math.floor(qrCountdown / 60);
  const secondsLeft = String(qrCountdown % 60).padStart(2, '0');

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          내 캠퍼스 프로필
        </h1>
        <button
          type="button"
          onClick={() => setShowSettingsModal(true)}
          className="min-w-[44px] min-h-[44px] rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
          aria-label="프로필 설정"
        >
          <Settings className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Inha Student ID Card + Manner Grade */}
        <div className="lg:col-span-6 space-y-5">
          {/* Student ID Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#4338CA] via-[#4F46E5] to-[#6366F1] text-white p-5 sm:p-6 shadow-md">
            <div className="flex items-center justify-between text-xs text-indigo-100 mb-5">
              <span className="flex items-center gap-1.5 font-bold tracking-wide">
                <GraduationCap className="w-4 h-4" />
                INHA TECHNICAL COLLEGE
              </span>
              <span className="font-medium">인하공업전문대학</span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="relative shrink-0">
                  <img
                    src={userProfile.avatarUrl}
                    alt={userProfile.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-2xl object-cover border-2 border-white/40"
                  />
                  <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center ring-2 ring-[#4F46E5]">
                    <BadgeCheck className="w-4 h-4" />
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-bold truncate">
                      {userProfile.name}
                    </h2>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-400 text-slate-900 text-[11px] font-extrabold whitespace-nowrap">
                      인증완료
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-indigo-100 mt-1 truncate">
                    {userProfile.department}
                  </p>
                  <p className="text-xs text-indigo-200 mt-0.5 font-mono-num">
                    {userProfile.studentNumberMasked}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="min-w-[68px] h-[72px] rounded-2xl bg-white text-slate-900 hover:bg-indigo-50 p-2 flex flex-col items-center justify-center gap-1 shadow-sm shrink-0 transition-colors"
              >
                <QrCode className="w-8 h-8 text-slate-900" />
                <span className="text-[11px] font-bold text-[#4F46E5]">
                  대면인증
                </span>
              </button>
            </div>
          </div>

          {/* Inha Manner Credit Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-[#4F46E5]" />
                <h3 className="text-base sm:text-lg font-bold text-slate-900">
                  인하 매너학점
                </h3>
              </div>
              <span className="px-3 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-extrabold">
                Grade A+
              </span>
            </div>

            <div className="flex items-center gap-5">
              <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="9"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="#047857"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-extrabold text-slate-900 font-mono-num leading-none">
                    {userProfile.mannerScore.toFixed(2)}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono-num mt-1">
                    / 4.50
                  </span>
                </div>
              </div>

              <div>
                <p className="text-sm sm:text-base font-bold text-emerald-700">
                  상위 1% 캠퍼스 신뢰 등급
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                  동료 학우 <strong className="font-mono-num">48명</strong>이
                  매너학점 만점을 부여했습니다.
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="px-4 py-3 rounded-2xl bg-slate-50 flex items-center justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-2 text-slate-700 font-medium">
                  <Clock className="w-4 h-4 text-[#4F46E5]" />
                  시간 약속 준수율
                </span>
                <span className="font-bold text-emerald-700 font-mono-num">
                  100% (지각/노쇼 0건)
                </span>
              </div>

              <div className="px-4 py-3 rounded-2xl bg-slate-50 flex items-center justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-2 text-slate-700 font-medium">
                  <CheckSquare className="w-4 h-4 text-[#4F46E5]" />
                  물품 설명 정확도
                </span>
                <span className="font-bold text-slate-900 font-mono-num">98%</span>
              </div>

              <div className="px-4 py-3 rounded-2xl bg-slate-50 flex items-center justify-between text-xs sm:text-sm">
                <span className="flex items-center gap-2 text-slate-700 font-medium">
                  <Zap className="w-4 h-4 text-[#4F46E5]" />
                  친절도 및 응답 속도
                </span>
                <span className="font-bold text-slate-900 font-mono-num">
                  5분 이내
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Badges & Reviews */}
        <div className="lg:col-span-6 space-y-5">
          {/* Activity Badges */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                캠퍼스 활동 배지
              </h3>
              <span className="text-xs font-bold text-[#4F46E5] font-mono-num">
                3개 획득
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center">
                <div className="w-11 h-11 rounded-full bg-indigo-50 text-[#4F46E5] flex items-center justify-center mx-auto mb-2">
                  <Clock className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  칼약속 장인
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono-num">
                  공강거래 30회
                </p>
              </div>

              <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center">
                <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
                  <BookOpen className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  족보 나눔 천사
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono-num">
                  전공자료 12회
                </p>
              </div>

              <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-xs text-center">
                <div className="w-11 h-11 rounded-full bg-orange-50 text-[#FF5A36] flex items-center justify-center mx-auto mb-2">
                  <Wrench className="w-5 h-5" />
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                  실습기자재 지킴이
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">안전거래 인증</p>
              </div>
            </div>
          </div>

          {/* Recent Reviews */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-bold text-slate-900">
                최근 받은 거래 후기
              </h3>
              <span className="text-xs font-semibold text-slate-500 font-mono-num">
                총 48개
              </span>
            </div>

            <div className="space-y-3">
              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-[#4F46E5] font-bold text-sm flex items-center justify-center shrink-0">
                      기
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        기계과 24학번 학우
                      </p>
                      <p className="text-xs text-slate-500">7호관 로비 직거래</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold whitespace-nowrap">
                    A+ 만점
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  “수업 들어가기 직전에 7호관 로비에서 3분 만에 거래 끝내주셔서
                  감사해요! 책 상태 완전 새것 같습니다.”
                </p>
              </div>

              <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-100 text-[#4F46E5] font-bold text-sm flex items-center justify-center shrink-0">
                      항
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        항공기계과 23학번 학우
                      </p>
                      <p className="text-xs text-slate-500">1호관 앞 직거래</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-bold whitespace-nowrap">
                    A+ 만점
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  “실습복 사이즈 친절하게 알려주셔서 감사합니다. 공강 시간에
                  맞춰서 바로 전달해주셨어요!”
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Face-to-face Verification QR Modal */}
      {showQrModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F46E5]">
                <ShieldCheck className="w-4 h-4" />
                인하공전 대면인증 패스
              </span>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                className="min-w-[40px] min-h-[40px] rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">
                {userProfile.name} 학우 인증 QR
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {userProfile.department} · {userProfile.studentNumberMasked}
              </p>
            </div>

            {/* Clean SVG QR Matrix */}
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 inline-flex items-center justify-center mx-auto">
              <svg
                width="168"
                height="168"
                viewBox="0 0 21 21"
                className="text-slate-900"
                aria-label="재학생 대면인증 QR 코드"
              >
                <rect width="21" height="21" fill="white" />
                {/* Top-left finder */}
                <path
                  d="M0,0 h7 v7 h-7 z M1,1 v5 h5 v-5 z M2,2 h3 v3 h-3 z"
                  fill="currentColor"
                />
                {/* Top-right finder */}
                <path
                  d="M14,0 h7 v7 h-7 z M15,1 v5 h5 v-5 z M16,2 h3 v3 h-3 z"
                  fill="currentColor"
                />
                {/* Bottom-left finder */}
                <path
                  d="M0,14 h7 v7 h-7 z M1,15 v5 h5 v-5 z M2,16 h3 v3 h-3 z"
                  fill="currentColor"
                />
                {/* Data modules */}
                <path
                  d="M8,1 h2 v1 h-2 z M11,1 h1 v2 h-1 z M8,3 h1 v2 h-1 z M10,4 h3 v1 h-3 z M8,6 h2 v1 h-2 z M12,6 h1 v2 h-1 z M1,8 h2 v1 h-2 z M4,8 h3 v2 h-3 z M9,8 h2 v2 h-2 z M13,8 h2 v1 h-2 z M17,8 h3 v1 h-3 z M0,10 h1 v3 h-1 z M3,11 h2 v2 h-2 z M7,10 h2 v1 h-2 z M11,10 h3 v2 h-3 z M16,10 h2 v2 h-2 z M19,10 h2 v3 h-2 z M8,13 h2 v2 h-2 z M12,13 h1 v3 h-1 z M14,14 h3 v2 h-3 z M18,14 h2 v2 h-2 z M8,16 h2 v1 h-2 z M11,17 h3 v2 h-3 z M15,17 h2 v3 h-2 z M19,17 h2 v2 h-2 z M9,19 h1 v2 h-1 z"
                  fill="#4F46E5"
                />
              </svg>
            </div>

            <p className="text-xs font-semibold text-slate-600 font-mono-num">
              유효시간 남음{' '}
              <span className="text-[#FF5A36]">
                {minutesLeft}:{secondsLeft}
              </span>
            </p>
            <p className="text-[11px] text-slate-400">
              직거래 현장에서 상대 학우에게 위 QR을 보여주어 재학생 본인 여부를
              상호 확인하세요.
            </p>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">계정 및 알림 설정</h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="min-w-[40px] min-h-[40px] rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 flex items-center justify-between">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  공강 매칭 및 채팅 알림
                </p>
                <p className="text-xs text-slate-500">실시간 거래 메시지 수신</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPushEnabled((v) => !v);
                  onNotify(
                    !pushEnabled
                      ? '실시간 캠퍼스 알림이 켜졌습니다.'
                      : '실시간 캠퍼스 알림이 꺼졌습니다.'
                  );
                }}
                className={`w-12 h-7 rounded-full p-1 transition-colors ${
                  pushEnabled ? 'bg-[#4F46E5]' : 'bg-slate-300'
                }`}
                aria-label="알림 토글"
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    pushEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowSettingsModal(false);
                onLogout();
              }}
              className="w-full min-h-[48px] rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              재학생 인증 초기화 (온보딩으로 이동)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
