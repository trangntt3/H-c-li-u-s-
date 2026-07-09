import React, { useState, useEffect } from 'react';
import { Resource, User, UserProgress, SyncItem, ResourceType, Grade } from './types';
import { INITIAL_RESOURCES, HIGH_SCHOOL_TOPICS, INITIAL_USER, MOCK_PROGRESS, INITIAL_ACCOUNTS, ADMIN_USER } from './data';
import { GreenfieldLogo } from './components/GreenfieldLogo';
import { UserManagement } from './components/UserManagement';
import { OfflineSyncManager } from './components/OfflineSyncManager';
import { ReportExporter } from './components/ReportExporter';
import { IntroContact } from './components/IntroContact';
import { ResourceCard } from './components/ResourceCard';
import { 
  Menu, X, BookOpen, FileText, Search, GraduationCap, PlusCircle, 
  AlertCircle, LayoutGrid, Info, Check, Sparkles, Filter, 
  Trash2, Globe, HeartHandshake, BookCopy, Radio, ClipboardCheck, Cloud
} from 'lucide-react';
import { initAuth, googleSignIn, logout } from './lib/firebaseAuth';
import { getOrCreateFolder, listFilesInFolder, uploadFileToDrive, uploadMockFileToDrive, DriveFile } from './lib/googleDrive';
import { GoogleDriveManager } from './components/GoogleDriveManager';

export default function App() {
  // Mobile menu toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // States for Network and Offline Sync
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [syncQueue, setSyncQueue] = useState<SyncItem[]>([]);

  // States for User, Accounts, and Progress
  const [accounts, setAccounts] = useState<User[]>(() => {
    const saved = localStorage.getItem('greenfield_accounts');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (!parsed.some((u: User) => u.email === 'trang.ntt3@greenfield.edu.vn')) {
          return [ADMIN_USER, ...parsed];
        }
        return parsed;
      } catch (e) {
        return INITIAL_ACCOUNTS;
      }
    }
    return INITIAL_ACCOUNTS;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('greenfield_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return INITIAL_USER;
      }
    }
    return INITIAL_USER;
  });
  
  const [progress, setProgress] = useState<UserProgress>(() => {
    const saved = localStorage.getItem('greenfield_progress');
    return saved ? JSON.parse(saved) : MOCK_PROGRESS;
  });

  // State for Resources List (starts with pre-configured mock curriculum, supports teacher uploads!)
  const [resources, setResources] = useState<Resource[]>(() => {
    const saved = localStorage.getItem('greenfield_resources');
    return saved ? JSON.parse(saved) : INITIAL_RESOURCES;
  });

  // Search, Filters & Navigation
  const [activeTab, setActiveTab] = useState<string>('trangchu');
  const [selectedGrade, setSelectedGrade] = useState<0 | 10 | 11 | 12>(0); // 0 means 'Tất cả'
  const [selectedTopic, setSelectedTopic] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchFieldText, setSearchFieldText] = useState<string>('');

  // Teacher Upload Material Modal state
  const [showTeacherUpload, setShowTeacherUpload] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newGrade, setNewGrade] = useState<Grade>(12);
  const [newType, setNewType] = useState<ResourceType>('lecture');
  const [newTopic, setNewTopic] = useState('');
  const [newAuthor, setNewAuthor] = useState('');
  const [newSnippet, setNewSnippet] = useState('');
  const [newTags, setNewTags] = useState('');
  
  // File upload state for teacher's materials
  const [uploadFileName, setUploadFileName] = useState('');
  const [uploadFileSize, setUploadFileSize] = useState('');
  const [uploadFileError, setUploadFileError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Google Drive Integration States
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [driveUser, setDriveUser] = useState<any | null>(null);
  const [driveAccessToken, setDriveAccessToken] = useState<string | null>(null);
  const [driveFolderId, setDriveFolderId] = useState<string | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [isConnectingDrive, setIsConnectingDrive] = useState<boolean>(false);
  const [isLoadingDriveFiles, setIsLoadingDriveFiles] = useState<boolean>(false);
  const [saveToDrive, setSaveToDrive] = useState<boolean>(true);
  const [showDrivePanel, setShowDrivePanel] = useState<boolean>(false);

  // Initialize auth state listener
  useEffect(() => {
    const unsubscribe = initAuth(
      async (user, token) => {
        setDriveUser(user);
        setDriveAccessToken(token);
        try {
          setIsLoadingDriveFiles(true);
          const folderId = await getOrCreateFolder('Greenfield School - Học liệu số Ngữ văn', token);
          setDriveFolderId(folderId);
          const files = await listFilesInFolder(folderId, token);
          setDriveFiles(files);
        } catch (e) {
          console.error('Lỗi khi tải thông tin Google Drive:', e);
        } finally {
          setIsLoadingDriveFiles(false);
        }
      },
      () => {
        setDriveUser(null);
        setDriveAccessToken(null);
        setDriveFolderId(null);
        setDriveFiles([]);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleConnectDrive = async () => {
    setIsConnectingDrive(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setDriveUser(res.user);
        setDriveAccessToken(res.accessToken);
        const folderId = await getOrCreateFolder('Greenfield School - Học liệu số Ngữ văn', res.accessToken);
        setDriveFolderId(folderId);
        const files = await listFilesInFolder(folderId, res.accessToken);
        setDriveFiles(files);
        alert('🎉 Liên kết tài khoản Google Drive thành công! Toàn bộ tệp học liệu được đồng bộ vào thư mục chỉ định.');
      }
    } catch (error) {
      console.error('Lỗi liên kết Google Drive:', error);
      alert('❌ Liên kết Google Drive thất bại. Vui lòng xác thực lại quyền truy cập.');
    } finally {
      setIsConnectingDrive(false);
    }
  };

  const handleDisconnectDrive = async () => {
    if (window.confirm('Bạn có chắc chắn muốn ngắt liên kết Google Drive và đăng xuất khỏi Google?')) {
      await logout();
      setDriveUser(null);
      setDriveAccessToken(null);
      setDriveFolderId(null);
      setDriveFiles([]);
      alert('🔌 Đã ngắt liên kết Google Drive.');
    }
  };

  const handleRefreshDriveFiles = async () => {
    if (!driveAccessToken || !driveFolderId) return;
    setIsLoadingDriveFiles(true);
    try {
      const files = await listFilesInFolder(driveFolderId, driveAccessToken);
      setDriveFiles(files);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingDriveFiles(false);
    }
  };

  // Synchronize States to LocalStorage on modifications
  useEffect(() => {
    localStorage.setItem('greenfield_accounts', JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    localStorage.setItem('greenfield_user', JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('greenfield_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem('greenfield_resources', JSON.stringify(resources));
  }, [resources]);

  // Pre-set teacher author and reset file state when opening upload modal
  useEffect(() => {
    if (showTeacherUpload && currentUser) {
      setNewAuthor(currentUser.fullName);
      setUploadFileName('');
      setUploadFileSize('');
      setUploadFileError('');
      setSelectedFile(null);
    }
  }, [showTeacherUpload, currentUser]);

  // Load offline queue initially
  useEffect(() => {
    const savedQueue = localStorage.getItem('greenfield_sync_queue');
    if (savedQueue) {
      setSyncQueue(JSON.parse(savedQueue));
    }
  }, []);

  const saveSyncQueueToStorage = (updatedQueue: SyncItem[]) => {
    setSyncQueue(updatedQueue);
    localStorage.setItem('greenfield_sync_queue', JSON.stringify(updatedQueue));
  };

  // Helper to log offline/online actions
  const queueSyncAction = (action: 'view' | 'download' | 'complete' | 'score' | 'update_profile', payload: any, resourceId?: string) => {
    const newItem: SyncItem = {
      id: `sync-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      action,
      resourceId,
      payload,
      timestamp: new Date().toISOString(),
      status: isOnline ? 'synced' : 'pending'
    };

    const updatedQueue = [...syncQueue, newItem];
    saveSyncQueueToStorage(updatedQueue);

    // If online, immediately resolve
    if (isOnline) {
      console.log(`Action [${action}] synchronized instantly with school cloud.`);
    }
  };

  // Trigger full sync simulation
  const handleTriggerSync = async () => {
    const updatedQueue = syncQueue.map(item => {
      if (item.status === 'pending') {
        return { ...item, status: 'synced' as const };
      }
      return item;
    });
    saveSyncQueueToStorage(updatedQueue);
    alert('🟢 Đồng bộ dữ liệu ngoại tuyến thành công! Các hoạt động, tệp tin đã tải, điểm trắc nghiệm của bạn đã được kết nối lại với hệ thống giáo vụ trung tâm THPT Greenfield.');
  };

  const handleClearSyncQueue = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa lịch sử đệm tương tác ngoại tuyến không?')) {
      saveSyncQueueToStorage([]);
    }
  };

  // Interactions logged in state and offline queue
  const handleViewResource = (resourceId: string) => {
    const hasViewed = progress.viewedResourceIds.includes(resourceId);
    let updatedViewed = progress.viewedResourceIds;
    if (!hasViewed) {
      updatedViewed = [...progress.viewedResourceIds, resourceId];
    }

    const updatedProgress = {
      ...progress,
      viewedResourceIds: updatedViewed,
      lastActive: new Date().toISOString()
    };
    setProgress(updatedProgress);

    // Dynamic views increment simulation
    setResources(prev => prev.map(res => {
      if (res.id === resourceId) {
        return { ...res, views: res.views + 1 };
      }
      return res;
    }));

    const targetResource = resources.find(r => r.id === resourceId);
    queueSyncAction('view', { title: targetResource?.title || resourceId }, resourceId);
  };

  const handleDownloadResource = (resourceId: string) => {
    const hasDownloaded = progress.downloadedResourceIds.includes(resourceId);
    let updatedDownloads = progress.downloadedResourceIds;
    if (!hasDownloaded) {
      updatedDownloads = [...progress.downloadedResourceIds, resourceId];
    }

    const updatedProgress = {
      ...progress,
      downloadedResourceIds: updatedDownloads,
      lastActive: new Date().toISOString()
    };
    setProgress(updatedProgress);

    // Dynamic downloads increment simulation
    setResources(prev => prev.map(res => {
      if (res.id === resourceId) {
        return { ...res, downloads: res.downloads + 1 };
      }
      return res;
    }));

    const targetResource = resources.find(r => r.id === resourceId);
    queueSyncAction('download', { title: targetResource?.title || resourceId }, resourceId);
  };

  const handleQuizSubmit = (resourceId: string, score: number) => {
    // Both completed and quiz scores are registered
    const updatedQuizScores = {
      ...progress.quizScores,
      [resourceId]: score
    };

    const hasCompleted = progress.completedResourceIds.includes(resourceId);
    let updatedCompleted = progress.completedResourceIds;
    if (!hasCompleted) {
      updatedCompleted = [...progress.completedResourceIds, resourceId];
    }

    const updatedProgress = {
      ...progress,
      completedResourceIds: updatedCompleted,
      quizScores: updatedQuizScores,
      lastActive: new Date().toISOString()
    };
    setProgress(updatedProgress);

    const targetResource = resources.find(r => r.id === resourceId);
    queueSyncAction('score', { title: targetResource?.title || resourceId, score }, resourceId);
  };

  const processUploadedFile = (file: File) => {
    setUploadFileError('');
    const allowedExtensions = ['pdf', 'docx', 'pptx', 'mp4', 'jpg', 'jpeg', 'png'];
    const fileName = file.name;
    const fileExtension = fileName.split('.').pop()?.toLowerCase() || '';

    if (!allowedExtensions.includes(fileExtension)) {
      setUploadFileError(`⚠️ Định dạng tệp .${fileExtension} không được hỗ trợ. Vui lòng tải lên tệp: PDF, DOCX, PPTX, MP4, JPG hoặc PNG.`);
      setUploadFileName('');
      setUploadFileSize('');
      setSelectedFile(null);
      return;
    }

    // Convert file size to human-readable format
    const sizeInMB = file.size / (1024 * 1024);
    const sizeString = sizeInMB < 0.1 
      ? `${Math.round(file.size / 1024)} KB` 
      : `${sizeInMB.toFixed(1)} MB`;

    setUploadFileName(fileName);
    setUploadFileSize(sizeString);
    setSelectedFile(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  // Teacher tool: Create new digital resource
  const handleTeacherUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role !== 'teacher') {
      alert('🔒 Chỉ vai trò Giáo viên mới có quyền đăng tải học liệu mới.');
      return;
    }

    if (!uploadFileName) {
      setUploadFileError('⚠️ Vui lòng kéo thả hoặc chọn tệp học liệu để tải lên.');
      return;
    }

    let uploadedDriveFileUrl = '';
    let isSyncedToDrive = false;

    if (driveAccessToken && driveFolderId && saveToDrive) {
      try {
        let driveFileResult;
        if (selectedFile) {
          driveFileResult = await uploadFileToDrive(selectedFile, driveFolderId, driveAccessToken);
        } else {
          // Fallback mockup text upload
          const mockContent = `HỌC LIỆU GREENFIELD SCHOOL\nTiêu đề: ${newTitle}\nChủ đề: ${newTopic}\nNgười soạn: ${newAuthor}\nMô tả: ${newDesc}\nNội dung:\n${newSnippet}`;
          driveFileResult = await uploadMockFileToDrive(`${newTitle}.txt`, mockContent, 'text/plain', driveFolderId, driveAccessToken);
        }
        if (driveFileResult && driveFileResult.webViewLink) {
          uploadedDriveFileUrl = driveFileResult.webViewLink;
          isSyncedToDrive = true;
        }
        // Reload files list
        const files = await listFilesInFolder(driveFolderId, driveAccessToken);
        setDriveFiles(files);
      } catch (err) {
        console.error('Lỗi đồng bộ Google Drive:', err);
      }
    }

    const isAutoApproved = currentUser.isModerator || currentUser.email === 'thom.nth@greenfield.edu.vn';
    const initialStatus = isAutoApproved ? 'approved' : 'pending';

    const newResource: Resource = {
      id: `res-custom-${Date.now()}`,
      title: newTitle,
      description: newDesc,
      type: newType,
      grade: newGrade,
      topic: newTopic || 'Chủ đề tổng hợp',
      author: newAuthor,
      downloadUrl: uploadedDriveFileUrl || `#download-${encodeURIComponent(uploadFileName)}`,
      views: 0,
      downloads: 0,
      size: uploadFileSize || '3.5 MB',
      uploadDate: new Date().toISOString().split('T')[0],
      contentSnippet: newSnippet || 'Nội dung tóm tắt sơ lược bài học đang được biên soạn...',
      tags: newTags ? newTags.split(',').map(t => t.trim()) : ['Tài liệu mới', 'THPT', uploadFileName.split('.').pop()?.toUpperCase() || 'FILE'],
      status: initialStatus
    };

    const updatedResources = [...resources, newResource];
    setResources(updatedResources);
    setShowTeacherUpload(false);
    
    // Clear form
    setNewTitle('');
    setNewDesc('');
    setNewTopic('');
    setNewSnippet('');
    setNewTags('');
    setUploadFileName('');
    setUploadFileSize('');
    setUploadFileError('');
    setSelectedFile(null);

    if (isSyncedToDrive) {
      if (isAutoApproved) {
        alert(`🎉 Thành công! Bài giảng "${newTitle}" kèm tệp "${uploadFileName}" đã được đăng tải, tự động phê duyệt và ĐỒNG BỘ thành công lên Google Drive.`);
      } else {
        alert(`🎉 Thành công! Bài giảng "${newTitle}" đã được đăng tải (trạng thái: Chờ duyệt) và ĐỒNG BỘ thành công lên Google Drive. Vui lòng đợi cô Ngô Thị Hương Thơm phê duyệt.`);
      }
    } else {
      if (isAutoApproved) {
        alert(`🎉 Thành công! Thầy cô đã đăng tải bài giảng "${newTitle}" và được phê duyệt công khai ngay lập tức.`);
      } else {
        alert(`🎉 Thành công! Bài giảng "${newTitle}" đã được đăng tải lên hệ thống ở trạng thái Chờ duyệt. Học liệu sẽ khả dụng sau khi cô Ngô Thị Hương Thơm phê duyệt.`);
      }
    }
  };

  const handleApproveResource = (id: string) => {
    setResources(prev => prev.map(res => {
      if (res.id === id) {
        return { 
          ...res, 
          status: 'approved',
          approvedBy: currentUser.fullName
        };
      }
      return res;
    }));
    alert('✅ Phê duyệt học liệu thành công! Tài liệu này hiện đã sẵn sàng hiển thị công khai cho tất cả học sinh.');
  };

  const handleRejectResource = (id: string) => {
    if (window.confirm('Bạn có chắc chắn muốn từ chối phê duyệt tài liệu này? (Học sinh sẽ không thấy tài liệu này)')) {
      setResources(prev => prev.map(res => {
        if (res.id === id) {
          return { 
            ...res, 
            status: 'rejected'
          };
        }
        return res;
      }));
      alert('❌ Đã đánh dấu Từ chối đối với học liệu này.');
    }
  };

  // Nav categories mapped to resource types
  const NAV_ITEMS = [
    { id: 'trangchu', label: 'Trang chủ', icon: LayoutGrid },
    { id: 'lecture', label: 'Bài giảng điện tử', icon: BookOpen },
    { id: 'infographic', label: 'Đồ hoạ thông tin', icon: Sparkles },
    { id: 'worksheet', label: 'Phiếu học tập', icon: ClipboardCheck },
    { id: 'collection', label: 'Tài liệu sưu tầm', icon: BookCopy },
    { id: 'video', label: 'Video bài giảng', icon: Radio },
    { id: 'timkiem', label: 'Tìm kiếm học liệu', icon: Search },
    { id: 'lienhe', label: 'Giới thiệu & Liên hệ', icon: HeartHandshake }
  ];

  // Filtering Resources based on tabs and criteria
  const filteredResources = resources.filter(res => {
    // 1. Filter by navigation tab
    if (activeTab !== 'trangchu' && activeTab !== 'timkiem' && activeTab !== 'lienhe') {
      if (res.type !== activeTab) return false;
    }

    // 2. Filter by Grade
    if (selectedGrade !== 0 && res.grade !== selectedGrade) return false;

    // 3. Filter by Topic
    if (selectedTopic !== '' && res.topic !== selectedTopic) return false;

    // 4. Filter by Search Query (if on Search Tab or query active)
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = res.title.toLowerCase().includes(q);
      const matchDesc = res.description.toLowerCase().includes(q);
      const matchTopic = res.topic.toLowerCase().includes(q);
      const matchAuthor = res.author.toLowerCase().includes(q);
      const matchTags = res.tags.some(t => t.toLowerCase().includes(q));

      if (!matchTitle && !matchDesc && !matchTopic && !matchAuthor && !matchTags) {
        return false;
      }
    }

    // 5. Filter by approval status: students & guests can only see approved items
    const isTeacherOrModerator = currentUser.role === 'teacher' || currentUser.isModerator;
    if (!isTeacherOrModerator) {
      if (res.status === 'pending' || res.status === 'rejected') {
        return false;
      }
    }

    return true;
  });

  // Topics corresponding to the selected grade (or all grades)
  const getTopicsList = () => {
    if (selectedGrade === 0) {
      return [...HIGH_SCHOOL_TOPICS[10], ...HIGH_SCHOOL_TOPICS[11], ...HIGH_SCHOOL_TOPICS[12]];
    }
    return HIGH_SCHOOL_TOPICS[selectedGrade] || [];
  };

  const currentTopics = getTopicsList();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(searchFieldText);
    setActiveTab('timkiem');
  };

  const handleClearSearch = () => {
    setSearchFieldText('');
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans" id="applet-container">
      
      {/* Top Banner indicating Offline Simulation Connection Toggles */}
      {!isOnline && (
        <div className="bg-amber-600 text-white text-xs py-2 px-4 text-center font-bold flex items-center justify-center gap-2 animate-pulse shrink-0">
          <AlertCircle size={14} />
          <span>Hệ thống đang hoạt động NGOẠI TUYẾN. Kết quả học tập được lưu cục bộ và sẽ tự động đồng bộ khi khôi phục mạng.</span>
          <button 
            onClick={() => {
              setIsOnline(true);
              handleTriggerSync();
            }} 
            className="underline bg-amber-700/50 hover:bg-amber-800/60 px-2 py-0.5 rounded transition-all ml-2"
          >
            Bật mạng trực tuyến ngay
          </button>
        </div>
      )}

      {/* Primary Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40 shadow-xs shrink-0" id="main-header">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
          
          {/* Logo Brand area */}
          <div className="flex items-center gap-3">
            <GreenfieldLogo variant="compact" size="md" />
            <div className="hidden lg:block h-6 w-px bg-gray-200 mx-2"></div>
            <span className="hidden lg:inline-block text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full uppercase tracking-wider">
              Học Liệu Số Ngữ Văn THPT
            </span>
          </div>

          {/* Quick Header Search (Desktop Only) */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md relative" id="header-search-form">
            <input
              type="text"
              value={searchFieldText}
              onChange={(e) => setSearchFieldText(e.target.value)}
              placeholder="Tìm kiếm tác phẩm, bài giảng, phiếu học tập..."
              className="w-full pl-9 pr-8 py-1.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all bg-gray-50/50"
            />
            <Search className="absolute left-3 top-2.5 text-gray-400" size={13} />
            {searchFieldText && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600 text-xs font-bold"
              >
                X
              </button>
            )}
          </form>

          {/* User management & Sync Status Indicator */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-lg">
              <span className={`inline-block w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
              <span className="text-[10px] font-mono text-gray-600 hidden sm:inline">
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>

            <UserManagement
              currentUser={currentUser}
              onUserChange={setCurrentUser}
              accounts={accounts}
              onAccountsChange={setAccounts}
              isOnline={isOnline}
              queueSyncAction={queueSyncAction}
            />

            {/* Mobile menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors border border-gray-100"
              id="mobile-menu-toggle-btn"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-7xl w-full mx-auto" id="main-content-layout">
        
        {/* Navigation Sidebar (Desktop) */}
        <nav className="hidden lg:block w-64 bg-white border-r border-gray-100 p-5 shrink-0" id="desktop-sidebar-nav">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Danh mục học liệu số</p>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const IconComp = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSelectedTopic(''); // Reset topic when changing tab
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                    activeTab === item.id
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                      : 'text-gray-600 hover:bg-emerald-50/50 hover:text-emerald-700'
                  }`}
                  id={`nav-item-${item.id}`}
                >
                  <IconComp size={15} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Thông tin chuyên mục</p>
            <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 text-[10px] text-gray-500 leading-relaxed">
              <p className="font-semibold text-gray-700">Tổ Ngữ Văn THPT</p>
              <p className="mt-1">Thiết lập học hiệu số bám sát chuẩn đổi mới 2018 Bộ Giáo dục. Cho phép học sinh học sâu rộng, đa năng lực.</p>
            </div>
          </div>
        </nav>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-16 bg-white z-30 flex flex-col p-5 border-t border-gray-100 animate-in slide-in-from-top-4 duration-150" id="mobile-navigation-drawer">
            {/* Quick Search on Mobile Drawer */}
            <form onSubmit={(e) => { handleSearchSubmit(e); setMobileMenuOpen(false); }} className="relative mb-5">
              <input
                type="text"
                value={searchFieldText}
                onChange={(e) => setSearchFieldText(e.target.value)}
                placeholder="Tìm kiếm tài liệu, thơ ca..."
                className="w-full pl-9 pr-8 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none"
              />
              <Search className="absolute left-3 top-3 text-gray-400" size={13} />
            </form>

            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Danh mục học tập</p>
            <div className="space-y-1 overflow-y-auto flex-1">
              {NAV_ITEMS.map((item) => {
                const IconComp = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setSelectedTopic('');
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all text-left ${
                      activeTab === item.id
                        ? 'bg-emerald-600 text-white'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <IconComp size={15} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-gray-100 pt-4 mt-4 text-center">
              <p className="text-[10px] text-gray-400">Greenfield School Literature Center © 2026</p>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-x-hidden space-y-6">

          {/* Hero Banner (Only shown on Home Tab) */}
          {activeTab === 'trangchu' && (
            <div className="bg-gradient-to-r from-[#205139] to-[#39a66d] rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-lg" id="welcome-hero-banner">
              <div className="absolute right-0 bottom-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-10 -mb-10"></div>
              
              <div className="relative z-10 max-w-xl space-y-3">
                <span className="bg-white/10 border border-white/20 text-emerald-100 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  Cổng học liệu số thông minh
                </span>
                <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-tight">
                  Khơi Nguồn Cảm Hứng Văn Học THPT
                </h1>
                <p className="text-xs md:text-sm text-emerald-100/90 leading-relaxed">
                  Chào mừng thầy cô và các bạn học sinh đến với kho bài giảng điện tử tương tác, đồ họa khái niệm và phiếu tự học Ngữ văn của trường THPT Greenfield.
                </p>
                <div className="pt-2 flex flex-wrap gap-2">
                  <button
                    onClick={() => setActiveTab('lecture')}
                    className="px-4 py-1.5 bg-white text-emerald-950 font-bold rounded-xl text-xs transition-all hover:bg-emerald-50 shadow-sm"
                  >
                    Khám phá Bài giảng
                  </button>
                  <button
                    onClick={() => setActiveTab('lienhe')}
                    className="px-4 py-1.5 bg-emerald-700/50 hover:bg-emerald-700/70 text-white font-bold rounded-xl text-xs border border-emerald-500/30 transition-all"
                  >
                    Thông tin Liên hệ
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Moderator Control Panel (Visible only to Cô Ngô Thị Hương Thơm - isModerator) */}
          {currentUser.isModerator && (
            <div className="bg-[#1e102f] text-white rounded-3xl p-6 shadow-xl border border-purple-800/40 space-y-5 animate-in fade-in slide-in-from-top-3 duration-300" id="moderator-dashboard">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-purple-800/20 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-purple-950 rounded-full flex items-center justify-center border border-purple-800">
                    <BookOpen className="text-purple-300" size={20} />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm tracking-tight text-purple-200 uppercase flex items-center gap-1.5">
                      <span>Cổng Kiểm Duyệt Học Liệu Duy Nhất</span>
                      <span className="text-[10px] bg-purple-600 text-white px-2 py-0.5 rounded-full font-bold normal-case">Cô Ngô Thị Hương Thơm</span>
                    </h3>
                    <p className="text-xs text-purple-400 mt-0.5">Toàn bộ tài liệu giáo viên khác tải lên cần được cô phê duyệt trước khi xuất bản rộng rãi.</p>
                  </div>
                </div>
                <div className="bg-purple-950/80 border border-purple-800/60 px-3 py-1.5 rounded-xl text-xs font-bold font-mono text-purple-300">
                  Học liệu chờ duyệt: <span className="text-purple-400 font-extrabold">{resources.filter(r => r.status === 'pending').length}</span>
                </div>
              </div>

              {/* Pending resources list */}
              {resources.filter(r => r.status === 'pending').length === 0 ? (
                <div className="text-center py-6 bg-purple-950/20 rounded-2xl border border-purple-900/30 border-dashed">
                  <Check size={28} className="text-emerald-400 mx-auto mb-2" />
                  <p className="text-xs font-bold text-purple-200">Không có học liệu nào đang chờ phê duyệt.</p>
                  <p className="text-[10px] text-purple-400 mt-1">Cổng kiểm duyệt sạch sẽ. Cảm ơn cô đã hỗ trợ Tổ Ngữ văn!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resources.filter(r => r.status === 'pending').map((res) => (
                    <div key={res.id} className="bg-purple-950/40 border border-purple-900/40 p-4 rounded-2xl flex flex-col justify-between space-y-3.5">
                      <div>
                        <div className="flex items-center justify-between text-[10px] text-purple-400 font-mono">
                          <span>Người soạn: <strong className="text-purple-200">{res.author}</strong></span>
                          <span>{res.uploadDate}</span>
                        </div>
                        <h4 className="font-bold text-xs text-white mt-1.5 leading-normal">{res.title}</h4>
                        <p className="text-[11px] text-purple-300 mt-1 line-clamp-2">{res.description}</p>
                        <div className="mt-2 flex gap-1.5 flex-wrap">
                          <span className="text-[9px] bg-purple-900/40 border border-purple-800/60 text-purple-300 px-2 py-0.5 rounded-lg">
                            Khối {res.grade}
                          </span>
                          <span className="text-[9px] bg-purple-900/40 border border-purple-800/60 text-purple-300 px-2 py-0.5 rounded-lg uppercase">
                            {res.type}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2 border-t border-purple-900/20 pt-3">
                        <button
                          onClick={() => {
                            // Trigger the learned preview trigger dynamically
                            const previewBtn = document.getElementById(`open-preview-button-${res.id}`);
                            if (previewBtn) previewBtn.click();
                          }}
                          className="flex-1 px-3 py-1.5 bg-purple-900 hover:bg-purple-850 text-white font-bold rounded-xl text-[10px] transition-all border border-purple-800"
                        >
                          Đọc trước
                        </button>
                        <button
                          onClick={() => handleRejectResource(res.id)}
                          className="px-3 py-1.5 bg-red-950/40 hover:bg-red-950/60 text-red-300 font-bold rounded-xl text-[10px] transition-all border border-red-900/30"
                        >
                          Từ chối
                        </button>
                        <button
                          onClick={() => handleApproveResource(res.id)}
                          className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-[10px] transition-all shadow-md shadow-emerald-600/10"
                        >
                          Phê duyệt
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Teacher administrative control Panel (Visible only to Teachers) */}
          {currentUser.role === 'teacher' && (
            <div className="bg-purple-50/50 border border-purple-100 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-purple-100 text-purple-700 rounded-xl border border-purple-200">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-sm">Giao diện Giáo án Giáo viên (Tổ Ngữ văn)</h4>
                  <p className="text-xs text-gray-500">Thầy cô có thể tạo/đăng tài liệu tự học, bài trắc nghiệm đọc hiểu mới để học sinh kiểm tra.</p>
                </div>
              </div>

              <button
                onClick={() => setShowTeacherUpload(true)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm shadow-purple-600/10 shrink-0"
                id="open-teacher-upload-btn"
              >
                <PlusCircle size={14} />
                Đăng học liệu số mới
              </button>
            </div>
          )}

          {/* Student Academic performance dashboard (Available only to Students, shown on Home, Search or Worksheets tabs) */}
          {currentUser.role === 'student' && (activeTab === 'trangchu' || activeTab === 'worksheet') && (
            <ReportExporter
              currentUser={currentUser}
              progress={progress}
              resources={resources}
            />
          )}

          {/* Offline Sync and Simulation Dashboard panel (All users see, great for demonstration) */}
          {(activeTab === 'trangchu' || activeTab === 'timkiem') && (
            <OfflineSyncManager
              isOnline={isOnline}
              onToggleConnection={() => setIsOnline(!isOnline)}
              syncQueue={syncQueue}
              onTriggerSync={handleTriggerSync}
              onClearQueue={handleClearSyncQueue}
            />
          )}

          {/* Google Drive Integration Panel */}
          {(activeTab === 'trangchu' || activeTab === 'timkiem') && (
            <GoogleDriveManager
              driveUser={driveUser}
              driveAccessToken={driveAccessToken}
              driveFiles={driveFiles}
              isConnectingDrive={isConnectingDrive}
              isLoadingDriveFiles={isLoadingDriveFiles}
              onConnect={handleConnectDrive}
              onDisconnect={handleDisconnectDrive}
              onRefresh={handleRefreshDriveFiles}
              onUploadSuccess={(newFile) => {
                setDriveFiles([newFile, ...driveFiles]);
              }}
              folderId={driveFolderId}
            />
          )}

          {/* Core Curriculum Grid: Lessons, Lectures, Worksheets */}
          {activeTab !== 'lienhe' && (
            <div className="space-y-4" id="curriculum-container">
              
              {/* Toolbar filters: Grade and Learning topics */}
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-xs flex flex-col gap-4">
                
                {/* 1. Grade Filters */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-50 pb-3">
                  <div className="flex items-center gap-2">
                    <Filter size={14} className="text-emerald-600" />
                    <span className="text-xs font-extrabold text-gray-900 uppercase">Phân loại Khối lớp</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      onClick={() => { setSelectedGrade(0); setSelectedTopic(''); }}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                        selectedGrade === 0 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                    >
                      Tất cả khối lớp
                    </button>
                    <button
                      onClick={() => { setSelectedGrade(10); setSelectedTopic(''); }}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                        selectedGrade === 10 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                    >
                      Lớp 10 (Sách mới)
                    </button>
                    <button
                      onClick={() => { setSelectedGrade(11); setSelectedTopic(''); }}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                        selectedGrade === 11 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                    >
                      Lớp 11 (Sách mới)
                    </button>
                    <button
                      onClick={() => { setSelectedGrade(12); setSelectedTopic(''); }}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                        selectedGrade === 12 
                          ? 'bg-emerald-600 text-white' 
                          : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                      }`}
                    >
                      Lớp 12 (Ôn thi tốt nghiệp)
                    </button>
                  </div>
                </div>

                {/* 2. Visual Learning Topics list */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                    <BookOpen size={13} className="text-emerald-600" />
                    <span>Lọc theo Chủ đề học tập chi tiết</span>
                  </div>
                  
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto py-1 pr-2">
                    <button
                      onClick={() => setSelectedTopic('')}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                        selectedTopic === ''
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
                          : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      Tất cả chủ đề
                    </button>
                    {currentTopics.map((topic, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedTopic(topic)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all ${
                          selectedTopic === topic
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold'
                            : 'bg-white text-gray-500 border-gray-100 hover:border-gray-200'
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Active Search indicators */}
              {searchQuery && (
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 flex justify-between items-center text-xs">
                  <p className="text-emerald-800">
                    Đang hiển thị kết quả tìm kiếm cho: <strong>"{searchQuery}"</strong> ({filteredResources.length} tài liệu)
                  </p>
                  <button
                    onClick={handleClearSearch}
                    className="text-emerald-600 hover:text-emerald-800 font-bold underline"
                  >
                    Xóa tìm kiếm
                  </button>
                </div>
              )}

              {/* Resource grid cards */}
              {filteredResources.length === 0 ? (
                <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center max-w-xl mx-auto space-y-4">
                  <AlertCircle size={40} className="text-gray-300 mx-auto" />
                  <h4 className="font-bold text-gray-800 text-sm">Không tìm thấy tài liệu học liệu phù hợp</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Hiện chưa có học liệu số nào thuộc khối lớp, chủ đề học tập hoặc từ khóa bạn đang tìm kiếm. Thầy cô Tổ Ngữ văn đang tiếp tục bổ sung tư liệu mới hằng ngày.
                  </p>
                  <button
                    onClick={() => { setSelectedGrade(0); setSelectedTopic(''); handleClearSearch(); }}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all"
                  >
                    Xem tất cả tài liệu học thuật
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" id="resources-grid-layout">
                  {filteredResources.map((res) => (
                    <ResourceCard
                      key={res.id}
                      resource={res}
                      currentUser={currentUser}
                      progress={progress}
                      onView={handleViewResource}
                      onDownload={handleDownloadResource}
                      onQuizSubmit={handleQuizSubmit}
                      isOnline={isOnline}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Info and Contact View (Lien He) */}
          {activeTab === 'lienhe' && (
            <IntroContact />
          )}

        </main>
      </div>

      {/* Main Footer Copyright */}
      <footer className="bg-white border-t border-gray-100 py-8 shrink-0" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 md:px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-3">
            <GreenfieldLogo variant="circles-only" size="sm" />
            <div className="text-left">
              <p className="text-xs font-extrabold text-gray-800 tracking-wide uppercase leading-none">GREENFIELD SCHOOL</p>
              <p className="text-[10px] text-gray-400 mt-1">Happy School - An education from the heart within</p>
            </div>
          </div>

          {/* Strict Copyright label required by user */}
          <div className="text-center md:text-right space-y-1">
            <p className="text-xs text-gray-800 font-semibold uppercase">
              Bản quyền thuộc Tổ Ngữ văn - Greenfield School
            </p>
            <p className="text-[10px] text-gray-400">
              Phát triển bởi Cổng học liệu số thông minh Greenfield School © 2026. Mọi quyền được bảo lưu.
            </p>
          </div>
        </div>
      </footer>

      {/* TEACHER UPLOAD NEW LEARNING DOCUMENT MODAL */}
      {showTeacherUpload && currentUser.role === 'teacher' && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 shadow-2xl border border-gray-100 animate-in zoom-in-95 duration-150 my-8">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <PlusCircle className="text-purple-600" size={18} />
                Đăng Tải Học Liệu Số Chuyên Đề Mới
              </h3>
              <button
                onClick={() => setShowTeacherUpload(false)}
                className="text-gray-400 hover:text-gray-600 text-sm font-semibold p-1"
                id="close-teacher-upload-modal"
              >
                Đóng
              </button>
            </div>

            <form onSubmit={handleTeacherUploadSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Tiêu đề học liệu số</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-gray-50/20"
                  placeholder="Ví dụ: Bài giảng: Phân tích bài thơ Tây Tiến..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Khối Lớp THPT</label>
                  <select
                    value={newGrade}
                    onChange={(e) => setNewGrade(Number(e.target.value) as Grade)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none"
                  >
                    <option value={10}>Khối 10 (Cánh diều/Kết nối)</option>
                    <option value={11}>Khối 11 (Cánh diều/Kết nối)</option>
                    <option value={12}>Khối 12 (Ôn thi THPT)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Định dạng tư liệu</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as ResourceType)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none"
                  >
                    <option value="lecture">Bài giảng điện tử</option>
                    <option value="infographic">Đồ hoạ thông tin</option>
                    <option value="worksheet">Phiếu học tập</option>
                    <option value="collection">Tài liệu sưu tầm</option>
                    <option value="video">Video giảng dạy</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Chủ đề bài học</label>
                <input
                  type="text"
                  required
                  value={newTopic}
                  onChange={(e) => setNewTopic(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-gray-50/20"
                  placeholder="Ví dụ: Thơ ca kháng chiến chống Pháp"
                />
              </div>

              {/* Drag and Drop File Upload Area */}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">
                  Đính kèm tệp học liệu (PDF, DOCX, PPTX, MP4, JPG, PNG)
                </label>
                
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-xl p-4 text-center transition-all relative cursor-pointer ${
                    isDragging 
                      ? 'border-purple-500 bg-purple-50/30' 
                      : uploadFileName 
                        ? 'border-emerald-500 bg-emerald-50/10' 
                        : 'border-gray-200 hover:border-purple-300 hover:bg-gray-50/50'
                  }`}
                >
                  <input
                    type="file"
                    id="teacher-file-uploader"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept=".pdf,.docx,.pptx,.mp4,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                  />
                  
                  <div className="space-y-1.5 pointer-events-none">
                    <div className="mx-auto w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
                      <FileText size={18} className={uploadFileName ? "text-emerald-600" : "text-purple-600"} />
                    </div>
                    
                    {uploadFileName ? (
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-emerald-700 truncate max-w-xs mx-auto">
                          ✅ Đã chọn: {uploadFileName}
                        </p>
                        <p className="text-[10px] text-gray-500 font-mono">
                          Dung lượng: {uploadFileSize}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        <p className="text-xs font-semibold text-gray-700">
                          Kéo thả tệp vào đây hoặc click để chọn tệp
                        </p>
                        <p className="text-[10px] text-gray-400">
                          Chấp nhận: PDF, DOCX, PPTX, MP4, JPG, PNG
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {uploadFileError && (
                  <p className="text-[10px] text-red-600 font-medium mt-1.5 bg-red-50 py-1 px-2.5 rounded-lg border border-red-100 animate-pulse">
                    {uploadFileError}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Mô tả học liệu ngắn</label>
                <textarea
                  required
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-gray-50/20"
                  placeholder="Viết mô tả ngắn giúp học sinh hiểu nhanh nội dung và mục đích tài liệu học tập này..."
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Sơ lược nội dung văn bản (Xem trước offline)</label>
                <textarea
                  rows={3}
                  value={newSnippet}
                  onChange={(e) => setNewSnippet(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 bg-gray-50/20 font-mono"
                  placeholder="Ví dụ: Sơ lược bài học: 1. Đọc dẫn nhập... 2. Điểm nghệ thuật tu từ... 3. Câu hỏi luyện tập tự học..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Giảng viên / Ban soạn thảo</label>
                  <input
                    type="text"
                    required
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Thẻ chỉ dẫn (Tags - cách nhau bằng dấu phẩy)</label>
                  <input
                    type="text"
                    value={newTags}
                    onChange={(e) => setNewTags(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none"
                    placeholder="Tây Tiến, Lớp 12, Thơ"
                  />
                </div>
              </div>

              {/* Google Drive Sync Option */}
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cloud size={16} className={driveUser ? "text-blue-500" : "text-gray-400"} />
                  <div>
                    <p className="text-[11px] font-bold text-gray-700">Lưu trữ đám mây Google Drive</p>
                    <p className="text-[9px] text-gray-400">
                      {driveUser 
                        ? `Tài khoản: ${driveUser.email}` 
                        : "Sao lưu tự động học liệu vào Drive cá nhân"
                      }
                    </p>
                  </div>
                </div>

                {driveUser ? (
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={saveToDrive} 
                      onChange={(e) => setSaveToDrive(e.target.checked)}
                      className="sr-only peer" 
                    />
                    <div className="w-8 h-4 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                ) : (
                  <button
                    type="button"
                    onClick={handleConnectDrive}
                    className="px-2.5 py-1 text-[10px] font-bold bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-lg transition-all"
                  >
                    Liên kết Drive
                  </button>
                )}
              </div>

              <div className="pt-3 flex gap-3 justify-end border-t border-gray-50">
                <button
                  type="button"
                  onClick={() => setShowTeacherUpload(false)}
                  className="px-4 py-2 text-xs font-bold border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl transition-all"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white rounded-xl transition-all shadow-md shadow-purple-600/10"
                  id="submit-teacher-upload-form"
                >
                  Xác nhận đăng bài giảng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
