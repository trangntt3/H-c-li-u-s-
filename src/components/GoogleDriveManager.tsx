import React, { useState } from 'react';
import { 
  Cloud, FolderOpen, ExternalLink, LogOut, RefreshCw, FileText, 
  UploadCloud, CheckCircle2, HardDrive, Lock, Info, Plus, ChevronRight, FileCode, Check
} from 'lucide-react';
import { DriveFile, getOrCreateFolder, listFilesInFolder, uploadFileToDrive } from '../lib/googleDrive';

interface GoogleDriveManagerProps {
  driveUser: any;
  driveAccessToken: string | null;
  driveFiles: DriveFile[];
  isConnectingDrive: boolean;
  isLoadingDriveFiles: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onRefresh: () => void;
  onUploadSuccess: (newFile: DriveFile) => void;
  folderId: string | null;
}

export const GoogleDriveManager: React.FC<GoogleDriveManagerProps> = ({
  driveUser,
  driveAccessToken,
  driveFiles,
  isConnectingDrive,
  isLoadingDriveFiles,
  onConnect,
  onDisconnect,
  onRefresh,
  onUploadSuccess,
  folderId
}) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [selectedUploadFile, setSelectedUploadFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);

  // Drag and drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      setSelectedUploadFile(file);
      await triggerDirectUpload(file);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedUploadFile(file);
      await triggerDirectUpload(file);
    }
  };

  const triggerDirectUpload = async (file: File) => {
    if (!driveAccessToken || !folderId) return;
    setIsUploading(true);
    setUploadError('');
    setUploadSuccess(false);

    try {
      const result = await uploadFileToDrive(file, folderId, driveAccessToken);
      setUploadSuccess(true);
      setSelectedUploadFile(null);
      onUploadSuccess(result);
      setTimeout(() => setUploadSuccess(false), 3000);
    } catch (err: any) {
      console.error(err);
      setUploadError('Tải tệp lên Google Drive thất bại. Vui lòng thử lại.');
    } finally {
      setIsUploading(false);
    }
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return <span className="p-1.5 bg-red-50 text-red-600 rounded-lg"><FileText size={14} /></span>;
    if (mimeType.includes('word') || mimeType.includes('officedocument.wordprocessing')) {
      return <span className="p-1.5 bg-blue-50 text-blue-600 rounded-lg"><FileText size={14} /></span>;
    }
    if (mimeType.includes('presentation') || mimeType.includes('officedocument.presentation')) {
      return <span className="p-1.5 bg-orange-50 text-orange-600 rounded-lg"><FileText size={14} /></span>;
    }
    if (mimeType.includes('image')) {
      return <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg"><FileText size={14} /></span>;
    }
    return <span className="p-1.5 bg-gray-50 text-gray-600 rounded-lg"><FileText size={14} /></span>;
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-xs text-left space-y-4" id="google-drive-manager-panel">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-gray-50 pb-3">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
            <Cloud size={18} />
          </div>
          <div>
            <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wide leading-none">Liên Kết Google Drive</h4>
            <p className="text-[10px] text-gray-400 mt-1 leading-none">Lưu trữ và đồng bộ hóa học liệu chuyên sâu</p>
          </div>
        </div>

        {driveUser && (
          <button 
            onClick={onRefresh}
            disabled={isLoadingDriveFiles}
            className="p-1.5 hover:bg-gray-50 text-gray-400 hover:text-gray-600 rounded-lg border border-gray-100 transition-colors disabled:opacity-50"
            title="Làm mới danh sách"
          >
            <RefreshCw size={12} className={isLoadingDriveFiles ? "animate-spin" : ""} />
          </button>
        )}
      </div>

      {/* Main Connection Flow */}
      {!driveUser ? (
        <div className="py-4 text-center space-y-4">
          <div className="max-w-[280px] mx-auto text-center space-y-1">
            <p className="text-xs font-semibold text-gray-700">Chưa liên kết Google Drive</p>
            <p className="text-[10px] text-gray-400 leading-relaxed">
              Thầy cô hãy liên kết Google Drive để khi tải học liệu số lên, tệp sẽ được đồng bộ lưu trữ trực tiếp vào Drive cá nhân và cấp quyền xem online cho học sinh.
            </p>
          </div>

          <button
            onClick={onConnect}
            disabled={isConnectingDrive}
            className="gsi-material-button w-full flex justify-center py-2 px-4 shadow-sm border border-gray-200"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper flex items-center justify-center gap-2">
              <div className="gsi-material-button-icon shrink-0">
                <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" style={{ display: 'block', width: '16px', height: '16px' }}>
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              </div>
              <span className="text-xs font-bold text-gray-700">Liên kết Google Drive</span>
            </div>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {/* User Profile Summary */}
          <div className="flex items-center justify-between bg-blue-50/20 border border-blue-100/30 rounded-xl p-3">
            <div className="flex items-center gap-2.5">
              {driveUser.photoURL ? (
                <img 
                  src={driveUser.photoURL} 
                  alt={driveUser.displayName} 
                  className="w-8 h-8 rounded-full border border-blue-100 object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs uppercase">
                  {driveUser.displayName?.charAt(0) || 'D'}
                </div>
              )}
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-gray-800 leading-none truncate max-w-[130px]">{driveUser.displayName}</p>
                <p className="text-[9.5px] text-gray-400 font-mono leading-none truncate max-w-[130px]">{driveUser.email}</p>
              </div>
            </div>

            <button
              onClick={onDisconnect}
              className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-lg transition-colors border border-transparent hover:border-red-100"
              title="Hủy liên kết"
            >
              <LogOut size={13} />
            </button>
          </div>

          {/* Connected Folder Indicator */}
          <div className="bg-gray-50 rounded-xl p-2.5 border border-gray-100 flex items-start gap-2">
            <FolderOpen size={14} className="text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-[10px] font-bold text-gray-700 uppercase tracking-wide">Thư mục chỉ định trên Drive:</p>
              <p className="text-[10px] text-blue-600 font-extrabold flex items-center gap-0.5">
                Greenfield School - Học liệu số Ngữ văn
              </p>
            </div>
          </div>

          {/* Quick upload dropzone for logged-in drive users */}
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tải tệp trực tiếp lên Drive</p>
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border border-dashed rounded-xl p-3 text-center relative cursor-pointer transition-all ${
                dragActive 
                  ? 'border-blue-500 bg-blue-50/30' 
                  : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50/50'
              }`}
            >
              <input
                type="file"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={handleFileChange}
                disabled={isUploading}
              />
              <div className="space-y-1 pointer-events-none">
                {isUploading ? (
                  <div className="flex flex-col items-center gap-1 py-1">
                    <RefreshCw size={14} className="text-blue-600 animate-spin" />
                    <p className="text-[9px] font-bold text-blue-600">Đang tải tệp lên Google Drive...</p>
                  </div>
                ) : uploadSuccess ? (
                  <div className="flex flex-col items-center gap-1 py-1">
                    <Check size={14} className="text-emerald-600" />
                    <p className="text-[9px] font-bold text-emerald-600">Đã lưu lên Drive thành công!</p>
                  </div>
                ) : (
                  <>
                    <p className="text-[10px] font-semibold text-gray-700 flex items-center justify-center gap-1">
                      <UploadCloud size={12} className="text-blue-500" />
                      Kéo thả hoặc click chọn tệp
                    </p>
                    <p className="text-[8.5px] text-gray-400">Tự động đồng bộ vào thư mục chỉ định</p>
                  </>
                )}
              </div>
            </div>
            {uploadError && (
              <p className="text-[9px] text-red-600 font-medium">{uploadError}</p>
            )}
          </div>

          {/* Drive Files list */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-gray-100 pb-1">
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tệp đã đồng bộ ({driveFiles.length})</span>
              {isLoadingDriveFiles && <RefreshCw size={10} className="text-gray-400 animate-spin" />}
            </div>

            {driveFiles.length === 0 ? (
              <p className="text-[10px] text-gray-400 italic py-2 text-center">Chưa có học liệu số nào được lưu.</p>
            ) : (
              <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-1">
                {driveFiles.slice(0, 5).map((file) => (
                  <div 
                    key={file.id} 
                    className="flex items-center justify-between p-2 rounded-lg border border-gray-100 hover:border-blue-100 hover:bg-blue-50/5 text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {getFileIcon(file.mimeType)}
                      <div className="min-w-0">
                        <p className="text-[11px] font-bold text-gray-700 truncate max-w-[130px]" title={file.name}>
                          {file.name}
                        </p>
                        <p className="text-[9px] text-gray-400 leading-none">
                          {file.createdTime ? new Date(file.createdTime).toLocaleDateString('vi-VN') : 'Mới tải lên'}
                        </p>
                      </div>
                    </div>

                    {file.webViewLink && (
                      <a 
                        href={file.webViewLink} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="p-1 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                        title="Xem trực tiếp trên Google Drive"
                      >
                        <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                ))}
                {driveFiles.length > 5 && (
                  <p className="text-[9px] text-gray-400 italic text-center pt-1">+ {driveFiles.length - 5} tệp khác trong thư mục Drive</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
