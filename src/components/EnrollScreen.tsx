import { useRef, useState } from 'react';
import {
  Camera,
  ImagePlus,
  QrCode,
  X,
  Check,
  Lightbulb,
  Loader2,
  BookOpen,
} from 'lucide-react';
import type { Listing, UserProfile } from '../types/market';
import {
  CATEGORIES,
  DEPARTMENT_TAGS,
  ENROLL_SAFE_LOCATIONS,
  ISBN_BOOK_PRESETS,
} from '../data/campusData';
import { insertListing } from '../lib/supabase';
import { CameraModal } from './CameraModal';

interface EnrollScreenProps {
  userProfile: UserProfile;
  onCancel: () => void;
  onPublished: (newListing: Listing, persistedToSupabase: boolean) => void;
  onNotify: (msg: string) => void;
}

const URGENCY_OPTIONS = [
  '없음',
  '3명 조회중',
  '공강 10분 거래',
  '급처 특가',
  'A+ 필기포함',
];

const ENROLL_CATEGORIES = CATEGORIES.filter((c) => c !== '전체');

export function EnrollScreen({
  userProfile,
  onCancel,
  onPublished,
  onNotify,
}: EnrollScreenProps) {
  const savedDraftRaw =
    typeof window !== 'undefined'
      ? window.localStorage.getItem('inha_enroll_draft')
      : null;
  const savedDraft = savedDraftRaw ? JSON.parse(savedDraftRaw) : null;

  const [photos, setPhotos] = useState<string[]>(
    savedDraft?.photos || [
      '/src/assets/images/textbook_mechanical_1796112746303.jpg',
    ]
  );
  const [primaryIdx, setPrimaryIdx] = useState<number>(0);

  const [title, setTitle] = useState<string>(savedDraft?.title || '');
  const [category, setCategory] = useState<string>(
    savedDraft?.category || ENROLL_CATEGORIES[1]
  );
  const [selectedDepts, setSelectedDepts] = useState<string[]>(
    savedDraft?.selectedDepts || ['#항공운항과']
  );
  const [priceInput, setPriceInput] = useState<string>(
    savedDraft?.priceInput || '20000'
  );
  const [urgencyBadge, setUrgencyBadge] = useState<string>(
    savedDraft?.urgencyBadge || '공강 10분 거래'
  );
  const [selectedZones, setSelectedZones] = useState<string[]>(
    savedDraft?.selectedZones || [
      ENROLL_SAFE_LOCATIONS[0],
      ENROLL_SAFE_LOCATIONS[1],
      ENROLL_SAFE_LOCATIONS[3],
    ]
  );

  const [recommendedRange, setRecommendedRange] = useState(
    '₩18,000~₩22,000'
  );
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isIsbnModalOpen, setIsIsbnModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const appendDataUrls = (newUrls: string[]) => {
    setPhotos((prev) => {
      const merged = [...prev, ...newUrls].slice(0, 10);
      return merged;
    });
  };

  const handleGalleryUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, 10 - photos.length);
    if (remaining === 0) {
      onNotify('사진은 최대 10장까지 첨부할 수 있습니다.');
      return;
    }

    const selectedFiles = Array.from(files).slice(0, remaining);
    selectedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          appendDataUrls([reader.result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePhoto = (idx: number) => {
    setPhotos((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (primaryIdx >= next.length) {
        setPrimaryIdx(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const toggleDept = (tag: string) => {
    setSelectedDepts((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) =>
      prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone]
    );
  };

  const handleApplyIsbnPreset = (preset: (typeof ISBN_BOOK_PRESETS)[number]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setPriceInput(String(preset.price_krw));
    setSelectedDepts(preset.departments);
    setUrgencyBadge(preset.urgency_badge);
    setRecommendedRange(preset.recommendedRange);
    setIsIsbnModalOpen(false);
    onNotify(`ISBN(${preset.isbn}) 전공교재 정보가 자동 입력되었습니다!`);
  };

  const handleSaveDraft = () => {
    window.localStorage.setItem(
      'inha_enroll_draft',
      JSON.stringify({
        photos,
        title,
        category,
        selectedDepts,
        priceInput,
        urgencyBadge,
        selectedZones,
      })
    );
    onNotify('작성 중인 물품 정보가 임시저장되었습니다.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setErrorMsg('물품 제목을 입력해 주세요.');
      return;
    }
    const parsedPrice = Number(priceInput.replace(/\D/g, ''));
    if (!parsedPrice || parsedPrice < 100) {
      setErrorMsg('올바른 판매 가격(원)을 입력해 주세요.');
      return;
    }
    if (selectedZones.length === 0) {
      setErrorMsg('최소 1개 이상의 캠퍼스 안전거래 장소를 선택해 주세요.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    const primaryImage =
      photos[primaryIdx] ||
      photos[0] ||
      '/src/assets/images/textbook_mechanical_1796112746303.jpg';

    const sellerDeptShort = userProfile.department.split(' ')[0];
    const sellerDisplay = `${sellerDeptShort} ${userProfile.studentYear}`;
    const campusZoneText =
      selectedZones.length > 1
        ? `${selectedZones[0]} 외 ${selectedZones.length - 1}곳`
        : selectedZones[0];

    const { listing, persistedToSupabase } = await insertListing({
      title: title.trim(),
      price_krw: parsedPrice,
      category,
      seller_name: sellerDisplay,
      campus_zone: campusZoneText,
      urgency_badge: urgencyBadge === '없음' ? null : urgencyBadge,
      image_url: primaryImage,
    });

    window.localStorage.removeItem('inha_enroll_draft');
    setIsSubmitting(false);
    onPublished(listing, persistedToSupabase);
  };

  return (
    <div className="max-w-3xl mx-auto pb-8">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-3 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          닫기
        </button>
        <h1 className="text-lg font-bold text-slate-900">물품 등록하기</h1>
        <button
          type="button"
          onClick={handleSaveDraft}
          className="min-h-[44px] px-3 text-sm font-bold text-[#4F46E5] hover:text-[#4338CA]"
        >
          임시저장
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Photo + Real-Time Camera + Barcode Scan Section */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
            {/* Camera Capture Button */}
            <button
              type="button"
              onClick={() => setIsCameraOpen(true)}
              className="sm:col-span-4 min-h-[76px] rounded-2xl bg-indigo-50/90 hover:bg-indigo-100 border border-indigo-200/80 text-[#4F46E5] flex flex-col items-center justify-center gap-1.5 px-3 py-3 transition-colors"
            >
              <Camera className="w-5 h-5" />
              <span className="text-xs font-bold">
                실시간 카메라 촬영 ({photos.length}/10)
              </span>
            </button>

            {/* Gallery Multi-upload Button */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="sm:col-span-4 min-h-[76px] rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 flex flex-col items-center justify-center gap-1.5 px-3 py-3 transition-colors"
            >
              <ImagePlus className="w-5 h-5" />
              <span className="text-xs font-bold">갤러리 사진 추가</span>
            </button>

            {/* ISBN Barcode Scan Button */}
            <button
              type="button"
              onClick={() => setIsIsbnModalOpen(true)}
              className="sm:col-span-4 min-h-[76px] rounded-2xl bg-[#FF5A36] hover:bg-[#eb4b27] text-white flex flex-col items-center justify-center gap-1 px-3 py-3 shadow-xs transition-colors"
            >
              <span className="flex items-center gap-1.5 text-sm font-bold">
                <QrCode className="w-4 h-4" />
                바코드 스캔
              </span>
              <span className="text-[11px] text-orange-100">
                자동 ISBN 교재 인식
              </span>
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              handleGalleryUpload(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          {/* Photo Thumbnail Strip */}
          {photos.length > 0 && (
            <div>
              <p className="text-xs text-slate-500 mb-2">
                사진을 탭하면 대표 이미지로 지정됩니다. (최대 10장)
              </p>
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {photos.map((src, idx) => {
                  const isMain = idx === primaryIdx;
                  return (
                    <div
                      key={`${idx}-${src.slice(0, 24)}`}
                      className={`relative w-24 h-24 rounded-2xl overflow-hidden shrink-0 border-2 transition-all ${
                        isMain ? 'border-[#4F46E5]' : 'border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setPrimaryIdx(idx)}
                        className="w-full h-full block"
                        aria-label={`사진 ${idx + 1} 대표 이미지 선택`}
                      >
                        <img
                          src={src}
                          alt={`첨부 사진 ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                      {isMain && (
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-md bg-[#4F46E5] text-white text-[10px] font-bold">
                          대표
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900"
                        aria-label="사진 삭제"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Title */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
          <label
            htmlFor="enroll-title"
            className="block text-xs font-bold text-slate-500 mb-1.5"
          >
            글 제목
          </label>
          <input
            id="enroll-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="글 제목 (예: 항공과 실습 유니폼 세트, 회로이론 교재)"
            className="w-full text-sm sm:text-base font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
        </div>

        {/* Category & Urgency Badge */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <label
              htmlFor="enroll-category"
              className="block text-xs font-bold text-slate-500 mb-1.5"
            >
              카테고리
            </label>
            <select
              id="enroll-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full h-10 rounded-xl bg-slate-50 border border-slate-200 px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#4F46E5]"
            >
              {ENROLL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <label
              htmlFor="enroll-urgency"
              className="block text-xs font-bold text-slate-500 mb-1.5"
            >
              긴급 / 추천 배지
            </label>
            <select
              id="enroll-urgency"
              value={urgencyBadge}
              onChange={(e) => setUrgencyBadge(e.target.value)}
              className="w-full h-10 rounded-xl bg-slate-50 border border-slate-200 px-3 text-sm font-semibold text-slate-800 focus:outline-none focus:border-[#4F46E5]"
            >
              {URGENCY_OPTIONS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Department Tags */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
          <p className="text-sm font-bold text-slate-900">관련 학과 태그</p>
          <div className="flex flex-wrap gap-2">
            {DEPARTMENT_TAGS.map((tag) => {
              const active = selectedDepts.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleDept(tag)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-indigo-100 text-[#4F46E5] border border-indigo-300'
                      : 'bg-slate-100 text-slate-600 border border-transparent hover:bg-slate-200'
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {/* Price Input + Recommended Price */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="enroll-price"
              className="text-sm font-bold text-slate-900 whitespace-nowrap"
            >
              ₩ 판매 가격 입력
            </label>
            <div className="flex items-center bg-slate-50 border border-slate-200 focus-within:border-[#4F46E5] rounded-xl px-3.5 h-11 w-48 sm:w-56">
              <span className="text-base font-bold text-slate-700 mr-1">₩</span>
              <input
                id="enroll-price"
                type="text"
                inputMode="numeric"
                value={
                  priceInput
                    ? Number(priceInput.replace(/\D/g, '')).toLocaleString('ko-KR')
                    : ''
                }
                onChange={(e) =>
                  setPriceInput(e.target.value.replace(/\D/g, ''))
                }
                placeholder="20,000"
                className="w-full bg-transparent text-right text-base sm:text-lg font-extrabold font-mono-num text-slate-900 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-2.5 text-xs text-indigo-900 leading-relaxed">
            <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong>선배 권장 시세:</strong> 지난 학기 해당 분야 매물은 평균{' '}
              <strong className="font-mono-num">{recommendedRange}</strong>에 3일
              내 거래되었습니다.
            </span>
          </div>
        </div>

        {/* Preferred Safe Locations */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
          <p className="text-sm font-bold text-slate-900">
            선호하는 캠퍼스 안전거래 장소 (복수 선택)
          </p>
          <div className="space-y-2">
            {ENROLL_SAFE_LOCATIONS.map((zone) => {
              const checked = selectedZones.includes(zone);
              return (
                <button
                  key={zone}
                  type="button"
                  onClick={() => toggleZone(zone)}
                  className={`w-full min-h-[48px] px-4 py-2.5 rounded-2xl border flex items-center gap-3 text-left transition-colors ${
                    checked
                      ? 'bg-indigo-50/60 border-indigo-200 text-slate-900'
                      : 'bg-slate-50 border-slate-200/70 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-white border border-slate-300'
                    }`}
                  >
                    {checked && <Check className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-sm font-semibold">{zone}</span>
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg && (
          <p className="text-sm font-medium text-rose-600 bg-rose-50 px-4 py-3 rounded-2xl border border-rose-200">
            {errorMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full min-h-[56px] rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:opacity-60 text-white font-bold text-base flex items-center justify-center gap-2 shadow-sm transition-colors"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Supabase에 매물 등록 중...
            </>
          ) : (
            '등록 완료하고 학우들에게 공유하기'
          )}
        </button>
      </form>

      {/* Real-time Camera Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        title="물품 사진 촬영"
        subtitle="실시간 카메라로 찍은 사진이 즉시 매물 사진으로 첨부됩니다."
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => appendDataUrls([dataUrl])}
        onFallbackUpload={handleGalleryUpload}
      />

      {/* ISBN Barcode Scanner Modal */}
      {isIsbnModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  ISBN 전공교재 자동 인식
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  인식된 교재 또는 스캔할 샘플 교재를 선택하세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsIsbnModalOpen(false)}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {ISBN_BOOK_PRESETS.map((book) => (
                <button
                  key={book.isbn}
                  type="button"
                  onClick={() => handleApplyIsbnPreset(book)}
                  className="w-full text-left p-4 rounded-2xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 transition-all space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono-num font-bold text-[#4F46E5] flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5" />
                      ISBN {book.isbn}
                    </span>
                    <span className="text-xs font-extrabold text-[#FF5A36] font-mono-num">
                      권장 ₩{book.price_krw.toLocaleString('ko-KR')}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {book.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
