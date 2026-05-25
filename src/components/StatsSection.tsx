import React from 'react';
import { motion } from 'motion/react';
import { AgendaItem, AgendaCategory } from '../types';
import { CATEGORIES } from '../data/mockAgendas';
import { DynamicIcon, IconType } from './Icons';

interface StatsSectionProps {
  agendas: AgendaItem[];
  currentDate: string;
}

export const StatsSection: React.FC<StatsSectionProps> = ({ agendas, currentDate }) => {
  // Filter for today's agendas
  const todayAgendas = agendas.filter(item => item.date === currentDate);
  
  const countToday = todayAgendas.length;
  
  // Count by categories for today
  const initialCounts: Record<AgendaCategory, number> = {
    rapat: 0,
    dinas_luar: 0,
    wfh: 0,
    training: 0,
    kunjungan_klien: 0,
  };

  const counts = todayAgendas.reduce((acc, curr) => {
    acc[curr.category] = (acc[curr.category] || 0) + 1;
    return acc;
  }, initialCounts);

  const activeNow = todayAgendas.filter(item => item.status === 'sedang_berlangsung').length;

  const statCards = [
    {
      title: 'Total Agenda Hari Ini',
      value: countToday,
      description: 'Agenda aktif terdaftar hari ini',
      icon: 'Calendar' as IconType,
      color: 'from-blue-500 to-indigo-600',
      lightBg: 'bg-blue-500/15 text-blue-350 border-blue-500/20',
    },
    {
      title: 'Sedang Berlangsung',
      value: activeNow,
      description: 'Dipantau waktu nyata (real-time)',
      icon: 'Clock' as IconType,
      color: 'from-emerald-500 to-teal-600',
      lightBg: 'bg-emerald-500/15 text-emerald-350 border-emerald-500/20',
    },
    {
      title: 'Dinas Luar & Klien',
      value: counts.dinas_luar + counts.kunjungan_klien,
      description: 'Mobilisasi di luar kantor utama',
      icon: 'Briefcase' as IconType,
      color: 'from-amber-500 to-orange-600',
      lightBg: 'bg-amber-500/15 text-amber-300 border-amber-500/20',
    },
    {
      title: 'Bekerja Dari Rumah (WFH)',
      value: counts.wfh,
      description: 'Presensi remote mandiri',
      icon: 'Home' as IconType,
      color: 'from-purple-500 to-pink-600',
      lightBg: 'bg-purple-500/15 text-purple-350 border-purple-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((stat, idx) => (
        <motion.div
          id={`stat-card-${idx}`}
          key={stat.title}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: idx * 0.08 }}
          whileHover={{ y: -3 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-lg flex items-start justify-between"
        >
          <div className="space-y-2">
            <span className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
              {stat.title}
            </span>
            <div className="flex items-baseline space-x-2">
              <span className="text-3xl font-bold text-white tracking-tight">
                {stat.value}
              </span>
              <span className="text-xs text-slate-400">pegawai</span>
            </div>
            <p className="text-xs text-slate-400">{stat.description}</p>
          </div>
          <div className={`p-3 rounded-xl ${stat.lightBg} border flex items-center justify-center`}>
            <DynamicIcon name={stat.icon} size={22} />
          </div>
        </motion.div>
      ))}
    </div>
  );
};
