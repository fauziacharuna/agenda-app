/**
 * Types and Interfaces for Agenda Pegawai Application
 */

export type AgendaCategory = 'rapat' | 'dinas_luar' | 'wfh' | 'training' | 'kunjungan_klien';

export type AgendaStatus = 'mendatang' | 'sedang_berlangsung' | 'selesai';

export interface Pegawai {
  id: string;
  name: string;
  role: string;
  department: string;
  avatarUrl: string;
}

export interface AgendaItem {
  id: string;
  pegawai: Pegawai;
  title: string;
  description: string;
  category: AgendaCategory;
  location: string;
  date: string; // Format: YYYY-MM-DD
  startTime: string; // Format: HH:MM
  endTime: string; // Format: HH:MM
  status: AgendaStatus;
}

export interface FilterState {
  searchQuery: string;
  category: AgendaCategory | 'semua';
  date: string; // YYYY-MM-DD or empty
  department: string | 'semua';
  status: AgendaStatus | 'semua';
}

export interface CategoryMetadata {
  id: AgendaCategory;
  label: string;
  color: string; // Tailwind class
  bgColor: string; // Tailwind class
  borderColor: string; // Tailwind class
  icon: string; // Lucide icon identifier
}

export interface DepartmentMetadata {
  id: string;
  label: string;
  color: string;
}
