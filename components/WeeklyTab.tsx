
import React, { useState, useEffect } from 'react';
import { AppData, WeeklyLog } from '../types';
import { ChevronLeft, ChevronRight, Save, ClipboardCheck, Info, CheckCircle2, Copy, RefreshCcw } from 'lucide-react';

interface Props {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const WeeklyTab: React.FC<Props> = ({ data, updateData }) => {
  const [currentWeek, setCurrentWeek] = useState(1);
  const [editingLogs, setEditingLogs] = useState<WeeklyLog>({});
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    const savedLogsForThisWeek = data.weeklyData[currentWeek] || {};
    setEditingLogs(savedLogsForThisWeek);
    setIsDirty(false);
  }, [currentWeek, data.weeklyData]);

  const saveCurrentWeek = () => {
    const newWeeklyData = { ...data.weeklyData, [currentWeek]: { ...editingLogs } };
    updateData({ weeklyData: newWeeklyData });
    setIsDirty(false);
    alert(`Đã cập nhật dữ liệu Tuần ${currentWeek} thành công!`);
  };

  const fillFromAssignment = () => {
    const filled: WeeklyLog = {};
    data.teachers.forEach(t => { filled[t.id] = t.assignedPeriods; });
    setEditingLogs(filled);
    setIsDirty(true);
  };

  const copyFromPrevious = () => {
    if (currentWeek <= 1) {
      alert("Đây là tuần đầu tiên, không có tuần trước để sao chép!");
      return;
    }
    const prevWeekData = data.weeklyData[currentWeek - 1];
    if (!prevWeekData || Object.keys(prevWeekData).length === 0) {
      alert(`Dữ liệu Tuần ${currentWeek - 1} đang trống, không thể sao chép.`);
      return;
    }
    setEditingLogs({ ...prevWeekData });
    setIsDirty(true);
    alert(`Đã lấy toàn bộ dữ liệu từ Tuần ${currentWeek - 1} sang Tuần ${currentWeek}. Hãy kiểm tra và bấm LƯU.`);
  };

  return (
    <div className="p-6">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-2xl font-black text-gray-800">Nhập Tiết Thực dạy</h2>
          <div className="flex items-center gap-2 mt-1">
            {isDirty ? (
              <span className="text-amber-600 text-xs font-black uppercase flex items-center gap-1">● Có thay đổi chưa lưu</span>
            ) : (
              <span className="text-green-600 text-xs font-black uppercase flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Dữ liệu đã khớp</span>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-5 bg-white border-2 border-blue-600/10 px-8 py-4 rounded-3xl shadow-lg">
          <button onClick={() => setCurrentWeek(Math.max(1, currentWeek - 1))} className="p-2 hover:bg-blue-50 rounded-full text-blue-300 hover:text-blue-600 transition-all">
            <ChevronLeft className="w-10 h-10" />
          </button>
          <div className="text-center min-w-[160px]">
            <span className="text-[10px] uppercase font-black text-blue-500 tracking-widest block mb-1">Thời gian chọn</span>
            <span className="text-5xl font-black text-gray-900 tracking-tighter">Tuần {currentWeek}</span>
          </div>
          <button onClick={() => setCurrentWeek(currentWeek + 1)} className="p-2 hover:bg-blue-50 rounded-full text-blue-300 hover:text-blue-600 transition-all">
            <ChevronRight className="w-10 h-10" />
          </button>
        </div>
      </div>

      <div className="bg-blue-900 p-6 rounded-3xl mb-8 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4 text-white/80">
          <div className="p-3 bg-white/10 rounded-2xl"><RefreshCcw className="w-6 h-6 text-blue-200" /></div>
          <div>
            <p className="font-bold text-sm text-white">Cập nhật nhanh dữ liệu</p>
            <p className="text-[10px] opacity-70 uppercase font-bold tracking-wider">Tiết kiệm thời gian nếu không đổi phân công</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <button 
            onClick={copyFromPrevious} 
            disabled={currentWeek <= 1}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3.5 bg-indigo-500 text-white rounded-2xl hover:bg-indigo-600 font-black text-xs uppercase tracking-wider shadow-lg transition-all disabled:opacity-20"
          >
            <Copy className="w-4 h-4" /> Copy tuần {currentWeek - 1}
          </button>
          <button 
            onClick={fillFromAssignment} 
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3.5 bg-blue-400 text-white rounded-2xl hover:bg-blue-500 font-black text-xs uppercase tracking-wider shadow-lg transition-all"
          >
            <ClipboardCheck className="w-4 h-4" /> Lấy từ TKB
          </button>
          <button 
            onClick={saveCurrentWeek} 
            disabled={!isDirty} 
            className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${isDirty ? 'bg-green-500 text-white hover:bg-green-600 shadow-xl scale-105' : 'bg-white/10 text-white/30 cursor-not-allowed'}`}
          >
            <Save className="w-5 h-5" /> Lưu dữ liệu
          </button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-gray-100 shadow-2xl bg-white overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50/80 border-b border-gray-100">
              <th className="px-8 py-6 font-black text-gray-400 uppercase text-[10px] tracking-widest">Giáo viên / Môn / Lớp</th>
              <th className="px-8 py-6 font-black text-gray-400 uppercase text-[10px] tracking-widest text-center">Tiết TKB</th>
              <th className="px-8 py-6 font-black text-blue-600 uppercase text-[10px] tracking-widest text-center w-52">Thực dạy tuần {currentWeek}</th>
              <th className="px-8 py-6 font-black text-gray-400 uppercase text-[10px] tracking-widest text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {data.teachers.map(t => {
              const actual = editingLogs[t.id] ?? 0;
              const diff = actual - t.assignedPeriods;
              return (
                <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="font-black text-gray-800 text-base leading-tight">{t.name}</div>
                    <div className="text-[10px] text-gray-400 font-bold mt-1 uppercase tracking-tight">{t.subjects} • {t.classes}</div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className="text-gray-400 font-black text-lg">{t.assignedPeriods}</span>
                  </td>
                  <td className="px-8 py-5">
                    <input
                      type="number" step="0.5" value={actual}
                      onChange={e => { setEditingLogs({ ...editingLogs, [t.id]: parseFloat(e.target.value) || 0 }); setIsDirty(true); }}
                      className="w-full px-6 py-3 text-center rounded-2xl border-2 border-blue-100 bg-blue-50/30 outline-none font-black text-2xl text-blue-700 focus:border-blue-500 focus:bg-white transition-all shadow-inner"
                    />
                  </td>
                  <td className="px-8 py-5 text-center">
                    {diff !== 0 ? (
                      <div className={`inline-flex items-center px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider ${diff > 0 ? 'bg-green-100 text-green-700' : 'bg-red-50 text-red-600'}`}>
                        {diff > 0 ? `+${diff}` : diff} tiết
                      </div>
                    ) : (
                      <div className="text-gray-300 font-black text-[10px] uppercase tracking-widest">Khớp TKB</div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {data.teachers.length === 0 && (
          <div className="p-32 text-center text-gray-300 font-black uppercase text-sm italic tracking-widest">Dữ liệu phân công đang trống</div>
        )}
      </div>
    </div>
  );
};

export default WeeklyTab;
