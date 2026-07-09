import React, { useState, useEffect } from 'react';
import { User, UserRole, Grade } from '../types';
import { 
  User as UserIcon, Shield, GraduationCap, LogIn, ChevronDown, Check, 
  UserPlus, AlertCircle, Settings, Trash2, Key, Info, Eye, EyeOff
} from 'lucide-react';

interface UserManagementProps {
  currentUser: User;
  onUserChange: (user: User) => void;
  accounts: User[];
  onAccountsChange: (accounts: User[]) => void;
  isOnline: boolean;
  queueSyncAction: (action: 'update_profile', payload: any) => void;
}

export const UserManagement: React.FC<UserManagementProps> = ({
  currentUser,
  onUserChange,
  accounts,
  onAccountsChange,
  isOnline,
  queueSyncAction
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [modalTab, setModalTab] = useState<'update' | 'register'>('update');
  
  // Current user update state
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [email, setEmail] = useState(currentUser.email);
  const [grade, setGrade] = useState<number>(currentUser.grade || 12);
  const [school, setSchool] = useState(currentUser.schoolName || 'THPT Greenfield School');

  // Register new user state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('student');
  const [regGrade, setRegGrade] = useState<Grade>(12);
  const [regSchool, setRegSchool] = useState('THPT Greenfield School');
  const [regError, setRegError] = useState('');

  const currentTeachersCount = accounts.filter(u => u.role === 'teacher').length;

  const handleSwitchAccount = (account: User) => {
    executeSwitchAccount(account);
  };

  const executeSwitchAccount = (account: User) => {
    onUserChange(account);
    setFullName(account.fullName);
    setEmail(account.email);
    setGrade(account.grade || 12);
    setSchool(account.schoolName || 'THPT Greenfield School');
    setIsOpen(false);
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: User = {
      ...currentUser,
      fullName,
      email,
      grade: currentUser.role === 'student' ? (grade as any) : undefined,
      schoolName: school
    };

    onUserChange(updatedUser);
    
    // Update accounts list
    const updatedAccounts = accounts.map(acc => acc.id === currentUser.id ? updatedUser : acc);
    onAccountsChange(updatedAccounts);
    
    queueSyncAction('update_profile', {
      userId: currentUser.id,
      fullName,
      email,
      grade,
      schoolName: school
    });

    setShowManageModal(false);
    alert('🎉 Cập nhật thông tin hồ sơ thành công.');
  };

  const handleRegisterAccount = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');

    const formattedEmail = regEmail.trim().toLowerCase();
    
    // Email duplication check
    if (accounts.some(acc => acc.email.toLowerCase() === formattedEmail)) {
      setRegError('⚠️ Email này đã được đăng ký trên hệ thống học liệu số.');
      return;
    }

    // Role-specific constraints
    if (regRole === 'teacher') {
      if (currentTeachersCount >= 10) {
        setRegError('⚠️ Không thể đăng ký thêm giáo viên. Hệ thống đã đạt giới hạn tối đa 10 tài khoản Giáo viên.');
        return;
      }
    }

    // Assign appropriate avatar seed
    const avatarSeed = regName.replace(/\s+/g, '');
    const isSpecialAdmin = formattedEmail === 'trang.ntt3@greenfield.edu.vn';
    const isSpecialModerator = formattedEmail === 'thom.nth@greenfield.edu.vn' || regName.trim() === 'Ngô Thị Hương Thơm';

    const newUser: User = {
      id: isSpecialAdmin ? 'teacher-admin' : isSpecialModerator ? 'teacher-moderator' : `user-${Date.now()}`,
      email: formattedEmail,
      fullName: regName.trim(),
      role: regRole,
      grade: regRole === 'student' ? regGrade : undefined,
      schoolName: regSchool,
      avatarUrl: `https://api.dicebear.com/7.x/adventurer/svg?seed=${avatarSeed}`,
      isAdmin: isSpecialAdmin,
      isModerator: isSpecialModerator
    };

    const newAccounts = [...accounts, newUser];
    onAccountsChange(newAccounts);
    
    // Auto-login to new user
    onUserChange(newUser);
    setFullName(newUser.fullName);
    setEmail(newUser.email);
    setGrade(newUser.grade || 12);
    setSchool(newUser.schoolName || 'THPT Greenfield School');

    // Reset register form
    setRegName('');
    setRegEmail('');
    setRegRole('student');
    setRegGrade(12);
    setRegSchool('THPT Greenfield School');

    setShowManageModal(false);
    alert(`🎉 Đăng ký thành công tài khoản ${regRole === 'teacher' ? 'Giáo viên' : 'Học sinh'}: ${newUser.fullName}.`);
  };

  const handleDeleteAccount = (id: string, name: string) => {
    const target = accounts.find(a => a.id === id);
    if (target?.isAdmin || target?.email === 'trang.ntt3@greenfield.edu.vn') {
      alert('🔒 Không thể xóa tài khoản Admin Nguyễn Thị Thu Trang.');
      return;
    }

    if (id === currentUser.id) {
      alert('🔒 Bạn không thể xóa tài khoản đang đăng nhập.');
      return;
    }

    if (window.confirm(`Bạn có chắc chắn muốn xóa tài khoản "${name}" không?`)) {
      const filtered = accounts.filter(a => a.id !== id);
      onAccountsChange(filtered);
    }
  };

  const getRoleBadge = (u: User) => {
    if (u.isModerator || u.email === 'thom.nth@greenfield.edu.vn') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-purple-100 text-purple-700 border border-purple-200 shadow-xs">
          <Shield size={10} className="fill-purple-200 text-purple-600 animate-pulse" /> Kiểm duyệt viên duy nhất
        </span>
      );
    }
    if (u.isAdmin || u.email === 'trang.ntt3@greenfield.edu.vn') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-red-100 text-red-700 border border-red-200">
          <Shield size={10} className="fill-red-200" /> Admin Tổ Ngữ văn
        </span>
      );
    }
    switch (u.role) {
      case 'teacher':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
            <Shield size={10} /> Giáo viên
          </span>
        );
      case 'student':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <GraduationCap size={10} /> Học sinh K{u.grade}
          </span>
        );
      case 'guest':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-gray-50 text-gray-600 border border-gray-200">
            <UserIcon size={10} /> Khách vãng lai
          </span>
        );
    }
  };

  return (
    <div className="relative" id="user-management-dropdown">
      {/* Active profile button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-gray-200 hover:border-emerald-500 hover:bg-emerald-50/10 transition-all text-xs font-semibold text-gray-700 bg-white shadow-xs"
        id="user-profile-btn"
      >
        <img
          src={currentUser.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=fallback'}
          alt="Avatar"
          className="w-6 h-6 rounded-full bg-emerald-100 border border-emerald-200 object-cover shrink-0"
          referrerPolicy="no-referrer"
        />
        <div className="hidden md:flex flex-col items-start text-left">
          <span className="leading-tight text-gray-900 font-bold flex items-center gap-1">
            {currentUser.fullName}
            {(currentUser.isAdmin || currentUser.email === 'trang.ntt3@greenfield.edu.vn') && (
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" title="Admin" />
            )}
          </span>
          <span className="text-[9px] text-gray-500 font-mono">
            {currentUser.isAdmin || currentUser.email === 'trang.ntt3@greenfield.edu.vn' 
              ? 'Admin' 
              : currentUser.role === 'teacher' 
                ? 'Giáo viên' 
                : currentUser.role === 'student' 
                  ? `Học sinh Lớp ${currentUser.grade}` 
                  : 'Khách'}
          </span>
        </div>
        <ChevronDown size={13} className={`text-gray-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Profile drop list panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-gray-100 py-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="px-4 pb-3 mb-2 border-b border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Tài khoản hiện tại</p>
            <div className="flex items-center gap-2.5">
              <img
                src={currentUser.avatarUrl || 'https://api.dicebear.com/7.x/adventurer/svg?seed=fallback'}
                alt="Avatar"
                className="w-9 h-9 rounded-full bg-gray-50 border object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <h4 className="font-extrabold text-gray-800 text-xs truncate leading-tight">{currentUser.fullName}</h4>
                <p className="text-[10px] text-gray-500 font-mono truncate">{currentUser.email}</p>
                <div className="mt-1">{getRoleBadge(currentUser)}</div>
              </div>
            </div>
          </div>

          {/* List of other registered credentials */}
          <div className="px-2 max-h-56 overflow-y-auto mb-2 space-y-0.5">
            <p className="px-3 py-1.5 text-[9px] font-bold text-gray-400 uppercase tracking-widest">Danh sách tài khoản ({accounts.length})</p>
            
            {accounts.map(acc => {
              const isCurrent = acc.id === currentUser.id;
              return (
                <div
                  key={acc.id}
                  className={`group flex items-center justify-between p-1.5 rounded-lg transition-all ${
                    isCurrent ? 'bg-emerald-50/50 border border-emerald-100' : 'hover:bg-gray-50'
                  }`}
                >
                  <button
                    onClick={() => handleSwitchAccount(acc)}
                    className="flex-1 flex items-center gap-2 text-left text-xs min-w-0"
                  >
                    <img
                      src={acc.avatarUrl}
                      alt="Avatar"
                      className="w-6.5 h-6.5 rounded-full border bg-white shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="truncate">
                      <p className="font-bold text-gray-800 truncate leading-none mb-0.5 flex items-center gap-1">
                        {acc.fullName}
                        {acc.email === 'trang.ntt3@greenfield.edu.vn' && <span className="text-[9px] text-red-500 font-black">★</span>}
                      </p>
                      <p className="text-[9px] text-gray-400 font-mono truncate leading-none">{acc.email}</p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0 pl-1.5">
                    {getRoleBadge(acc)}
                    {isCurrent ? (
                      <Check size={12} className="text-emerald-600 font-bold" />
                    ) : (
                      (!acc.isAdmin && acc.email !== 'trang.ntt3@greenfield.edu.vn') && (
                        <button
                          onClick={() => handleDeleteAccount(acc.id, acc.fullName)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-50 hover:text-red-600 rounded-md transition-all text-gray-400"
                          title="Xóa tài khoản"
                        >
                          <Trash2 size={11} />
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Action Footer */}
          <div className="border-t border-gray-100 pt-2 px-2.5 flex flex-col gap-1">
            <button
              onClick={() => {
                setIsOpen(false);
                setModalTab('update');
                setShowManageModal(true);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <Settings size={13} className="text-gray-400" />
              Cấu hình tài khoản hiện tại
            </button>
            
            <button
              onClick={() => {
                setIsOpen(false);
                setModalTab('register');
                setShowManageModal(true);
              }}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/10"
            >
              <UserPlus size={13} />
              Đăng ký thêm tài khoản mới
            </button>
          </div>
        </div>
      )}

      {/* Account Settings / Registration Modal */}
      {showManageModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150">
            
            {/* Modal Tabs Header */}
            <div className="flex border-b border-gray-100 mb-5 pb-1">
              <button
                onClick={() => setModalTab('update')}
                className={`flex-1 pb-2.5 text-xs font-extrabold text-center border-b-2 transition-all ${
                  modalTab === 'update' 
                    ? 'border-emerald-600 text-emerald-700' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Cập Nhật Hồ Sơ
              </button>
              <button
                onClick={() => {
                  setModalTab('register');
                  setRegError('');
                }}
                className={`flex-1 pb-2.5 text-xs font-extrabold text-center border-b-2 transition-all ${
                  modalTab === 'register' 
                    ? 'border-emerald-600 text-emerald-700' 
                    : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                Đăng Ký Tài Khoản Mới
              </button>
            </div>

            {/* TAB 1: UPDATE CURRENT PROFILE */}
            {modalTab === 'update' && (
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                <div className="flex items-center gap-3 bg-emerald-50/30 p-3 rounded-xl border border-emerald-50 mb-1">
                  <img
                    src={currentUser.avatarUrl}
                    alt="avatar"
                    className="w-10 h-10 rounded-full border bg-white"
                  />
                  <div>
                    <h5 className="font-bold text-xs text-gray-800">{currentUser.fullName}</h5>
                    <p className="text-[10px] text-gray-500 font-mono">{currentUser.email}</p>
                    <div className="mt-0.5">{getRoleBadge(currentUser)}</div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Họ và Tên</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-gray-50/10"
                    placeholder="Nhập họ tên đầy đủ..."
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Email Học đường</label>
                  <input
                    type="email"
                    required
                    disabled={currentUser.email === 'trang.ntt3@greenfield.edu.vn'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 disabled:bg-gray-100 disabled:text-gray-500 bg-gray-50/10"
                    placeholder="Ten.gv@greenfield.edu.vn hoặc học sinh..."
                  />
                  {currentUser.email === 'trang.ntt3@greenfield.edu.vn' && (
                    <p className="text-[9px] text-amber-600 mt-1">🔒 Email của tài khoản Admin được bảo vệ, không thể sửa đổi.</p>
                  )}
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Cơ sở / Trường học</label>
                  <input
                    type="text"
                    required
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-gray-50/10"
                  />
                </div>

                {currentUser.role === 'student' && (
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Khối lớp của học sinh</label>
                    <select
                      value={grade}
                      onChange={(e) => setGrade(Number(e.target.value))}
                      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none bg-gray-50/10"
                    >
                      <option value={10}>Khối lớp 10 (Chương trình mới - Cánh Diều)</option>
                      <option value={11}>Khối lớp 11 (Chương trình mới - Kết Nối)</option>
                      <option value={12}>Khối lớp 12 (Ôn tập thi Tốt nghiệp THPT)</option>
                    </select>
                  </div>
                )}



                <div className="pt-3 flex gap-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowManageModal(false)}
                    className="flex-1 px-4 py-2 text-xs font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-md shadow-emerald-600/10"
                  >
                    Xác nhận cập nhật
                  </button>
                </div>
              </form>
            )}

            {/* TAB 2: REGISTER NEW ACCOUNT WITH VALIDATION LIMITS */}
            {modalTab === 'register' && (
              <form onSubmit={handleRegisterAccount} className="space-y-4">
                
                {/* Roster & Limit Information Dashboard */}
                <div className="bg-purple-50/50 border border-purple-100 p-3 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-bold text-purple-950">
                    <span className="flex items-center gap-1">
                      <Shield size={12} className="text-purple-600" />
                      Hạn ngạch Giáo viên:
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] ${currentTeachersCount >= 10 ? 'bg-red-100 text-red-700' : 'bg-purple-100 text-purple-700'}`}>
                      {currentTeachersCount} / 10 tài khoản
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between text-[11px] font-bold text-emerald-950 border-t border-purple-100/30 pt-1.5">
                    <span className="flex items-center gap-1">
                      <GraduationCap size={12} className="text-emerald-600" />
                      Học sinh đăng ký:
                    </span>
                    <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-100 px-2 py-0.5 rounded">
                      Không giới hạn (∞)
                    </span>
                  </div>
                </div>

                {regError && (
                  <div className="p-2.5 bg-red-50 text-red-700 rounded-xl text-[11px] font-medium border border-red-100 flex items-start gap-1.5">
                    <AlertCircle size={14} className="shrink-0 mt-0.5" />
                    <span>{regError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Họ và Tên</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    placeholder="Nhập họ tên người dùng..."
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Email học đường</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    placeholder="vd: trang.ntt3@greenfield.edu.vn"
                  />
                  <p className="text-[9px] text-gray-400 mt-1">Admin đặc biệt là email: <span className="font-mono font-bold text-emerald-600">trang.ntt3@greenfield.edu.vn</span></p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Phân quyền vai trò</label>
                    <select
                      value={regRole}
                      onChange={(e) => setRegRole(e.target.value as UserRole)}
                      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none bg-white"
                    >
                      <option value="student">Học sinh THPT</option>
                      <option value="teacher">Giáo viên Tổ Văn</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Cơ sở / Trường học</label>
                    <input
                      type="text"
                      required
                      value={regSchool}
                      onChange={(e) => setRegSchool(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                {regRole === 'student' && (
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">Khối lớp của học sinh</label>
                    <select
                      value={regGrade}
                      onChange={(e) => setRegGrade(Number(e.target.value) as Grade)}
                      className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none bg-white"
                    >
                      <option value={10}>Khối 10 (Chương trình mới - Cánh Diều)</option>
                      <option value={11}>Khối 11 (Chương trình mới - Kết Nối)</option>
                      <option value={12}>Khối 12 (Ôn thi Tốt nghiệp THPT)</option>
                    </select>
                  </div>
                )}



                {regRole === 'teacher' && currentTeachersCount >= 10 && (
                  <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-[10px] text-red-700 leading-normal">
                    ⚠️ <strong>Đã đạt giới hạn:</strong> Tổ Ngữ văn hiện có <strong>{currentTeachersCount} giáo viên</strong>. Bạn không thể thêm tài khoản giáo viên mới trừ khi xóa bớt một tài khoản giáo viên cũ từ danh sách.
                  </div>
                )}

                <div className="pt-3 flex gap-3 border-t border-gray-100">
                  <button
                    type="button"
                    onClick={() => setShowManageModal(false)}
                    className="flex-1 px-4 py-2 text-xs font-bold border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl transition-all"
                  >
                    Hủy bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={regRole === 'teacher' && currentTeachersCount >= 10}
                    className="flex-1 px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition-all shadow-md shadow-emerald-600/10 disabled:bg-gray-200 disabled:text-gray-400 disabled:shadow-none"
                  >
                    Đăng ký ngay
                  </button>
                </div>
              </form>
            )}

          </div>
        </div>
      )}


    </div>
  );
};
