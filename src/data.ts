import { Resource, User, UserProgress } from './types';

export const HIGH_SCHOOL_TOPICS = {
  10: [
    'Văn học dân gian Việt Nam',
    'Thơ ca cổ điển Việt Nam & Trung Quốc',
    'Thần thoại và Sử thi',
    'Nghị luận văn học & Nghị luận xã hội',
    'Kịch bản văn học (Chèo, Tuồng)'
  ],
  11: [
    'Thơ Mới Việt Nam (1932 - 1945)',
    'Văn xuôi lãng mạn & hiện thực phê phán',
    'Văn học trung đại Việt Nam cuối thế kỷ XIX',
    'Tùy bút, Tản văn & Phóng sự',
    'Thực hành Tiếng Việt & Viết báo cáo nghiên cứu'
  ],
  12: [
    'Thơ ca kháng chiến chống Pháp và chống Mỹ',
    'Truyện ngắn & Kịch hiện đại Việt Nam',
    'Văn xuôi đương đại sau năm 1975',
    'Văn học nước ngoài (Cổ điển & Hiện đại)',
    'Nghị luận so sánh văn học & Đọc hiểu tổng hợp'
  ]
};

export const INITIAL_RESOURCES: Resource[] = [
  // LỚP 10
  {
    id: 'res-101',
    title: 'Bài giảng điện tử: Sử thi Đăm Săn (Chiến thắng Mtao Mxây)',
    description: 'Bài giảng chi tiết phân tích vẻ đẹp anh hùng Đăm Săn trong cảnh chiến đấu hoành tráng và cảnh ăn mừng chiến thắng cùng dân bản. Thiết kế PowerPoint hiện đại, sinh động, chuẩn Sách giáo khoa mới.',
    type: 'lecture',
    grade: 10,
    topic: 'Thần thoại và Sử thi',
    author: 'Cô Nguyễn Thị Lan - Tổ Ngữ văn Greenfield',
    downloadUrl: '#download-res-101',
    views: 342,
    downloads: 128,
    size: '12.4 MB',
    uploadDate: '2026-05-15',
    thumbnail: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Sơ lược bài giảng: 1. Giới thiệu thể loại Sử thi Tây Nguyên. 2. Phân tích cuộc đọ sức giữa Đăm Săn và Mtao Mxây (Sự tương phản về tài năng, phẩm chất). 3. Vẻ đẹp sử thi của Đăm Săn trong cảnh ăn mừng chiến thắng. 4. Câu hỏi củng cố và sơ đồ tư duy.',
    tags: ['Sử thi', 'Đăm Săn', 'Lớp 10', 'Bài giảng PPT']
  },
  {
    id: 'res-102',
    title: 'Đồ hoạ thông tin: Đặc trưng thể loại Truyện thần thoại',
    description: 'Infographic trực quan hóa các đặc trưng cơ bản của thần thoại: Không gian vũ trụ, thời gian phiến diện, nhân vật thần có sức mạnh phi thường, cốt truyện đơn giản xoay quanh việc sáng tạo thế giới.',
    type: 'infographic',
    grade: 10,
    topic: 'Thần thoại và Sử thi',
    author: 'Thầy Trần Hoàng Nam - Tổ Ngữ văn Greenfield',
    downloadUrl: '#download-res-102',
    views: 520,
    downloads: 245,
    size: '4.8 MB',
    uploadDate: '2026-04-10',
    thumbnail: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Infographic gồm 4 phần chính: 1. Định nghĩa thần thoại. 2. Phân loại (Thần thoại suy nguyên và Thần thoại sáng thế). 3. Bốn đặc trưng cốt lõi (Thời gian, Không gian, Nhân vật, Cốt truyện). 4. Một số tác phẩm tiêu biểu học ở Lớp 10.',
    tags: ['Infographic', 'Thần thoại', 'Đặc trưng thể loại']
  },
  {
    id: 'res-103',
    title: 'Phiếu học tập: Đọc hiểu văn bản "Cảnh ngày hè" - Nguyễn Trãi',
    description: 'Phiếu học tập định hướng phát triển năng lực, hướng dẫn học sinh phân tích bức tranh thiên nhiên ngày hè tràn đầy sức sống và tấm lòng ưu ái ái quốc, ưu dân của nhà thơ Nguyễn Trãi.',
    type: 'worksheet',
    grade: 10,
    topic: 'Thơ ca cổ điển Việt Nam & Trung Quốc',
    author: 'Tổ Ngữ văn THPT - Greenfield School',
    downloadUrl: '#download-res-103',
    views: 289,
    downloads: 180,
    size: '1.2 MB',
    uploadDate: '2026-06-01',
    thumbnail: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Phiếu bài tập bao gồm: Câu hỏi trắc nghiệm khách quan (4 câu) + Câu hỏi tự luận ngắn định hướng phân tích hình ảnh, âm thanh, màu sắc thiên nhiên ngày hè + Bài tập viết đoạn văn cảm thụ về tấm lòng của Nguyễn Trãi.',
    tags: ['Phiếu học tập', 'Cảnh ngày hè', 'Nguyễn Trãi', 'Thơ Nôm']
  },
  {
    id: 'res-104',
    title: 'Video bài giảng: Hướng dẫn viết bài văn Nghị luận xã hội Lớp 10',
    description: 'Video phân tích chi tiết cấu trúc 4 bước của bài văn nghị luận về một hiện tượng đời sống hoặc một tư tưởng đạo lí. Có ví dụ minh họa thực tế dễ hiểu cho học sinh khối 10.',
    type: 'video',
    grade: 10,
    topic: 'Nghị luận văn học & Nghị luận xã hội',
    author: 'Cô Nguyễn Thị Lan - Tổ Ngữ văn Greenfield',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Hoặc video mô phỏng
    downloadUrl: '#download-res-104',
    views: 610,
    downloads: 95,
    size: '45.2 MB',
    uploadDate: '2026-03-22',
    thumbnail: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Nội dung video: 0:00 - Giới thiệu đề thi; 2:15 - Cấu trúc 3 phần (Mở, Thân, Kết); 5:40 - Cách triển khai luận điểm, lấy dẫn chứng thực tế; 15:30 - Các lỗi thường gặp khi làm bài văn nghị luận xã hội.',
    tags: ['Video', 'Nghị luận xã hội', 'Hướng dẫn làm văn']
  },

  // LỚP 11
  {
    id: 'res-111',
    title: 'Bài giảng điện tử: Thơ Mới (Vội vàng - Xuân Diệu & Tràng Giang - Huy Cận)',
    description: 'Bài giảng tích hợp so sánh đối chiếu giữa cái tôi khát khao giao cảm rạo rực của Xuân Diệu với cái tôi sầu não cô đơn trước vũ trụ bao la của Huy Cận. Slide biên soạn nghệ thuật đầy cảm hứng.',
    type: 'lecture',
    grade: 11,
    topic: 'Thơ Mới Việt Nam (1932 - 1945)',
    author: 'Cô Hoàng Thanh Thủy - Tổ Ngữ văn Greenfield',
    downloadUrl: '#download-res-111',
    views: 456,
    downloads: 210,
    size: '15.8 MB',
    uploadDate: '2026-04-18',
    thumbnail: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Học liệu cung cấp: 1. Tổng quan phong trào Thơ Mới. 2. Đọc hiểu văn bản "Vội vàng" (Khát vọng sống, triết lý thời gian). 3. Đọc hiểu văn bản "Tràng Giang" (Nỗi sầu vũ trụ, lòng yêu nước thầm kín). 4. Bảng so sánh nghệ thuật hai tác phẩm.',
    tags: ['Thơ Mới', 'Xuân Diệu', 'Huy Cận', 'Bài giảng']
  },
  {
    id: 'res-112',
    title: 'Đồ hoạ thông tin: Sơ đồ tư duy cốt truyện "Chữ người tử tù" - Nguyễn Tuân',
    description: 'Bản đồ khái niệm trực quan tái hiện cuộc gặp gỡ kỳ lạ giữa Huấn Cao (người tử tù khí phách) và Viên quản ngục (kẻ giữ tù có tâm hồn trong sáng), dẫn đến cảnh cho chữ vô tiền khoáng hậu.',
    type: 'infographic',
    grade: 11,
    topic: 'Văn xuôi lãng mạn & hiện thực phê phán',
    author: 'Tổ Ngữ văn THPT - Greenfield School',
    downloadUrl: '#download-res-112',
    views: 680,
    downloads: 395,
    size: '5.2 MB',
    uploadDate: '2026-02-15',
    thumbnail: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Sơ đồ gồm: 1. Quan hệ nhân vật (Huấn Cao - Quản ngục). 2. Diễn biến tâm lý (Từ nghi kỵ đến tri kỷ). 3. Điểm nhấn nghệ thuật: Cảnh cho chữ (Sự chiến thắng của cái đẹp, cái thiện trước bóng tối và cái ác).',
    tags: ['Infographic', 'Nguyễn Tuân', 'Chữ người tử tù', 'Sơ đồ tư duy']
  },
  {
    id: 'res-113',
    title: 'Phiếu học tập: Phân tích bi kịch tha hóa của nhân vật Chí Phèo',
    description: 'Hệ thống câu hỏi đọc hiểu sâu sắc định hướng phân tích quá trình Chí Phèo từ một người nông dân lương thiện bị đẩy vào tù, trở thành quỷ dữ làng Vũ Đại và bi kịch bị từ chối quyền làm người lương thiện.',
    type: 'worksheet',
    grade: 11,
    topic: 'Văn xuôi lãng mạn & hiện thực phê phán',
    author: 'Thầy Trần Hoàng Nam - Tổ Ngữ văn Greenfield',
    downloadUrl: '#download-res-113',
    views: 412,
    downloads: 290,
    size: '1.5 MB',
    uploadDate: '2026-05-20',
    thumbnail: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Hệ thống câu hỏi: Phần 1: Chí Phèo trước khi vào tù (Lương thiện). Phần 2: Chí Phèo sau khi ra tù (Tha hóa). Phần 3: Cuộc gặp gỡ Thị Nở và khát vọng hoàn lương. Phần 4: Tiếng kêu cứu tuyệt vọng cuối cùng của Chí Phèo.',
    tags: ['Phiếu học tập', 'Nam Cao', 'Chí Phèo', 'Lớp 11']
  },
  {
    id: 'res-114',
    title: 'Tài liệu sưu tầm: Tuyển tập các bài phê bình nghệ thuật viết phóng sự của Vũ Trọng Phụng',
    description: 'Tài liệu chuyên sâu tập hợp các bài tiểu luận, nghiên cứu văn học có giá trị về bút pháp tả thực sắc sảo, trào phúng, châm biếm sâu cay của "ông vua phóng sự đất Bắc" qua tác phẩm Số Đỏ.',
    type: 'collection',
    grade: 11,
    topic: 'Tùy bút, Tản văn & Phóng sự',
    author: 'Tổ Ngữ văn THPT (Sưu tầm)',
    downloadUrl: '#download-res-114',
    views: 198,
    downloads: 72,
    size: '8.4 MB',
    uploadDate: '2026-03-05',
    thumbnail: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Tài liệu gồm 3 bài nghiên cứu xuất sắc: 1. Bút pháp châm biếm độc đáo trong "Số đỏ" - GS. Nguyễn Đăng Mạnh. 2. Nghệ thuật dựng chân dung biếm họa - PGS.TS. Lê Thị Huệ. 3. Hiện thực xã hội Việt Nam thời kỳ 1930-1945 qua lăng kính Vũ Trọng Phụng.',
    tags: ['Tài liệu sưu tầm', 'Vũ Trọng Phụng', 'Số đỏ', 'Phê bình văn học']
  },

  // LỚP 12
  {
    id: 'res-121',
    title: 'Bài giảng điện tử: Chuyên đề Thơ kháng chiến (Tây Tiến & Đất Nước)',
    description: 'Chuyên đề ôn thi THPT Quốc gia cực kỳ đầy đủ. Tái hiện hình tượng người lính Tây Tiến hào hoa, dũng cảm cùng tư tưởng "Đất Nước của Nhân dân" sâu sắc của Nguyễn Khoa Điềm.',
    type: 'lecture',
    grade: 12,
    topic: 'Thơ ca kháng chiến chống Pháp và chống Mỹ',
    author: 'Cô Trịnh Lan Anh - Tổ trưởng Tổ Ngữ văn Greenfield',
    downloadUrl: '#download-res-121',
    views: 785,
    downloads: 480,
    size: '22.1 MB',
    uploadDate: '2026-06-12',
    thumbnail: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Chuyên đề ôn tập: Phần 1: Tây Tiến - Quang Dũng (Thiên nhiên Tây Bắc hiểm trở, lãng mạn; Bức chân dung người lính Tây Tiến vừa bi tráng vừa hào hoa). Phần 2: Đất Nước - Nguyễn Khoa Điềm (Định nghĩa mới về Đất Nước từ chiều sâu văn hóa, lịch sử và địa lý).',
    tags: ['Tây Tiến', 'Đất Nước', 'Ôn thi THPT', 'Chuyên đề Lớp 12']
  },
  {
    id: 'res-122',
    title: 'Đồ hoạ thông tin: Bản đồ biểu tượng "Vợ chồng A Phủ" & "Vợ nhặt"',
    description: 'Bản so sánh đối chiếu đồ họa đẹp mắt về sức sống tiềm tàng của người nông dân Tây Bắc (Mị, A Phủ) và khát vọng sống mãnh liệt của người dân đồng bằng Bắc Bộ trong nạn đói 1945 (Tràng, Thị).',
    type: 'infographic',
    grade: 12,
    topic: 'Truyện ngắn & Kịch hiện đại Việt Nam',
    author: 'Tổ Ngữ văn THPT - Greenfield School',
    downloadUrl: '#download-res-122',
    views: 920,
    downloads: 512,
    size: '6.5 MB',
    uploadDate: '2026-05-10',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Hình ảnh gồm 3 cụm chính: 1. Biểu tượng tiếng sáo gọi bạn, hũ rượu ngày xuân (Vợ chồng A Phủ) - Con đường đấu tranh tự giải phóng. 2. Biểu tượng nồi cháo cám, bát bánh đúc, ngọn đèn dầu (Vợ nhặt) - Tình người sưởi ấm bóng tối nạn đói.',
    tags: ['Infographic', 'Vợ chồng A Phủ', 'Vợ nhặt', 'Đồ họa trực quan']
  },
  {
    id: 'res-123',
    title: 'Phiếu học tập: Nghị luận so sánh hai đoạn trích tùy bút sông Đà và sông Hương',
    description: 'Đề bài và gợi ý làm bài dạng so sánh văn học, một cấu trúc đề thi phổ biến mới. Giúp học sinh phân tích cái tôi tài hoa, uyên bác của Nguyễn Tuân và nét thơ mộng, quyến rũ của Hoàng Phủ Ngọc Tường.',
    type: 'worksheet',
    grade: 12,
    topic: 'Nghị luận so sánh văn học & Đọc hiểu tổng hợp',
    author: 'Cô Trịnh Lan Anh - Tổ trưởng Tổ Ngữ văn Greenfield',
    downloadUrl: '#download-res-123',
    views: 540,
    downloads: 310,
    size: '1.8 MB',
    uploadDate: '2026-06-18',
    thumbnail: 'https://images.unsplash.com/photo-1510070112810-d4e9a46d9e91?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Cấu trúc phiếu tự học: Đề bài so sánh vẻ đẹp hình tượng Sông Đà (cảnh vượt thác đá) và Sông Hương (ở thượng nguồn). Gợi ý lập dàn ý 3 phần chi tiết. Bảng phân loại tiêu chí so sánh (Đối tượng so sánh, Phong cách nghệ thuật tác giả, Ý nghĩa văn hóa).',
    tags: ['Phiếu học tập', 'Người lái đò Sông Đà', 'Ai đã đặt tên cho dòng sông', 'So sánh văn học']
  },
  {
    id: 'res-124',
    title: 'Video bài giảng: Phân tích cuộc đối thoại giữa Hồn Trương Ba và Xác Hàng Thịt',
    description: 'Trích đoạn phân tích triết lý nhân sinh sâu sắc trong vở kịch Hồn Trương Ba, da hàng thịt của Lưu Quang Vũ. Thảo luận về bi kịch sống không được là chính mình, sự đấu tranh giữa linh hồn cao khiết và thể xác phàm tục.',
    type: 'video',
    grade: 12,
    topic: 'Truyện ngắn & Kịch hiện đại Việt Nam',
    author: 'Thầy Trần Hoàng Nam - Tổ Ngữ văn Greenfield',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Hoặc video khác
    downloadUrl: '#download-res-124',
    views: 480,
    downloads: 125,
    size: '38.6 MB',
    uploadDate: '2026-04-30',
    thumbnail: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=300&auto=format&fit=crop',
    contentSnippet: 'Video 25 phút phân tích: 0:00 - Hoàn cảnh sáng tác kịch Lưu Quang Vũ; 5:10 - Cuộc đối thoại Hồn Trương Ba và Xác hàng thịt; 14:20 - Cuộc đối thoại với người thân; 20:10 - Ý nghĩa thông điệp nhân bản của tác phẩm.',
    tags: ['Video', 'Hồn Trương Ba da hàng thịt', 'Kịch Lưu Quang Vũ', 'Lớp 12']
  }
];

export const ADMIN_USER: User = {
  id: 'teacher-admin',
  email: 'trang.ntt3@greenfield.edu.vn',
  fullName: 'Cô Nguyễn Thị Thu Trang',
  role: 'teacher',
  schoolName: 'THPT Greenfield School',
  avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=ThuTrang',
  isAdmin: true
};

export const MODERATOR_USER: User = {
  id: 'teacher-moderator',
  email: 'thom.nth@greenfield.edu.vn',
  fullName: 'Cô Ngô Thị Hương Thơm',
  role: 'teacher',
  schoolName: 'THPT Greenfield School',
  avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=HuongThom',
  isModerator: true
};

export const INITIAL_USER: User = {
  id: 'student-123',
  email: 'tranginanh123@gmail.com',
  fullName: 'Nguyễn Minh Anh',
  role: 'student',
  grade: 12,
  schoolName: 'THPT Greenfield School',
  avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=MinhAnh'
};

export const GUEST_USER: User = {
  id: 'guest-000',
  email: 'khach@greenfield.edu.vn',
  fullName: 'Khách Tham Quan',
  role: 'guest',
  avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Guest'
};

export const TEACHER_USER: User = {
  id: 'teacher-999',
  email: 'lananh.trinh@greenfield.edu.vn',
  fullName: 'Cô Trịnh Lan Anh',
  role: 'teacher',
  schoolName: 'THPT Greenfield School',
  avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=LanAnh'
};

export const INITIAL_ACCOUNTS: User[] = [
  ADMIN_USER,
  MODERATOR_USER,
  TEACHER_USER,
  {
    id: 'teacher-002',
    email: 'nam.th@greenfield.edu.vn',
    fullName: 'Thầy Trần Hoàng Nam',
    role: 'teacher',
    schoolName: 'THPT Greenfield School',
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=HoangNam'
  },
  {
    id: 'teacher-003',
    email: 'thuy.ht@greenfield.edu.vn',
    fullName: 'Cô Hoàng Thanh Thủy',
    role: 'teacher',
    schoolName: 'THPT Greenfield School',
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=ThanhThuy'
  },
  INITIAL_USER,
  {
    id: 'student-456',
    email: 'haitd@greenfield.edu.vn',
    fullName: 'Trần Đức Hải',
    role: 'student',
    grade: 11,
    schoolName: 'THPT Greenfield School',
    avatarUrl: 'https://api.dicebear.com/7.x/adventurer/svg?seed=DucHai'
  },
  GUEST_USER
];

export const MOCK_PROGRESS: UserProgress = {
  userId: 'student-123',
  viewedResourceIds: ['res-121', 'res-122', 'res-102'],
  downloadedResourceIds: ['res-121', 'res-112'],
  completedResourceIds: ['res-122'],
  quizScores: {
    'res-121': 8.5,
    'res-122': 10
  },
  lastActive: '2026-07-09T07:15:00-07:00'
};
