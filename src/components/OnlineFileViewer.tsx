import React, { useState } from 'react';
import { Resource, User } from '../types';
import { 
  FileText, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Maximize2, 
  Printer, Search, RotateCw, Play, Volume2, Info, ArrowRight, CheckCircle2,
  List, Presentation, Image as ImageIcon, Check, BookOpen, Download
} from 'lucide-react';

interface OnlineFileViewerProps {
  resource: Resource;
  currentUser?: User;
  onDownload?: (resourceId: string) => void;
}

export const OnlineFileViewer: React.FC<OnlineFileViewerProps> = ({ 
  resource,
  currentUser,
  onDownload
}) => {
  const [fileType, setFileType] = useState<string>(() => {
    // 1. Check downloadUrl
    if (resource.downloadUrl) {
      const parts = resource.downloadUrl.split('.');
      if (parts.length > 1) {
        const ext = parts.pop()?.toLowerCase();
        if (ext && ['pdf', 'docx', 'pptx', 'mp4', 'jpg', 'png', 'jpeg'].includes(ext)) {
          return ext === 'jpeg' ? 'jpg' : ext;
        }
      }
    }
    // 2. Check tags
    for (const tag of resource.tags) {
      const t = tag.toUpperCase();
      if (t === 'PDF') return 'pdf';
      if (t === 'DOCX') return 'docx';
      if (t === 'PPTX') return 'pptx';
      if (t === 'MP4') return 'mp4';
      if (t === 'JPG' || t === 'PNG' || t === 'JPEG') return 'jpg';
    }
    // 3. Fallback based on resource type
    if (resource.type === 'lecture') return 'pptx';
    if (resource.type === 'worksheet') return 'docx';
    if (resource.type === 'infographic') return 'jpg';
    if (resource.type === 'video') return 'mp4';
    return 'pdf'; // Default fallback
  });

  // State managers
  const [zoom, setZoom] = useState<number>(1);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [rotation, setRotation] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [highlightSearch, setHighlightSearch] = useState<boolean>(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState<boolean>(false);

  const totalPages = 5;
  const totalSlides = 4;

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 0.1, 1.5));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.7));
  const handleRotate = () => setRotation(prev => (prev + 90) % 360);

  const highlightText = (text: string) => {
    if (!searchQuery.trim()) return text;
    const regex = new RegExp(`(${searchQuery})`, 'gi');
    const parts = text.split(regex);
    return (
      <>
        {parts.map((part, i) => 
          regex.test(part) 
            ? <span key={i} className="bg-yellow-200 text-gray-900 font-bold px-0.5 rounded">{part}</span> 
            : part
        )}
      </>
    );
  };

  const handlePrint = () => {
    alert(`🖨️ Đang kết nối máy in tại Greenfield School để in tài liệu "${resource.title}".`);
  };

  const handleDownload = (e: React.MouseEvent) => {
    e.preventDefault();
    if (currentUser?.role === 'guest') {
      alert('🔒 Bạn đang truy cập với vai trò Khách. Vui lòng chuyển sang vai trò "Học sinh" hoặc "Giáo viên" ở góc phải màn hình để tải tài liệu.');
      return;
    }
    if (onDownload) {
      onDownload(resource.id);
    }
    alert(`📥 Đã mô phỏng tải tài liệu về máy: "${resource.title}" (${resource.size}). File đã được lưu trữ offline thành công.`);
  };

  // Content Generation templates based on resource fields
  const docTitle = resource.title;
  const docAuthor = resource.author;
  const docTopic = resource.topic;
  const docDesc = resource.description;
  const docSnippet = resource.contentSnippet;

  // --- PDF VIEW RENDER ---
  const renderPDFViewer = () => {
    const pagesContent = [
      {
        title: "TRANG BÌA CHUYÊN ĐỀ",
        content: `CỔNG HỌC LIỆU SỐ THÔNG MINH - TRƯỜNG THPT GREENFIELD SCHOOL\nTỔ NGỮ VĂN - BAN PHÁT TRIỂN CHƯƠNG TRÌNH\n\n--------------------------------------------\n\nTÀI LIỆU HỌC TẬP CHUYÊN SÂU:\n${docTitle.toUpperCase()}\n\nChủ đề: ${docTopic}\nĐối tượng: Học sinh Khối lớp ${resource.grade} THPT\nGiảng viên biên soạn: ${docAuthor}\n\nTài liệu lưu hành nội bộ - Greenfield School © 2026`
      },
      {
        title: "I. GIỚI THIỆU CHUNG & KHÁI QUÁT",
        content: `1. Mục tiêu bài học:\n- Về kiến thức: Giúp học sinh nắm vững các giá trị nội dung tư tưởng cốt lõi và nét nghệ thuật đặc sắc của tác phẩm/chuyên đề.\n- Về năng lực: Phát triển năng lực đọc hiểu văn bản theo đặc trưng thể loại; rèn luyện tư duy phê phán và kỹ năng cảm thụ văn học sáng tạo.\n- Về phẩm chất: Bồi đắp tình yêu tiếng Việt, lòng nhân ái, lòng yêu nước và trách nhiệm công dân.\n\n2. Tóm tắt nội dung học tập:\n${docDesc}`
      },
      {
        title: "II. NỘI DUNG KIẾN THỨC CỐT LÕI",
        content: `Trọng tâm kiến thức chuyên đề đọc hiểu:\n\n${docSnippet}\n\n* Phân tích bổ sung chi tiết:\n- Luận điểm 1: Khai phá chiều sâu ngôn từ và nhịp điệu văn bản nghệ thuật.\n- Luận điểm 2: Làm rõ các thủ pháp nghệ thuật ẩn dụ, nhân hóa, so sánh và tương phản được tác giả sử dụng tinh tế.\n- Luận điểm 3: Khơi gợi những triết lý nhân sinh và bài học sâu sắc từ văn bản đối với cuộc sống hiện đại của học sinh THPT Greenfield.`
      },
      {
        title: "III. CÂU HỎI LUYỆN TẬP VÀ ĐỊNH HƯỚNG TỰ HỌC",
        content: `Thầy cô Tổ Ngữ văn hướng dẫn các bạn học sinh thảo luận và trả lời câu hỏi sau:\n\nCâu hỏi 1: Nêu cảm nhận sâu sắc nhất của em về hình tượng nhân vật hoặc bức tranh thiên nhiên được thể hiện trong tác phẩm này? Viết một đoạn văn cảm thụ khoảng 150 chữ.\n\nCâu hỏi 2: Chỉ ra và phân tích hiệu quả nghệ thuật của các biện pháp tu từ tiêu biểu mà tác giả biên soạn đã nhấn mạnh trong phần phân tích văn bản.\n\nCâu hỏi 3: Hãy liên hệ thông điệp tư tưởng của tác phẩm với một hiện tượng xã hội hoặc một bài học thực tế cuộc sống hiện nay mà em quan tâm.`
      },
      {
        title: "IV. PHỤ LỤC & TÀI LIỆU KHUYÊN ĐỌC",
        content: `Danh mục tài liệu đọc thêm được đề xuất bởi Tổ Ngữ văn Greenfield:\n\n1. Sách giáo khoa Ngữ văn THPT (Bộ sách Cánh Diều và Kết nối tri thức với cuộc sống).\n2. Tuyển tập phê bình văn học Việt Nam hiện đại - Nhà xuất bản Giáo dục.\n3. Các bài giảng video tương tác và phiếu ôn tập bổ trợ trên Cổng học liệu số môn Văn.\n\n* Hướng dẫn học sinh:\nHọc sinh hoàn thành phiếu bài tập tự học đi kèm và thực hiện bài trắc nghiệm nhanh (Quiz) ở ngoài giao diện thẻ học liệu để kiểm tra mức độ tiếp thu và tích luỹ điểm học tập.`
      }
    ];

    const activePage = pagesContent[currentPage - 1];

    return (
      <div className="flex flex-col h-full bg-gray-100 rounded-xl overflow-hidden border border-gray-200">
        {/* PDF Top Toolbar */}
        <div className="bg-gray-800 text-white px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            <FileText size={15} className="text-red-400" />
            <span className="truncate max-w-[200px] md:max-w-[320px]">{docTitle}.pdf</span>
          </div>

          <div className="flex items-center gap-2">
            {/* Page navigation */}
            <div className="flex items-center bg-gray-700 rounded-lg overflow-hidden">
              <button 
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 hover:bg-gray-600 disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="px-2 font-mono text-[11px]">Trang {currentPage} / {totalPages}</span>
              <button 
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 hover:bg-gray-600 disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center bg-gray-700 rounded-lg overflow-hidden">
              <button onClick={handleZoomOut} className="p-1.5 hover:bg-gray-600" title="Thu nhỏ">
                <ZoomOut size={14} />
              </button>
              <span className="px-1.5 font-mono text-[11px] font-bold">{Math.round(zoom * 100)}%</span>
              <button onClick={handleZoomIn} className="p-1.5 hover:bg-gray-600" title="Phóng to">
                <ZoomIn size={14} />
              </button>
            </div>

            {/* Actions */}
            <button onClick={handleDownload} className="p-1.5 bg-emerald-700 hover:bg-emerald-600 rounded-lg flex items-center gap-1 font-bold text-[10px]" title="Tải tệp PDF">
              <Download size={14} /> Tải PDF
            </button>
            <button onClick={handlePrint} className="p-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg" title="In ấn tài liệu">
              <Printer size={14} />
            </button>
          </div>
        </div>

        {/* PDF Search Box */}
        <div className="bg-white border-b border-gray-200 px-4 py-1.5 flex items-center justify-between gap-2">
          <div className="relative flex-1 max-w-xs">
            <input 
              type="text" 
              placeholder="Tìm từ khóa trong PDF..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-7 pr-3 py-1 text-[11px] border border-gray-200 rounded-lg focus:outline-none"
            />
            <Search size={11} className="absolute left-2.5 top-2.5 text-gray-400" />
          </div>
          <p className="text-[10px] text-gray-400 italic">Trình xem PDF Greenfield Online v2.0</p>
        </div>

        {/* PDF Page Canvas viewport */}
        <div className="flex-1 overflow-y-auto p-6 flex justify-center items-start min-h-[350px] max-h-[420px] bg-gray-500/10">
          <div 
            className="bg-white shadow-lg border border-gray-300 rounded-xs transition-all duration-150 p-8 text-left w-full max-w-lg relative"
            style={{ 
              transform: `scale(${zoom})`, 
              transformOrigin: 'top center',
              fontSize: `${11 * zoom}px`
            }}
          >
            {/* Header watermarks */}
            <div className="flex justify-between items-center text-[9px] text-gray-400 font-bold border-b border-gray-100 pb-1.5 mb-5 uppercase tracking-wider font-sans">
              <span>Trường THPT Greenfield School</span>
              <span className="text-red-500">PDF Reader Online</span>
            </div>

            {/* Title */}
            <h4 className="text-xs font-black text-gray-900 border-l-3 border-emerald-600 pl-2 mb-4 uppercase font-sans">
              {activePage.title}
            </h4>

            {/* Document core body text */}
            <p className="font-serif leading-relaxed whitespace-pre-wrap text-gray-700 select-all tracking-wide">
              {highlightText(activePage.content)}
            </p>

            {/* Footer page marker */}
            <div className="absolute bottom-3 left-8 right-8 border-t border-gray-100 pt-1 flex justify-between items-center text-[9px] text-gray-400 font-sans">
              <span>Học liệu số: {resource.id}</span>
              <span>Trang {currentPage}</span>
            </div>
            {/* Space reservation for absolute footer */}
            <div className="h-6"></div>
          </div>
        </div>
      </div>
    );
  };

  // --- DOCX VIEW RENDER ---
  const renderDOCXViewer = () => {
    return (
      <div className="flex flex-col h-full bg-blue-50/20 rounded-xl overflow-hidden border border-blue-100">
        {/* DOCX Word Header */}
        <div className="bg-blue-700 text-white px-3 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            <FileText size={15} className="text-blue-100" />
            <span>{docTitle}.docx - Microsoft Word Reader</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleDownload} className="p-1 bg-emerald-700 hover:bg-emerald-800 rounded text-[10px] px-2 flex items-center gap-1 font-bold">
              <Download size={12} /> Tải bài tập (.docx)
            </button>
            <button onClick={handlePrint} className="p-1 bg-blue-800 hover:bg-blue-900 rounded text-[10px] px-2 flex items-center gap-1 font-bold">
              <Printer size={12} /> In nhanh bản thảo
            </button>
            <span className="text-[10px] bg-blue-800 px-2 py-0.5 rounded font-mono font-bold hidden sm:inline">Chế độ đọc tin cậy</span>
          </div>
        </div>

        {/* Word Document layout */}
        <div className="flex-1 overflow-y-auto p-5 bg-gray-100/70 max-h-[420px] min-h-[350px]">
          <div className="bg-white max-w-xl mx-auto shadow-md border border-gray-200 p-8 md:p-10 text-left rounded-sm font-sans relative">
            
            {/* Word Header style */}
            <div className="text-center space-y-0.5 border-b-2 border-double border-gray-300 pb-3 mb-6">
              <p className="text-[10px] font-extrabold text-gray-800 uppercase tracking-widest">TRƯỜNG THPT GREENFIELD SCHOOL</p>
              <p className="text-[9px] font-bold text-gray-500 uppercase">TỔ NGỮ VĂN THPT - BAN KHẢO THÍ HỌC LIỆU SỐ</p>
              <div className="w-16 h-0.5 bg-gray-400 mx-auto mt-1"></div>
            </div>

            {/* Document Heading */}
            <h3 className="text-sm font-black text-center text-gray-900 leading-tight mb-2 uppercase">
              HỌC LIỆU SỐ CHUYÊN ĐỀ PHỤC VỤ TỰ HỌC
            </h3>
            <h4 className="text-xs font-extrabold text-center text-emerald-800 mb-6 uppercase">
              Tác phẩm giảng dạy: {docTitle}
            </h4>

            {/* Word content blocks */}
            <div className="text-xs text-gray-700 space-y-4 leading-relaxed font-sans">
              <div className="bg-gray-50 border-l-4 border-emerald-500 p-3 rounded-lg">
                <p className="font-extrabold text-emerald-950 mb-1 flex items-center gap-1">
                  <CheckCircle2 size={12} className="text-emerald-600" /> Thông tin chuyên đề học tập:
                </p>
                <p className="text-[11px] text-gray-600 italic">
                  <strong>Phân môn Ngữ văn Khối lớp {resource.grade}</strong>. Biên soạn chính bởi: <strong>{docAuthor}</strong>. Phục vụ kế hoạch tự đánh giá năng lực đọc văn bản văn học.
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="font-extrabold text-gray-900">1. Sơ đồ khai niệm và Tóm tắt chủ đề:</p>
                <p className="text-[11px] leading-relaxed text-gray-600 pl-3">
                  {docDesc}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="font-extrabold text-gray-900">2. Nội dung văn bản hướng dẫn chi tiết:</p>
                <p className="text-[11px] leading-relaxed text-gray-600 pl-3 whitespace-pre-wrap italic font-mono bg-amber-50/20 p-2.5 rounded-lg border border-amber-100/30">
                  {docSnippet}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="font-extrabold text-gray-900">3. Kế hoạch tự học dành cho học sinh Greenfield:</p>
                <ul className="list-disc pl-7 text-[11px] text-gray-600 space-y-1">
                  <li><strong>Bước 1:</strong> Đọc kỹ tóm tắt văn bản và các từ khó chú thích ở chân trang.</li>
                  <li><strong>Bước 2:</strong> Trả lời các câu hỏi đọc hiểu nhanh ở cuối phiếu tự học.</li>
                  <li><strong>Bước 3:</strong> Tiến hành thực hành làm bài kiểm tra trắc nghiệm Ngữ văn trên bảng điện tử.</li>
                </ul>
              </div>
            </div>

            {/* Sign-off signatures */}
            <div className="mt-8 pt-4 border-t border-gray-100 flex justify-between items-start text-[10px] text-gray-500">
              <div>
                <p className="font-bold">Ban biên soạn học liệu số</p>
                <p className="italic mt-1 text-gray-400">Đã duyệt chữ ký số</p>
              </div>
              <div className="text-right">
                <p className="font-bold">Tổ trưởng chuyên môn duyệt</p>
                <p className="font-black text-emerald-700 mt-1">Cô Trịnh Lan Anh</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- PPTX POWERPOINT VIEW RENDER ---
  const renderPPTXViewer = () => {
    const slides = [
      {
        title: "BÀI GIẢNG ĐIỆN TỬ TƯƠNG TÁC",
        subtitle: docTitle,
        details: `TỔ NGỮ VĂN THPT - GREENFIELD SCHOOL\nThực hiện: ${docAuthor}\nKhối lớp: ${resource.grade} | Đổi mới chương trình 2018\nCánh diều - Kết nối tri thức`,
        bg: "from-[#114b30] to-[#1e7c52] text-white"
      },
      {
        title: "MỤC TIÊU & CHUẨN NĂNG LỰC CẦN ĐẠT",
        subtitle: "Định hướng phát triển toàn diện",
        details: `📌 ĐỌC HIỂU: Phân tích được kết cấu, đặc sắc thi pháp và thông điệp của văn bản.\n\n📌 CẢM THỤ: Rèn luyện kỹ năng viết đoạn cảm xúc, liên hệ sâu sắc thực tế đời sống.\n\n📌 TỰ HỌC: Phát huy ý thức tự lực tự cường và nghiên cứu khoa học văn học học đường.`,
        bg: "from-purple-900 to-purple-950 text-white"
      },
      {
        title: "NỘI DUNG TRỌNG TÂM CHI TIẾT",
        subtitle: "Khai thác bài giảng điện tử",
        details: docSnippet,
        bg: "from-blue-900 to-slate-900 text-white"
      },
      {
        title: "TỔNG KẾT & CÂU HỎI THỰC HÀNH",
        subtitle: "Đánh giá mức độ tiếp thu học sinh",
        details: `1. Các bạn học sinh hoàn thành bài tự luận tóm tắt giá trị nghệ thuật đặc sắc.\n\n2. Tham gia làm bài thi Trắc nghiệm (Quiz) 2 câu tương tác nhanh trên Cổng học liệu số.\n\nChúc các em học tập tốt và gặt hái kết quả cao!`,
        bg: "from-amber-850 to-amber-950 text-white"
      }
    ];

    const currentSlide = slides[activeSlide];

    return (
      <div className="flex flex-col h-full bg-slate-900 rounded-xl overflow-hidden border border-slate-800">
        {/* PowerPoint Header controls */}
        <div className="bg-orange-600 text-white px-3 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            <Presentation size={15} />
            <span>{docTitle}.pptx - PowerPoint Presentation Viewer</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={handleDownload} className="p-1 bg-emerald-700 hover:bg-emerald-800 rounded text-[10px] px-2 flex items-center gap-1 font-bold">
              <Download size={12} /> Tải Slide (.pptx)
            </button>
            <span className="text-[10px] bg-orange-700 px-2 py-0.5 rounded font-bold font-mono hidden sm:inline">Trình chiếu Slide</span>
          </div>
        </div>

        {/* PPTX Workspace Layout (Sidebar slide previews + Active Slide canvas) */}
        <div className="flex flex-col md:flex-row flex-1 min-h-[350px] max-h-[420px] bg-slate-950">
          
          {/* Vertical Thumbnail Sidebar */}
          <div className="w-full md:w-44 bg-slate-900 border-r border-slate-800 p-2 overflow-y-auto space-y-2 flex md:flex-col shrink-0 flex-row gap-2 max-h-[100px] md:max-h-full">
            <p className="hidden md:block text-[9px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-1">Danh sách Slide</p>
            {slides.map((slide, idx) => (
              <button
                key={idx}
                onClick={() => setActiveSlide(idx)}
                className={`w-full text-left p-1.5 rounded-lg border text-[10px] transition-all shrink-0 ${
                  activeSlide === idx 
                    ? 'bg-orange-600/10 border-orange-500 text-orange-400 font-bold' 
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-400 hover:text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="font-extrabold truncate mb-0.5">Slide {idx + 1}</div>
                <div className="truncate text-[8px] opacity-75">{slide.title}</div>
              </button>
            ))}
          </div>

          {/* Active Large Slide view area */}
          <div className="flex-1 p-5 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-slate-950 to-slate-900">
            {/* Visual background patterns */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
            
            <div className={`p-6 rounded-xl bg-gradient-to-br ${currentSlide.bg} shadow-2xl border border-white/5 text-left flex-1 flex flex-col justify-between`}>
              <div className="space-y-1">
                <span className="text-[9px] font-bold bg-white/20 border border-white/25 px-2 py-0.5 rounded-full uppercase tracking-widest leading-none">
                  Slide {activeSlide + 1} / {totalSlides}
                </span>
                <h4 className="text-xs font-black tracking-tight uppercase pt-2">
                  {currentSlide.title}
                </h4>
                <p className="text-[10px] opacity-80 italic font-medium leading-none">
                  {currentSlide.subtitle}
                </p>
              </div>

              {/* Central slide body */}
              <div className="my-4 text-[11px] leading-relaxed whitespace-pre-wrap font-sans opacity-95 flex-1 overflow-y-auto pr-2">
                {currentSlide.details}
              </div>

              <div className="border-t border-white/10 pt-2 flex justify-between items-center text-[8px] opacity-60">
                <span>THPT Greenfield School - Cổng học liệu số Ngữ văn</span>
                <span>Người biên soạn: {docAuthor}</span>
              </div>
            </div>

            {/* Slide Action Footer */}
            <div className="mt-3 flex justify-between items-center text-xs">
              <span className="text-[10px] text-slate-500 font-mono font-bold">Slide Active: {activeSlide + 1}</span>
              
              <div className="flex gap-1.5">
                <button
                  onClick={() => setActiveSlide(prev => Math.max(prev - 1, 0))}
                  disabled={activeSlide === 0}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded text-[10px] font-bold disabled:opacity-40"
                >
                  Quay lại
                </button>
                <button
                  onClick={() => setActiveSlide(prev => Math.min(prev + 1, totalSlides - 1))}
                  disabled={activeSlide === totalSlides - 1}
                  className="px-2.5 py-1 bg-orange-600 hover:bg-orange-700 text-white rounded text-[10px] font-bold disabled:opacity-40"
                >
                  Kế tiếp
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  };

  // --- IMAGE VIEW RENDER ---
  const renderImageViewer = () => {
    return (
      <div className="flex flex-col h-full bg-slate-100 rounded-xl overflow-hidden border border-gray-200">
        {/* Image top control toolbar */}
        <div className="bg-slate-800 text-white px-3 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            <ImageIcon size={15} />
            <span>{docTitle} - Graphic Preview</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={handleDownload} 
              className="p-1 bg-emerald-700 hover:bg-emerald-800 rounded flex items-center gap-1 text-[10px] font-bold px-2.5"
              title="Tải ảnh học liệu"
            >
              <Download size={12} /> Tải hình ảnh
            </button>
            <button 
              onClick={handleRotate} 
              className="p-1 bg-slate-700 hover:bg-slate-600 rounded flex items-center gap-1 text-[10px] font-bold px-2.5"
              title="Xoay hình ảnh"
            >
              <RotateCw size={12} /> Xoay hình
            </button>
            <div className="flex items-center bg-slate-700 rounded overflow-hidden">
              <button onClick={handleZoomOut} className="p-1 hover:bg-slate-600"><ZoomOut size={12} /></button>
              <span className="px-1.5 font-mono text-[10px] font-bold">{Math.round(zoom * 100)}%</span>
              <button onClick={handleZoomIn} className="p-1 hover:bg-slate-600"><ZoomIn size={12} /></button>
            </div>
          </div>
        </div>

        {/* Graphic canvas */}
        <div className="flex-1 bg-slate-900/10 p-6 flex items-center justify-center min-h-[350px] max-h-[420px] overflow-hidden relative">
          <div 
            className="transition-all duration-300 flex flex-col items-center"
            style={{ 
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
            }}
          >
            <img 
              src={resource.thumbnail || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=300'} 
              alt={resource.title}
              className="max-h-[300px] w-auto rounded-xl shadow-2xl border-4 border-white bg-white object-contain"
              referrerPolicy="no-referrer"
            />
            <div className="bg-black/70 text-white px-3 py-1 rounded-full text-[10px] font-bold mt-3 uppercase tracking-wider backdrop-blur-xs">
              {resource.topic}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // --- VIDEO PLAYER RENDER ---
  const renderVideoPlayer = () => {
    return (
      <div className="flex flex-col h-full bg-black rounded-xl overflow-hidden">
        {/* Video top controls */}
        <div className="bg-red-700 text-white px-3 py-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold">
            <Play size={14} fill="currentColor" />
            <span>Video bài giảng: {docTitle}</span>
          </div>
          <span className="text-[10px] bg-red-800 px-2 py-0.5 rounded font-bold uppercase tracking-wider">Video MP4 Player</span>
        </div>

        <div className="aspect-video w-full max-h-[360px] bg-black relative">
          <iframe
            className="w-full h-full"
            src={resource.videoUrl || "https://www.youtube.com/embed/dQw4w9WgXcQ"}
            title={resource.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          ></iframe>
        </div>
        
        <div className="bg-slate-950 p-3 text-left">
          <p className="text-[11px] text-red-400 font-bold uppercase tracking-wider mb-1">Chủ đề: {docTopic}</p>
          <h4 className="text-white font-bold text-xs">{docTitle}</h4>
          <p className="text-[10px] text-gray-400 mt-1">{docDesc}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4" id={`online-file-viewer-${resource.id}`}>
      
      {/* File Type Quick Selector Tabs */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
        <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-extrabold uppercase">
          <BookOpen size={14} />
          <span>Trình Đọc Học Liệu Trực Tuyến</span>
        </div>

        <div className="flex gap-1">
          <button
            onClick={() => setFileType('pdf')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
              fileType === 'pdf' 
                ? 'bg-red-50 text-red-700 border border-red-200' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            PDF Reader
          </button>
          <button
            onClick={() => setFileType('docx')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
              fileType === 'docx' 
                ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Word DOCX
          </button>
          <button
            onClick={() => setFileType('pptx')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
              fileType === 'pptx' 
                ? 'bg-orange-50 text-orange-700 border border-orange-200' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Slide PPTX
          </button>
          <button
            onClick={() => setFileType('jpg')}
            className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
              fileType === 'jpg' 
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            Image PNG
          </button>
        </div>
      </div>

      {/* Main Dynamic Viewport Selection */}
      <div className="rounded-xl overflow-hidden shadow-inner border border-gray-100 bg-white">
        {fileType === 'pdf' && renderPDFViewer()}
        {fileType === 'docx' && renderDOCXViewer()}
        {fileType === 'pptx' && renderPPTXViewer()}
        {fileType === 'jpg' && renderImageViewer()}
        {fileType === 'mp4' && renderVideoPlayer()}
      </div>

      {/* Educational notice bar below the reader */}
      <div className="bg-emerald-50/50 border border-emerald-100/50 rounded-xl p-3 flex items-start gap-2 text-left">
        <Info size={14} className="text-emerald-600 shrink-0 mt-0.5" />
        <div className="text-[10.5px] text-emerald-950 leading-relaxed">
          <p className="font-bold">💡 Học liệu số Greenfield School hỗ trợ Công nghệ Đọc trực tuyến:</p>
          <p className="text-emerald-800">
            Học sinh có thể tự do phóng to, thu nhỏ, xoay chiều, tìm kiếm từ khóa học thuật hoặc chuyển đổi qua lại giữa định dạng sách điện tử PDF, văn bản Word và bài thuyết trình Slide tiện lợi nhất mà không tốn dung lượng thiết bị của mình.
          </p>
        </div>
      </div>
    </div>
  );
};
