import React from 'react';
import { GreenfieldLogo } from './GreenfieldLogo';
import { MapPin, Mail, Phone, Clock, Compass, Award, Users, BookOpen } from 'lucide-react';

export const IntroContact: React.FC = () => {
  return (
    <div className="space-y-8" id="intro-and-contact-section">
      {/* Introduction Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8 relative overflow-hidden">
        {/* Aesthetic accents */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-purple-50 rounded-full -mr-20 -mt-20 -z-10 opacity-60"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-50 rounded-full -ml-10 -mb-10 -z-10 opacity-60"></div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Brand/Visual Column */}
          <div className="lg:border-r lg:border-gray-100 lg:pr-8 flex flex-col justify-between">
            <div>
              <div className="mb-6 flex justify-start">
                <GreenfieldLogo variant="full" size="lg" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 leading-tight">
                Tổ Ngữ văn THPT
              </h3>
              <p className="text-xs text-emerald-600 font-semibold mt-1">Trường Trung học Phổ thông Greenfield</p>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 text-xs text-gray-500 leading-relaxed">
              <p className="font-semibold text-gray-700">Giá trị cốt lõi môn Ngữ văn:</p>
              <p className="mt-2 italic">
                &ldquo;Văn chương không chỉ dạy ta biết đọc biết viết, mà dạy ta biết rung động trước cái đẹp, thấu cảm với nỗi đau và định hình nhân cách nhân văn.&rdquo;
              </p>
            </div>
          </div>

          {/* Educational Philosophy */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                Giới thiệu Học liệu số
              </span>
              <h2 className="text-xl md:text-2xl font-extrabold text-gray-950 mt-3 tracking-tight">
                Hệ Thống Học Liệu Số Môn Ngữ Văn THPT
              </h2>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                Nền tảng được phát triển và quản lý chuyên môn bởi <strong>Tổ Ngữ văn THPT - Greenfield School</strong>, nhằm cung cấp kho tàng tư liệu học tập phong phú, chuẩn hóa theo Chương trình Giáo dục Phổ thông mới. Giúp học sinh khối 10, 11 và 12 chủ động tiếp cận, bồi dưỡng năng lực đọc hiểu, cảm thụ thẩm mỹ và chuẩn bị tốt nhất cho các kỳ thi quốc gia.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-gray-50 bg-gray-50/40 flex items-start gap-3">
                <Compass className="text-purple-600 shrink-0" size={18} />
                <div>
                  <h4 className="font-bold text-gray-800 text-xs uppercase">Định hướng Năng lực</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Hệ thống bài giảng, phiếu học tập thiết kế bám sát định hướng phát triển năng lực đọc, viết, nói và nghe của học sinh.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-gray-50 bg-gray-50/40 flex items-start gap-3">
                <BookOpen className="text-emerald-600 shrink-0" size={18} />
                <div>
                  <h4 className="font-bold text-gray-800 text-xs uppercase">Học liệu Đa dạng</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Đầy đủ các thể loại văn học, từ sử thi, thơ ca cổ điển, phong trào Thơ Mới cho đến truyện ngắn và kịch bản đương đại.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-gray-50 bg-gray-50/40 flex items-start gap-3">
                <Users className="text-emerald-600 shrink-0" size={18} />
                <div>
                  <h4 className="font-bold text-gray-800 text-xs uppercase">Ban chuyên môn Tổ Ngữ văn</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Được biên soạn, kiểm duyệt và sưu tầm bởi đội ngũ giáo viên giàu kinh nghiệm, tâm huyết của Greenfield School.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl border border-gray-50 bg-gray-50/40 flex items-start gap-3">
                <Award className="text-purple-600 shrink-0" size={18} />
                <div>
                  <h4 className="font-bold text-gray-800 text-xs uppercase">Bản quyền học thuật</h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Mọi bài giảng PPT, đồ họa trực quan và phiếu trả lời đều thuộc sở hữu học thuật của Tổ Ngữ văn Greenfield.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 md:p-8">
        <h3 className="font-bold text-gray-900 text-lg mb-6 flex items-center gap-2 border-b border-gray-100 pb-3" id="contact-heading">
          <MapPin size={20} className="text-emerald-600" />
          Thông Tin Liên Hệ Ban Chuyên Môn
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <MapPin size={16} />
              <span className="text-xs font-bold uppercase">Địa chỉ trường học</span>
            </div>
            <p className="text-xs text-gray-800 font-medium">Trường THPT Greenfield School</p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Đường Rừng Cọ, Khu đô thị Ecopark, Xuân Quan, Văn Giang, Hưng Yên (Cận kề Hà Nội).
            </p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <Mail size={16} />
              <span className="text-xs font-bold uppercase">Hòm thư chuyên môn</span>
            </div>
            <p className="text-xs text-gray-800 font-medium">Tổ Ngữ văn THPT</p>
            <a href="mailto:nguvan.thpt@greenfield.edu.vn" className="text-xs text-emerald-600 hover:underline block font-mono">
              nguvan.thpt@greenfield.edu.vn
            </a>
            <p className="text-[10px] text-gray-400">Phản hồi đóng góp tài liệu học liệu số.</p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <Phone size={16} />
              <span className="text-xs font-bold uppercase">Tổng đài hỗ trợ</span>
            </div>
            <p className="text-xs text-gray-800 font-medium">Hotline Tuyển sinh & Giáo vụ</p>
            <p className="text-xs text-gray-600 font-mono">1900 633 910</p>
            <p className="text-[10px] text-gray-400">Thời gian tiếp nhận cuộc gọi theo giờ hành chính.</p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2 text-emerald-600 mb-2">
              <Clock size={16} />
              <span className="text-xs font-bold uppercase">Lịch trực văn phòng</span>
            </div>
            <p className="text-xs text-gray-800 font-medium">Văn phòng Tổ Ngữ văn</p>
            <p className="text-xs text-gray-500">Thứ Hai - Thứ Sáu: 08:00 - 16:30</p>
            <p className="text-xs text-gray-500">Thứ Bảy: 08:00 - 11:30</p>
          </div>
        </div>

        {/* Map Placeholder or Visual Representation */}
        <div className="mt-8 rounded-2xl overflow-hidden h-40 bg-gray-100 border border-gray-100 relative flex items-center justify-center">
          <img 
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=1200&auto=format&fit=crop" 
            alt="Greenfield School campus placeholder" 
            className="absolute inset-0 w-full h-full object-cover opacity-20 filter grayscale"
            referrerPolicy="no-referrer"
          />
          <div className="relative text-center p-4">
            <div className="inline-flex p-2 rounded-full bg-emerald-100 text-emerald-700 mb-2 border border-emerald-200">
              <MapPin size={20} />
            </div>
            <h4 className="text-xs font-bold text-gray-800">Bản Đồ Giáo Dục Greenfield School</h4>
            <p className="text-[10px] text-gray-500 mt-1 max-w-md mx-auto">
              Không gian giáo dục xanh chuẩn quốc tế, truyền cảm hứng tự học và bồi dưỡng tâm hồn yêu văn học Việt Nam.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
