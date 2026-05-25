import React from 'react';
import { FilterState, AgendaCategory, AgendaItem } from '../types';
import { CATEGORIES, DEPARTMENTS } from '../data/mockAgendas';
import { DynamicIcon, IconType } from './Icons';

interface FilterBarProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  agendas: AgendaItem[];
  currentDate: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, setFilters, agendas, currentDate }) => {
  // Clear all filters
  const handleReset = () => {
    setFilters({
      searchQuery: '',
      category: 'semua',
      date: '',
      department: 'semua',
      status: 'semua',
    });
  };

  // Set date preset helpers
  const setDatePreset = (preset: 'today' | 'tomorrow' | 'all') => {
    if (preset === 'today') {
      setFilters(prev => ({ ...prev, date: currentDate }));
    } else if (preset === 'tomorrow') {
      const tomorrow = new Date(currentDate);
      tomorrow.setDate(tomorrow.getDate() + 1);
      const tomorrowStr = tomorrow.toISOString().split('T')[0];
      setFilters(prev => ({ ...prev, date: tomorrowStr }));
    } else {
      setFilters(prev => ({ ...prev, date: '' }));
    }
  };

  // Helper to calculate agenda match count for each category filter badge
  const getCategoryCount = (catId: AgendaCategory | 'semua') => {
    return agendas.filter(item => {
      // Apply other filters except category itself to get accurate match numbers
      const matchesSearch = !filters.searchQuery || 
        item.pegawai.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(filters.searchQuery.toLowerCase());
      
      const matchesDate = !filters.date || item.date === filters.date;
      const matchesDept = filters.department === 'semua' || item.pegawai.department === filters.department;
      const matchesStatus = filters.status === 'semua' || item.status === filters.status;

      if (catId === 'semua') {
        return matchesSearch && matchesDate && matchesDept && matchesStatus;
      }
      return item.category === catId && matchesSearch && matchesDate && matchesDept && matchesStatus;
    }).length;
  };

  return (
    <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-xl mb-8 space-y-6">
      {/* Search and Date Quick Row */}
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search Input bar */}
        <div className="relative flex-1">
          <label htmlFor="search-input" className="sr-only">Cari Pegawai atau Agenda</label>
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
            <DynamicIcon name="Search" size={18} />
          </div>
          <input
            id="search-input"
            type="text"
            className="w-full pl-11 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-550/20 focus:border-indigo-400 text-sm text-slate-155 transition-all placeholder:text-slate-500"
            placeholder="Cari nama pegawai, lokasi, atau nama agenda kerja..."
            value={filters.searchQuery}
            onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
          />
          {filters.searchQuery && (
            <button
              id="clear-search-btn"
              onClick={() => setFilters(prev => ({ ...prev, searchQuery: '' }))}
              className="absolute inset-y-0 right-4 flex items-center text-slate-400 hover:text-slate-200"
            >
              <DynamicIcon name="X" size={16} />
            </button>
          )}
        </div>

        {/* Date Selector with quick presets */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1 sm:w-48">
            <label htmlFor="date-input" className="sr-only">Tanggal Agenda</label>
            <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-slate-400">
              <DynamicIcon name="Calendar" size={16} />
            </div>
            <input
              id="date-input"
              type="date"
              className="w-full pl-10 pr-3 py-3 bg-white/5 border border-white/10 rounded-xl focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-550/20 focus:border-indigo-400 text-sm text-slate-200 transition-all cursor-pointer"
              value={filters.date}
              onChange={(e) => setFilters(prev => ({ ...prev, date: e.target.value }))}
            />
          </div>

          {/* Quick Date Buttons */}
          <div className="flex bg-white/5 p-1 border border-white/10 rounded-xl">
            <button
              id="preset-today"
              onClick={() => setDatePreset('today')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filters.date === currentDate
                  ? 'bg-indigo-650 text-white shadow-sm'
                  : 'text-slate-350 hover:text-white'
              }`}
            >
              Hari Ini
            </button>
            <button
              id="preset-tomorrow"
              onClick={() => setDatePreset('tomorrow')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filters.date === new Date(new Date(currentDate).setDate(new Date(currentDate).getDate() + 1)).toISOString().split('T')[0]
                  ? 'bg-indigo-650 text-white shadow-sm'
                  : 'text-slate-355 hover:text-white'
              }`}
            >
              Besok
            </button>
            <button
              id="preset-all"
              onClick={() => setDatePreset('all')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                !filters.date
                  ? 'bg-indigo-650 text-white shadow-sm'
                  : 'text-slate-350 hover:text-white'
              }`}
            >
              Semua
            </button>
          </div>
        </div>
      </div>

      {/* Category Selection Filter chips */}
      <div className="space-y-2.5">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <DynamicIcon name="Tag" size={13} /> Filter Berdasarkan Kategori
        </label>
        <div className="flex flex-wrap gap-2">
          {/* Semua Category Chip */}
          <button
            id="cat-all"
            onClick={() => setFilters(prev => ({ ...prev, category: 'semua' }))}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all border cursor-pointer ${
              filters.category === 'semua'
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-md'
                : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
            }`}
          >
            <DynamicIcon name="Filter" size={13} />
            <span>Semua Kategori</span>
            <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
              filters.category === 'semua' ? 'bg-indigo-700 text-indigo-100' : 'bg-white/10 text-slate-400'
            }`}>
              {getCategoryCount('semua')}
            </span>
          </button>

          {/* Actual Categories list */}
          {CATEGORIES.map((cat) => {
            const isSelected = filters.category === cat.id;
            const count = getCategoryCount(cat.id);

            // Dark theme style override helper
            const getCatStyles = (id: AgendaCategory) => {
              switch (id) {
                case 'rapat':
                  return { active: 'bg-blue-500/20 text-blue-300 border-blue-500/40' };
                case 'dinas_luar':
                  return { active: 'bg-amber-500/20 text-amber-300 border-amber-500/40' };
                case 'wfh':
                  return { active: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' };
                case 'training':
                  return { active: 'bg-purple-500/20 text-purple-300 border-purple-500/40' };
                case 'kunjungan_klien':
                  return { active: 'bg-pink-500/20 text-pink-300 border-pink-500/40' };
              }
            };

            const themeStyles = getCatStyles(cat.id);

            return (
              <button
                id={`cat-${cat.id}`}
                key={cat.id}
                onClick={() => setFilters(prev => ({ ...prev, category: cat.id }))}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-2 transition-all border cursor-pointer ${
                  isSelected
                    ? `${themeStyles?.active} font-semibold shadow-sm`
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-300'
                }`}
              >
                <DynamicIcon name={cat.icon as IconType} size={13} />
                <span>{cat.label}</span>
                <span className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                  isSelected ? 'bg-white/15 text-white font-bold' : 'bg-white/10 text-slate-400'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary filter options (Department & Status) */}
      <div className="pt-4 border-t border-white/10 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-4">
          {/* Department dropdown select */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-450 flex items-center gap-1">
              <DynamicIcon name="Building" size={13} /> Departemen:
            </span>
            <select
              id="dept-select"
              className="px-2.5 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              value={filters.department}
              onChange={(e) => setFilters(prev => ({ ...prev, department: e.target.value }))}
            >
              {DEPARTMENTS.map(dept => (
                <option key={dept.id} value={dept.id} className="bg-[#0b0b1a] text-slate-200">
                  {dept.label}
                </option>
              ))}
            </select>
          </div>

          {/* Status filter dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-440 flex items-center gap-1">
              <DynamicIcon name="Clock" size={13} /> Status:
            </span>
            <select
              id="status-select"
              className="px-2.5 py-1.5 text-xs bg-white/5 border border-white/10 rounded-lg text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as any }))}
            >
              <option value="semua" className="bg-[#0b0b1a] text-slate-200">Semua Status</option>
              <option value="sedang_berlangsung" className="bg-[#0b0b1a] text-slate-200">Sedang Berlangsung</option>
              <option value="mendatang" className="bg-[#0b0b1a] text-slate-200">Akan Datang</option>
              <option value="selesai" className="bg-[#0b0b1a] text-slate-200">Selesai</option>
            </select>
          </div>
        </div>

        {/* Clear Filter link */}
        {(filters.searchQuery || filters.category !== 'semua' || filters.date || filters.department !== 'semua' || filters.status !== 'semua') && (
          <button
            id="reset-filters-btn"
            onClick={handleReset}
            className="text-xs font-semibold text-rose-400 hover:text-rose-300 hover:underline transition-all flex items-center gap-1 cursor-pointer"
          >
            <DynamicIcon name="X" size={13} /> Bersihkan Filter
          </button>
        )}
      </div>
    </div>
  );
};
