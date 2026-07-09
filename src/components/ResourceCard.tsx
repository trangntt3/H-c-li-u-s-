import React, { useState } from 'react';
import { Resource, User, UserProgress } from '../types';
import { FileText, Download, Eye, Calendar, BookOpen, User as UserIcon, Play, HelpCircle, Check, Award, ShieldAlert, AlertTriangle } from 'lucide-react';
import { OnlineFileViewer } from './OnlineFileViewer';

interface ResourceCardProps {
  resource: Resource;
  currentUser: User;
  progress: UserProgress;
  onView: (resourceId: string) => void;
  onDownload: (resourceId: string) => void;
  onQuizSubmit: (resourceId: string, score: number) => void;
  isOnline: boolean;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  currentUser,
  progress,
  onView,
  onDownload,
  onQuizSubmit,
  isOnline
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState<{ [qIdx: number]: number }>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Access control checks
  const isGuest = currentUser.role === 'guest';
  const isStudent = currentUser.role === 'student';
  const isTeacher = currentUser.role === 'teacher';

  // Has the student completed this quiz?
  const hasScore = progress.quizScores[resource.id] !== undefined;
  const existingScore = progress.quizScores[resource.id];

  // Specific literature-focused quizzes
  const MOCK_QUIZZES: {
    [resId: string]: {
      question: string;
      options: string[];
      correctIdx: number;
    }[];
  } = {
    'res-101': [
      {
        question: 'Ai là người giúp Đăm Săn đánh bại Mtao Mxây trong lúc ngài kiệt sức?',
        options: [
          'Hơ Nhị và Hơ Bhị mang trầu thuốc nâng lực',
          'Ông Trời hiến kế ném chày vào tai kẻ thù',
          'Các tù trưởng đồng minh kéo quân tới trợ chiến',
          'Dân bản dâng thanh gươm thần của bộ tộc'
        ],
        correctIdx: 1
      },
      {
        question: 'Cảnh ăn mừng chiến thắng sau đó thể hiện ý nghĩa gì?',
        options: [
          'Sự tự hào dân tộc và tinh thần đoàn kết, cường thịnh của bộ tộc',
          'Lòng căm thù sâu sắc đối với các bộ tộc lân cận',
          'Khát vọng chinh phục tự nhiên hoang dã Tây Nguyên',
          'Sự phân chia giai cấp giàu nghèo trong xã hội cổ đại'
        ],
        correctIdx: 0
      }
    ],
    'res-102': [
      {
        question: 'Dòng nào phản ánh KHÔNG đúng đặc trưng cốt lõi của cốt truyện thần thoại?',
        options: [
          'Cốt truyện xoay quanh quá trình kiến tạo vũ trụ, muôn loài',
          'Cốt truyện đơn tuyến, tập trung vào hành trạng của thần linh',
          'Cốt truyện kết thúc có hậu với sự thắng thế tuyệt đối của cái thiện',
          'Cốt truyện có yếu tố kỳ ảo, không tuân theo logic vật lý thông thường'
        ],
        correctIdx: 2
      }
    ],
    'res-103': [
      {
        question: 'Vẻ đẹp bức tranh thiên nhiên ngày hè trong "Cảnh ngày hè" là gì?',
        options: [
          'Sầu não, tĩnh lặng trước cảnh hoàng hôn tịch liêu',
          'Tràn đầy nhựa sống, rực rỡ sắc màu và âm thanh rộn rã',
          'Trầm mặc, thâm nghiêm chốn cung đình xưa',
          'Tiêu điều, xơ xác gợi nỗi sầu ly xứ'
        ],
        correctIdx: 1
      },
      {
        question: 'Tấm lòng Nguyễn Trãi thể hiện qua câu thơ cuối hướng về ai?',
        options: [
          'Hướng về các tiên nhân xưa',
          'Khát vọng độc lập tự chủ của triều đình',
          'Lòng mong mỏi nhân dân trăm họ có cuộc sống ấm no, thanh bình',
          'Nỗi u uất muốn ẩn dật lánh đời'
        ],
        correctIdx: 2
      }
    ],
    'res-111': [
      {
        question: 'Điểm khác biệt cốt lõi giữa "cái tôi" của Xuân Diệu (Vội vàng) và Huy Cận (Tràng Giang) là gì?',
        options: [
          'Xuân Diệu tha thiết giao cảm với đời; Huy Cận sầu não, rợn ngợp trước vũ trụ',
          'Xuân Diệu hoài niệm quá khứ; Huy Cận hướng tới tương lai tươi sáng',
          'Xuân Diệu lãng mạn thoát ly; Huy Cận tả thực hiện thực khốc liệt',
          'Xuân Diệu chuộng phong vị cổ điển; Huy Cận theo trường phái siêu thực'
        ],
        correctIdx: 0
      }
    ],
    'res-112': [
      {
        question: 'Nghệ thuật xây dựng nhân vật Huấn Cao trong "Chữ người tử tù" mang cảm hứng gì?',
        options: [
          'Cảm hứng hiện thực phê phán gay gắt',
          'Cảm hứng lãng mạn, lý tưởng hóa vẻ đẹp hào hoa, khí phách dũng liệt',
          'Cảm hứng bi kịch tâm lý đời thường',
          'Cảm hứng châm biếm, trào phúng sâu cay'
        ],
        correctIdx: 1
      },
      {
        question: 'Cảnh cho chữ diễn ra trong không gian nào được gọi là "vô tiền khoáng hậu"?',
        options: [
          'Trên đài các nguy nga lộng lẫy đầy ánh nến',
          'Bên bờ suối thơ mộng vào một chiều sương',
          'Trong buồng giam tối tăm, ẩm ướt, đầy muỗi rệp của nhà lao',
          'Giữa sân đình làng cổ xưa trước đông đảo dân chúng'
        ],
        correctIdx: 2
      }
    ],
    'res-113': [
      {
        question: 'Nguyên nhân trực tiếp nào đẩy Chí Phèo vào bi kịch không thể trở lại làm người lương thiện?',
        options: [
          'Sự từ chối phũ phàng của bà cô Thị Nở đại diện cho định kiến xã hội',
          'Sự đàn áp liên tục của Bá Kiến và đám cường hào làng Vũ Đại',
          'Chí Phèo quá nghiện rượu không thể cai được',
          'Sự quay lưng của toàn bộ nông dân trong làng'
        ],
        correctIdx: 0
      }
    ],
    'res-121': [
      {
        question: 'Vẻ đẹp người lính Tây Tiến trong thơ Quang Dũng mang sắc thái độc đáo nào?',
        options: [
          'Khắc khổ, lam lũ mang đậm tính chất người nông dân mặc áo lính',
          'Hào hoa, lãng mạn nhưng vô cùng dũng cảm, bi tráng',
          'Lạnh lùng, xa cách với nhân dân địa phương',
          'Tinh nghịch, hồn nhiên thích đùa giỡn'
        ],
        correctIdx: 1
      },
      {
        question: 'Tư tưởng bao trùm đoạn trích "Đất Nước" của Nguyễn Khoa Điềm là gì?',
        options: [
          'Đất Nước là của các triều đại hoàng đế anh minh',
          'Đất Nước là của Thần linh phù trợ',
          'Đất Nước của Nhân dân - Nhân dân hóa thân làm nên Đất Nước',
          'Đất Nước gắn liền với những cuộc chiến thắng ngoại xâm vĩ đại nhất'
        ],
        correctIdx: 2
      }
    ],
    'res-122': [
      {
        question: 'Chi tiết "tiếng sáo gọi bạn tình" trong đêm tình mùa xuân (Vợ chồng A Phủ) đại diện cho điều gì?',
        options: [
          'Khát vọng sống tự do và tình yêu hạnh phúc tiềm tàng thức tỉnh trong Mị',
          'Sự áp bức phong kiến tàn bạo của cha con thống lý Pá Tra',
          'Phong tục dân gian lạc hậu cần xóa bỏ',
          'Nỗi nhớ quê hương tha thiết của A Phủ'
        ],
        correctIdx: 0
      },
      {
        question: 'Bát cháo cám mà người mẹ tràng nấu trong buổi sáng đầu tiên sau khi có vợ nhặt mang hương vị gì?',
        options: [
          'Đắng ngắt, nghẹn ứ nhưng thấm đẫm tình mẫu tử và niềm hy vọng',
          'Ngon ngọt như yến tiệc cung đình xưa',
          'Chua chát thể hiện sự bất lực của giai cấp',
          'Nhạt nhẽo vô vị đại diện cho tương lai tối tăm'
        ],
        correctIdx: 0
      }
    ]
  };

  const getQuizQuestions = () => {
    return MOCK_QUIZZES[resource.id] || [
      {
        question: 'Học liệu số này hướng tới phát triển phẩm chất nào ở học sinh THPT?',
        options: [
          'Năng lực đọc hiểu văn bản, thấu thấu cảm nghệ thuật và nhân sinh',
          'Kỹ năng tính toán cơ học nhanh nhạy',
          'Khả năng ghi nhớ máy móc các mốc niên đại lịch sử',
          'Kỹ năng thiết lập lập trình máy tính cơ bản'
        ],
        correctIdx: 0
      }
    ];
  };

  const quizQuestions = getQuizQuestions();

  const handleOpenPreview = () => {
    onView(resource.id);
    setShowPreview(true);
  };

  const handleDownloadFile = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isGuest) {
      alert('🔒 Bạn đang truy cập với vai trò Khách. Vui lòng chuyển sang vai trò "Học sinh" hoặc "Giáo viên" ở góc phải màn hình để tải tài liệu.');
      return;
    }
    onDownload(resource.id);
    alert(`📥 Đã mô phỏng tải tài liệu về máy: "${resource.title}" (${resource.size}). File đã được lưu trữ offline thành công.`);
  };

  const handleSelectAnswer = (qIdx: number, optIdx: number) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [qIdx]: optIdx
    });
  };

  const handleQuizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGuest) {
      alert('🔒 Bạn cần đổi vai trò thành "Học sinh" mới có thể thực hiện kiểm tra đọc hiểu văn học.');
      return;
    }

    // Calculate score
    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIdx) {
        correctCount++;
      }
    });

    const calculatedScore = Math.round((correctCount / quizQuestions.length) * 10 * 10) / 10;
    setQuizScore(calculatedScore);
    setQuizSubmitted(true);
    onQuizSubmit(resource.id, calculatedScore);
  };

  const getTypeLabel = (t: string) => {
    switch (t) {
      case 'lecture': return { text: 'Bài giảng điện tử', bg: 'bg-emerald-50 text-emerald-700 border-emerald-100' };
      case 'infographic': return { text: 'Đồ hoạ thông tin', bg: 'bg-blue-50 text-blue-700 border-blue-100' };
      case 'worksheet': return { text: 'Phiếu học tập', bg: 'bg-purple-50 text-purple-700 border-purple-100' };
      case 'collection': return { text: 'Tài liệu sưu tầm', bg: 'bg-amber-50 text-amber-700 border-amber-100' };
      case 'video': return { text: 'Video giảng dạy', bg: 'bg-red-50 text-red-700 border-red-100' };
      default: return { text: t, bg: 'bg-gray-50 text-gray-700 border-gray-100' };
    }
  };

  const label = getTypeLabel(resource.type);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 hover:border-emerald-200 hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col justify-between h-full" id={`resource-card-${resource.id}`}>
      <div>
        {/* Card Header Thumbnail/Visual */}
        <div className="h-40 bg-gray-100 relative overflow-hidden group">
          <img
            src={resource.thumbnail || 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?q=80&w=300'}
            alt={resource.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          
          {/* Grade/Class overlay Badge */}
          <span className="absolute top-3 left-3 bg-[#39a66d] text-white px-2.5 py-1 text-[11px] font-extrabold rounded-lg shadow-sm">
            KHỐI LỚP {resource.grade}
          </span>

          <span className={`absolute top-3 right-3 px-2 py-0.5 text-[10px] font-bold rounded-lg border uppercase shadow-sm ${label.bg}`}>
            {label.text}
          </span>

          {/* Action indicator on hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/30">
            {resource.type === 'video' ? (
              <button 
                onClick={handleOpenPreview} 
                className="p-3 bg-red-600 text-white rounded-full hover:scale-110 transition-transform shadow-lg"
                id={`play-video-btn-${resource.id}`}
              >
                <Play size={20} fill="currentColor" />
              </button>
            ) : (
              <button 
                onClick={handleOpenPreview} 
                className="px-4 py-2 bg-white text-emerald-950 font-bold rounded-xl text-xs shadow-lg hover:bg-emerald-50 transition-colors flex items-center gap-1"
                id={`preview-doc-btn-${resource.id}`}
              >
                <Eye size={14} /> Xem Sơ Lược
              </button>
            )}
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5">
          <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider mb-1">
            {resource.topic}
          </p>
          <h4 className="font-extrabold text-gray-900 text-sm leading-snug line-clamp-2 hover:text-emerald-700 transition-colors cursor-pointer" onClick={handleOpenPreview}>
            {resource.title}
          </h4>
          <p className="text-xs text-gray-500 mt-2 line-clamp-3">
            {resource.description}
          </p>

          <div className="flex flex-wrap gap-1 mt-3">
            {resource.tags.map((tag, i) => (
              <span key={i} className="text-[9px] bg-gray-50 text-gray-500 border border-gray-100 px-1.5 py-0.5 rounded font-medium">
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Card Footer & Control buttons */}
      <div className="border-t border-gray-50 px-5 py-4 bg-gray-50/50 space-y-3">
        {/* Metadata info */}
        <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono">
          <span className="flex items-center gap-1">
            <Eye size={12} /> {resource.views} lượt xem
          </span>
          <span className="flex items-center gap-1">
            <Download size={12} /> {resource.downloads} lượt tải
          </span>
          <span className="font-semibold text-gray-500">
            {resource.size}
          </span>
        </div>

        {/* Access warnings and copyright */}
        <p className="text-[9px] text-gray-400 italic line-clamp-1 border-b border-gray-100 pb-2">
          Bản quyền: {resource.author}
        </p>

        {/* Custom Actions bar */}
        <div className="flex gap-2">
          <button
            onClick={handleOpenPreview}
            className="flex-1 py-1.5 text-xs font-bold text-gray-700 hover:text-emerald-700 bg-white hover:bg-emerald-50/40 border border-gray-200 hover:border-emerald-200 rounded-xl transition-all flex items-center justify-center gap-1"
            id={`open-preview-button-${resource.id}`}
          >
            <BookOpen size={13} />
            Học tập
          </button>

          <button
            onClick={handleDownloadFile}
            className="p-1.5 rounded-xl border border-gray-200 hover:bg-emerald-50 text-emerald-700 hover:border-emerald-200 transition-all"
            title="Tải học liệu số về thiết bị"
            id={`download-button-${resource.id}`}
          >
            <Download size={14} />
          </button>

          {/* Quiz Action */}
          {isStudent && (
            <button
              onClick={() => setShowQuiz(!showQuiz)}
              className={`px-2.5 py-1.5 text-xs font-bold rounded-xl transition-all flex items-center gap-1 border ${
                hasScore 
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                  : 'bg-purple-600 hover:bg-purple-700 text-white border-purple-600 shadow-sm shadow-purple-600/10'
              }`}
              id={`quiz-button-${resource.id}`}
            >
              <HelpCircle size={13} />
              {hasScore ? `Điểm: ${existingScore}` : 'Làm Quiz'}
            </button>
          )}

          {(currentUser.role === 'teacher' || currentUser.isModerator) && (
            <>
              {(!resource.status || resource.status === 'approved') && (
                <span className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl text-[10px] font-bold flex items-center gap-0.5">
                  <Check size={10} /> Đã duyệt
                </span>
              )}
              {resource.status === 'pending' && (
                <span className="px-2 py-1 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl text-[10px] font-bold flex items-center gap-0.5 animate-pulse">
                  <AlertTriangle size={10} /> Chờ duyệt
                </span>
              )}
              {resource.status === 'rejected' && (
                <span className="px-2 py-1 bg-red-50 text-red-700 border border-red-100 rounded-xl text-[10px] font-bold flex items-center gap-0.5">
                  <ShieldAlert size={10} /> Bị từ chối
                </span>
              )}
            </>
          )}
        </div>

        {/* QUIZ DRAWER OR INLINE DROPDOWN */}
        {showQuiz && isStudent && (
          <div className="bg-white border border-purple-100 rounded-xl p-4 mt-2 shadow-inner animate-in slide-in-from-top-3 duration-200">
            <div className="flex justify-between items-center mb-2 pb-1.5 border-b border-purple-50">
              <span className="text-xs font-bold text-purple-800 uppercase flex items-center gap-1">
                <HelpCircle size={14} /> Trắc nghiệm đọc hiểu văn học
              </span>
              <button
                onClick={() => setShowQuiz(false)}
                className="text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                Ẩn bớt
              </button>
            </div>

            {hasScore ? (
              <div className="text-center py-4">
                <div className="inline-flex p-2 rounded-full bg-emerald-50 text-emerald-700 mb-2 border border-emerald-200">
                  <Award size={24} />
                </div>
                <h5 className="text-xs font-bold text-gray-800">Bạn đã hoàn thành bài thi này!</h5>
                <p className="text-lg font-black text-emerald-700 mt-1">{existingScore} / 10 điểm</p>
                <p className="text-[10px] text-gray-400 mt-1">Kết quả đã được đồng bộ lên hồ sơ học tập học viên.</p>
              </div>
            ) : (
              <form onSubmit={handleQuizSubmit} className="space-y-4">
                {quizQuestions.map((q, qIdx) => (
                  <div key={qIdx} className="space-y-1.5">
                    <p className="text-xs font-bold text-gray-800 leading-normal">
                      Câu {qIdx + 1}: {q.question}
                    </p>
                    <div className="space-y-1">
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={optIdx}
                          className={`flex items-start gap-2 p-2 rounded-lg text-xs cursor-pointer border transition-all ${
                            selectedAnswers[qIdx] === optIdx
                              ? 'bg-purple-50/50 border-purple-300 font-semibold text-purple-900'
                              : 'bg-gray-50/40 hover:bg-gray-50 border-gray-100 text-gray-600'
                          }`}
                        >
                          <input
                            type="radio"
                            name={`quiz-${resource.id}-q-${qIdx}`}
                            required
                            checked={selectedAnswers[qIdx] === optIdx}
                            onChange={() => handleSelectAnswer(qIdx, optIdx)}
                            className="mt-0.5 text-purple-600 focus:ring-purple-500"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <button
                  type="submit"
                  className="w-full py-1.5 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-all shadow-md shadow-purple-600/10"
                  id={`submit-quiz-${resource.id}`}
                >
                  Nộp bài và chấm điểm
                </button>
              </form>
            )}
          </div>
        )}
      </div>

      {/* DETAILS VIEW PREVIEW MODAL */}
      {showPreview && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-3xl p-6 md:p-8 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150 my-8">
            <div className="flex justify-between items-start pb-3 border-b border-gray-100 mb-4">
              <div>
                <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-lg border uppercase ${label.bg}`}>
                  {label.text}
                </span>
                <p className="text-[10px] text-gray-400 mt-1 font-mono">Tài liệu ID: {resource.id} | Khối lớp {resource.grade}</p>
              </div>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-400 hover:text-gray-600 text-sm font-semibold p-1"
                id={`close-preview-modal-${resource.id}`}
              >
                Đóng
              </button>
            </div>

            {/* Online document preview and viewer */}
            <div className="mb-6">
              <OnlineFileViewer 
                resource={resource} 
                currentUser={currentUser}
                onDownload={onDownload}
              />
            </div>

            {/* Title & Metadata */}
            <h3 className="font-extrabold text-gray-900 text-lg leading-tight">
              {resource.title}
            </h3>
            
            <p className="text-xs text-emerald-700 font-semibold mt-1">
              {resource.topic}
            </p>

            <p className="text-xs text-gray-600 mt-3 leading-relaxed">
              {resource.description}
            </p>

            <div className="grid grid-cols-2 gap-4 border-t border-b border-gray-50 py-3 my-4 text-xs">
              <div>
                <p className="text-gray-400">Giảng viên / Ban soạn thảo</p>
                <p className="font-semibold text-gray-800 mt-0.5">{resource.author}</p>
              </div>
              <div>
                <p className="text-gray-400">Ngày cập nhật học liệu</p>
                <p className="font-semibold text-gray-800 mt-0.5">
                  {new Date(resource.uploadDate).toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>

            {/* Action panel inside preview */}
            <div className="flex flex-wrap gap-2 justify-end">
              <button
                onClick={(e) => {
                  handleDownloadFile(e);
                  setShowPreview(false);
                }}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/10"
                id={`modal-download-btn-${resource.id}`}
              >
                <Download size={14} />
                Tải tệp đầy đủ ({resource.size})
              </button>

              <button
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl text-xs transition-all"
              >
                Trở lại kho học liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
