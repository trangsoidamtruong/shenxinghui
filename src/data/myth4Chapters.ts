export interface MythChapterContent {
  id: string;
  number: string;
  slugSegment: string;
  chapterNum: number;
  titleVI: string;
  titleEN: string;
  subtitleVI?: string;
  subtitleEN?: string;
  /** Empty string '' represents an intentional scene break within the chapter */
  paragraphsVI: string[];
  /** Empty array when EN translation is not yet added */
  paragraphsEN?: string[];
  isAvailable: boolean;
}

export const MYTH4_BG_IMAGE =
  'https://res.cloudinary.com/trangsoidamtruong/image/upload/f_auto,q_auto,w_1600/v1796729697/myth4-bg.webp';

export const MYTH4_COVER_IMAGE =
  'https://res.cloudinary.com/trangsoidamtruong/image/upload/f_auto,q_auto,w_1000/v1796729697/myth4-bg.webp';

export const MYTH4_KNOWN_SPEAKERS = [
  'Xavier',
  'Tôi',
  'Thị vệ Tinh Linh 1',
  'Thị vệ Tinh Linh 2',
  'Tinh Linh thanh nhã',
] as const;

export function parseMythDialogueLine(
  line: string
): { speaker: string; speech: string; isThought: boolean } | null {
  for (const speaker of MYTH4_KNOWN_SPEAKERS) {
    const prefix = `${speaker}:`;
    if (line.startsWith(prefix)) {
      const speech = line.slice(prefix.length).trim();
      const isThought = speech.startsWith('(') && speech.endsWith(')');
      return { speaker, speech, isThought };
    }
  }
  return null;
}

export const MYTH4_CHAPTERS: MythChapterContent[] = [
  {
    id: '01',
    number: '01',
    slugSegment: '01',
    chapterNum: 1,
    titleVI: 'Chương 01',
    titleEN: 'Chapter 01',
    subtitleVI: 'All To Dust · Truyền Thuyết IV',
    subtitleEN: 'All To Dust · Myth IV',
    isAvailable: true,
    paragraphsVI: [
      'Cây cối héo úa, cỏ dại lụi tàn. Màn sương hỗn loạn như một ác yêu tham lam, nuốt chửng mọi sự sống nơi vùng đất này. Nơi nó đi qua, bao cành cổ thụ mục nát rã rời, bao dòng suối cạn trơ đáy.',
      'Ở tận cùng ranh giới của màn sương mù đói khát điên cuồng ấy, một luồng sáng bỗng chốc xé toạc cõi hỗn loạn. Màn sương dày đặc bật lên tiếng rít tuyệt vọng trong ánh sáng rồi tan rã thành muôn vàn đốm sáng tựa đom đóm.',
      'Vị vua trẻ tuổi chậm rãi bước qua làn sương xám đang tan dần, quỳ một gối xuống và vạch đám cỏ úa tàn ra..',
      'Một phiến đá nhợt nhạt bị chẻ làm đôi gọn ghẽ hiện ra trước mắt, nhưng đó không phải thứ ngài đang tìm kiếm.',
      'Xavier: …',
      'Cách đó không xa, làn sương vừa nhạt đi lại lần nữa vần vũ đặc quánh. Nó cuồn cuộn không yên và chẳng hề có dấu hiệu rút lui.',
      'Xavier: Tốc độ dung hợp của Ám Linh nhanh hơn rồi.',
      'Xavier im lặng đứng dậy. Nhưng dường như cảm nhận được gì đó, anh bỗng cúi đầu.',
      'Nguyên Hồn Phách trước ngực đang âm ỉ nóng lên. Làn sương đen lao vút lại tấn công anh, mầm non mới nhú bên chân lập tức héo rũ.',
      'Xavier triệu hồi pháp trượng, lần nữa thanh tẩy đám cỏ bị ăn mòn, rồi quay đầu nhìn về phía Erelor — nơi đang chìm trong bóng râm của đại thụ.',
      'Xavier: …Sức mạnh thống ngự sự ăn mòn sắp thức tỉnh rồi.',
      'Nền văn minh xưa cũ đã lụi tàn thành phế tích, vạn vật đều chìm trong hỗn độn.',
      'Từ trong phế tích và tro tàn, một tia sáng ngưng kết thành hạt giống, tái sinh dưới lớp tro bụi.',
      'Hạt giống dần vươn mình thành Cây Stellarshade, tán lá khổng lồ rạch ra ranh giới giữa sinh sôi và mục ruỗng.',
      'Sau cùng, sự sống mới nảy nở từ chính hơi thở nơi bóng râm đại thụ. Họ không cần nếm trải thống khổ của suy vong, cũng không cần chịu đựng sự khắc nghiệt của tháng năm. Lưỡi đục của năm tháng đã bỏ quên góc nhỏ này. Với họ, ngày tháng đằng đẵng chỉ tựa cơn gió thoảng qua kẽ lá.',
      'Sinh ra đã được ban phước, họ chính là con dân của Erelor.',
      '',
      'Thị vệ Tinh Linh 1: Đằng kia… Hửm? Ai ở đằng kia…',
      'Thị vệ Tinh Linh 2: Ây da! Chân của tôi!',
      'Thuật mất trí nhớ tạm thời, chuột rút, mù tạm thời— Tôi đều lần lượt ném thẳng lên người đám thị vệ Tinh Linh đang đuổi theo, bỏ sau lưng một tràng kêu oai oái.',
      'Cuối cùng tôi cũng lấy lại được sách thuật pháp và quả cầu pha lê bị Xavier tịch thu. Tôi ôm chặt chúng, chạy về phía Điện Chí Cao.',
      'Vương đình rắc rối đan xen trong mắt tôi lại chính là một mê cung xinh đẹp. Không có Tinh Linh nào rành đường rõ lối ra ngoài hơn tôi cả.',
      'Tôi lao vút qua hành lang mái vòm. Ngay trước khi đám lính gác ở đầu bên kia ập tới vây ráp, tôi phóng mình qua bậu cửa sổ, rơi thẳng xuống vòm cây rậm rạp của Vườn Tụng Ca.',
      'Tinh Linh thanh nhã: Là cậu à? Cẩn thận đi! Lần trước cậu ngã từ trên cây xuống bị thương, Đức vua đã phạt cậu nằm giường suốt cả một tháng trời đấy.',
      'Tôi: Tôi không bao giờ phạm cùng một sai lầm hai lần đâu. Các cậu cứ luyện hát tiếp đi. Đừng lo cho tôi.',
      'Tinh Linh thanh nhã: Đợi đã, hôm nay bên kia có nhiều Tinh Linh trực lắm. Cậu đi đường vòng bên này đi.',
      'Tôi vẫy tay chào tạm biệt dàn hợp xướng rồi vội vã bước lên cầu thang đá xoắn ốc.',
      'Dưới ánh nhìn dõi theo của ráng chiều, một giai điệu vang lên dọc theo bậc thang đá dài. Bước chân tôi càng nhanh, khúc nhạc càng trở nên phóng khoáng, dồn dập.',
      'Bậc thang dẫn thẳng tới đỉnh tháp của Điện Chí Cao, nơi cao nhất toàn bộ vương đình.',
      'Erelor vốn là một vùng hoang vu, đất đai chẳng qua là tàn tro của nền văn minh sụp đổ.',
      'Cây Stellarshade đã ngưng tụ ánh sao vũ trụ, khôi phục lại chu kỳ ngày đêm và bốn mùa luân chuyển.',
      'Từng đốm sáng yếu ớt từ kẽ lá rơi xuống, bén rễ sâu vào lòng đất, sinh sôi thành rừng xanh, hồ biếc và muôn vàn thung lũng ngát hương hoa...',
      'Tia ánh sao đầu tiên ngưng kết thành luồng ý chí khởi nguyên. Nhà vua từ đó ra đời, thống nhất các vương đình Tinh Linh, bảo vệ mảnh đất này khỏi sự xâm thực của mục ruỗng.',
      'Ánh sao lần theo dấu chân Nhà vua, ngưng tụ giữa núi non sông rạch, khai sinh ra các Đại Tinh Linh. Để rồi họ dựng nên các thành bang trấn giữ Vương Đình.',
      'Từ đó, tộc Tinh Linh gọi vùng đất này là Erelor— bến đỗ sinh mệnh duy nhất còn sót lại trên hành tinh.',
      'Dưới sự che chở của Đại thụ và Đức vua, ánh sao của mỗi Tinh Linh kết tinh thành Nguyên Phách độc nhất vô nhị. Nó trong suốt là rực rỡ như hổ phách, là suối nguồn sinh mệnh của Tinh Linh, cũng là minh chứng cho linh hồn và vận mệnh.',
      'Mỗi Tinh Linh đều có Nguyên Phách của riêng mình. Tôi… cũng xem như là có đi.',
      'Chỉ là viên trong lồng ngực tôi kể ngay từ khoảnh khắc thành hình, đã khác biệt so với những Tinh Linh khác.',
      'Tôi vịn tay vào ngọn tháp nơi rìa đại điện để giữ thăng bằng. Bên dưới là là Vương đình trải dài đẹp như cõi mộng, còn đám thị vệ đang đuổi theo tôi lại nhỏ bé như những hạt cỏ.',
      'Nơi chân trời xa, một gốc đại thụ màu tím sẫm xòe rộng tán lá che rợp cả vòm trời, lặng lẽ canh giữ mảnh đất này và dõi theo cả tôi.',
      'Nó biết tôi là một kẻ dị biệt, một người vốn không nên tồn tại ở Erelor. Mọi Tinh Linh trong Vương đình đều biết.',
      'Nhưng không sao cả. Dưới sự chỉ dạy của Nhà vua, tôi ngày càng quen thuộc với cuộc sống nơi đây. Chỉ là, nếu phải nói đến điểm thiếu sót duy nhất thì…',
      'Tôi: (Nguyên liệu chính đều đã có trong tay, thuật pháp nổ phá cũng luyện gần xong rồi. Lần này nhất định sẽ thành công.)',
      'Tôi: (Xavier, anh cứ chờ đi… Đến lúc thực hiện lời hứa rồi!)',
      'Tôi đưa tay nắm lấy Nguyên Phách trước ngực, cẩn thận ngưng kết ra một giọt chất lỏng đen tuyền từ bên trong. Đây là sức mạnh chỉ thuộc về riêng tôi.',
      'Tôi: Ai bảo cứ phải mọc cánh mới bay được chứ? Chỉ cần dùng đúng cách thì mình cũng làm được thôi.',
      'Dưới sự điều hòa của phấn hoa Ngân Tức, những sợi bờm Mộng Mã bám nhẹ vào lòng bàn chân, khoeo chân và sau lưng tôi. Giọt chất lỏng màu đen ngấm sâu vào từng sợi bờm, khiến sắc tím nhạt cháy sém và khô khốc.',
      'Tôi thắp sáng quả cầu pha lê, thầm niệm thuật pháp trong lòng, rồi bước ra khỏi đỉnh tháp...',
      'Tôi: (Nổ phá!)',
      'Tôi: (Thành công rồi! Mình bay được rồi!)',
      'Ba giây sau…',
      'Tôi: (Khoan đã, hình như mình đang rơi xuống…)',
      'Tôi: (Nổ phá!)',
      'Luồng năng lượng màu đen phóng ngược trở về Nguyên Phách như đàn côn trùng tháo chạy, tôi lập tức hiểu ra sự tình.',
      'Thuật pháp nổ phá đã thiêu rụi toàn bộ chỗ bờm ngựa chỉ trong một lần. Lực nâng chỉ đủ giữ tôi bay trên không được đúng ba giây...',
      'Tôi: “Sil…… khụ khụ! Silviya, cứu mạng a a a! Ưm!',
      'Cơ thể bỗng nhiên nhẹ bẫng, tôi cúi xuống nhìn. Đám dây leo mềm mại không biết từ lúc nào đã đan thành một tấm lưới đỡ lấy tôi rồi hạ xuống.',
      'Tiếng bước chân tiến lại gần rồi dừng hẳn ở khoảng cách hai bước. Những ngón tay thon dài nhặt cuốn sách phép vừa tuột khỏi tay tôi.',
      'Tà áo choàng voan dài chấm đất khẽ lay động như gợn sóng nước, không nhiễm một hạt bụi trần. Lớp lụa mỏng phất phơ lướt qua, để lộ đội ngũ phía sau.',
      'Dẫu đã được ráng chiều nhuộm nét dịu dàng, đoàn chiến binh trở về từ biên ải vẫn toát lên khí thế bức người. Mà thân ảnh đứng đầu hàng ngũ ấy...',
      'Ánh mắt tôi men theo bàn tay đang nhẹ nhàng chỉnh cổ tay áo từ từ dời lên, cuối cùng dừng lại trên gương mặt được ráng ấm bao phủ ấy.',
      'Xavier: Xem ra lần này ta đi lâu quá nên đã không theo kịp kiểu tạo bất ngờ của em rồi.',
      'Tôi: Bệ hạ… Anh… anh về từ lúc nào thế?',
      'Xavier: Lúc em đốt cháy hai cây Vọng Âm ở ngoài cửa Điện Chí Cao.',
      'Xavier chậm rãi bước tới, nhón lấy lọn tóc rũ xuống của tôi. Ánh mắt anh thuần thục quét mắt qua người tôi một lượt để kiểm tra xem có vết thương nào không, rồi mới dừng lại chỗ đuôi tóc.',
      'Xavier: Đốt Vương đình thì thôi đi, em còn đốt luôn cả tóc của mình nữa chứ.',
      'Tôi: Em muốn xin một cơ hội giải thích…',
      'Xavier: Em nói ta nghe thử.',
      'Xavier nhẹ nhàng mân mê những sợi tóc cháy xém nơi đầu ngón tay. Một luồng sáng dịu nhẹ quấn quanh lọn tóc, chớp mắt đã khiến nó khôi phục như ban đầu.',
      'Tôi: (Nhìn biểu cảm này… Hình như anh ấy không giận lắm?)',
      'Tôi: À đúng rồi, lần này anh đi biên ải có bị thương không? Có bị vẩn đục không? Có cần em thanh tẩy giúp—',
      'Xavier: Được.',
      'Xavier: Luyện mười lần tất cả cách kết hợp của thuật pháp thanh tẩy cơ bản đi.',
      'Tôi: …',
      'Tôi còn chưa kịp mặc cả thêm đã thấy lọn tóc kia trượt khỏi đầu ngón tay Xavier.',
      'Anh nhấc nhẹ ngón tay, tấm lưới dây leo lại bắt đầu đung đưa tôi qua lại trên không trung.',
      'Tôi: Xavier!',
      'Xavier: Vẫn chưa chịu nhận lỗi à?',
      'Dây leo lắc lư giữa không trung. Tôi nén cơn choáng váng hoa mắt, miễn cưỡng tập trung tầm nhìn lên người Xavier.',
      'Tôi: Em xin lỗi, em biết lỗi rồi mà…!',
      'Lời vừa dứt khỏi môi, đám dây leo đang giữ lấy tôi bỗng nhiên nới lỏng. Tôi rơi thẳng xuống, vốn tưởng sẽ ngã sõng soài xuống nền gạch đá… nhưng rốt cuộc lại rơi vào một vòng tay ấm áp.',
      'Có chút chột dạ, tôi ngước lên đối diện với ánh nhìn điềm tĩnh của Xavier.',
      'Tôi: Em biết ngay anh sẽ không nhẫn tâm thế mà…',
      'Xavier: Em biết tiếp theo phải làm gì chưa?',
      'Tôi ngượng nghịu sờ mũi rồi nhảy khỏi vòng tay anh. Giữa những tiếng thở dài đầy thấu hiểu của các tinh linh, tôi ngoan ngoãn giao nộp quả cầu pha lê. Họ đã đoán trước được kết cục này rồi.',
      '',
      'Cuối cùng, tôi vẫn không thoát khỏi 200 lần luyện tập thuật pháp cơ bản. Xavier vừa xử lý công vụ vừa giám sát tôi.',
      'Tôi: Không phải em không chịu luyện đâu, nhưng ngài cứ bắt em học mấy thuật pháp cơ bản hoài. Chán chết đi được…',
      'Xavier: Lúc mới học được thuật pháp đầu tiên, em từng nói sẽ luyện tập thuật pháp cơ bản yêu thích đó cả đời cơ mà.',
      'Tôi: Làm Tinh Linh thì phải có chí tiến thủ chứ. Sao em có thể dậm chân ở mức cơ bản mãi được?',
      'Tôi ghé sát lại bên chiếc bàn làm việc rộng lớn của anh, vừa tranh thủ cho đôi tay nghỉ ngơi một chút vừa ác đức suy đoán anh.',
      'Tôi: Xavier, anh nói thật đi. Anh sợ em giỏi lên sẽ gây họa lớn hơn, nên mới không cho em học thuật pháp cao cấp chứ gì?',
      'Xavier: Đúng vậy. Như thế lúc em nổi nóng cùng lắm chỉ thổi bay đống văn thư của ta, chứ không đến nỗi hất tung cả ta và Vương đình bay lên trời.',
      'Tôi ủ rũ ngồi ngay ngắn lại, tiếp tục mấy bài luyện tập tẻ ngắt. Thi thoảng tôi lại dẫn ra giọt nước đen tuyền từ Nguyên Phách.',
      'Tôi: Dạo này em đã kiểm soát Sức Mạnh Ăn Mòn thuần thục lắm rồi. Nó không dễ mất kiểm soát đâu, chẳng phải anh cũng đã kiểm chứng rồi sao?',
      'Cũng giống như của Xavier được gọi là Sức Mạnh Tinh Tú, sức mạnh của tôi cũng có tên. Chỉ là nghe không được hay cho lắm.',
      'Nếu là vào mấy trăm năm trước, một kẻ mang trong mình Sức Mạnh Ăn Mòn thậm chí còn chẳng thể sống sót đến lúc trưởng thành.',
      'Nhờ vào hàng thế kỷ nỗ lực không ngừng nghỉ của Quân vương và các chiến binh, mối đe dọa từ Sức Mạnh Ăn Mòn cuối cùng mới được đẩy lùi ra ngoài biên giới.',
      'Lúc này, Sức mạnh Ăn Mòn từng bị mọi người kiêng kỵ chẳng ai dám nói mới trở thành chuyện có thể nhắc tới một cách bình thường.',
      'Xavier: Ta tin là có em áp chế, sức mạnh ăn mòn sẽ không làm loạn.',
      'Xavier: Nhưng không có ta áp chế, em sẽ làm loạn.',
      'Hoa Ngân Tức bên cửa sổ lay động nhè nhẹ. Xavier đứng dậy, giao bức thư vừa soạn xong cho tiểu yêu tinh truyền tin chui ra từ nụ hoa.',
      'Tôi: Anh sắp đi rồi à?',
      'Xavier: Sao thế?',
      'Dưới ánh sáng ấm áp của bầy đom đóm, anh trông chẳng khác gì so với nửa tháng trước. Sự mục ruỗng bên ngoài biên giới như chẳng hề ảnh hưởng đến anh chút nào.',
      'Erelor luôn ưu ái Tinh Linh Vương — Nếu không phải từng trông thấy Xavier trong bộ dạng ấy, e rằng chính tôi cũng đã tin sái cổ rồi.',
      'Tôi: Em muốn nói là… anh nới lỏng yêu cầu đó một xíu được không?',
      'Xavier: Yêu cầu gì?',
      'Tôi: Anh từng nói phải đợi em ‘làm chủ sức mạnh’ mới được rời khỏi Vương đình.',
      'Tôi: Đối với Tinh Linh mà nói, mọc cánh và học được cách bay chính là dấu mốc của sự lột xác.',
      'Tôi: Em muốn đi biên giới cùng anh, nhưng em lại không thể mọc cánh như các Tinh Linh khác được…',
      'Xavier khuỵu gối xuống để tôi có thể nhìn thấy đôi mắt anh.',
      'Xavier: Đó là lý do em cứ cố tự tạo ra thuật pháp bay cho riêng mình?',
      'Thấy tôi gật đầu, anh cũng nghiêng đầu theo. Đôi mắt anh rũ xuống trầm ngâm giây lát.',
      'Xavier: Nhưng mà… hình như lúc đó ta chỉ buột miệng yêu cầu vậy thôi.',
      'Tôi: …Gì cơ?',
      'Hai tay và đại não tôi đồng thời ngừng hoạt động. Tôi đờ đẫn, tôi bàng hoàng, rồi tôi nổi trận lôi đình.',
      'Tôi: Xaaaaaaaaaaaaaaavier!',
      'Xavier: Ta muốn xin một cơ hội giải thích.',
      'Tôi: Em từ chối!',
      'Xavier: Bác bỏ lời từ chối. Em nghe ta giải thích một chút được không?',
      'Cùng với lời giải thích của anh, một quầng sáng dịu nhẹ thanh khiết bao bọc lấy tôi, thuần thục xua tan đi cảm xúc tiêu cực trong lòng.',
      'Xavier: Là chính tay ta đưa em về Vương đình. Em có thể mọc ra cánh hay không, lẽ nào ta lại không rõ sao?',
      'Xavier: Tinh Linh sinh ra đã sở hữu sức mạnh. Em cũng vậy.',
      'Một đôi bàn tay lớn hơn bao bọc lấy hai tay tôi, luồng hơi ấm thanh mát hòa cùng những hạt sáng lấp lánh truyền từ lòng bàn tay anh sang tôi.',
      'Xavier: Một khi em có thể sử dụng sức mạnh của mình mà không mất kiểm soát thì đã là một Tinh Linh thực thụ rồi.',
      'Nỗi bực dọc trong tôi dần hóa thành mông lung. Tôi khum tay hứng lấy những đốm sáng li ti đang bay lên từ lòng bàn tay mình. Niềm hy vọng nhen nhóm trong lòng.',
      'Tôi: Anh thấy em bây giờ… đã được chưa?',
      'Xavier: Nếu không phải lần này vừa trở về đã thấy em suýt tự mình ngã chết thì hẳn ta đã hỏi ngược lại xem em nghĩ thế nào rồi.',
      'Xavier: Ta tin chắc em sẽ không còn dễ dàng bị Sức Mạnh Ăn Mòn ảnh hưởng nữa. Vậy nên chuyến xuất phát tiếp theo…',
      'Xavier: Em có muốn cùng ta tới biên giới không?',
      'Tôi như quay lại khoảnh khắc nhảy vọt xuống từ đỉnh tháp ấy, cả thân tâm đều bay bổng lâng lâng.',
      'Tôi: Xavier… Anh là vị vua lương thiện nhất, thanh lịch nhất, đẹp trai nhất Erelor — à không, là trên toàn thế giới này!',
      'Xavier: Đừng vội. Để không uổng phí nỗ lực của em, ta sẽ nghĩ cách giúp em mọc cánh.',
      'Tôi: …Em mọc cánh á? Thật luôn hả? Hóa ra anh thực sự là một vị vua hào quang vạn trượng chuyện gì cũng làm được sao?!',
      'Xavier: Trước khi xuất phát, luyện tốt kỹ năng bay cơ bản đi rồi em sẽ nhận được món quà em mong đợi đó giờ…',
    ],
  },
  {
    id: '02',
    number: '02',
    slugSegment: '02',
    chapterNum: 2,
    titleVI: 'Chương 02',
    titleEN: 'Chapter 02',
    isAvailable: false,
    paragraphsVI: [],
  },
  {
    id: '03',
    number: '03',
    slugSegment: '03',
    chapterNum: 3,
    titleVI: 'Chương 03',
    titleEN: 'Chapter 03',
    isAvailable: false,
    paragraphsVI: [],
  },
  {
    id: '04',
    number: '04',
    slugSegment: '04',
    chapterNum: 4,
    titleVI: 'Chương 04',
    titleEN: 'Chapter 04',
    isAvailable: false,
    paragraphsVI: [],
  },
  {
    id: '05',
    number: '05',
    slugSegment: '05',
    chapterNum: 5,
    titleVI: 'Chương 05',
    titleEN: 'Chapter 05',
    isAvailable: false,
    paragraphsVI: [],
  },
  {
    id: '06',
    number: '06',
    slugSegment: '06',
    chapterNum: 6,
    titleVI: 'Chương 06',
    titleEN: 'Chapter 06',
    isAvailable: false,
    paragraphsVI: [],
  },
  {
    id: '07',
    number: '07',
    slugSegment: '07',
    chapterNum: 7,
    titleVI: 'Chương 07',
    titleEN: 'Chapter 07',
    isAvailable: false,
    paragraphsVI: [],
  },
  {
    id: '08',
    number: '08',
    slugSegment: '08',
    chapterNum: 8,
    titleVI: 'Chương 08',
    titleEN: 'Chapter 08',
    isAvailable: false,
    paragraphsVI: [],
  },
  {
    id: '09',
    number: '09',
    slugSegment: '09',
    chapterNum: 9,
    titleVI: 'Chương 09',
    titleEN: 'Chapter 09',
    isAvailable: false,
    paragraphsVI: [],
  },
];

export function getMyth4Chapter(chapterNum: number): MythChapterContent {
  return (
    MYTH4_CHAPTERS.find((c) => c.chapterNum === chapterNum) ??
    MYTH4_CHAPTERS[0]
  );
}
