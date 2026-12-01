import { useState, useRef } from 'react';
import {
  ShieldCheck,
  Mail,
  ScanLine,
  Send,
  MapPin,
  ChevronRight,
  CheckCircle2,
  Camera,
  Upload,
  Lock,
  Sparkles,
  X,
} from 'lucide-react';
import type { UserProfile } from '../types/market';
import { SAFE_ZONES, DEFAULT_USER_PROFILE } from '../data/campusData';
import { CameraModal } from './CameraModal';

interface OnboardingScreenProps {
  onVerified: (profile: UserProfile) => void;
}

export function OnboardingScreen({ onVerified }: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'ocr'>('webmail');
  const [portalId, setPortalId] = useState('');
  const [codeSent, setCodeSent] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // OCR state
  const [ocrImage, setOcrImage] = useState<string | null>(null);
  const [ocrScanned, setOcrScanned] = useState(false);
  const [ocrName, setOcrName] = useState('김인하');
  const [ocrDept, setOcrDept] = useState('기계설계공학과 (3학년 전공심화)');
  const [ocrId, setOcrId] = useState('202208014');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [showZonesModal, setShowZonesModal] = useState(false);

  const ocrFileRef = useRef<HTMLInputElement | null>(null);

  const handleSendCode = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = portalId.trim();
    if (!trimmed || trimmed.length < 4) {
      setErrorMsg('인하공전 종합정보시스템 로그인 ID(학번 또는 영문 ID)를 입력해 주세요.');
      return;
    }
    setErrorMsg('');
    setCodeSent(true);
  };

  const handleCompleteWebmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyCode.trim().length !== 6) {
      setErrorMsg('이메일로 발송된 6자리 인증번호를 입력해 주세요.');
      return;
    }
    const cleanId = portalId.trim();
    const isNumeric = /^\d+$/.test(cleanId);
    onVerified({
      ...DEFAULT_USER_PROFILE,
      portalId: cleanId,
      name: isNumeric ? '김인하' : cleanId,
      studentNumberMasked: isNumeric
        ? `학번 ${cleanId.slice(0, 7)}***`
        : '학번 2024080***',
      verifiedMethod: 'webmail',
    });
  };

  const handleOcrPhoto = (dataUrl: string) => {
    setOcrImage(dataUrl);
    setOcrScanned(true);
    setErrorMsg('');
  };

  const handleOcrFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleOcrPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCompleteOcr = () => {
    onVerified({
      ...DEFAULT_USER_PROFILE,
      name: ocrName.trim() || '김인하',
      department: ocrDept.trim() || '기계설계공학과',
      portalId: ocrId.trim() || '202208014',
      studentNumberMasked: `학번 ${(ocrId.trim() || '202208014').slice(0, 7)}***`,
      verifiedMethod: 'ocr',
    });
  };

  return (
    <div className="min-h-screen bg-[#F6F7FB] flex flex-col justify-center py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* Left Hero & Campus Trust Column */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-gradient-to-br from-indigo-50 via-white to-violet-50 rounded-3xl p-6 sm:p-8 border border-indigo-100/80 shadow-sm">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 bg-indigo-100/70 px-3 py-1.5 rounded-lg mb-4">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>외부인 사기 0% · 재학생 100% 인증 캠퍼스</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight tracking-tight text-balance">
              오직 인하공전 학우만을 위한{' '}
              <span className="text-[#4F46E5]">캠퍼스 안심 중고 직거래</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
              안전한 거래를 위해 인하공업전문대학 포털 웹메일 또는 학생증으로 재학생
              인증을 완료해 주세요.
            </p>
          </div>

          {/* Real-time Campus Verification Proof */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 shrink-0" />
                <span className="text-sm font-bold text-slate-900">
                  실시간 캠퍼스 인증 현황
                </span>
              </div>
              <span className="text-xs font-semibold text-slate-500 font-mono-num">
                총 정원의 78.4%
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              현재{' '}
              <span className="font-semibold text-[#4F46E5]">
                항공운항과, 컴퓨터정보공학과, 기계공학과
              </span>{' '}
              등 <strong className="text-slate-900 font-mono-num">6,840명</strong>의
              학우가 직거래 인증을 완료했습니다.
            </p>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="flex items-center -space-x-2">
                <img
                  src="/src/assets/images/student_avatar_1796112748325.jpg"
                  alt="인증 학우 프로필"
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-white"
                />
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
                  항운
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
                  컴정
                </div>
                <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white font-mono-num">
                  +6.8k
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span className="font-mono-num">클린마켓 지수 99.8점</span>
              </div>
            </div>
          </div>

          {/* Official Safe Zone Trigger */}
          <button
            type="button"
            onClick={() => setShowZonesModal(true)}
            className="w-full bg-white hover:bg-indigo-50/40 rounded-2xl p-4 border border-slate-200/80 shadow-sm flex items-center justify-between gap-3 text-left transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">
                  인하공전 공식 안심거래존
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">
                  본관 1층 로비 · 학생회관 중앙마당 · 3호관 편의점 앞
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-5 sm:p-7 border border-slate-200/90 shadow-sm">
          {/* Segmented Tab */}
          <div className="grid grid-cols-2 gap-1.5 p-1.5 bg-indigo-50/80 rounded-2xl mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthTab('webmail');
                setErrorMsg('');
              }}
              className={`min-h-[48px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex flex-col items-center justify-center leading-tight ${
                authTab === 'webmail'
                  ? 'bg-[#4F46E5] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                <Mail className="w-3.5 h-3.5" />
                웹메일 인증
              </span>
              <span className="text-[11px] opacity-90 font-mono-num">(@itc.ac.kr)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthTab('ocr');
                setErrorMsg('');
              }}
              className={`min-h-[48px] px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 whitespace-nowrap ${
                authTab === 'ocr'
                  ? 'bg-[#4F46E5] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ScanLine className="w-4 h-4 shrink-0" />
              학생증 OCR 간편등록
            </button>
          </div>

          {authTab === 'webmail' ? (
            <form
              onSubmit={codeSent ? handleCompleteWebmail : handleSendCode}
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="portal-id"
                  className="block text-sm font-bold text-slate-900 mb-2"
                >
                  인하공업전문대학 포털 계정
                </label>
                <div className="flex items-center bg-slate-50 border border-slate-200 focus-within:border-[#4F46E5] focus-within:ring-2 focus-within:ring-indigo-100 rounded-2xl px-3.5 py-2.5 transition-all">
                  <input
                    id="portal-id"
                    type="text"
                    value={portalId}
                    onChange={(e) => setPortalId(e.target.value)}
                    placeholder="포털 아이디 입력 (예: 202408014)"
                    className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                  <span className="ml-2 px-2.5 py-1 rounded-lg bg-indigo-100/80 text-[#4F46E5] text-xs font-bold font-mono-num shrink-0">
                    @itc.ac.kr
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  * 종합정보시스템 로그인 ID를 입력하시면 학교 메일로 발송됩니다.
                </p>
              </div>

              {codeSent && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-indigo-800">
                      {portalId}@itc.ac.kr 로 6자리 인증번호가 발송되었습니다.
                    </span>
                    <button
                      type="button"
                      onClick={() => setVerifyCode('202601')}
                      className="text-xs font-bold text-[#4F46E5] hover:underline whitespace-nowrap shrink-0"
                    >
                      예시번호 입력
                    </button>
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ''))}
                    placeholder="인증번호 6자리 입력 (예: 202601)"
                    className="w-full h-12 px-4 rounded-xl bg-white border border-indigo-200 text-center text-base font-bold tracking-[0.35em] font-mono-num text-slate-900 focus:outline-none focus:border-[#4F46E5]"
                  />
                </div>
              )}

              {errorMsg && (
                <p className="text-xs font-medium text-rose-600 bg-rose-50 px-3 py-2 rounded-xl">
                  {errorMsg}
                </p>
              )}

              {!codeSent ? (
                <button
                  type="submit"
                  className="w-full min-h-[52px] rounded-2xl bg-[#FF5A36] hover:bg-[#eb4b27] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all"
                >
                  <Send className="w-4 h-4" />
                  인증번호 6자리 발송
                </button>
              ) : (
                <div className="space-y-2.5">
                  <button
                    type="submit"
                    className="w-full min-h-[52px] rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.99] transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    인증 완료하고 마켓 입장하기
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCodeSent(false);
                      setVerifyCode('');
                    }}
                    className="w-full min-h-[44px] text-xs font-medium text-slate-500 hover:text-slate-800"
                  >
                    포털 아이디 다시 입력하기
                  </button>
                </div>
              )}

              <div className="pt-2 flex items-start gap-2 text-xs text-slate-500 leading-relaxed">
                <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>
                  입력된 학사 정보는 암호화 처리되며, 인하공전 학과 및 학번 인증 배지
                  생성 목적 외 일체 보관되지 않습니다.
                </span>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <p className="text-sm font-bold text-slate-900">
                  모바일 학생증 또는 실물 학생증 스캔
                </p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  실시간 카메라로 학생증을 비추거나 이미지를 업로드하면 학과와 학번을
                  자동 인식합니다.
                </p>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsCameraOpen(true)}
                    className="min-h-[48px] px-3 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Camera className="w-4 h-4 shrink-0" />
                    카메라로 촬영
                  </button>
                  <button
                    type="button"
                    onClick={() => ocrFileRef.current?.click()}
                    className="min-h-[48px] px-3 py-2.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Upload className="w-4 h-4 shrink-0" />
                    이미지 업로드
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setOcrImage('/src/assets/images/student_avatar_1796112748325.jpg');
                    setOcrScanned(true);
                  }}
                  className="w-full min-h-[40px] rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#4F46E5] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  인하공전 모바일 학생증 예시 불러오기
                </button>

                <input
                  ref={ocrFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleOcrFileChange}
                  className="hidden"
                />
              </div>

              {ocrScanned && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3">
                  <div className="flex items-center gap-3">
                    {ocrImage && (
                      <img
                        src={ocrImage}
                        alt="인식된 학생증"
                        className="w-12 h-12 rounded-xl object-cover border border-indigo-200 shrink-0"
                      />
                    )}
                    <div>
                      <span className="text-[11px] font-bold text-emerald-700">
                        OCR 학사정보 인식 완료
                      </span>
                      <p className="text-sm font-bold text-slate-900">
                        인하공업전문대학 재학생 확인됨
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        인식된 성명
                      </label>
                      <input
                        type="text"
                        value={ocrName}
                        onChange={(e) => setOcrName(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        인식된 학번
                      </label>
                      <input
                        type="text"
                        value={ocrId}
                        onChange={(e) => setOcrId(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm font-mono-num text-slate-900"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                      소속 학과
                    </label>
                    <input
                      type="text"
                      value={ocrDept}
                      onChange={(e) => setOcrDept(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                disabled={!ocrScanned}
                onClick={handleCompleteOcr}
                className="w-full min-h-[52px] rounded-2xl bg-[#FF5A36] hover:bg-[#eb4b27] disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                {ocrScanned ? '학생증 인증 완료하고 시작하기' : '학생증을 먼저 스캔해 주세요'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Camera Modal for Student ID OCR */}
      <CameraModal
        isOpen={isCameraOpen}
        title="학생증 OCR 촬영"
        subtitle="모바일 학생증 또는 실물 학생증 앞면을 비춰 주세요."
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleOcrPhoto}
      />

      {/* Safe Zones Preview Modal */}
      {showZonesModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                인하공전 공식 안심거래존 안내
              </h3>
              <button
                type="button"
                onClick={() => setShowZonesModal(false)}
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
                  <div className="flex items-center justify-between gap-2">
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
