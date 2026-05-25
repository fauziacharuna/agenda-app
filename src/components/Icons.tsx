import React from 'react';
import { 
  Users, 
  Briefcase, 
  Home, 
  GraduationCap, 
  MapPin, 
  Calendar, 
  Clock, 
  Plus, 
  Search, 
  Filter, 
  Tag, 
  X, 
  Edit2, 
  Trash2, 
  Building, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  User,
  Info
} from 'lucide-react';

export const IconMap = {
  Users,
  Briefcase,
  Home,
  GraduationCap,
  MapPin,
  Calendar,
  Clock,
  Plus,
  Search,
  Filter,
  Tag,
  X,
  Edit2,
  Trash2,
  Building,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ChevronRight,
  User,
  Info
};

export type IconType = keyof typeof IconMap;

interface DynamicIconProps {
  name: IconType;
  className?: string;
  size?: number;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = '', size = 18 }) => {
  const IconComponent = IconMap[name] || Info;
  return <IconComponent className={className} size={size} />;
};
