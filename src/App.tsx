import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AgendaItem, FilterState, Pegawai } from './types';
import { INITIAL_AGENDAS } from './data/mockAgendas';
import { StatsSection } from './components/StatsSection';
import { FilterBar } from './components/FilterBar';
import { AgendaCard } from './components/AgendaCard';
import { AgendaForm } from './components/AgendaForm';
import { DynamicIcon } from './components/Icons';

const DEFAULT_EMPLOYEES: Pegawai[] = [
  {
    id: 'p1',
    name: 'Aditya Pramana',
    role: 'Lead Software Engineer',
    department: 'Perizinan',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Aditya',
  },
  {
    id: 'p2',
    name: 'Sarah Callista',
    role: 'Product Specialist',
    department: 'Penanaman Modal',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
  },
  {
    id: 'p3',
    name: 'Reza Pahlevi',
    role: 'HR Officer',
    department: 'Sekretariat',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Reza',
  },
  {
    id: 'p4',
    name: 'Farida Utami',
    role: 'Financial Analyst',
    department: 'Sekretariat',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Farida',
  },
  {
    id: 'p5',
    name: 'Budi Hartono',
    role: 'Security Consultant',
    department: 'Penanaman Modal',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Budi',
  },
  {
    id: 'p6',
    name: 'Dewi Lestari',
    role: 'UI/UX Lead Designer',
    department: 'Perizinan',
    avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Dewi',
  },
];

export default function App() {
  // Current designated date from context
  const CONTEXT_DATE = '2026-05-25';

  // State managers
  const [agendas, setAgendas] = useState<AgendaItem[]>(() => {
    try {
      const saved = localStorage.getItem('agenda_pegawai_items');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Gagal memuat agenda dari local storage', e);
    }
    return INITIAL_AGENDAS;
  });

  const [filters, setFilters] = useState<FilterState>({
    searchQuery: '',
    category: 'semua',
    date: CONTEXT_DATE, // Default to show today's agenda
    department: 'semua',
    status: 'semua',
  });

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAgenda, setEditingAgenda] = useState<AgendaItem | null>(null);

  // Live real-time clock indicator state
  const [timeState, setTimeState] = useState(() => {
    const d = new Date();
    // Offset standard year to match context 2026 if necessary, but general clock is great
    return {
      timeString: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      dateString: 'Senin, 25 Mei 2026',
    };
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const d = new Date();
      setTimeState({
        timeString: d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        dateString: 'Senin, 25 Mei 2026', // Keep synchronized with user context date
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Sync agendas list to localstorage
  useEffect(() => {
    localStorage.setItem('agenda_pegawai_items', JSON.stringify(agendas));
  }, [agendas]);

  // Dynamic employees state managers
  const [employees, setEmployees] = useState<Pegawai[]>(() => {
    try {
      const saved = localStorage.getItem('agenda_pegawai_profiles');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Gagal memuat profil pegawai', e);
    }
    return DEFAULT_EMPLOYEES;
  });

  // Sync employees list to localstorage
  useEffect(() => {
    localStorage.setItem('agenda_pegawai_profiles', JSON.stringify(employees));
  }, [employees]);

  // Compute filtered agendas
  const filteredAgendas = useMemo(() => {
    return agendas.filter((item) => {
      // 1. Search Query filter (matches Name, Title, active Location)
      const matchesSearch =
        !filters.searchQuery ||
        item.pegawai.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        item.title.toLowerCase().includes(filters.searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(filters.searchQuery.toLowerCase());

      // 2. Category filter
      const matchesCategory =
        filters.category === 'semua' || item.category === filters.category;

      // 3. Date picker filter
      const matchesDate = !filters.date || item.date === filters.date;

      // 4. Department filter
      const matchesDept =
        filters.department === 'semua' || item.pegawai.department === filters.department;

      // 5. Status filter
      const matchesStatus =
        filters.status === 'semua' || item.status === filters.status;

      return matchesSearch && matchesCategory && matchesDate && matchesDept && matchesStatus;
    });
  }, [agendas, filters]);

  // Handle Add or Edit actions
  const handleFormSubmit = (payload: Omit<AgendaItem, 'id'> & { id?: string }) => {
    // Add employee to dynamic employees state registry if not exists
    const employeeData = payload.pegawai;
    setEmployees((prev) => {
      const exists = prev.some((emp) => emp.name.toLowerCase() === employeeData.name.toLowerCase());
      if (exists) {
        // Just update existing properties in case they modified role or department or avatar
        return prev.map((emp) => emp.name.toLowerCase() === employeeData.name.toLowerCase() ? { ...employeeData, id: emp.id } : emp);
      }
      return [...prev, employeeData];
    });

    if (payload.id) {
      // Edit action
      setAgendas((prev) =>
        prev.map((item) => (item.id === payload.id ? (payload as AgendaItem) : item))
      );
    } else {
      // Create action
      const newItem: AgendaItem = {
        ...payload,
        id: `agenda-${Date.now()}`,
      };
      setAgendas((prev) => [newItem, ...prev]);
    }
  };

  // Delete Agenda
  const handleDeleteAgenda = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus agenda kegiatan ini?')) {
      setAgendas((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // Clear all agendas for clean starting slate
  const handleClearAllDemo = () => {
    if (confirm('Apakah Anda yakin ingin mengosongkan SELURUH data agenda? Semua agenda saat ini akan dihapus.')) {
      setAgendas([]);
    }
  };

  // Restore initial mock data (both Agendas and Employees)
  const handleResetToDemo = () => {
    if (confirm('Apakah Anda ingin memulihkan seluruh data demo bawaan sistem (Agenda & Profil Pegawai)? Data buatan Anda saat ini akan ditimpa.')) {
      setAgendas(INITIAL_AGENDAS);
      setEmployees(DEFAULT_EMPLOYEES);
    }
  };

  // Restore template employees list
  const handleResetEmployeesOnly = () => {
    if (confirm('Apakah Anda yakin ingin mengatur ulang profil pegawai tetap kembali ke template standar? Pegawai kustom Anda akan dihapus.')) {
      setEmployees(DEFAULT_EMPLOYEES);
    }
  };

  // Clear all employees list for a customized starting slate
  const handleClearEmployeesOnly = () => {
    if (confirm('Apakah Anda yakin ingin mengosongkan semua daftar pegawai? Anda harus mendaftarkan pegawai baru saat membuat agenda.')) {
      setEmployees([]);
    }
  };

  // Open Form for Editing
  const handleEditAgenda = (agenda: AgendaItem) => {
    setEditingAgenda(agenda);
    setIsFormOpen(true);
  };

  // Open Form for New
  const handleAddNewClick = () => {
    setEditingAgenda(null);
    setIsFormOpen(true);
  };

  // Helper translations for filter tags status indicator
  const getFilterSummaryString = () => {
    const parts = [];
    if (filters.date) {
      const dateParts = filters.date.split('-');
      if (dateParts.length === 3) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
        parts.push(`Tanggal: ${dateParts[2]} ${months[parseInt(dateParts[1], 10) - 1]} ${dateParts[0]}`);
      } else {
        parts.push(`Tanggal: ${filters.date}`);
      }
    }
    if (filters.category !== 'semua') {
      const labelMap: Record<string, string> = {
        rapat: 'Rapat Internal',
        dinas_luar: 'Dinas Luar',
        wfh: 'WFH',
        training: 'Pelatihan',
        kunjungan_klien: 'Kunjungan Klien',
      };
      parts.push(`Kategori: ${labelMap[filters.category]}`);
    }
    if (filters.department !== 'semua') {
      parts.push(`Dept: ${filters.department}`);
    }
    if (filters.status !== 'semua') {
      const statusLabel = filters.status === 'sedang_berlangsung' ? 'Sedang Berlangsung' : (filters.status === 'mendatang' ? 'Akan Datang' : 'Selesai');
      parts.push(`Status: ${statusLabel}`);
    }
    return parts.join(' | ');
  };

  return (
    <div className="min-h-screen bg-[#050510] text-slate-100 antialiased font-sans pb-16 relative overflow-hidden">
      {/* Background Mesh Orbs */}
      <div className="absolute top-[-100px] left-[-100px] w-[400px] h-[400px] bg-indigo-600/20 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[10%] w-[350px] h-[350px] bg-emerald-500/15 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute top-[25%] right-[-50px] w-[300px] h-[300px] bg-purple-600/15 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Top Professional Header Bar */}
      <header className="sticky top-0 bg-white/5 backdrop-blur-xl border-b border-white/10 z-40 shadow-lg shadow-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Brand/Desk name with status indicator */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <DynamicIcon name="Users" size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold font-display text-white tracking-tight leading-none mb-1">
                Agenda Pegawai
              </h1>
              <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Dashboard Internal Perusahaan</span>
              </div>
            </div>
          </div>

          {/* Time Clock and Actions */}
          <div className="flex flex-wrap items-center gap-4 justify-center sm:justify-end w-full sm:w-auto">
            {/* Live Synchronized clock */}
            <div className="bg-white/5 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl text-right flex items-center gap-3 font-mono">
              <div className="text-xs text-slate-450 font-sans font-medium">
                <div className="leading-tight text-slate-200">{timeState.dateString}</div>
                <div className="text-[10px] text-slate-400">Jam Real-time</div>
              </div>
              <div className="text-lg font-bold text-indigo-400 tracking-tight leading-none">
                {timeState.timeString}
              </div>
            </div>

            {/* CTA action button */}
            <button
              id="add-new-agenda-btn"
              onClick={handleAddNewClick}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-4.5 py-2.5 rounded-xl border border-indigo-500/50 shadow-md shadow-indigo-600/20 hover:shadow-indigo-500/30 hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer"
            >
              <DynamicIcon name="Plus" size={16} />
              Tambah Agenda
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        
        {/* Statistics widget overview panels */}
        <StatsSection agendas={agendas} currentDate={CONTEXT_DATE} />

        {/* Filter inputs component */}
        <FilterBar
          filters={filters}
          setFilters={setFilters}
          agendas={agendas}
          currentDate={CONTEXT_DATE}
        />

        {/* Results Banner Indicator */}
        <div className="mb-6 flex items-center justify-between text-xs">
          <div className="text-slate-400 font-medium">
            Ditemukan{' '}
            <span className="font-bold text-slate-100 bg-white/10 border border-white/10 px-2 py-0.5 rounded-md">
              {filteredAgendas.length}
            </span>{' '}
            agenda kerja.
            {getFilterSummaryString() && (
              <span className="ml-2 font-mono text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 px-2 py-0.5 rounded-md">
                {getFilterSummaryString()}
              </span>
            )}
          </div>
          {getFilterSummaryString() && (
            <button
              id="clear-all-quick"
              onClick={() =>
                setFilters({
                  searchQuery: '',
                  category: 'semua',
                  date: '',
                  department: 'semua',
                  status: 'semua',
                })
              }
              className="text-indigo-400 hover:text-indigo-300 hover:underline font-semibold cursor-pointer"
            >
              Tampilkan Semua Agenda
            </button>
          )}
        </div>

        {/* Cards list grid container with exit/motion transitions */}
        <AnimatePresence mode="popLayout">
          {filteredAgendas.length > 0 ? (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredAgendas.map((item) => (
                <AgendaCard
                  key={item.id}
                  agenda={item}
                  onEdit={handleEditAgenda}
                  onDelete={handleDeleteAgenda}
                />
              ))}
            </motion.div>
          ) : (
            /* Beautiful empty-state warning box */
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-12 text-center max-w-lg mx-auto shadow-xl"
            >
              <div className="w-16 h-16 bg-white/5 text-slate-350 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/10">
                <DynamicIcon name="Calendar" size={28} />
              </div>
              <h3 className="text-base font-bold text-white mb-1">Tidak Ada Agenda Ditemukan</h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto mb-6">
                Silakan sesuaikan filter pencarian atau buat agenda baru untuk karyawan pilihan Anda.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  id="reset-filter-empty"
                  onClick={() =>
                    setFilters({
                      searchQuery: '',
                      category: 'semua',
                      date: '',
                      department: 'semua',
                      status: 'semua',
                    })
                  }
                  className="px-4 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl border border-white/10 transition-all cursor-pointer"
                >
                  Reset Semua Filter
                </button>
                <button
                  id="add-agenda-empty"
                  onClick={handleAddNewClick}
                  className="px-4 py-2 text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow transition-all cursor-pointer flex items-center gap-1.5"
                >
                  <DynamicIcon name="Plus" size={13} />
                  Buat Agenda Baru
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Utility Section for Data Management */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16 pt-8 pb-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-xs text-slate-500">
        <div className="flex flex-col items-center md:items-start gap-1">
          <span className="font-semibold text-slate-400">© 2026 Agenda Pegawai</span>
          <span className="text-slate-500 font-mono text-[10px]">Portal Pengelolaan Jadwal Kerja Masa Depan</span>
        </div>
        
        <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
          <button
            onClick={handleClearAllDemo}
            className="px-3 py-1.5 rounded-lg bg-rose-500/5 hover:bg-rose-500/15 text-rose-400 hover:text-rose-300 border border-rose-500/10 hover:border-rose-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Seka semua agenda dari local storage Anda"
          >
            <DynamicIcon name="Trash2" size={13} />
            <span>Hapus Semua Agenda</span>
          </button>
          
          <button
            onClick={handleClearEmployeesOnly}
            className="px-3 py-1.5 rounded-lg bg-amber-500/5 hover:bg-amber-500/15 text-amber-400 hover:text-amber-300 border border-amber-500/10 hover:border-amber-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Kosongkan seluruh profil pegawai"
          >
            <DynamicIcon name="UserMinus" size={13} />
            <span>Hapus Semua Pegawai</span>
          </button>

          <button
            onClick={handleResetEmployeesOnly}
            className="px-3 py-1.5 rounded-lg bg-purple-500/5 hover:bg-purple-500/15 text-purple-400 hover:text-purple-300 border border-purple-500/10 hover:border-purple-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Pulihkan profil pegawai ke default bawaan pabrik"
          >
            <DynamicIcon name="RotateCcw" size={13} />
            <span>Reset Pegawai ke Default</span>
          </button>
          
          <button
            onClick={handleResetToDemo}
            className="px-3 py-1.5 rounded-lg bg-emerald-500/5 hover:bg-emerald-500/15 text-emerald-400 hover:text-emerald-300 border border-emerald-500/10 hover:border-emerald-500/25 transition-all flex items-center gap-1.5 cursor-pointer"
            title="Refresh semua data statis demo bawaan"
          >
            <DynamicIcon name="RefreshCw" size={13} />
            <span>Muat Ulang Demo Statis</span>
          </button>
        </div>
      </footer>

      {/* Floating Agenda Creator Modal Dialog */}
      <AgendaForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        editingAgenda={editingAgenda}
        currentDate={CONTEXT_DATE}
        employees={employees}
      />
    </div>
  );
}
