
import React, { useRef } from 'react';
import { AppData, Teacher } from '../types';
import { FileUp, Trash2, Edit3 } from 'lucide-react';

interface Props {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const TeacherTab: React.FC<Props> = ({ data, updateData }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const handleExcelImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      // @ts-ignore
      const wb = XLSX.read(event.target.result, { type: 'binary' });
      // @ts-ignore
      const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
      const newTeachers: Teacher[] = rows.map((row: any, idx: number) => {
        const find = (ks: string[]) => {
          const k = Object.keys(row).find(x => ks.includes(x.toLowerCase().trim()));
          return k ? row[k] : '';
        };
        return {
          id: (Date.now() + idx).toString(),
          name: find(['tengv', 'ho ten', 'họ tên', 'tên gv']) || 'Chưa đặt tên',
          roles: (find(['chucvu', 'chức vụ'])?.toString() || '').split(',').map((s: string) => s.trim()).filter((s: string) => s),
          subjects: find(['monday', 'môn dạy']) || '',
          classes: find(['caclopday', 'lớp dạy']) || '',
          assignedPeriods: parseFloat(find(['dinhmuttietmon', 'tiết tkb', 'số tiết'])) || 0
        };
      });
      updateData({ teachers: [...data.teachers, ...newTeachers] });
    };
    reader.readAsBinaryString(file);
  };

  return (
    <div className="p-4 md:p-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Danh sách Giảng dạy</h2>
          <p className="text-sm text-slate-400 font-medium">Quản lý định mức và phân công chuyên môn</p>
        </div>
        <div className="flex gap-2">
          <input type="file" ref={fileInputRef} className="hidden" onChange={handleExcelImport} />
          <button onClick={() => fileInputRef.current?.click()} className="bg-emerald-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold hover:bg-emerald-700 transition-all shadow-lg"><FileUp size={20}/> Nhập từ Excel</button>
        </div>
      </div>
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400">Họ tên & Môn</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 text-center">Định mức</th>
                <th className="px-6 py-5 text-[10px] font-black uppercase text-slate-400 text-center">Tiết TKB</th>
                <th className="px-6 py-5 text-right"></th>
              </tr>
            </thead>
            <tbody>
              {data.teachers.map(t => {
                const reduction = t.roles.reduce((s, rN) => s + (data.roles.find(r => r.name === rN)?.reduction || 0), 0);
                const actualQuota = Math.max(0, data.standardQuota - reduction);
                return (
                  <tr key={t.id} className="border-b border-slate-50 hover:bg-slate-50/50 group transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-800">{t.name}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase">{t.subjects} | {t.classes}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="bg-slate-100 px-3 py-1 rounded-full text-xs font-black text-slate-500">{actualQuota}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <input 
                        type="number" step="0.5" 
                        className="w-16 mx-auto block text-center p-2 bg-blue-50 border-2 border-blue-100 rounded-xl font-black text-blue-700 focus:border-blue-500 transition-all" 
                        value={t.assignedPeriods} 
                        onChange={e => updateData({ teachers: data.teachers.map(x => x.id === t.id ? {...x, assignedPeriods: parseFloat(e.target.value)||0} : x)})}
                      />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button onClick={() => updateData({ teachers: data.teachers.filter(x => x.id !== t.id)})} className="text-slate-200 hover:text-red-500 transition-colors"><Trash2 size={18}/></button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {data.teachers.length === 0 && <div className="p-20 text-center text-slate-300 italic font-medium">Chưa có dữ liệu giáo viên. Hãy nhập từ file Excel.</div>}
      </div>
    </div>
  );
};

export default TeacherTab;
