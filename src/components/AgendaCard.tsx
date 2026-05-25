import React from 'react';
import { motion } from 'motion/react';
import { AgendaItem, AgendaCategory } from '../types';
import { CATEGORIES } from '../data/mockAgendas';
import { DynamicIcon, IconType } from './Icons';

interface AgendaCardProps {
  agenda: AgendaItem;
  onEdit: (agenda: AgendaItem) => void;
  onDelete: (id: string) => void;
}

export const AgendaCard: React.FC<AgendaCardProps> = ({ agenda, onEdit, onDelete }) => {
  const { pegawai, title, description, category, location, date, startTime, endTime, status } = agenda;

  // Find category metadata
  const catMeta = CATEGORIES.find(c => c.id === category) || {
    id: 'rapat' as AgendaCategory,
    label: 'Rapat',
    color: 'text-slate-600',
    bgColor: 'bg-slate-50',
    borderColor: 'border-slate-100',
    icon: 'Users',
  };

  // Human date formatting for ID/Indonesian translation
  const formatIndonesianDate = (dateStr: string) => {
    try {
      const parts = dateStr.split('-');
      if (parts.length !== 3) return dateStr;
      
      const year = parts[0];
      const monthIdx = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10).toString();

      const months = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
      ];
      
      return `${day} ${months[monthIdx] || parts[1]} ${year}`;
    } catch (e) {
      return dateStr;
    }
  };

  // Status configuration
  const getStatusBadge = () => {
    switch (status) {
      case 'sedang_berlangsung':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            Sedang Berlangsung
          </span>
        );
      case 'mendatang':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
            Akan Datang
          </span>
        );
      case 'selesai':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-white/10 text-slate-405 border border-white/10">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
            Selesai
          </span>
        );
      default:
        return null;
    }
  };

  // Dark category styles helper
  const getCatStyles = (id: AgendaCategory) => {
    switch (id) {
      case 'rapat':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/25';
      case 'dinas_luar':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/25';
      case 'wfh':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/25';
      case 'training':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/25';
      case 'kunjungan_klien':
        return 'bg-pink-500/20 text-pink-300 border-pink-500/25';
      default:
        return 'bg-white/10 text-slate-300 border-white/10';
    }
  };

  return (
    <motion.div
      layout
      id={`agenda-card-${agenda.id}`}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -4 }}
      className={`bg-white/5 backdrop-blur-xl border rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden ${
        status === 'sedang_berlangsung' ? 'border-l-4 border-l-indigo-500 border-white/10' : 'border-white/10'
      }`}
    >
      {/* Top section: Employee Header */}
      <div className="p-5 border-b border-white/5 flex items-start gap-4 justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar Container */}
          <div className="relative">
            <img
              src={pegawai.avatarUrl}
              alt={pegawai.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover border-2 border-white/10 shadow-sm bg-white/5"
              onError={(e) => {
                // Fallback icon avatar if image fails to load
                (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(pegawai.name)}`;
              }}
            />
            {/* Online Indicator */}
            <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#050510] ${
              status === 'sedang_berlangsung' ? 'bg-emerald-450' : 'bg-slate-400'
            }`} />
          </div>

          <div>
            <h3 className="font-bold text-white text-sm md:text-base leading-snug">
              {pegawai.name}
            </h3>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 text-xs text-slate-400">
              <span className="font-medium text-slate-300">{pegawai.role}</span>
              <span className="hidden sm:inline text-slate-500">•</span>
              <span className="bg-white/10 text-slate-205 border border-white/10 px-1.5 py-0.5 rounded-md font-sans text-[10px] uppercase">
                {pegawai.department}
              </span>
            </div>
          </div>
        </div>

        {/* Status indicator badge */}
        <div className="shrink-0">
          {getStatusBadge()}
        </div>
      </div>

      {/* Main details block */}
      <div className="p-5 space-y-4">
        {/* Title and Category */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${getCatStyles(category)}`}>
              <DynamicIcon name={catMeta.icon as IconType} size={10} />
              {catMeta.label}
            </span>
          </div>
          <h4 className="text-base font-bold text-white tracking-tight leading-snug">
            {title}
          </h4>
          <p className="text-xs text-slate-350 line-clamp-2 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Time, Date, and Location layout */}
        <div className="bg-white/5 rounded-xl p-3 border border-white/10 space-y-2.5 text-xs text-slate-300">
          {/* Day & Date Row */}
          <div className="flex items-center gap-2.5">
            <div className="text-teal-400">
              <DynamicIcon name="Calendar" size={14} />
            </div>
            <div>
              <span className="font-semibold text-slate-400">Tanggal:</span> {formatIndonesianDate(date)}
            </div>
          </div>

          {/* Clock hours Row */}
          <div className="flex items-center gap-2.5">
            <div className="text-indigo-400">
              <DynamicIcon name="Clock" size={14} />
            </div>
            <div className="flex items-center gap-1">
              <span className="font-semibold text-slate-400">Waktu:</span> 
              <span className="font-mono bg-white/10 border border-white/10 px-1.5 py-0.5 rounded text-indigo-300 font-medium">
                {startTime}
              </span>
              <span className="text-slate-500 font-mono">-</span>
              <span className="font-mono bg-white/10 border border-white/10 px-1.5 py-0.5 rounded text-indigo-300 font-medium">
                {endTime}
              </span>
            </div>
          </div>

          {/* Location / Meeting Link Row */}
          <div className="flex items-center gap-2.5">
            <div className="text-pink-400">
              <DynamicIcon name="MapPin" size={14} />
            </div>
            <div className="truncate">
              <span className="font-semibold text-slate-400">Lokasi:</span>{' '}
              {location.toLowerCase().includes('zoom') || location.toLowerCase().includes('google meet') || location.toLowerCase().includes('online') ? (
                <span className="inline-flex items-center gap-1 font-medium text-teal-400 hover:underline">
                  {location} <DynamicIcon name="ExternalLink" size={10} />
                </span>
              ) : (
                <span className="text-slate-300">{location}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Actions footer */}
      <div className="px-5 py-3.5 bg-white/5 border-t border-white/10 flex items-center justify-between">
        <div className="text-[10px] text-slate-500 font-sans tracking-tight">
          ID: {agenda.id}
        </div>
        <div className="flex items-center gap-2">
          {/* Edit btn */}
          <button
            id={`btn-edit-${agenda.id}`}
            onClick={() => onEdit(agenda)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-300 hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-medium"
            title="Edit Agenda"
          >
            <DynamicIcon name="Edit2" size={12} />
            Edit
          </button>
          {/* Delete btn */}
          <button
            id={`btn-del-${agenda.id}`}
            onClick={() => onDelete(agenda.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-455 hover:bg-white/5 border border-transparent hover:border-white/10 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-medium"
            title="Hapus Agenda"
          >
            <DynamicIcon name="Trash2" size={12} />
            Hapus
          </button>
        </div>
      </div>
    </motion.div>
  );
};
