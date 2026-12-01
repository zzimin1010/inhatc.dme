import { useRef, useState } from 'react';
import {
  ArrowLeft,
  Phone,
  MoreVertical,
  Lightbulb,
  Calendar,
  Zap,
  Plus,
  Send,
  Camera,
  ImagePlus,
  MapPin,
  BadgeCheck,
  CheckCheck,
  X,
} from 'lucide-react';
import type { ChatThread, ChatMessage } from '../types/market';
import { formatKrw } from '../data/campusData';
import { ImageWithFallback } from './ImageWithFallback';
import { CameraModal } from './CameraModal';

interface ChatScreenProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onSendMessage: (
    threadId: string,
    message: Omit<ChatMessage, 'id' | 'timestamp'>
  ) => void;
  onBookQuickSlot: (threadId: string, timeLabel: string, zoneLabel: string) => void;
  onBack: () => void;
  onNotify: (msg: string) => void;
}

export function ChatScreen({
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onBookQuickSlot,
  onBack,
  onNotify,
}: ChatScreenProps) {
  const [inputText, setInputText] = useState('');
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [mobileShowList, setMobileShowList] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0];

  if (!activeThread) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;
    onSendMessage(activeThread.id, {
      sender: 'me',
      text: trimmed,
      read: true,
    });
    setInputText('');
  };

  const handleImageFile = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSendMessage(activeThread.id, {
          sender: 'me',
          text: '물품 사진을 전송했습니다.',
          imageUrl: reader.result,
          read: true,
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendSafeSpot = () => {
    onSendMessage(activeThread.id, {
      sender: 'me',
      text: `안심 거래 장소 제안: ${activeThread.campusZone || '학생회관 1층 로비'} (CCTV 안심존)`,
      read: true,
    });
    setShowAttachMenu(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start pb-4">
      {/* Thread List (Desktop Sidebar + Optional Mobile Drawer) */}
      <aside
        className={`lg:col-span-4 bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden ${
          mobileShowList ? 'block' : 'hidden lg:block'
        }`}
      >
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">
            캠퍼스 채팅 목록 ({threads.length})
          </h2>
          {mobileShowList && (
            <button
              type="button"
              onClick={() => setMobileShowList(false)}
              className="lg:hidden min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <div className="divide-y divide-slate-100">
          {threads.map((thread) => {
            const selected = thread.id === activeThread.id;
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  onSelectThread(thread.id);
                  setMobileShowList(false);
                }}
                className={`w-full text-left p-4 flex items-center gap-3 transition-colors ${
                  selected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                  <ImageWithFallback
                    src={thread.listingImageUrl}
                    alt={thread.listingTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 truncate">
                      {thread.sellerName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#4F46E5] whitespace-nowrap">
                      {thread.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {lastMsg?.text || thread.listingTitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Active Conversation Panel */}
      <section
        className={`lg:col-span-8 bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col ${
          mobileShowList ? 'hidden lg:flex' : 'flex'
        }`}
      >
        {/* Chat Top Header */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="min-w-[40px] min-h-[40px] rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-700"
              aria-label="뒤로 가기"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-slate-900">캠퍼스 채팅</h1>
          </div>

          <button
            type="button"
            onClick={() => setMobileShowList(true)}
            className="lg:hidden min-h-[38px] px-3 rounded-xl bg-slate-100 text-xs font-semibold text-slate-700"
          >
            대화목록 ({threads.length})
          </button>
        </div>

        {/* Seller Info Card */}
        <div className="px-4 py-3.5 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src="/src/assets/images/student_avatar_1796112748325.jpg"
                alt={activeThread.sellerName}
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-cover border border-slate-200"
              />
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-emerald-600 text-white flex items-center justify-center ring-2 ring-white">
                <BadgeCheck className="w-3 h-3" />
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900 truncate">
                  {activeThread.sellerName}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-bold font-mono-num whitespace-nowrap">
                  매너학점 {activeThread.sellerManner.toFixed(1)}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate mt-0.5">
                {activeThread.sellerDept}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onNotify('안심번호 통화 연결은 거래 확정 후 활성화됩니다.')
              }
              className="min-w-[40px] min-h-[40px] rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              aria-label="안심 통화"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() =>
                onNotify('노쇼 신고 및 매너학점 평가는 거래 완료 후 가능합니다.')
              }
              className="min-w-[40px] min-h-[40px] rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-50"
              aria-label="채팅 옵션"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Listing Summary Bar */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
              <ImageWithFallback
                src={activeThread.listingImageUrl}
                alt={activeThread.listingTitle}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold text-slate-800 truncate">
                {activeThread.listingTitle}
              </p>
              <p className="text-sm sm:text-base font-extrabold text-slate-900 font-mono-num mt-0.5">
                {formatKrw(activeThread.listingPriceKrw)}
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
              activeThread.status.includes('확정')
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-orange-50 text-[#FF5A36]'
            }`}
          >
            {activeThread.status}
          </span>
        </div>

        {/* Chat Body */}
        <div className="p-4 sm:p-5 space-y-4 bg-[#F8F9FC] min-h-[380px] max-h-[540px] overflow-y-auto">
          {/* Campus Tip Card */}
          <div className="rounded-2xl bg-indigo-50/90 border border-indigo-100 p-3.5 flex items-start gap-2.5 text-xs text-indigo-950 leading-relaxed">
            <Lightbulb className="w-4 h-4 text-[#4F46E5] shrink-0 mt-0.5" />
            <span>
              학우들의 <strong>91%</strong>가 수업 전후 10분 공강을 활용해 캠퍼스
              안심 스팟에서 거래를 완료합니다. 아래에서 겹치는 공강 시간을
              선택해보세요!
            </span>
          </div>

          <div className="text-center">
            <span className="inline-block px-3 py-1 rounded-lg bg-slate-200/70 text-[11px] font-medium text-slate-600">
              오늘 · 화요일
            </span>
          </div>

          {/* Messages */}
          {activeThread.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div
                  key={msg.id}
                  className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-center text-xs font-semibold text-emerald-900"
                >
                  {msg.text}
                </div>
              );
            }

            const isMe = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${
                  isMe ? 'justify-end' : 'justify-start'
                }`}
              >
                {isMe && (
                  <div className="text-right text-[10px] text-slate-400 font-mono-num leading-tight shrink-0">
                    {msg.read && (
                      <span className="text-[#4F46E5] font-semibold block">
                        읽음
                      </span>
                    )}
                    <span>{msg.timestamp}</span>
                  </div>
                )}

                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-2xs ${
                    isMe
                      ? 'bg-[#4F46E5] text-white rounded-br-md'
                      : 'bg-white text-slate-800 border border-slate-200/80 rounded-bl-md'
                  }`}
                >
                  {msg.imageUrl && (
                    <img
                      src={msg.imageUrl}
                      alt="첨부 이미지"
                      className="rounded-xl mb-2 max-h-48 object-cover"
                    />
                  )}
                  <p>{msg.text}</p>
                  {msg.quickSlot && (
                    <div className="mt-2 pt-2 border-t border-white/20 text-xs flex items-center gap-1.5 font-semibold">
                      <CheckCheck className="w-4 h-4" />
                      <span>
                        {msg.quickSlot.time} · {msg.quickSlot.location}
                      </span>
                    </div>
                  )}
                </div>

                {!isMe && (
                  <span className="text-[10px] text-slate-400 font-mono-num shrink-0">
                    {msg.timestamp}
                  </span>
                )}
              </div>
            );
          })}

          {/* Gonggang (Free Period) Auto Matching Card */}
          <div className="bg-white rounded-3xl p-4 sm:p-5 border border-indigo-100 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Calendar className="w-4 h-4 text-[#4F46E5]" />
                <span>공강 시간 자동 매칭</span>
              </div>
              <span className="text-[11px] font-bold text-[#4F46E5] bg-indigo-50 px-2.5 py-1 rounded-lg">
                ★ 추천
              </span>
            </div>

            <div className="bg-slate-50 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono-num">
                <span className="text-slate-400">12:30</span>
                <span className="font-bold text-[#4F46E5]">13:00 ~ 13:30</span>
                <span className="text-slate-400">14:00</span>
              </div>
              <div className="h-2.5 rounded-full bg-indigo-100 overflow-hidden flex">
                <div className="w-1/4" />
                <div className="w-2/4 rounded-full bg-[#4F46E5]" />
                <div className="w-1/4" />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#4F46E5]">
                  화요일 13:00~13:30 (상호 공강 시간)
                </span>
                <span className="font-bold text-emerald-700">도보 3분</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onBookQuickSlot(
                  activeThread.id,
                  '13:10',
                  activeThread.campusZone || '학생회관 1층 로비'
                )
              }
              className="w-full min-h-[48px] rounded-2xl bg-[#FF5A36] hover:bg-[#eb4b27] active:scale-[0.99] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xs transition-all"
            >
              <Zap className="w-4 h-4 fill-current" />
              13:10 {activeThread.campusZone || '학생회관 로비'} 10분 퀵 약속 잡기
            </button>
          </div>
        </div>

        {/* Attachment Menu Drawer */}
        {showAttachMenu && (
          <div className="px-4 py-3 bg-indigo-50/70 border-t border-indigo-100 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(false);
                setIsCameraOpen(true);
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5 hover:border-[#4F46E5]"
            >
              <Camera className="w-4 h-4 text-[#4F46E5]" />
              카메라 촬영
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(false);
                fileInputRef.current?.click();
              }}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5 hover:border-[#4F46E5]"
            >
              <ImagePlus className="w-4 h-4 text-[#4F46E5]" />
              사진 앨범
            </button>
            <button
              type="button"
              onClick={handleSendSafeSpot}
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 flex items-center gap-1.5 hover:border-[#4F46E5]"
            >
              <MapPin className="w-4 h-4 text-emerald-600" />
              안심거래존 공유
            </button>
          </div>
        )}

        {/* Message Input Bar */}
        <form
          onSubmit={handleSend}
          className="p-3 sm:p-4 border-t border-slate-100 bg-white flex items-center gap-2"
        >
          <button
            type="button"
            onClick={() => setShowAttachMenu((v) => !v)}
            className={`min-w-[44px] h-11 rounded-2xl flex items-center justify-center transition-colors shrink-0 ${
              showAttachMenu
                ? 'bg-[#4F46E5] text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
            aria-label="사진 또는 장소 첨부"
          >
            <Plus className="w-5 h-5" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="메시지를 입력하세요..."
            className="flex-1 min-w-0 h-11 px-4 rounded-2xl bg-slate-100/80 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="min-w-[44px] h-11 px-3.5 rounded-2xl bg-[#4F46E5] hover:bg-[#4338CA] disabled:bg-slate-200 disabled:text-slate-400 text-white flex items-center justify-center transition-colors shrink-0"
            aria-label="메시지 전송"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            handleImageFile(e.target.files);
            e.target.value = '';
          }}
          className="hidden"
        />
      </section>

      <CameraModal
        isOpen={isCameraOpen}
        title="채팅 사진 촬영"
        subtitle="상대 학우에게 보낼 물품 상태 사진을 촬영하세요."
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => {
          onSendMessage(activeThread.id, {
            sender: 'me',
            text: '방금 촬영한 물품 사진입니다.',
            imageUrl: dataUrl,
            read: true,
          });
        }}
      />
    </div>
  );
}
