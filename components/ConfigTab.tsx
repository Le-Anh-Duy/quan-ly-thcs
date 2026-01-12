
import React, { useState } from 'react';
import { AppData, RoleConfig } from '../types';
import { Plus, Trash2, Edit3, Check, X, ShieldCheck } from 'lucide-react';

interface Props {
  data: AppData;
  updateData: (newData: Partial<AppData>) => void;
}

const ConfigTab: React.FC<Props> = ({ data, updateData }) => {
  const [newRole, setNewRole] = useState({ name: '', reduction: 0 });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<RoleConfig | null>(null);

  return (
    <div className="p-4 md:p-8 animate-fadeIn">
      <h2 className="text-2xl font-black mb-6 text-slate-800">Cấu hình Hệ thống</h2>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
            <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Định mức chuẩn (Tiết/Tuần)</label>
            <input
              type="number"
              value={data.standardQuota}
              onChange={(e) => updateData({ standardQuota: parseInt(e.target.value) || 0 })}
              className="w-full text-3xl font-black text-blue-600 focus:outline-none"
            />
            <p className="text-xs text-slate-400 mt-2 italic">* Thông tư 15/2017/TT-BGDĐT quy định THCS là 19 tiết.</p>
          </div>
          <div className="bg-blue-600 p-6 rounded-3xl shadow-lg text-white">
            <h4 className="font-bold mb-2 flex items-center gap-2"><ShieldCheck size={18}/> Ghi chú bảo mật</h4>
            <p className="text-xs opacity-80 leading-relaxed">Dữ liệu được lưu trữ trực tiếp trong trình duyệt web của bạn. Hãy sử dụng tính năng "Sao lưu" định kỳ để tránh mất dữ liệu khi cài lại máy.</p>
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Chức vụ</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Giảm trừ</th>
                <th className="px-6 py-4 text-right"></th>
              </tr>
            </thead>
            <tbody>
              {data.roles.map(role => (
                <tr key={role.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    {editingId === role.id ? (
                      <input className="w-full p-2 border-2 border-blue-100 rounded-xl outline-none focus:border-blue-500" value={editRole?.name} onChange={e => setEditRole(prev => prev ? ({...prev, name: e.target.value}) : null)} />
                    ) : <span className="font-bold text-slate-700">{role.name}</span>}
                  </td>
                  <td className="px-6 py-4 font-black text-blue-600">
                    {editingId === role.id ? (
                      <input type="number" className="w-20 p-2 border-2 border-blue-100 rounded-xl outline-none focus:border-blue-500" value={editRole?.reduction} onChange={e => setEditRole(prev => prev ? ({...prev, reduction: parseInt(e.target.value)||0}) : null)} />
                    ) : <span>{role.reduction} tiết</span>}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {editingId === role.id ? (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => { if(editRole) updateData({ roles: data.roles.map(r => r.id === editRole.id ? editRole : r) }); setEditingId(null); }} className="p-2 bg-green-500 text-white rounded-xl"><Check size={18}/></button>
                        <button onClick={() => setEditingId(null)} className="p-2 bg-slate-200 text-slate-600 rounded-xl"><X size={18}/></button>
                      </div>
                    ) : (
                      <div className="flex justify-end gap-2">
                        <button onClick={() => {setEditingId(role.id); setEditRole({...role});}} className="text-slate-300 hover:text-blue-600"><Edit3 size={18}/></button>
                        <button onClick={() => updateData({roles: data.roles.filter(r => r.id !== role.id)})} className="text-slate-300 hover:text-red-500"><Trash2 size={18}/></button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50/50">
                <td className="px-6 py-4"><input placeholder="Tên chức vụ..." className="w-full p-2 bg-white border border-slate-200 rounded-xl text-sm" value={newRole.name} onChange={e => setNewRole({...newRole, name: e.target.value})} /></td>
                <td className="px-6 py-4"><input type="number" className="w-20 p-2 bg-white border border-slate-200 rounded-xl text-sm" value={newRole.reduction} onChange={e => setNewRole({...newRole, reduction: parseInt(e.target.value)||0})} /></td>
                <td className="px-6 py-4 text-right"><button onClick={() => { if(!newRole.name) return; updateData({ roles: [...data.roles, {id: Date.now().toString(), ...newRole}] }); setNewRole({name:'', reduction:0}); }} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-all shadow-md">Thêm</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ConfigTab;
