import type { SafeZone, ChatThread, UserProfile } from '../types/market';

export const CAMPUS_REGIONS = [
  '인하공전 캠퍼스 및 원룸가',
  '인하대 후문 · 용현동 자취촌',
  '학익동 · 주안역 통학권',
];

export const CATEGORIES = [
  '전체',
  '전공서적·족보',
  '실습 기자재/노트북',
  '자취용품/원룸',
  '유니폼/실습복',
];

export const DEPARTMENT_TAGS = [
  '#항공운항과',
  '#컴퓨터정보공학과',
  '#기계설계공학과',
  '#실내건축과',
  '#전기전자공학과',
];

export const SAFE_ZONES: SafeZone[] = [
  {
    id: 'zone-library',
    name: '도서관 1층 로비 벤치 앞',
    description: '정문 접근 용이 · 상시 조명 및 보안요원 상주',
    badge: 'CCTV 안심존',
    buildingCode: '도서관 로비 1층',
    walkMinutes: 2,
  },
  {
    id: 'zone-bldg7',
    name: '7호관 1층 학생 휴게실 입구',
    description: '공학계열 강의동 인접 · 벤치 대기 가능',
    badge: 'CCTV 구역',
    buildingCode: '7호관(종합관) 1층',
    walkMinutes: 3,
  },
  {
    id: 'zone-student-hall',
    name: '학생회관 1층 로비',
    description: '무인프린터기 앞 · 학생 상주 구역',
    badge: 'CCTV 안심존',
    buildingCode: '학생회관 중앙로비',
    walkMinutes: 3,
  },
];

export const ENROLL_SAFE_LOCATIONS = [
  '도서관 앞 광장 벤치',
  '학생회관 1층 로비',
  '7호관(종합관) 앞',
  '학교 정문 / 후문 버스정류장',
];

export const ISBN_BOOK_PRESETS = [
  {
    isbn: '979-11-5664-582-1',
    title: '회로이론 8판 (인하공전 전자·기계 공통 교재, 필기 깔끔)',
    category: '전공서적·족보',
    price_krw: 20000,
    recommendedRange: '₩18,000~₩22,000',
    departments: ['#전기전자공학과', '#기계설계공학과'],
    urgency_badge: 'A+ 필기포함',
  },
  {
    isbn: '978-89-7050-941-2',
    title: '쉽게 배우는 자바 프로그래밍 + 중간고사 기출 족보 프린트',
    category: '전공서적·족보',
    price_krw: 16000,
    recommendedRange: '₩15,000~₩19,000',
    departments: ['#컴퓨터정보공학과'],
    urgency_badge: '3명 조회중',
  },
  {
    isbn: '979-11-8557-314-9',
    title: '기계요소설계 제4판 (연습문제 풀이집 포함)',
    category: '전공서적·족보',
    price_krw: 19000,
    recommendedRange: '₩17,000~₩21,000',
    departments: ['#기계설계공학과'],
    urgency_badge: '공강 10분 거래',
  },
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: '김인하',
  portalId: '202208014',
  department: '기계설계공학과 (3학년 전공심화)',
  studentYear: '22학번',
  studentNumberMasked: '학번 2022080***',
  verifiedMethod: 'webmail',
  mannerScore: 4.42,
  avatarUrl: '/src/assets/images/student_avatar_1796112748325.jpg',
};

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'thread-1',
    listingId: 'inha-sample-1',
    listingTitle: '기계설계공학과 기계요소설계 4판 (필기 A급, 족보 포함)',
    listingPriceKrw: 18000,
    listingImageUrl: '/src/assets/images/textbook_mechanical_1796112746303.jpg',
    sellerName: '기계과 22학번',
    sellerDept: '기계설계공학과 22학번 · 재학 인증됨',
    sellerManner: 4.5,
    status: '예약 대기중',
    campusZone: '학생회관 1층 로비',
    messages: [
      {
        id: 'm-1',
        sender: 'peer',
        text: '안녕하세요! 오늘 4교시 끝나고 직거래 가능하실까요?',
        timestamp: '12:40',
      },
      {
        id: 'm-2',
        sender: 'me',
        text: '네! 13시 10분에 학생회관 1층 무인프린터기 앞에서 봬요.',
        timestamp: '12:42',
        read: true,
      },
    ],
  },
  {
    id: 'thread-2',
    listingId: 'inha-sample-2',
    listingTitle: '컴퓨터정보공학과 아두이노 코딩 실습 풀키트',
    listingPriceKrw: 25000,
    listingImageUrl: '/src/assets/images/arduino_kit_1796112746661.jpg',
    sellerName: '컴정 23학번',
    sellerDept: '컴퓨터정보공학과 23학번 · 재학 인증됨',
    sellerManner: 4.4,
    status: '문의 진행중',
    campusZone: '7호관 로비 직거래',
    messages: [
      {
        id: 'm-201',
        sender: 'peer',
        text: '초음파 센서랑 점퍼선 전부 정상 작동 확인했습니다!',
        timestamp: '11:15',
      },
    ],
  },
  {
    id: 'thread-3',
    listingId: 'inha-sample-4',
    listingTitle: '컴퓨터정보공과 자바 프로그래밍 교재 + 과제 꿀팁 정리본 증정',
    listingPriceKrw: 15000,
    listingImageUrl: '/src/assets/images/java_textbook_1796112748153.jpg',
    sellerName: '인하보라돌이',
    sellerDept: '컴퓨터정보공학과 23학번 · 재학 인증됨',
    sellerManner: 4.35,
    status: '예약 가능',
    campusZone: '도서관 1층 로비 벤치 앞',
    messages: [
      {
        id: 'm-301',
        sender: 'peer',
        text: '오늘 점심시간에 도서관 1층 벤치에서 바로 전달해드릴 수 있어요.',
        timestamp: '어제',
      },
    ],
  },
];

export function formatKrw(amount: number): string {
  return `₩${Number(amount || 0).toLocaleString('ko-KR')}`;
}

export function formatRelativeTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '방금 전';
  const diffMin = Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000));
  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}시간 전`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}일 전`;
}
