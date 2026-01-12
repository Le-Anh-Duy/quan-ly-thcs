
import React, { useState, useMemo } from 'react';
import { AppData, Teacher } from '../types';
import { FileDown, LayoutDashboard, BookOpen, GraduationCap, TrendingUp, Users, CalendarRange } from 'lucide-react';

interface Props {
  data: AppData;
}

const ReportTab: React.FC<Props> = ({ data }) => {
  const [startWeek, setStartWeek] = useState(1);
  const [endWeek, setEndWeek] = useState(() => {
    const weeks = Object.keys(data.weeklyData).map(Number);
    return weeks.length > 0 ? Math.max(...weeks) : 1;
  });

  const GRADES = ['Khối 6', 'Khối 7', 'Khối 8', 'Khối 9', 'Khác'];

  const getActualQuota = (teacherRoles: string[]) => {
    const totalReduction = teacherRoles.reduce((sum, roleName) => {
      const roleConfig = data.roles.find(r => r.name.toLowerCase().trim() === roleName.toLowerCase().trim());
      return sum + (roleConfig ? roleConfig.reduction : 0);
    }, 0);
    return Math.max(0, data.standardQuota - totalReduction);
  };

  const teacherStats = useMemo(() => {
    const numWeeks = (endWeek - startWeek + 1);
    if (numWeeks <= 0) return [];
    return data.teachers.map(teacher => {
      const quotaPerWeek = getActualQuota(teacher.roles);
      const totalQuota = quotaPerWeek * numWeeks;
      let totalActual = 0;
      for (let w = startWeek; w <= endWeek; w++) {
        totalActual += (data.weeklyData[w]?.[teacher.id] || 0);
      }
      return { ...teacher, quotaPerWeek, totalQuota, totalActual, balance: totalActual - totalQuota };
    });
  }, [data, startWeek, endWeek]);

  const subjectGradeMatrix = useMemo(() => {
    const matrix: Record<string, Record<string, number>> = {};
    teacherStats.forEach(t => {
      const subjects = t.subjects.split(',').map(s => s.trim()).filter(s => s);
      const classes = t.classes.split(',').map(c => c.trim().toUpperCase());
      const gradesFound = new Set<string>();
      classes.forEach(c => {
        if (c.startsWith('6')) gradesFound.add('Khối 6');
        else if (c.startsWith('7')) gradesFound.add('Khối 7');
        else if (c.startsWith('8')) gradesFound.add('Khối 8');
        else if (c.startsWith('9')) gradesFound.add('Khối 9');
        else if (c) gradesFound.add('Khác');
      });
      const gradesList = Array.from(gradesFound);
      const combinationsCount = subjects.length * (gradesList.length || 1);
      const share = t.totalActual / (combinationsCount || 1);
      subjects.forEach(sub => {
        if (!matrix[sub]) { matrix[sub] = {}; GRADES.forEach(g => matrix[sub][g] = 0); }
        if (gradesList.length > 0) gradesList.forEach(g => matrix[sub][g] += share);
        else matrix[sub]['Khác'] += share;
      });
    });
    return Object.entries(matrix).map(([name, gradeData]) => ({
      name, gradeData, rowTotal: Object.values(gradeData).reduce((a, b) => a + b, 0)
    })).sort((a, b) => b.rowTotal - a.rowTotal);
  }, [teacherStats]);

  const colTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    GRADES.forEach(g => totals[g] = 0);
    subjectGradeMatrix.forEach(row => GRADES.forEach(g => totals[g] += row.gradeData[g]));
    return { grades: totals, grandTotal: Object.values(totals).reduce((a, b) => a + b, 0) };
  }, [subjectGradeMatrix]);

  const kpis = useMemo(() => {
    return teacherStats.reduce((acc, t) => ({
      actual: acc.actual + t.totalActual,
      surplus: acc.surplus + (t.balance > 0 ? t.balance : 0),
      deficit: acc.deficit + (t.balance < 0 ? Math.abs(t.balance) : 0)
    }), { actual: 0, surplus: 0, deficit: 0 });
  }, [teacherStats]);

  const exportCSV = () => {
    let csv = `BÁO CÁO THỐNG KÊ GIẢNG DẠY (TUẦN ${startWeek} - ${endWeek})\n\n`;
    csv += `I. THỐNG KÊ THEO MÔN HỌC VÀ KHỐI LỚP\n`;
    csv += `Môn học,${GRADES.join(',')},Tổng cộng\n`;
    subjectGradeMatrix.forEach(row => csv += `${row.name},${GRADES.map(g => row.gradeData[g].toFixed(1)).join(',')},${row.rowTotal.toFixed(1)}\n`);
    csv += `TỔNG TOÀN TRƯỜNG,${GRADES.map(g => colTotals.grades[g].toFixed(1)).join(',')},${colTotals.grandTotal.toFixed(1)}\n\n`;
    csv += `II. CHI TIẾT TỪNG GIÁO VIÊN\n`;
    csv += `Họ tên,Môn dạy,Định mức,Thực dạy,Chênh lệch\n`;
    teacherStats.forEach(t => csv += `${t.name},${t.subjects},${t.totalQuota.toFixed(1)},${t.totalActual.toFixed(1)},${t.balance.toFixed(1)}\n`);
    const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = `Bao_Cao_Tuan_${startWeek}_${endWeek}.csv`;
    link.click();
  };

  return (
    <div className="p-6 bg-gray-50/30">
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6 mb-8">
        <div>
          <h2 className="text-3xl font-black text-gray-800 flex items-center gap-3">
            <LayoutDashboard className="w-8 h-8 text-blue-600" /> Báo cáo Lũy tiến
          </h2>
          <p className="text-gray-500 font-medium flex items-center gap-2 mt-1">
            <CalendarRange className="w-4 h-4" /> Tổng hợp dữ liệu đa tầng
          </p>
        </div>
        
        {/* Bộ lọc tuần nâng cấp độ tương phản */}
        <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-3xl shadow-xl border-2 border-gray-900 w-full xl:w-auto">
          <div className="flex items-center gap-3 px-5 py-2.5 bg-gray-900 rounded-2xl">
            <span className="text-[11px] font-black text-blue-300 uppercase tracking-widest">Từ tuần:</span>
            <input
              type="number" min="1" value={startWeek}
              onChange={e => setStartWeek(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-16 bg-white border-2 border-blue-400 rounded-xl py-1 text-center font-black text-blue-700 focus:ring-4 focus:ring-blue-500/20 outline-none shadow-inner"
            />
          </div>
          <div className="flex items-center gap-3 px-5 py-2.5 bg-gray-900 rounded-2xl">
            <span className="text-[11px] font-black text-blue-300 uppercase tracking-widest">Đến tuần:</span>
            <input
              type="number" min="1" value={endWeek}
              onChange={e => setEndWeek(Math.max(startWeek, parseInt(e.target.value) || 1))}
              className="w-16 bg-white border-2 border-blue-400 rounded-xl py-1 text-center font-black text-blue-700 focus:ring-4 focus:ring-blue-500/20 outline-none shadow-inner"
            />
          </div>
          <button onClick={exportCSV} className="ml-auto bg-blue-600 text-white px-8 py-3 rounded-2xl hover:bg-blue-700 transition-all font-black text-xs uppercase tracking-widest shadow-lg flex items-center gap-2">
            <FileDown className="w-5 h-5" /> Xuất Báo cáo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl w-fit mb-4"><TrendingUp className="w-6 h-6" /></div>
          <div className="text-3xl font-black text-gray-900">{kpis.actual.toFixed(1)}</div>
          <div className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">Tiết thực dạy</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm border-b-8 border-b-green-500">
          <div className="p-3 bg-green-50 text-green-600 rounded-2xl w-fit mb-4"><TrendingUp className="w-6 h-6" /></div>
          <div className="text-3xl font-black text-green-600">+{kpis.surplus.toFixed(1)}</div>
          <div className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">Dôi dư (Thừa)</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm border-b-8 border-red-500">
          <div className="p-3 bg-red-50 text-red-600 rounded-2xl w-fit mb-4"><TrendingUp className="w-6 h-6" /></div>
          <div className="text-3xl font-black text-red-600">-{kpis.deficit.toFixed(1)}</div>
          <div className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">Thiếu hụt</div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl w-fit mb-4"><Users className="w-6 h-6" /></div>
          <div className="text-3xl font-black text-gray-900">{data.teachers.length}</div>
          <div className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">Giáo viên</div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border-2 border-gray-900 shadow-2xl overflow-hidden mb-10">
        <div className="p-6 border-b-2 border-gray-100 flex items-center gap-3 bg-gray-50">
          <BookOpen className="w-6 h-6 text-blue-600" />
          <h3 className="font-black text-gray-900 uppercase text-xs tracking-widest">Bảng Ma trận Thống kê Môn x Khối</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100/50 text-[10px] font-black text-gray-500 uppercase tracking-widest">
                <th className="px-8 py-6 border-r border-gray-100">Môn học</th>
                {GRADES.map(g => <th key={g} className="px-6 py-6 text-center">{g}</th>)}
                <th className="px-8 py-6 text-center bg-blue-600 text-white">Tổng cộng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {subjectGradeMatrix.map((row, i) => (
                <tr key={i} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-8 py-5 font-black text-gray-800 border-r border-gray-100">{row.name}</td>
                  {GRADES.map(g => (
                    <td key={g} className="px-6 py-5 text-center text-gray-600 font-bold">
                      {row.gradeData[g] > 0 ? row.gradeData[g].toFixed(1) : '-'}
                    </td>
                  ))}
                  <td className="px-8 py-5 text-center font-black text-blue-800 bg-blue-50/50">{row.rowTotal.toFixed(1)}</td>
                </tr>
              ))}
              <tr className="bg-gray-900 text-white font-black uppercase text-[11px]">
                <td className="px-8 py-8 tracking-widest border-r border-white/10">Tổng toàn trường</td>
                {GRADES.map(g => <td key={g} className="px-6 py-8 text-center text-blue-300">{colTotals.grades[g].toFixed(1)}</td>)}
                <td className="px-8 py-8 text-center bg-blue-600 text-2xl shadow-inner font-black">
                  {colTotals.grandTotal.toFixed(1)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ReportTab;
