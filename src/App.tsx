import { useCallback, useEffect, useState } from 'react';
import {
  Home,
  LayoutGrid,
  Plus,
  MessageSquare,
  GraduationCap,
  Bell,
  Search,
  CheckCircle2,
} from 'lucide-react';
import type {
  Listing,
  ScreenType,
  UserProfile,
  ChatThread,
  ChatMessage,
} from './types/market';
import {
  FALLBACK_LISTINGS,
  fetchListings,
  subscribeToListings,
} from './lib/supabase';
import { INITIAL_CHAT_THREADS, DEFAULT_USER_PROFILE } from './data/campusData';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeMarketScreen } from './components/HomeMarketScreen';
import { ListingDetailsScreen } from './components/ListingDetailsScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { ChatScreen } from './components/ChatScreen';
import { ProfileScreen } from './components/ProfileScreen';

const STORAGE_PROFILE_KEY = 'inha_verified_profile_v1';

export default function App() {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_PROFILE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [screen, setScreen] = useState<ScreenType>(() =>
    userProfile ? 'home' : 'onboarding'
  );
  const [listings, setListings] = useState<Listing[]>(FALLBACK_LISTINGS);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(
    INITIAL_CHAT_THREADS
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_CHAT_THREADS[0].id
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMessage]);

  const loadListings = useCallback(async () => {
    const { listings: loaded } = await fetchListings();
    setListings((prev) => {
      // Preserve any locally created optimistic items if DB returned fallback only
      const localOnly = prev.filter((item) => item.id.startsWith('local-'));
      const loadedIds = new Set(loaded.map((l) => l.id));
      const merged = [
        ...localOnly.filter((l) => !loadedIds.has(l.id)),
        ...loaded,
      ];
      return merged;
    });
  }, []);

  useEffect(() => {
    loadListings();
    const unsubscribe = subscribeToListings(() => {
      loadListings();
    });
    return () => {
      unsubscribe();
    };
  }, [loadListings]);

  const handleVerified = (profile: UserProfile) => {
    setUserProfile(profile);
    try {
      window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota error
    }
    setScreen('home');
    showToast(`${profile.name}님, 인하공전 재학생 인증이 완료되었습니다!`);
  };

  const handleLogout = () => {
    window.localStorage.removeItem(STORAGE_PROFILE_KEY);
    setUserProfile(null);
    setScreen('onboarding');
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectListing = (listing: Listing) => {
    setSelectedListing(listing);
    setScreen('details');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenChatFromDetails = (
    listing: Listing,
    selectedZone: string,
    reserved?: boolean
  ) => {
    const existing = chatThreads.find((t) => t.listingId === listing.id);
    if (existing) {
      if (reserved) {
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === existing.id
              ? { ...t, status: '예약 대기중', campusZone: selectedZone }
              : t
          )
        );
      }
      setActiveThreadId(existing.id);
    } else {
      const newThread: ChatThread = {
        id: `thread-${Date.now()}`,
        listingId: listing.id,
        listingTitle: listing.title,
        listingPriceKrw: listing.price_krw,
        listingImageUrl: listing.image_url,
        sellerName: listing.seller_name,
        sellerDept: '인하공업전문대학 · 재학 인증됨',
        sellerManner: 4.4,
        status: reserved ? '예약 대기중' : '문의 진행중',
        campusZone: selectedZone || listing.campus_zone,
        messages: [
          {
            id: `msg-${Date.now()}`,
            sender: 'peer',
            text: `안녕하세요! '${listing.title}' 관심 있으신가요? ${
              selectedZone || listing.campus_zone
            }에서 직거래 가능합니다.`,
            timestamp: '방금',
          },
        ],
      };
      setChatThreads((prev) => [newThread, ...prev]);
      setActiveThreadId(newThread.id);
    }
    setScreen('chat');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSendMessage = (
    threadId: string,
    message: Omit<ChatMessage, 'id' | 'timestamp'>
  ) => {
    const now = new Date();
    const timeLabel = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const newMessage: ChatMessage = {
      ...message,
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: timeLabel,
    };

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, messages: [...t.messages, newMessage] } : t
      )
    );

    if (message.sender === 'me') {
      window.setTimeout(() => {
        const reply: ChatMessage = {
          id: `reply-${Date.now()}`,
          sender: 'peer',
          text: '네 확인했습니다! 공강 시간에 맞춰서 안심거래존에서 바로 뵐게요 :)',
          timestamp: timeLabel,
        };
        setChatThreads((prev) =>
          prev.map((t) =>
            t.id === threadId ? { ...t, messages: [...t.messages, reply] } : t
          )
        );
      }, 700);
    }
  };

  const handleBookQuickSlot = (
    threadId: string,
    timeLabel: string,
    zoneLabel: string
  ) => {
    const now = new Date();
    const msgTime = `${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes()
    ).padStart(2, '0')}`;

    const quickMsg: ChatMessage = {
      id: `quick-${Date.now()}`,
      sender: 'me',
      text: `${timeLabel} ${zoneLabel}에서 10분 공강 퀵 직거래 약속을 잡았습니다.`,
      timestamp: msgTime,
      read: true,
      quickSlot: {
        time: `${timeLabel} (10분 공강)`,
        location: zoneLabel,
      },
    };

    setChatThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              status: `${timeLabel} 약속 확정`,
              messages: [...t.messages, quickMsg],
            }
          : t
      )
    );
    showToast(`${timeLabel} ${zoneLabel} 퀵 약속이 확정되었습니다!`);
  };

  const handlePublished = (
    newListing: Listing,
    persistedToSupabase: boolean
  ) => {
    setListings((prev) => {
      const exists = prev.some((l) => l.id === newListing.id);
      if (exists) return prev;
      return [newListing, ...prev];
    });
    if (persistedToSupabase) {
      loadListings();
    }
    setScreen('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('새 매물이 캠퍼스 마켓에 즉시 등록되었습니다!');
  };

  const activeProfile = userProfile || DEFAULT_USER_PROFILE;

  if (screen === 'onboarding' || !userProfile) {
    return (
      <>
        <OnboardingScreen onVerified={handleVerified} />
        {toastMessage && (
          <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-semibold shadow-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        )}
      </>
    );
  }

  const showBottomTabBar = screen !== 'details' && screen !== 'enroll';

  return (
    <div className="min-h-screen bg-[#F6F7FB] text-slate-900 flex flex-col">
      {/* Top Navigation Bar (Desktop 3-zone contract + Mobile compact header) */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 flex items-center gap-2"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#4F46E5]" />
            인하공전 마켓
          </button>

          {/* Zone 2: Desktop concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4F46E5] ${
                screen === 'home' ? 'text-[#4F46E5]' : ''
              }`}
            >
              홈
            </button>
            <button
              type="button"
              onClick={() => setScreen('categories')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4F46E5] ${
                screen === 'categories' ? 'text-[#4F46E5]' : ''
              }`}
            >
              카테고리
            </button>
            <button
              type="button"
              onClick={() => setScreen('chat')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4F46E5] ${
                screen === 'chat' ? 'text-[#4F46E5]' : ''
              }`}
            >
              캠퍼스채팅 ({chatThreads.length})
            </button>
            <button
              type="button"
              onClick={() => setScreen('profile')}
              className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#4F46E5] ${
                screen === 'profile' ? 'text-[#4F46E5]' : ''
              }`}
            >
              내학점
            </button>
          </nav>

          {/* Zone 3: Desktop Primary Action / Mobile Utility Icons */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className="md:hidden min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100"
              aria-label="검색"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() =>
                showToast('오늘 등록된 전공서적 새 매물 알림을 확인했습니다.')
              }
              className="md:hidden relative min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-700 hover:bg-slate-100"
              aria-label="알림"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#FF5A36]" />
            </button>
            <button
              type="button"
              onClick={() => setScreen('profile')}
              className="md:hidden w-9 h-9 rounded-full overflow-hidden border border-slate-200 shrink-0"
              aria-label="내 캠퍼스 프로필"
            >
              <img
                src={activeProfile.avatarUrl}
                alt={activeProfile.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>

            <button
              type="button"
              onClick={() => setScreen('enroll')}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              <Plus className="w-4 h-4" />
              물품등록
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 ${
          showBottomTabBar ? 'pb-24 md:pb-10' : 'pb-8'
        }`}
      >
        {(screen === 'home' || screen === 'categories') && (
          <HomeMarketScreen
            listings={listings}
            likedIds={likedIds}
            mode={screen === 'categories' ? 'categories' : 'home'}
            onSelectListing={handleSelectListing}
            onToggleLike={handleToggleLike}
            onSwitchToHome={() => setScreen('home')}
          />
        )}

        {screen === 'details' && selectedListing && (
          <ListingDetailsScreen
            listing={selectedListing}
            userProfile={activeProfile}
            isLiked={likedIds.includes(selectedListing.id)}
            onBack={() => setScreen('home')}
            onToggleLike={handleToggleLike}
            onOpenChat={handleOpenChatFromDetails}
            onNotify={showToast}
          />
        )}

        {screen === 'enroll' && (
          <EnrollScreen
            userProfile={activeProfile}
            onCancel={() => setScreen('home')}
            onPublished={handlePublished}
            onNotify={showToast}
          />
        )}

        {screen === 'chat' && (
          <ChatScreen
            threads={chatThreads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onSendMessage={handleSendMessage}
            onBookQuickSlot={handleBookQuickSlot}
            onBack={() => setScreen('home')}
            onNotify={showToast}
          />
        )}

        {screen === 'profile' && (
          <ProfileScreen
            userProfile={activeProfile}
            onLogout={handleLogout}
            onNotify={showToast}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      {showBottomTabBar && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 h-16 px-2 grid grid-cols-5 items-center"
          aria-label="하단 주 메뉴"
        >
          <button
            type="button"
            onClick={() => setScreen('home')}
            className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
              screen === 'home' ? 'text-[#4F46E5]' : 'text-slate-500'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold">홈</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('categories')}
            className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
              screen === 'categories' ? 'text-[#4F46E5]' : 'text-slate-500'
            }`}
          >
            <LayoutGrid className="w-5 h-5" />
            <span className="text-[10px] font-semibold">카테고리</span>
          </button>

          {/* Center '+' Enroll Button */}
          <div className="flex flex-col items-center justify-center -mt-4">
            <button
              type="button"
              onClick={() => setScreen('enroll')}
              className="w-12 h-12 rounded-full bg-[#4F46E5] hover:bg-[#4338CA] text-white shadow-md shadow-indigo-500/30 flex items-center justify-center active:scale-95 transition-transform"
              aria-label="물품등록"
            >
              <Plus className="w-6 h-6" />
            </button>
            <span className="text-[10px] font-semibold text-slate-600 mt-0.5">
              물품등록
            </span>
          </div>

          <button
            type="button"
            onClick={() => setScreen('chat')}
            className={`relative flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
              screen === 'chat' ? 'text-[#4F46E5]' : 'text-slate-500'
            }`}
          >
            <div className="relative">
              <MessageSquare className="w-5 h-5" />
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#FF5A36] text-white text-[10px] font-bold font-mono-num flex items-center justify-center">
                {chatThreads.length}
              </span>
            </div>
            <span className="text-[10px] font-semibold">캠퍼스채팅</span>
          </button>

          <button
            type="button"
            onClick={() => setScreen('profile')}
            className={`flex flex-col items-center justify-center gap-0.5 h-full transition-colors ${
              screen === 'profile' ? 'text-[#4F46E5]' : 'text-slate-500'
            }`}
          >
            <GraduationCap className="w-5 h-5" />
            <span className="text-[10px] font-semibold">내학점</span>
          </button>
        </nav>
      )}

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-semibold shadow-lg flex items-center gap-2 whitespace-nowrap max-w-[92vw] truncate"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
