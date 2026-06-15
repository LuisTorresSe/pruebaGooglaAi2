import { 
  LayoutDashboard, 
  Users, 
  Siren, 
  Bed, 
  FileText, 
  Calendar, 
  FlaskConical, 
  Search, 
  Settings, 
  User
} from 'lucide-react';

export interface MenuItem {
  title: string;
  path?: string;
  icon: any;
  subItems?: { title: string; path: string }[];
}

export interface MenuCategory {
  categoryName: string;
  items: MenuItem[];
}

export const menuConfig: MenuCategory[] = [
  
  {
    categoryName: 'Atención',
    items: [
      {
        title: 'Emergencia',
        path: '/emergencia',
        icon: Siren,
      },
      {
        title: 'Hospitalizados',
        icon: Bed,
        subItems: [
          { title: 'Pacientes Activos', path: '/hospitalizados/activos' },
          { title: 'Histórico de Altas', path: '/hospitalizados/altas' },
        ],
      },
      {
        title: 'Consulta Externa',
        path: '/consulta-externa',
        icon: Calendar,
      },
      {
        title: 'Apoyo Diagnóstico',
        path: '/apoyo-diagnostico',
        icon: FlaskConical,
      },
      {
        title: 'Historias Clínicas',
        path: '/historias-clinicas',
        icon: Search,
      },
    ],
  },
  {
    categoryName: 'Ajustes',
    items: [
      {
        title: 'Perfil',
        path: '/ajustes/perfil',
        icon: User,
      },
      {
        title: 'Ajustes de Sistema',
        path: '/ajustes',
        icon: Settings,
      },
    ],
  },
];
