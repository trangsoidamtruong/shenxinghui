export type LocalizedText = string | { vi: string; en: string; scn?: string };

export type ContactAppId =
  | 'public-account'
  | 'sns'
  | 'message'
  | 'video-call'
  | 'phone-call';

export interface ContactRouteItemMeta {
  id: string;
  title: LocalizedText;
}

export interface ContactRouteAppMeta {
  id: ContactAppId;
  name: string;
  disabled?: boolean;
  items: ContactRouteItemMeta[];
}

export function resolveLocalizedText(
  value: LocalizedText | undefined,
  lang: 'VI' | 'EN' | 'SCN'
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (lang === 'VI') return value.vi;
  if (lang === 'SCN') return value.scn ?? value.en;
  return value.en;
}

export const CONTACT_ROUTE_APPS: ContactRouteAppMeta[] = [
  {
    id: 'public-account',
    name: 'PUBLIC ACCOUNT',
    disabled: false,
    items: [
      {
        id: 'pub-01',
        title: {
          vi: 'Phiêu Lưu Trên Tầng Mây | Chuyến Thám Hiểm Kỳ Bí Kết Hợp Giữa Giấc Mộng Và Sáng Tạo Phóng Khoáng',
          en: 'Adventure Above Clouds ┃ An Enigmatic Adventure Combining Fantasy and Wild Creativity',
          scn: '云上历险记|一场集梦幻与脑洞大开于一身的奇境冒险',
        },
      },
    ],
  },
  {
    id: 'sns',
    name: 'SNS',
    disabled: false,
    items: [
      {
        id: 'sns-01',
        title: {
          vi: 'Cuối cùng cũng điểm danh liên tục đủ 99 ngày rồi',
          en: 'Finally did 99 days of consecutive check-ins',
        },
      },
    ],
  },
  {
    id: 'message',
    name: 'MESSAGE',
    disabled: true,
    items: [
      {
        id: 'msg-01',
        title: {
          vi: 'Lời chúc ngủ ngon',
          en: 'Goodnight message',
        },
      },
      {
        id: 'msg-02',
        title: {
          vi: 'Trước giờ làm nhiệm vụ',
          en: 'Before the mission starts',
        },
      },
      {
        id: 'msg-03',
        title: {
          vi: 'Ảnh bầu trời đêm',
          en: 'Night sky photo',
        },
      },
      {
        id: 'msg-04',
        title: {
          vi: 'Chuyện vặt hằng ngày',
          en: 'Daily small talk',
        },
      },
    ],
  },
  {
    id: 'video-call',
    name: 'VIDEO CALL',
    disabled: true,
    items: [
      {
        id: 'vid-01',
        title: {
          vi: 'Cuộc gọi đêm khuya',
          en: 'Late-night call',
        },
      },
      {
        id: 'vid-02',
        title: {
          vi: 'Cùng xem sao băng',
          en: 'Watching meteors together',
        },
      },
      {
        id: 'vid-03',
        title: {
          vi: 'Chúc mừng sinh nhật',
          en: 'Birthday wishes',
        },
      },
    ],
  },
  {
    id: 'phone-call',
    name: 'PHONE CALL',
    disabled: true,
    items: [
      {
        id: 'tel-01',
        title: {
          vi: 'Giọng nói trước khi ngủ',
          en: 'Voice before sleep',
        },
      },
      {
        id: 'tel-02',
        title: {
          vi: 'Báo bình an',
          en: 'Safe and sound check-in',
        },
      },
      {
        id: 'tel-03',
        title: {
          vi: 'Hát cho em nghe',
          en: 'Singing for you',
        },
      },
    ],
  },
];
