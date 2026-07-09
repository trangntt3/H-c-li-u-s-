import React, { useState } from 'react';
import { User, UserProgress, Resource } from '../types';
import { FileText, Download, Award, CheckCircle, Clock, Calendar, Printer, Share2, BookOpen } from 'lucide-react';
import { GreenfieldLogo } from './GreenfieldLogo';

interface ReportExporterProps {
  currentUser: User;
  progress: UserProgress;
  resources: Resource[];
}

export const ReportExporter: React.FC<ReportExporterProps> = ({
  currentUser,
  progress,
  resources
}) => {
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Derive statistics
  const totalViewed = progress.viewedResourceIds.length;
  const totalDownloaded = progress.downloadedResourceIds.length;
  const totalCompleted = progress.completedResourceIds.length;

  const quizEntries = Object.entries(progress.quizScores);
  const averageQuizScore = quizEntries.length > 0 
    ? Math.round((quizEntries.reduce((sum: number, [, score]) => sum + (score as number), 0) / quizEntries.length) * 10) / 10
    : 0;

  const completedList = resources.filter(res => progress.completedResourceIds.includes(res.id));
  const downloadedList = resources.filter(res => progress.downloadedResourceIds.includes(res.id));

  const handleExportJSON = () => {
    const reportData = {
      schoolName: currentUser.schoolName || 'Greenfield School',
      department: 'Tổ Ngữ văn THPT',
      studentName: currentUser.fullName,
      email: currentUser.email,
      grade: currentUser.grade || 12,
      exportDate: new Date().toLocaleDateString('vi-VN'),
      statistics: {
        totalViewed,
        totalDownloaded,
        totalCompleted,
        averageQuizScore: `${averageQuizScore}/10`
      },
      completedLessons: completedList.map(res => ({
        id: res.id,
        title: res.title,
        topic: res.topic,
        score: progress.quizScores[res.id] || 'Chưa thi'
      })),
      downloadedMaterials: downloadedList.map(res => ({
        id: res.id,
        title: res.title,
        type: res.type
      }))
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Bao-Cao-Hoc-Tap-${currentUser.fullName.replace(/\s+/g, '-')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportSuccess(true);
    setTimeout(() => setExportSuccess(false), 3000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bg-gradient-to-br from-emerald-900 to-emerald-950 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden" id="report-exporter-card">
      {/* Visual background details */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl -ml-5 -mb-5"></div>

      <div className="relative z-10">
        <div className="flex justify-between items-start gap-4 mb-5">
          <div>
            <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
              Cổng Giáo vụ Học sinh
            </span>
            <h3 className="text-lg font-bold mt-2 flex items-center gap-2">
              <FileText size={20} className="text-emerald-400" />
              Kết Quả Học Tập Cá Nhân
            </h3>
            <p className="text-xs text-emerald-200/70 mt-1 leading-relaxed">
              Theo dõi tiến trình đọc hiểu văn học, tích lũy bài giảng và phiếu học tập Ngữ văn THPT.
            </p>
          </div>
        </div>

        {/* Dashboard Grid of Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="bg-white/5 backdrop-blur-md rounded-xl p-3 border border-white/10 flex items-center gap-3">
            <BookOpen className="text-emerald-400 shrink-0" size={20} />
            <div>
              <p className="text-[10px] text-emerald-300 font-semibold uppercase tracking-wider">Tài liệu đã đọc</p>
              <p className="text-lg font-extrabold">{totalViewed} <span className="text-xs font-normal text-emerald-200/70">bài</span></p>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-xl p-3 border border-white/10 flex items-center gap-3">
            <Download className="text-blue-400 shrink-0" size={20} />
            <div>
              <p className="text-[10px] text-emerald-300 font-semibold uppercase tracking-wider">Tài liệu đã tải</p>
              <p className="text-lg font-extrabold">{totalDownloaded} <span className="text-xs font-normal text-emerald-200/70">file</span></p>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-xl p-3 border border-white/10 flex items-center gap-3">
            <CheckCircle className="text-emerald-400 shrink-0" size={20} />
            <div>
              <p className="text-[10px] text-emerald-300 font-semibold uppercase tracking-wider">Hoàn thành phiếu</p>
              <p className="text-lg font-extrabold">{totalCompleted} <span className="text-xs font-normal text-emerald-200/70">phiếu</span></p>
            </div>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-xl p-3 border border-white/10 flex items-center gap-3">
            <Award className="text-purple-400 shrink-0" size={20} />
            <div>
              <p className="text-[10px] text-emerald-300 font-semibold uppercase tracking-wider">Đtb trắc nghiệm</p>
              <p className="text-lg font-extrabold">{averageQuizScore} <span className="text-xs font-normal text-emerald-200/70">/ 10</span></p>
            </div>
          </div>
        </div>

        {/* Info or helper text */}
        <div className="bg-white/5 rounded-xl p-3.5 border border-white/5 flex gap-3 text-xs text-emerald-100 mb-6 leading-relaxed">
          <Clock size={16} className="text-emerald-400 shrink-0 mt-0.5" />
          <p>
            Báo cáo này được cập nhật động dựa trên hoạt động trực tuyến lẫn ngoại tuyến của bạn. Khi ngoại tuyến, hệ thống sẽ bảo lưu tiến độ và hiển thị ngay tại đây.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap gap-3 justify-end">
          <button
            onClick={() => setShowPreviewModal(true)}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all border border-emerald-500 shadow-md flex items-center gap-1.5"
            id="view-report-preview-btn"
          >
            <FileText size={14} />
            Xem trước bản báo cáo học tập
          </button>
          
          <button
            onClick={handleExportJSON}
            className={`px-4 py-2 bg-white text-emerald-950 hover:bg-emerald-50 rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 ${
              exportSuccess ? 'bg-emerald-100 text-emerald-900 border-emerald-200' : ''
            }`}
            id="export-report-file-btn"
          >
            <Download size={14} />
            {exportSuccess ? 'Đã tải xuống thành công!' : 'Tải file báo cáo (.JSON)'}
          </button>
        </div>
      </div>

      {/* Preview & Print modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white text-gray-800 rounded-2xl w-full max-w-3xl p-6 md:p-8 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150 my-8">
            <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-6 print:hidden">
              <span className="text-sm font-bold text-emerald-700 uppercase tracking-widest flex items-center gap-1.5">
                <FileText size={16} /> BẢN TRỰC QUAN BÁO CÁO HỌC TẬP THPT
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handlePrint}
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 flex items-center gap-1 text-xs font-semibold"
                  title="In báo cáo học tập"
                >
                  <Printer size={14} /> In
                </button>
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-semibold"
                >
                  Đóng
                </button>
              </div>
            </div>

            {/* PRINT-ONLY AND PREVIEW REPORT DESIGN CONTAINER */}
            <div className="border border-gray-200 rounded-xl p-6 md:p-8 bg-amber-50/5 relative overflow-hidden" id="academic-report-print-area">
              
              {/* Report Header: School & Department */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-300 pb-4 mb-6">
                <GreenfieldLogo variant="compact" size="md" />
                <div className="text-left md:text-right">
                  <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">SỞ GIÁO DỤC VÀ ĐÀO TẠO</p>
                  <p className="text-xs font-extrabold text-emerald-800 uppercase">TỔ NGỮ VĂN - TRƯỜNG THPT GREENFIELD</p>
                  <p className="text-[10px] text-gray-400 mt-0.5 italic">Hệ thống Học liệu số thông minh</p>
                </div>
              </div>

              {/* Title */}
              <div className="text-center my-6">
                <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 tracking-tight uppercase">
                  BÁO CÁO KẾT QUẢ HỌC TẬP CÁ NHÂN
                </h2>
                <p className="text-xs text-gray-500 mt-1 italic">Học kỳ Chuyên đề môn Ngữ văn THPT</p>
              </div>

              {/* Student info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 border border-gray-200 rounded-xl p-4 mb-6 text-sm">
                <div>
                  <p className="text-gray-600"><span className="font-semibold text-gray-800">Họ và tên học sinh:</span> {currentUser.fullName}</p>
                  <p className="text-gray-600 mt-1"><span className="font-semibold text-gray-800">Email:</span> {currentUser.email}</p>
                  <p className="text-gray-600 mt-1"><span className="font-semibold text-gray-800">Trường:</span> {currentUser.schoolName || 'THPT Greenfield School'}</p>
                </div>
                <div>
                  <p className="text-gray-600"><span className="font-semibold text-gray-800">Cấp học:</span> Trung học phổ thông</p>
                  <p className="text-gray-600 mt-1"><span className="font-semibold text-gray-800">Phân loại Khối:</span> Khối {currentUser.grade || 12}</p>
                  <p className="text-gray-600 mt-1"><span className="font-semibold text-gray-800">Ngày xuất báo cáo:</span> {new Date().toLocaleDateString('vi-VN')} {new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</p>
                </div>
              </div>

              {/* Key achievements stats */}
              <div className="grid grid-cols-4 gap-2 text-center mb-6">
                <div className="bg-emerald-50 rounded-lg p-2.5 border border-emerald-100">
                  <p className="text-[9px] text-emerald-600 font-bold uppercase tracking-wider">Đã mở học liệu</p>
                  <p className="text-lg font-bold text-emerald-900 mt-0.5">{totalViewed}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-2.5 border border-blue-100">
                  <p className="text-[9px] text-blue-600 font-bold uppercase tracking-wider">Đã tải tài liệu</p>
                  <p className="text-lg font-bold text-blue-900 mt-0.5">{totalDownloaded}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-2.5 border border-purple-100">
                  <p className="text-[9px] text-purple-600 font-bold uppercase tracking-wider">Đã làm trắc nghiệm</p>
                  <p className="text-lg font-bold text-purple-900 mt-0.5">{quizEntries.length}</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-2.5 border border-amber-100">
                  <p className="text-[9px] text-amber-600 font-bold uppercase tracking-wider">ĐTB Trắc nghiệm</p>
                  <p className="text-lg font-bold text-amber-900 mt-0.5">{averageQuizScore} / 10</p>
                </div>
              </div>

              {/* Log Tables */}
              <div className="space-y-4 mb-6 text-xs">
                <div>
                  <h4 className="font-bold text-gray-900 border-b border-gray-200 pb-1 mb-2 uppercase">I. Tiến trình học tập & Kết quả trắc nghiệm đọc hiểu</h4>
                  {completedList.length === 0 ? (
                    <p className="text-gray-400 italic py-1">Chưa có hồ sơ ghi nhận hoàn thành bài trắc nghiệm đọc hiểu.</p>
                  ) : (
                    <div className="overflow-hidden border border-gray-200 rounded-lg">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200 font-semibold text-gray-700">
                            <th className="p-2">Tên học liệu</th>
                            <th className="p-2">Chủ đề</th>
                            <th className="p-2 text-center">Khối lớp</th>
                            <th className="p-2 text-right">Điểm kiểm tra</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {completedList.map(res => (
                            <tr key={res.id} className="hover:bg-gray-50/50">
                              <td className="p-2 font-medium text-gray-800">{res.title}</td>
                              <td className="p-2 text-gray-600">{res.topic}</td>
                              <td className="p-2 text-center text-gray-500">Lớp {res.grade}</td>
                              <td className="p-2 text-right font-bold text-emerald-700">{progress.quizScores[res.id] || 'Chưa thi'} / 10</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div>
                  <h4 className="font-bold text-gray-900 border-b border-gray-200 pb-1 mb-2 uppercase">II. Danh sách học liệu số đã lưu giữ ngoại tuyến</h4>
                  {downloadedList.length === 0 ? (
                    <p className="text-gray-400 italic py-1">Chưa tải tệp nào về thiết bị cục bộ.</p>
                  ) : (
                    <div className="overflow-hidden border border-gray-200 rounded-lg">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-gray-50 border-b border-gray-200 font-semibold text-gray-700">
                            <th className="p-2">Học liệu đã tải về</th>
                            <th className="p-2">Định dạng học liệu</th>
                            <th className="p-2 text-right">Dung lượng tệp</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                          {downloadedList.map(res => (
                            <tr key={res.id} className="hover:bg-gray-50/50">
                              <td className="p-2 font-medium text-gray-800">{res.title}</td>
                              <td className="p-2 text-gray-600 capitalize">
                                {res.type === 'lecture' ? 'Bài giảng điện tử' : res.type === 'infographic' ? 'Đồ hoạ thông tin' : res.type === 'worksheet' ? 'Phiếu học tập' : res.type}
                              </td>
                              <td className="p-2 text-right text-gray-500">{res.size}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>

              {/* Signatures */}
              <div className="mt-10 flex justify-between items-center text-xs">
                <div className="text-center w-36">
                  <p className="text-gray-400">Xác thực hệ thống</p>
                  <p className="font-bold text-emerald-800 mt-8">ĐÃ DUYỆT</p>
                  <p className="text-[10px] text-gray-400 mt-1 font-mono">ID: {currentUser.id}</p>
                </div>
                <div className="text-center w-48">
                  <p className="text-gray-600">Hà Nội, Ngày {new Date().getDate()} tháng {new Date().getMonth() + 1} năm {new Date().getFullYear()}</p>
                  <p className="font-semibold text-gray-800 mt-1">Đại diện Tổ Ngữ văn THPT</p>
                  <p className="font-bold text-emerald-700 mt-8 underline">Cô Trịnh Lan Anh</p>
                  <p className="text-[10px] text-gray-400">Tổ Trưởng Tổ Ngữ Văn</p>
                </div>
              </div>

              {/* Copyright message */}
              <div className="border-t border-gray-200 pt-3 mt-8 text-center text-[10px] text-gray-400">
                Bản quyền thuộc Tổ Ngữ văn THPT - Greenfield School © 2026. Mọi quyền được bảo lưu.
              </div>
            </div>

            {/* Print and Export CTA */}
            <div className="mt-6 flex gap-3 justify-end print:hidden">
              <button
                onClick={handlePrint}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/15"
              >
                <Printer size={14} /> In hoặc Lưu thành PDF
              </button>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-xl text-xs font-semibold transition-all"
              >
                Quay lại
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
