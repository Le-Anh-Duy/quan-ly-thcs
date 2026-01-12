
import React, { useRef } from 'react';
import { AppData } from '../types';
import { Download, Upload, AlertTriangle, RefreshCw, ShieldCheck, Database } from 'lucide-react';

interface Props {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const BackupTab: React.FC<Props> = ({ data, updateData }) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const exportData = () => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `teaching_mgmt_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed.standardQuota && parsed.roles && parsed.teachers) {
          if (confirm("Dữ liệu hiện tại sẽ bị ghi đè hoàn toàn. Bạn có chắc chắn?")) {
            updateData(parsed);
            alert("Nhập dữ liệu thành công!");
          }
        } else {
          alert("File JSON không đúng định dạng của ứng dụng.");
        }
      } catch (err) {
        alert("Lỗi khi đọc file JSON.");
      }
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const resetAll = () => {
    if (confirm("CẢNH BÁO: Hành động này sẽ xóa sạch sành sanh dữ liệu hiện tại. Tiếp tục?")) {
       localStorage.clear();
       window.location.reload();
    }
  };

  return (
    <div className="p-6 md:p-10">
      <div className="mb-10">
        <h2 className="text-3xl font-black text-gray-800 mb-2">Quản lý An toàn Dữ liệu</h2>
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-r-2xl flex items-start gap-3">
          <ShieldCheck className="w-6 h-6 text-blue-600 mt-0.5 shrink-0" />
          <p className="text-sm text-blue-800 leading-relaxed">
            <strong>Cơ chế hoạt động:</strong> Ứng dụng này sử dụng bộ nhớ <code className="bg-blue-100 px-1 rounded">LocalStorage</code> của trình duyệt. Dữ liệu <strong>tự động lưu</strong> mỗi khi bạn thay đổi, nhưng nó <strong>không</strong> tự động đồng bộ lên mây hay GitHub. Để an toàn tuyệt đối, hãy tải bản sao lưu về máy sau mỗi tháng.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <div className="group p-8 bg-white rounded-3xl border-2 border-gray-100 hover:border-blue-500 transition-all shadow-lg hover:shadow-blue-100 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Download className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-black text-gray-800 mb-3">Tải bản Sao lưu</h3>
          <p className="text-sm text-gray-500 mb-8 px-4">Lưu lại toàn bộ dữ liệu hiện tại thành 1 file <span className="font-bold text-blue-600">.json</span>. Cất file này vào USB hoặc Google Drive cá nhân của bạn.</p>
          <button
            onClick={exportData}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 transition-all shadow-lg active:scale-95"
          >
            Tải về ngay
          </button>
        </div>

        <div className="group p-8 bg-white rounded-3xl border-2 border-gray-100 hover:border-green-500 transition-all shadow-lg hover:shadow-green-100 flex flex-col items-center text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-3xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
            <Upload className="w-10 h-10" />
          </div>
          <h3 className="text-xl font-black text-gray-800 mb-3">Khôi phục Dữ liệu</h3>
          <p className="text-sm text-gray-500 mb-8 px-4">Bạn mới cài lại máy hoặc dùng máy tính khác? Hãy chọn file sao lưu đã tải về trước đó để tiếp tục công việc.</p>
          <input
            type="file"
            accept=".json"
            className="hidden"
            ref={fileRef}
            onChange={importData}
          />
          <button
            onClick={() => fileRef.current?.click()}
            className="w-full py-4 bg-green-600 text-white rounded-2xl font-black hover:bg-green-700 transition-all shadow-lg active:scale-95"
          >
            Chọn file khôi phục
          </button>
        </div>
      </div>

      <div className="bg-red-50 p-8 rounded-3xl border-2 border-red-100">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="p-4 bg-white rounded-2xl text-red-600 shadow-sm">
            <AlertTriangle className="w-10 h-10" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h3 className="text-xl font-black text-red-800 mb-2">Xóa toàn bộ dữ liệu</h3>
            <p className="text-sm text-red-700 mb-0 leading-relaxed">
              Thao tác này sẽ dọn sạch bộ nhớ trình duyệt, đưa ứng dụng về trạng thái mới tinh. Chỉ thực hiện nếu bạn đã có file sao lưu hoặc muốn bắt đầu lại từ đầu cho năm học mới.
            </p>
          </div>
          <button
            onClick={resetAll}
            className="flex items-center gap-2 px-8 py-4 bg-red-600 text-white rounded-2xl font-black hover:bg-red-700 transition-all shadow-lg active:scale-95 whitespace-nowrap"
          >
            <RefreshCw className="w-5 h-5" /> Reset Ứng dụng
          </button>
        </div>
      </div>
    </div>
  );
};

export default BackupTab;
