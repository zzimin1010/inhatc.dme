import { createClient } from '@supabase/supabase-js';
import type { Listing } from '../types/market';

const SUPABASE_URL = 'https://hahqhfbienetlpleybgy.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_d2zwzS1OPL9sjnLDn8rduA_XCepEas1';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export const FALLBACK_LISTINGS: Listing[] = [
  {
    id: 'inha-sample-1',
    title: '기계설계공학과 기계요소설계 4판 (필기 A급, 족보 포함)',
    price_krw: 18000,
    category: '전공서적·족보',
    seller_name: '기계과 22학번',
    campus_zone: '도서관 앞 직거래',
    urgency_badge: '3명 조회중',
    image_url: '/src/assets/images/textbook_mechanical_1796112746303.jpg',
    created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
  },
  {
    id: 'inha-sample-2',
    title: '컴퓨터정보공학과 아두이노 코딩 실습 풀키트 (센서 누락 없음)',
    price_krw: 25000,
    category: '실습 기자재/노트북',
    seller_name: '컴정 23학번',
    campus_zone: '7호관 로비 직거래',
    urgency_badge: '공강 10분 거래',
    image_url: '/src/assets/images/arduino_kit_1796112746661.jpg',
    created_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
  },
  {
    id: 'inha-sample-3',
    title: '원룸 퇴실 급처! 미니 밥솥 + 온수매트 일괄',
    price_krw: 32000,
    category: '자취용품/원룸',
    seller_name: '항공운항과 21학번',
    campus_zone: '인하 후문 3분 거리',
    urgency_badge: '급처 특가',
    image_url: '/src/assets/images/studio_ricecooker_1796112746632.jpg',
    created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'inha-sample-4',
    title: '컴퓨터정보공과 자바 프로그래밍 교재 + 과제 꿀팁 정리본 증정',
    price_krw: 15000,
    category: '전공서적·족보',
    seller_name: '인하보라돌이',
    campus_zone: '도서관 1층 로비 벤치 앞',
    urgency_badge: '재학생 인증 매물',
    image_url: '/src/assets/images/java_textbook_1796112748153.jpg',
    created_at: new Date(Date.now() - 24 * 60 * 1000).toISOString(),
  },
];

const SELECT_COLUMNS =
  'id, title, price_krw, category, seller_name, campus_zone, urgency_badge, image_url, created_at';

export async function fetchListings(): Promise<{
  listings: Listing[];
  fromSupabase: boolean;
}> {
  try {
    const { data, error } = await supabase
      .from('listings')
      .select(SELECT_COLUMNS)
      .order('created_at', { ascending: false });

    if (error) {
      return { listings: FALLBACK_LISTINGS, fromSupabase: false };
    }

    if (!data || data.length === 0) {
      return { listings: FALLBACK_LISTINGS, fromSupabase: true };
    }

    const normalized: Listing[] = data.map((row) => ({
      id: String(row.id),
      title: String(row.title ?? ''),
      price_krw: Number(row.price_krw ?? 0),
      category: String(row.category ?? '전공서적·족보'),
      seller_name: String(row.seller_name ?? '인하학우'),
      campus_zone: String(row.campus_zone ?? '학생회관 1층 로비'),
      urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
      image_url: String(
        row.image_url || '/src/assets/images/textbook_mechanical_1796112746303.jpg'
      ),
      created_at: String(row.created_at ?? new Date().toISOString()),
    }));

    return { listings: normalized, fromSupabase: true };
  } catch {
    return { listings: FALLBACK_LISTINGS, fromSupabase: false };
  }
}

export interface NewListingInput {
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  campus_zone: string;
  urgency_badge: string | null;
  image_url: string;
}

function dataUrlToBlob(dataUrl: string): Blob | null {
  try {
    const parts = dataUrl.split(',');
    if (parts.length !== 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  } catch {
    return null;
  }
}

export async function uploadListingImage(imageSource: string): Promise<string> {
  if (!imageSource) {
    return '/src/assets/images/textbook_mechanical_1796112746303.jpg';
  }
  if (!imageSource.startsWith('data:')) {
    return imageSource;
  }

  try {
    const blob = dataUrlToBlob(imageSource);
    if (!blob) return imageSource;

    const ext = blob.type.includes('png') ? 'png' : 'jpg';
    const fileName = `inha_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from('listing-images')
      .upload(fileName, blob, {
        contentType: blob.type,
        upsert: false,
      });

    if (error) {
      return imageSource;
    }

    const { data: publicUrlData } = supabase.storage
      .from('listing-images')
      .getPublicUrl(fileName);

    return publicUrlData?.publicUrl || imageSource;
  } catch {
    return imageSource;
  }
}

export async function insertListing(input: NewListingInput): Promise<{
  listing: Listing;
  persistedToSupabase: boolean;
}> {
  const uploadedUrl = await uploadListingImage(input.image_url);
  const nowIso = new Date().toISOString();

  const rowPayload = {
    title: input.title,
    price_krw: input.price_krw,
    category: input.category,
    seller_name: input.seller_name,
    campus_zone: input.campus_zone,
    urgency_badge: input.urgency_badge,
    image_url: uploadedUrl,
    created_at: nowIso,
  };

  try {
    const { data, error } = await supabase
      .from('listings')
      .insert([rowPayload])
      .select(SELECT_COLUMNS)
      .single();

    if (error || !data) {
      return {
        listing: {
          id: `local-${Date.now()}`,
          ...rowPayload,
        },
        persistedToSupabase: false,
      };
    }

    return {
      listing: {
        id: String(data.id),
        title: String(data.title),
        price_krw: Number(data.price_krw),
        category: String(data.category),
        seller_name: String(data.seller_name),
        campus_zone: String(data.campus_zone),
        urgency_badge: data.urgency_badge ? String(data.urgency_badge) : null,
        image_url: String(data.image_url || uploadedUrl),
        created_at: String(data.created_at || nowIso),
      },
      persistedToSupabase: true,
    };
  } catch {
    return {
      listing: {
        id: `local-${Date.now()}`,
        ...rowPayload,
      },
      persistedToSupabase: false,
    };
  }
}

export function subscribeToListings(onChange: () => void): () => void {
  const channel = supabase
    .channel('public:listings')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'listings' },
      () => {
        onChange();
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
