import type { LocalizedText } from './contactRouteMeta';

export type SnsFilterCategory = 'me' | 'xavier' | 'others';

export interface SnsReplyOption {
  id: string;
  /** Short option text shown on the choice button */
  text: LocalizedText;
  /** Full comment posted when this option is selected */
  commentText: LocalizedText;
  replyAuthor: LocalizedText;
  replyAuthorCategory: SnsFilterCategory;
  replyText: LocalizedText;
}

export interface SnsPostItem {
  id: string;
  category: SnsFilterCategory;
  authorName: LocalizedText;
  authorAvatar?: string;
  authorInitial: string;
  content: LocalizedText;
  image?: string;
  likes: LocalizedText[];
  replyOptions: SnsReplyOption[];
}

export const SNS_PROFILE = {
  coverImage: '/assets/media/storyline_bg.webp',
  avatarImage: '/assets/media/Moonstrider_b7751767.webp',
  displayName: {
    vi: 'Trăng Soi Dặm Trường',
    en: 'Moonstride',
  },
} as const;

export const XAVIER_AVATAR = '/assets/media/Moments_Refined_2268befd.webp';
export const ME_AVATAR = '/assets/media/Moonstrider_b7751767.webp';

export const SNS_POSTS: SnsPostItem[] = [
  {
    id: 'sns-01',
    category: 'xavier',
    authorName: {
      vi: 'Xavier',
      en: 'Xavier',
    },
    authorAvatar: XAVIER_AVATAR,
    authorInitial: 'X',
    content: {
      vi: 'Cuối cùng cũng điểm danh liên tục đủ 99 ngày rồi',
      en: 'Finally did 99 days of consecutive check-ins',
    },
    likes: [],
    replyOptions: [
      {
        id: 'opt-99-1',
        text: {
          vi: 'Em ấn tượng thật đấy.',
          en: "I'm impressed.",
        },
        commentText: {
          vi: 'Kiên trì thật sự luôn. Em ấn tượng thật đấy.',
          en: "That's dedication right there. I'm impressed.",
        },
        replyAuthor: { vi: 'Xavier', en: 'Xavier' },
        replyAuthorCategory: 'xavier',
        replyText: {
          vi: 'Anh cố giữ chuỗi cũng vì em bảo rất thích con thú nhồi bông đó mà... Em không quên đấy chứ? 😮',
          en: 'I kept it up because U said U really wanted the plushie... U didnt forget, did U? 😮',
        },
      },
      {
        id: 'opt-99-2',
        text: {
          vi: 'Phần thưởng có xịn không?',
          en: 'Is the prize good?',
        },
        commentText: {
          vi: 'Anh kiên trì điểm danh suốt chỉ vì món đó thôi à. Phần thưởng có xịn không?',
          en: 'You kept up with the check-ins just for that. Is the prize good?',
        },
        replyAuthor: { vi: 'Xavier', en: 'Xavier' },
        replyAuthorCategory: 'xavier',
        replyText: {
          vi: 'Trông giống hệt ảnh anh với em xem trên mạng. Nhưng ngoài đời nhỏ hơn dự kiến. Chắc giờ thành đồ chơi cho Bunbun luôn rồi',
          en: 'It looks like what we saw online. But its smaller than expected. I guess its a toy for Bunbun now',
        },
      },
      {
        id: 'opt-99-3',
        text: {
          vi: 'Giá mà anh có thể...',
          en: 'If only you could...',
        },
        commentText: {
          vi: 'Giá mà anh chỉ cần tham gia bốc thăm trúng thưởng là được. Với độ may mắn của anh thì đâu cần phải điểm danh vất vả thế.',
          en: "If only you could just enter a lottery for it. Considering your luck, you wouldn't have to do all those check-ins.",
        },
        replyAuthor: { vi: 'Xavier', en: 'Xavier' },
        replyAuthorCategory: 'xavier',
        replyText: {
          vi: 'Anh đâu có lựa chọn nào khác. Phần thưởng ghi rõ là "dành cho fan trung thành" mà',
          en: 'I didnt have a choice. The prize said it was "for dedicated fans"',
        },
      },
    ],
  },
];
