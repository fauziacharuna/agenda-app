import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AgendaItem, AgendaCategory, AgendaStatus, Pegawai } from '../types';
import { CATEGORIES, DEPARTMENTS } from '../data/mockAgendas';
import { DynamicIcon } from './Icons';

interface AgendaFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (agenda: Omit<AgendaItem, 'id'> & { id?: string }) => void;
  editingAgenda?: AgendaItem | null;
  currentDate: string;
}

// Preset list of employees to choose from for fast & beautiful user experience
const EMPLOYEE_PRESETS: Omit<Pegawai, 'id'>[] = [
  {
    name: 'Aditya Pramana',
    role: 'Lead Software Engineer',
    department: 'Teknologi',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150',
  },
  {
    name: 'Sarah Callista',
    role: 'Product Specialist',
    department: 'Pemasaran',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150',
  },
  {
    name: 'Reza Pahlevi',
    role: 'HR Officer',
    department: 'SDM',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150',
  },
  {
    name: 'Farida Utami',
    role: 'Financial Analyst',
    department: 'Keuangan',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150',
  },
  {
    name: 'Budi Hartono',
    role: 'Security Consultant',
    department: 'Operasional',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150&h=150',
  },
  {
    name: 'Dewi Lestari',
    role: 'UI/UX Lead Designer',
    department: 'Teknologi',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150&h=150',
  },
];

export const AgendaForm: React.FC<AgendaFormProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingAgenda,
  currentDate,
}) => {
  // State for selections
  const [employeeMode, setEmployeeMode] = useState<'preset' | 'custom'>('preset');
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  
  // Form fields
  const [customName, setCustomName] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [customDept, setCustomDept] = useState('Teknologi');
  const [customAvatar, setCustomAvatar] = useState('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AgendaCategory>('rapat');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(currentDate);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('10:00');
  const [status, setStatus] = useState<AgendaStatus>('mendatang');

  // Load editing values if present
  useEffect(() => {
    if (editingAgenda) {
      setTitle(editingAgenda.title);
      setDescription(editingAgenda.description);
      setCategory(editingAgenda.category);
      setLocation(editingAgenda.location);
      setDate(editingAgenda.date);
      setStartTime(editingAgenda.startTime);
      setEndTime(editingAgenda.endTime);
      setStatus(editingAgenda.status);

      // Check if employee is in preset
      const presetIdx = EMPLOYEE_PRESETS.findIndex(
        emp => emp.name === editingAgenda.pegawai.name
      );

      if (presetIdx !== -1) {
        setEmployeeMode('preset');
        setSelectedPresetIndex(presetIdx);
      } else {
        setEmployeeMode('custom');
        setCustomName(editingAgenda.pegawai.name);
        setCustomRole(editingAgenda.pegawai.role);
        setCustomDept(editingAgenda.pegawai.department);
        setCustomAvatar(editingAgenda.pegawai.avatarUrl);
      }
    } else {
      // Reset form
      setTitle('');
      setDescription('');
      setCategory('rapat');
      setLocation('');
      setDate(currentDate);
      setStartTime('09:00');
      setEndTime('10:00');
      setStatus('mendatang');
      setEmployeeMode('preset');
      setSelectedPresetIndex(0);
      setCustomName('');
      setCustomRole('');
      setCustomDept('Teknologi');
      setCustomAvatar('https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=150&h=150');
    }
  }, [editingAgenda, isOpen, currentDate]);

  // Form submit handler
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      alert('Judul agenda dan lokasi wajib diisi!');
      return;
    }

    let p: Pegawai;
    if (employeeMode === 'preset') {
      const preset = EMPLOYEE_PRESETS[selectedPresetIndex];
      p = {
        id: `p-preset-${selectedPresetIndex}`,
        name: preset.name,
        role: preset.role,
        department: preset.department,
        avatarUrl: preset.avatarUrl,
      };
    } else {
      if (!customName.trim() || !customRole.trim()) {
        alert('Nama pegawai dan posisi/jabatan wajib diisi!');
        return;
      }
      p = {
        id: editingAgenda ? editingAgenda.pegawai.id : `p-custom-${Date.now()}`,
        name: customName,
        role: customRole,
        department: customDept,
        avatarUrl: customAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(customName)}`,
      };
    }

    const payload: Omit<AgendaItem, 'id'> & { id?: string } = {
      pegawai: p,
      title,
      description,
      category,
      location,
      date,
      startTime,
      endTime,
      status,
    };

    if (editingAgenda) {
      payload.id = editingAgenda.id;
    }

    onSubmit(payload);
    onClose();
  };

  // Quick avatar suggestions for custom employees
  const AVATAR_SUGGESTIONS = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=150&h=150',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150&h=150',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150&h=150',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150&h=150',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150&h=150',
    'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=150&h=150'
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto">
          {/* Backdrop Blur overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Form Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', duration: 0.4 }}
            className="relative bg-[#0b0b1a]/95 backdrop-blur-2xl w-full max-w-2xl mx-4 my-8 rounded-2xl shadow-2xl overflow-hidden z-10 border border-white/10"
          >
            {/* Header block */}
            <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <DynamicIcon name={editingAgenda ? "Edit2" : "Plus"} className="text-indigo-400" />
                  {editingAgenda ? 'Ubah Agenda Pegawai' : 'Tambah Agenda Baru'}
                </h2>
                <p className="text-xs text-slate-400">Isi formulir lengkap untuk menyimpan ke jadwal kerja.</p>
              </div>
              <button
                id="close-modal-btn"
                onClick={onClose}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <DynamicIcon name="X" size={18} />
              </button>
            </div>

            {/* Scrollable form */}
            <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto max-h-[75vh] space-y-6">
              
              {/* Employee section */}
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-350 flex items-center gap-1.5">
                    <DynamicIcon name="User" size={13} /> Identitas Karyawan
                  </span>
                  {/* Selector Mode */}
                  <div className="flex bg-white/5 p-0.5 rounded-lg text-[11px] font-semibold border border-white/10">
                    <button
                      id="mode-preset"
                      type="button"
                      onClick={() => setEmployeeMode('preset')}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                        employeeMode === 'preset' ? 'bg-indigo-650 text-white shadow-md' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Pilih Pegawai Tetap
                    </button>
                    <button
                      id="mode-custom"
                      type="button"
                      onClick={() => setEmployeeMode('custom')}
                      className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                        employeeMode === 'custom' ? 'bg-indigo-650 text-white shadow-md' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      Pegawai Baru/Lainnya
                    </button>
                  </div>
                </div>

                {/* Content based on selected mode */}
                {employeeMode === 'preset' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label htmlFor="preset-employee-select" className="block text-xs font-semibold text-slate-400 mb-1">
                        Pilih Profil Pegawai
                      </label>
                      <select
                        id="preset-employee-select"
                        className="w-full px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-slate-200 transition-all cursor-pointer"
                        value={selectedPresetIndex}
                        onChange={(e) => setSelectedPresetIndex(parseInt(e.target.value, 10))}
                      >
                        {EMPLOYEE_PRESETS.map((emp, idx) => (
                          <option key={idx} value={idx} className="bg-[#0b0b1a] text-slate-200">
                            {emp.name} ({emp.role})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Quick Preview Badge */}
                    <div className="bg-white/5 rounded-xl p-3 border border-white/10 flex items-center gap-3">
                      <img
                        src={EMPLOYEE_PRESETS[selectedPresetIndex].avatarUrl}
                        alt="Preview"
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-white/10 bg-white/5"
                      />
                      <div>
                        <div className="font-bold text-xs text-white">
                          {EMPLOYEE_PRESETS[selectedPresetIndex].name}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {EMPLOYEE_PRESETS[selectedPresetIndex].role} • {EMPLOYEE_PRESETS[selectedPresetIndex].department}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5 p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Name input */}
                      <div className="sm:col-span-1">
                        <label htmlFor="custom-employee-name" className="block text-xs font-semibold text-slate-400 mb-1">
                          Nama Pegawai
                        </label>
                        <input
                          id="custom-employee-name"
                          type="text"
                          className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-200 focus:bg-white/10 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-500/25"
                          placeholder="e.g. Siska Amelia"
                          value={customName}
                          onChange={(e) => setCustomName(e.target.value)}
                        />
                      </div>

                      {/* Role input */}
                      <div className="sm:col-span-1">
                        <label htmlFor="custom-employee-role" className="block text-xs font-semibold text-slate-400 mb-1">
                          Posisi / Jabatan
                        </label>
                        <input
                          id="custom-employee-role"
                          type="text"
                          className="w-full px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-200 focus:bg-white/10 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-500/25"
                          placeholder="e.g. Sales Executive"
                          value={customRole}
                          onChange={(e) => setCustomRole(e.target.value)}
                        />
                      </div>

                      {/* Select Department */}
                      <div className="sm:col-span-1">
                        <label htmlFor="custom-employee-dept" className="block text-xs font-semibold text-slate-400 mb-1">
                          Departemen
                        </label>
                        <select
                          id="custom-employee-dept"
                          className="w-full px-2 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-200 focus:bg-white/10 focus:border-indigo-400 focus:outline-none"
                          value={customDept}
                          onChange={(e) => setCustomDept(e.target.value)}
                        >
                          {DEPARTMENTS.filter(d => d.id !== 'semua').map(d => (
                            <option key={d.id} value={d.id} className="bg-[#0b0b1a] text-slate-200">
                              {d.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Pilih Avatar */}
                    <div>
                      <span className="block text-xs font-semibold text-slate-400 mb-1.5">Pilih Foto Profil Banner</span>
                      <div className="flex items-center gap-3">
                        <img
                          src={customAvatar}
                          alt="Avatar Pilihan"
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-full object-cover border-2 border-indigo-400 bg-white/5"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {AVATAR_SUGGESTIONS.map((avUrl, i) => (
                            <button
                              id={`avatar-suggestion-${i}`}
                              key={i}
                              type="button"
                              onClick={() => setCustomAvatar(avUrl)}
                              className={`w-8 h-8 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                                customAvatar === avUrl ? 'border-indigo-400 scale-105 shadow' : 'border-transparent opacity-70 hover:opacity-100'
                              }`}
                            >
                              <img src={avUrl} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Agenda Details Section */}
              <div className="space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-350 flex items-center gap-1.5">
                  <DynamicIcon name="Calendar" size={13} /> Detail Agenda Kegiatan
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Title of Agenda */}
                  <div className="sm:col-span-2">
                    <label htmlFor="agenda-title" className="block text-xs font-semibold text-slate-400 mb-1">
                      Nama atau Judul Agenda
                    </label>
                    <input
                      id="agenda-title"
                      type="text"
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-sm text-slate-100 placeholder:text-slate-500"
                      placeholder="e.g. Presentasi Agenda Bisnis atau Rapat Koordinasi"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  {/* Category select block */}
                  <div>
                    <label htmlFor="agenda-category" className="block text-xs font-semibold text-slate-400 mb-1">
                      Kategori Agenda
                    </label>
                    <select
                      id="agenda-category"
                      className="w-full px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-slate-200 transition-all cursor-pointer"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as AgendaCategory)}
                    >
                      {CATEGORIES.map(c => (
                        <option key={c.id} value={c.id} className="bg-[#0b0b1a] text-slate-200">
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status select block */}
                  <div>
                    <label htmlFor="agenda-status" className="block text-xs font-semibold text-slate-400 mb-1">
                      Status Saat Ini
                    </label>
                    <select
                      id="agenda-status"
                      className="w-full px-3 py-2 text-sm bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-slate-200 transition-all cursor-pointer"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as AgendaStatus)}
                    >
                      <option value="mendatang" className="bg-[#0b0b1a] text-slate-200">Akan Datang (Mendatang)</option>
                      <option value="sedang_berlangsung" className="bg-[#0b0b1a] text-slate-200">Sedang Berlangsung (Active)</option>
                      <option value="selesai" className="bg-[#0b0b1a] text-slate-200">Selesai (Completed)</option>
                    </select>
                  </div>

                  {/* date input Picker */}
                  <div>
                    <label htmlFor="agenda-date" className="block text-xs font-semibold text-slate-400 mb-1">
                      Tanggal Pelaksanaan
                    </label>
                    <input
                      id="agenda-date"
                      type="date"
                      className="w-full px-3.5 py-2 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-sm text-slate-200 cursor-pointer"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>

                  {/* hours row */}
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="agenda-start-time" className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Jam Mulai
                      </label>
                      <input
                        id="agenda-start-time"
                        type="time"
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-sm text-slate-200 cursor-pointer"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <label htmlFor="agenda-end-time" className="block text-[10px] font-semibold text-slate-400 mb-1">
                        Jam Selesai
                      </label>
                      <input
                        id="agenda-end-time"
                        type="time"
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-sm text-slate-200 cursor-pointer"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Location field */}
                  <div className="sm:col-span-2">
                    <label htmlFor="agenda-location" className="block text-xs font-semibold text-slate-400 mb-1 flex items-center gap-1">
                      <DynamicIcon name="MapPin" size={12} className="text-pink-400" />
                      Lokasi / Tautan Meeting virtual
                    </label>
                    <input
                      id="agenda-location"
                      type="text"
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-sm text-slate-100 placeholder:text-slate-500"
                      placeholder="e.g. Kantor Pemasaran Sudirman, Jakarta atau Google Meet link..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      required
                    />
                  </div>

                  {/* Notes & Description textarea */}
                  <div className="sm:col-span-2">
                    <label htmlFor="agenda-description" className="block text-xs font-semibold text-slate-400 mb-1">
                      Keterangan Ringkas Agenda
                    </label>
                    <textarea
                      id="agenda-description"
                      rows={3}
                      className="w-full px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-400 text-sm text-slate-200 placeholder:text-slate-500"
                      placeholder="Tuliskan poin-poin koordinasi dinas, topik rapat internal, atau instruksi kerja lainnya..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3.5">
                <button
                  id="cancel-from-btn"
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-300 text-sm font-semibold hover:bg-white/5 transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  id="submit-form-btn"
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 border border-indigo-500/40 text-white text-sm font-semibold hover:bg-indigo-500 transition-all cursor-pointer flex items-center gap-2 shadow-md shadow-indigo-600/10"
                >
                  <DynamicIcon name="CheckCircle2" size={16} />
                  Simpan Agenda
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
