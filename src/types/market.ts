export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string;
  created_at: string;
}

export type ScreenType =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'details'
  | 'enroll'
  | 'chat'
  | 'profile';

export interface UserProfile {
  name: string;
  portalId: string;
  department: string;
  studentYear: string;
  studentNumberMasked: string;
  verifiedMethod: 'webmail' | 'ocr';
  mannerScore: number;
  avatarUrl: string;
}

export interface SafeZone {
  id: string;
  name: string;
  description: string;
  badge: string;
  buildingCode: string;
  walkMinutes: number;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'peer' | 'system';
  text: string;
  imageUrl?: string;
  timestamp: string;
  read?: boolean;
  quickSlot?: {
    time: string;
    location: string;
  };
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPriceKrw: number;
  listingImageUrl: string;
  sellerName: string;
  sellerDept: string;
  sellerManner: number;
  status: string;
  campusZone: string;
  messages: ChatMessage[];
}
