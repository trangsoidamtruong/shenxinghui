
import {
  resolveLocalizedText,
  type ContactAppId,
  type LocalizedText,
} from './contactRouteMeta';

export { resolveLocalizedText, type ContactAppId, type LocalizedText };
export type LocalizedParagraphs =
  | string[]
  | { vi: string[]; en: string[]; scn?: string[] };

export type ContactAppKey = 'PUB' | 'SNS' | 'MSG' | 'VID' | 'TEL';
export type ContactIconType = 'pub' | 'sns' | 'msg' | 'vid' | 'tel';

export interface ContactCommentReply {
  id: string;
  user: LocalizedText;
  isOp?: boolean;
  avatar?: string;
  likes: number;
  text: LocalizedText;
}

export interface ContactComment {
  id?: string;
  user: LocalizedText;
  pinned?: boolean;
  isOp?: boolean;
  avatar?: string;
  avatarTone?: 'gold' | 'violet' | 'teal' | 'amber';
  likes?: number;
  text: LocalizedText;
  replies?: ContactCommentReply[];
}

export interface ContactItem {
  id: string;
  title: LocalizedText;
  date: string;
  meta?: LocalizedText;

  account?: LocalizedText;
  avatar?: string;
  banner?: string;
  unread?: boolean;
  views?: number;
  likes?: number;
  lead?: LocalizedText;
  body?: LocalizedParagraphs;
  comments?: ContactComment[];
}

export interface ContactAppConfig {
  id: ContactAppId;
  name: string;
  key: ContactAppKey;
  icon: ContactIconType;
  disabled?: boolean;
  items: ContactItem[];
}

export function resolveLocalizedParagraphs(
  value: LocalizedParagraphs | undefined,
  lang: 'VI' | 'EN' | 'SCN'
): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  if (lang === 'VI') return value.vi;
  if (lang === 'SCN') return value.scn ?? value.en;
  return value.en;
}

export const CONTACT_APPS: ContactAppConfig[] = [
  {
    id: 'public-account',
    name: 'PUBLIC ACCOUNT',
    key: 'PUB',
    icon: 'pub',
    disabled: false,
    items: [
      {
        id: 'pub-01',
        title: {
          vi: 'Phiêu Lưu Trên Tầng Mây | Chuyến Thám Hiểm Kỳ Bí Kết Hợp Giữa Giấc Mộng Và Sáng Tạo Phóng Khoáng',
          en: 'Adventure Above Clouds ┃ An Enigmatic Adventure Combining Fantasy and Wild Creativity',
          scn: '云上历险记|一场集梦幻与脑洞大开于一身的奇境冒险',
        },
        date: '',
        account: {
          vi: 'Planet Studio',
          en: 'Planet Studio',
          scn: 'Planet Studio',
        },
        avatar: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797935588/Planet-Lab.webp',
        banner: 'https://res.cloudinary.com/trangsoidamtruong/image/upload/v1797937345/planetlab-2.webp',
        unread: false,
        views: 81680,
        likes: 57514,
        lead: {
          vi: 'Kính coong! Gửi người chơi thân mến, bạn có một lời mời tham gia thử nghiệm mở từ Planet Studio — tựa game mới "Hành Tinh Nảy Bật" vừa chính thức ra mắt, và chúng tôi rất mong chờ trải nghiệm của bạn!',
          en: 'Ding-dong! Dear player, you have an invitation to the open beta from Planet Studio—our new game "Bounce, Bounce Planet" has just launched, and we look forward to your experience!',
          scn: '叮咚！亲爱的玩家，您有一条来自Planet Studio的游戏公测邀请——新游戏《弹弹星球》目前已重磅发布，期待您的体验！',
        },
        body: {
          vi: [
            'Trên Hành Tinh Nảy Bật hiền hòa và thân thiện, một cuộc khủng hoảng lớn đang âm thầm diễn ra...',
            'Các bé blobbu của Hành Tinh Nảy Bật ơi, các bạn đã bao giờ cảm nhận một cơn gió mạnh bí ẩn gào thét từ phương vô định giữa đêm khuya, hay nhận ra những đám mây bỗng trở nên chông chênh và xóc nảy lạ thường trong lúc đang vui vẻ nảy bước chưa?',
            'Tất cả là bởi những tầng mây từng là mặt đất vững chãi của Hành Tinh Nảy Bật giờ đây đã âm thầm xuất hiện một lỗ hổng lớn!',
            'Thật may mắn, các Trưởng lão Blobbu đã vạch ra kế hoạch giải cứu tối thượng cho Hành Tinh — thu thập những viên Kẹo Bông bồng bềnh tựa mây trời để vá lại bầu trời, biến Hành Tinh trở lại thành mái nhà bình yên cho mọi bé blobbu!',
            'Nào, các bé blobbu ơi! Hãy tập hợp bạn bè, bước vào "Hành Tinh Nảy Bật" và đồng hành cùng chúng tôi trong chuyến phiêu lưu kỳ thú. Thu thập Kẹo Bông và chung tay xây dựng lại Hành Tinh nhé!',
            'Tái bút: Mười bé blobbu đầu tiên tham gia "Hành Tinh Nảy Bật" sẽ nhận được vé miễn phí đến "Đảo Mây Planet Studio", công viên giải trí thực tế ảo ba chiều lấy cảm hứng từ các tựa game đã ra mắt của Planet Studio. Đừng bỏ lỡ chuyến săn kho báu kỳ ảo ngoài đời thực này nhé!',
          ],
          en: [
            'On the friendly and kind Bounce, Bounce Planet, a major crisis is quietly unfolding...',
            'Blobbus from Bounce, Bounce Planet, have you ever felt a mysterious strong wind howling from an unknown direction in the dead of night, or noticed the clouds becoming unstable and unusually bumpy while you happily bounce along?',
            'All this is because the clouds, once the solid ground of Bounce, Bounce Planet, now have a big hole that has quietly formed!',
            'Fortunately, our Elderblobbus have already devised the ultimate rescue plan for the Planet—gathering Cotton Candies just like clouds to repair and reseal the sky, transforming the Planet back into a safe haven for all blobbus!',
            'Alright, blobbus! Rally your friends, dive into "Bounce, Bounce Planet," and join us on an adventurous journey. Collect Cotton Candies and help rebuild the Planet!',
            'PS. The first ten blobbus to dive into "Bounce, Bounce Planet" will get complimentary tickets to "Planet Studio Cloud Island," a holographic theme park inspired by Planet Studio\'s other released games. Don\'t miss this real-life fantasy treasure hunt!',
          ],
          scn: [
            '在洋溢着友爱与善良的弹弹星球上，一场大危机正在悄然发生……',
            '弹弹星球的团仔们，你是否在夜半三更之时感受到不明大风从未知方向呼啸倒灌，在欢快蹦跳前进之时感受到云面不再平稳、颠簸异常？',
            '这一切都是因为，曾是弹弹星球坚实地面的云层，如今悄然破了个大洞！',
            '万幸，我们见多识广的长老团仔早已拿出拯救弹弹星球的最佳方案——收集与云层形状相似的棉花糖，把云层重新黏合，补上破洞，将弹弹星球重新建设为团仔们安全的家园！',
            '所以！团仔们，请快快招呼上你身边的小伙伴们，点击进入《弹弹星球》，一起踏上冒险道路，收集棉花糖为弹弹星球贡献自己的力量吧！',
            'PS. 前十位进入《弹弹星球》的团仔，我们将免费赠送以Planet Studio其他已发行游戏为原型的全息实景乐园 “Planet Studio云朵岛”门票，提供一场线下的奇幻寻宝之旅哦！',
          ],
        },
        comments: [
          {
            id: 'pub-c1',
            user: {
              vi: 'Cleanyblobbu',
              en: 'Cleanyblobbu',
              scn: '猫砂结团',
            },
            pinned: true,
            avatarTone: 'amber',
            likes: 19003,
            text: {
              vi: 'Trò chơi bốn người, mình đang chờ thêm ba bạn nữa đây!',
              en: 'A game for four, where I wait for another three!',
              scn: '四个人的游戏，我1=3！',
            },
            replies: [
              {
                id: 'pub-c1-r1',
                user: 'Planet Studio',
                isOp: true,
                likes: 5579,
                text: {
                  vi: 'Bình luận của bé blobbu này đã được ghim rồi nha! Chúc bạn sớm tìm được những người bạn đồng hành ăn ý nhất trên Hành Tinh Nảy Bật!',
                  en: "This blobbu's post is pinned! Hope you find the perfect pals to join you on adventures on Bounce, Bounce Planet!",
                  scn: '已经帮这位团仔置顶了！祝你找到合拍的小伙伴，一起到弹弹星球冒险~',
                },
              },
            ],
          },
          {
            id: 'pub-c2',
            user: {
              vi: 'Mystyblobbu',
              en: 'Mystyblobbu',
              scn: '满腹疑团',
            },
            avatarTone: 'violet',
            likes: 13255,
            text: {
              vi: 'Ủng hộ Planet Studio hết mình! Đang tải game ngay đây, tải xong sẽ rủ thêm bạn bè vào chơi cùng liền.',
              en: "Supporting Planet Studio! Downloading the game now, and I'll bring my friends along to play as soon as it's ready.",
              scn: '支持Planet Studio！立刻下游戏了，下好就拉上朋友们一起玩',
            },
          },
          {
            id: 'pub-c3',
            user: {
              vi: 'Slobbyblobbu',
              en: 'Slobbyblobbu',
              scn: '乱作一团',
            },
            avatarTone: 'gold',
            likes: 9114,
            text: {
              vi: 'Mình rất muốn ghé thăm Đảo Mây. Không biết Thần Thoại Anh Hùng: Skarg Trở Lại có được tái hiện thành trải nghiệm ngoài đời thực không? Mình đã chơi tựa game này nhiều năm rồi đấy.',
              en: "I'd love to visit Cloud Island. Will The Hero's Myth: Skarg's Return also be made into a real-life experience? I've been playing it for years.",
              scn: '云朵岛诶，好想去，之前出的《斯卡格传说》也会做成实景吗，我玩了好几年了',
            },
            replies: [
              {
                id: 'pub-c3-r1',
                user: 'Planet Studio',
                isOp: true,
                likes: 5431,
                text: {
                  vi: 'Là tựa game phiêu lưu đầu tiên của Planet Studio, Thần Thoại Anh Hùng: Skarg Trở Lại cũng sẽ được tái hiện theo tỷ lệ 1:1 trong công viên giải trí. Cùng đón chờ nhé!',
                  en: "As Planet Studio's first adventure game, The Hero's Myth: Skarg's Return will also be recreated on a one-to-one scale in the theme park. Stay tuned!",
                  scn: '《斯卡格传说》作为Planet Studio上线的第一款冒险游戏，此次也会一比一复刻在乐园中哦~尽情期待吧~',
                },
              },
            ],
          },
          {
            id: 'pub-c4',
            user: {
              vi: 'Foodieblobbu',
              en: 'Foodieblobbu',
              scn: '爱吃小团',
            },
            avatarTone: 'teal',
            likes: 3496,
            text: {
              vi: 'Cầu mong lọt Top 10! Mình muốn có vé quá đi!!',
              en: 'Wish to be Top 10! I want tickets!!',
              scn: '许愿前十！想要门票——',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'sns',
    name: 'SNS',
    key: 'SNS',
    icon: 'sns',
    disabled: false,
    items: [
      {
        id: 'sns-01',
        title: {
          vi: 'Cuối cùng cũng điểm danh liên tục đủ 99 ngày rồi',
          en: 'Finally did 99 days of consecutive check-ins',
        },
        date: '',
      },
    ],
  },
  {
    id: 'message',
    name: 'MESSAGE',
    key: 'MSG',
    icon: 'msg',
    disabled: true,
    items: [
      {
        id: 'msg-01',
        title: {
          vi: 'Lời chúc ngủ ngon',
          en: 'Goodnight message',
        },
        date: '12.2025',
        meta: {
          vi: '24 dòng',
          en: '24 lines',
        },
      },
      {
        id: 'msg-02',
        title: {
          vi: 'Trước giờ làm nhiệm vụ',
          en: 'Before the mission starts',
        },
        date: '01.2026',
        meta: {
          vi: '18 dòng',
          en: '18 lines',
        },
      },
      {
        id: 'msg-03',
        title: {
          vi: 'Ảnh bầu trời đêm',
          en: 'Night sky photo',
        },
        date: '02.2026',
        meta: {
          vi: '9 dòng',
          en: '9 lines',
        },
      },
      {
        id: 'msg-04',
        title: {
          vi: 'Chuyện vặt hằng ngày',
          en: 'Daily small talk',
        },
        date: '03.2026',
        meta: {
          vi: '31 dòng',
          en: '31 lines',
        },
      },
    ],
  },
  {
    id: 'video-call',
    name: 'VIDEO CALL',
    key: 'VID',
    icon: 'vid',
    disabled: true,
    items: [
      {
        id: 'vid-01',
        title: {
          vi: 'Cuộc gọi đêm khuya',
          en: 'Late-night call',
        },
        date: '12.2025',
        meta: '00:12:40',
      },
      {
        id: 'vid-02',
        title: {
          vi: 'Cùng xem sao băng',
          en: 'Watching meteors together',
        },
        date: '01.2026',
        meta: '00:08:05',
      },
      {
        id: 'vid-03',
        title: {
          vi: 'Chúc mừng sinh nhật',
          en: 'Birthday wishes',
        },
        date: '03.2026',
        meta: '00:15:22',
      },
    ],
  },
  {
    id: 'phone-call',
    name: 'PHONE CALL',
    key: 'TEL',
    icon: 'tel',
    disabled: true,
    items: [
      {
        id: 'tel-01',
        title: {
          vi: 'Giọng nói trước khi ngủ',
          en: 'Voice before sleep',
        },
        date: '12.2025',
        meta: '00:03:10',
      },
      {
        id: 'tel-02',
        title: {
          vi: 'Báo bình an',
          en: 'Safe and sound check-in',
        },
        date: '02.2026',
        meta: '00:01:45',
      },
      {
        id: 'tel-03',
        title: {
          vi: 'Hát cho em nghe',
          en: 'Singing for you',
        },
        date: '04.2026',
        meta: '00:05:30',
      },
    ],
  },
];
