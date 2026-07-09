import React, { useState } from 'react';
import { SyncItem } from '../types';
import { Wifi, WifiOff, RefreshCw, Trash2, Database, AlertCircle, CheckCircle, Info } from 'lucide-react';

interface OfflineSyncManagerProps {
  isOnline: boolean;
  onToggleConnection: () => void;
  syncQueue: SyncItem[];
  onTriggerSync: () => Promise<void>;
  onClearQueue: () => void;
}

export const OfflineSyncManager: React.FC<OfflineSyncManagerProps> = ({
  isOnline,
  onToggleConnection,
  syncQueue,
  onTriggerSync,
  onClearQueue
}) => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [showQueueDetails, setShowQueueDetails] = useState(false);

  const pendingItems = syncQueue.filter(item => item.status === 'pending');
  const syncedItems = syncQueue.filter(item => item.status === 'synced');

  const handleSyncNow = async () => {
    if (!isOnline) return;
    setIsSyncing(true);
    // Simulate server response delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    await onTriggerSync();
    setIsSyncing(false);
  };

  const getActionLabel = (action: string) => {
    switch (action) {
      case 'view': return 'Xem học liệu';
      case 'download': return 'Tải tài liệu';
      case 'complete': return 'Hoàn thành bài học';
      case 'score': return 'Gửi điểm kiểm tra';
      case 'update_profile': return 'Cập nhật tài khoản';
      default: return action;
    }
  };

  const getActionColor = (action: string) => {
    switch (action) {
      case 'score': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'download': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'complete': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  // Estimate local storage size used for simulated offline sync
  const estimatedStorageUsage = Math.round((JSON.stringify(syncQueue).length * 2) / 1024 * 10) / 10; // in KB

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm" id="offline-sync-manager">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
        <div>
          <h3 className="font-bold text-gray-900 text-base flex items-center gap-2">
            <Database size={18} className="text-emerald-600" />
            Đồng bộ dữ liệu ngoại tuyến (Offline Sync)
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            Mô phỏng trải nghiệm học tập liên tục khi mất kết nối Internet tại trường học.
          </p>
        </div>

        {/* Toggle Connection Connection */}
        <button
          onClick={onToggleConnection}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-sm ${
            isOnline 
              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200' 
              : 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200'
          }`}
          id="toggle-network-status-btn"
        >
          {isOnline ? (
            <>
              <Wifi size={14} className="animate-pulse" />
              <span>Đang TRỰC TUYẾN (Online)</span>
            </>
          ) : (
            <>
              <WifiOff size={14} />
              <span>Đang NGOẠI TUYẾN (Offline)</span>
            </>
          )}
        </button>
      </div>

      {/* Connection Indicator Alert */}
      {!isOnline ? (
        <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3 flex items-start gap-3 mb-4">
          <AlertCircle className="text-amber-600 shrink-0 mt-0.5" size={16} />
          <div className="text-xs text-amber-800">
            <p className="font-semibold">Chế độ Ngoại tuyến đang hoạt động</p>
            <p className="mt-0.5 text-amber-700/80 leading-relaxed">
              Bạn vẫn có thể đọc sơ lược tài liệu, làm bài trắc nghiệm đọc hiểu và ghi nhận tiến độ. Các tương tác này sẽ tự động lưu vào <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold text-[10px]">localStorage</code> và đồng bộ lên server ngay khi mạng được khôi phục.
            </p>
          </div>
        </div>
      ) : pendingItems.length > 0 ? (
        <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-3 flex items-start gap-3 mb-4">
          <Info className="text-blue-600 shrink-0 mt-0.5" size={16} />
          <div className="text-xs text-blue-800">
            <p className="font-semibold">Có {pendingItems.length} hoạt động đang chờ đồng bộ</p>
            <p className="mt-0.5 text-blue-700/80">
              Nhấn <strong>"Đồng bộ ngay"</strong> để tải dữ liệu học tập của bạn lên cơ sở dữ liệu đám mây của trường THPT Greenfield.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-emerald-50/30 border border-emerald-100 rounded-xl p-3 flex items-start gap-3 mb-4">
          <CheckCircle className="text-emerald-600 shrink-0 mt-0.5" size={16} />
          <div className="text-xs text-emerald-800">
            <p className="font-semibold">Dữ liệu học tập đã được đồng bộ hóa hoàn toàn</p>
            <p className="mt-0.5 text-emerald-700/70">
              Mọi hoạt động tự học, kết quả phiếu bài tập đều an toàn trên hệ thống giáo vụ Tổ Ngữ văn THPT.
            </p>
          </div>
        </div>
      )}

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {/* Stat 1 */}
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Hàng chờ đệm</p>
            <p className="text-xl font-extrabold text-gray-800 mt-0.5">{pendingItems.length} <span className="text-xs font-normal text-gray-500">yêu cầu</span></p>
          </div>
          <Database size={24} className="text-gray-300" />
        </div>
        
        {/* Stat 2 */}
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Đã đồng bộ cục bộ</p>
            <p className="text-xl font-extrabold text-gray-800 mt-0.5">{syncedItems.length} <span className="text-xs font-normal text-gray-500">thành công</span></p>
          </div>
          <CheckCircle size={24} className="text-emerald-300" />
        </div>

        {/* Stat 3 */}
        <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Bộ nhớ đệm trình duyệt</p>
            <p className="text-xl font-extrabold text-gray-800 mt-0.5">{estimatedStorageUsage} <span className="text-xs font-normal text-gray-500">KB / 5 MB</span></p>
          </div>
          <div className="w-12 bg-gray-200 h-2 rounded-full overflow-hidden">
            <div className="bg-emerald-500 h-full" style={{ width: `${Math.min(estimatedStorageUsage * 5, 100)}%` }}></div>
          </div>
        </div>
      </div>

      {/* Queue control panel */}
      {syncQueue.length > 0 && (
        <div className="border border-gray-100 rounded-xl overflow-hidden mb-4">
          <button
            onClick={() => setShowQueueDetails(!showQueueDetails)}
            className="w-full flex justify-between items-center px-4 py-2 bg-gray-50 hover:bg-gray-100/60 transition-colors text-xs font-bold text-gray-700"
          >
            <span>CHI TIẾT LỊCH SỬ TƯƠNG TÁC ({syncQueue.length})</span>
            <span className="text-emerald-600 underline">{showQueueDetails ? 'Thu gọn' : 'Mở rộng'}</span>
          </button>

          {showQueueDetails && (
            <div className="p-3 max-h-48 overflow-y-auto divide-y divide-gray-50 bg-white">
              {syncQueue.slice().reverse().map((item) => (
                <div key={item.id} className="py-2 flex items-center justify-between text-xs gap-4">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getActionColor(item.action)}`}>
                      {getActionLabel(item.action)}
                    </span>
                    <span className="text-gray-600 truncate font-medium">
                      {item.payload.title || item.payload.fullName || `Tài liệu #${item.resourceId || 'N/A'}`}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-gray-400 font-mono">
                      {new Date(item.timestamp).toLocaleTimeString('vi-VN')}
                    </span>
                    {item.status === 'pending' ? (
                      <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" title="Đang chờ đồng bộ" />
                    ) : (
                      <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" title="Đã đồng bộ lên server" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2 justify-end">
        {syncQueue.length > 0 && (
          <button
            onClick={onClearQueue}
            className="px-3.5 py-1.5 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 text-xs font-bold flex items-center gap-1.5 transition-all"
            id="clear-sync-queue-btn"
          >
            <Trash2 size={13} />
            Xóa lịch sử đệm
          </button>
        )}

        <button
          onClick={handleSyncNow}
          disabled={!isOnline || pendingItems.length === 0 || isSyncing}
          className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
            isOnline && pendingItems.length > 0 && !isSyncing
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/10'
              : 'bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed'
          }`}
          id="trigger-sync-btn"
        >
          <RefreshCw size={13} className={`${isSyncing ? 'animate-spin' : ''}`} />
          {isSyncing ? 'Đang gửi dữ liệu...' : 'Đồng bộ ngay'}
        </button>
      </div>
    </div>
  );
};
