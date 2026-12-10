import {
  Boxes,
  Briefcase,
  CalendarClock,
  ChartLine,
  ClipboardList,
  Droplets,
  BedDouble,
  Building2,
  FileText,
  FlaskConical,
  FolderOpen,
  IndianRupee,
  LayoutDashboard,
  NotebookPen,
  Pill,
  ScanLine,
  ScrollText,
  Settings,
  Siren,
  Stethoscope,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** One-liner shown on module placeholder pages until the screen is built. */
  description: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/**
 * Sidebar structure. Mirrors the backend's bounded contexts (see CLAUDE.md
 * "Domain Inventory") so a module here maps 1:1 to a domain lib there.
 * In production this list is filtered by the tenant's entitlements and the
 * facility's enabled modules — clinics see a small subset, hospitals see all.
 */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Clinical',
    items: [
      { label: 'Patients', href: '/patients', icon: Users, description: 'Registration, demographics and the patient master index.' },
      { label: 'Appointments', href: '/appointments', icon: CalendarClock, description: 'Doctor schedules, bookings and the OPD queue.' },
      { label: 'Doctors', href: '/doctors', icon: Stethoscope, description: 'Practitioner profiles, availability and fees.' },
      { label: 'Consultations', href: '/emr', icon: NotebookPen, description: 'Electronic medical records, prescriptions and clinical notes.' },
      { label: 'Laboratory', href: '/laboratory', icon: FlaskConical, description: 'Test orders, sample tracking and result entry.' },
      { label: 'Radiology', href: '/radiology', icon: ScanLine, description: 'Imaging orders, reporting and PACS links.' },
      { label: 'Pharmacy', href: '/pharmacy', icon: Pill, description: 'Dispensing, stock and batch/expiry control.' },
      { label: 'Wards & Beds', href: '/wards', icon: BedDouble, description: 'Admissions, bed allocation and discharge.' },
      { label: 'Blood Bank', href: '/blood-bank', icon: Droplets, description: 'Donor registry, inventory and cross-matching.' },
      { label: 'Emergency', href: '/emergency', icon: Siren, description: 'Triage, rapid registration and ER tracking.' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Billing', href: '/billing', icon: IndianRupee, description: 'Invoices, payments, GST and insurance claims.' },
      { label: 'Inventory', href: '/inventory', icon: Boxes, description: 'Stores, purchase orders and consumables.' },
      { label: 'Orders', href: '/orders', icon: ClipboardList, description: 'Unified clinical and service orders.' },
      { label: 'Departments', href: '/departments', icon: Building2, description: 'Department structure and cost centres.' },
      { label: 'HR & Roster', href: '/hr', icon: Briefcase, description: 'Staff, shifts, leave and payroll inputs.' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { label: 'Analytics', href: '/analytics', icon: ChartLine, description: 'Operational and clinical dashboards.' },
      { label: 'Reports', href: '/reports', icon: FileText, description: 'Scheduled and on-demand statutory reports.' },
    ],
  },
  {
    label: 'Administration',
    items: [
      { label: 'Users & Roles', href: '/users', icon: UserCog, description: 'Accounts, custom roles and permissions.' },
      { label: 'Documents', href: '/documents', icon: FolderOpen, description: 'Consent forms, scans and document store.' },
      { label: 'Audit Log', href: '/audit', icon: ScrollText, description: 'Who accessed or changed what, and when.' },
      { label: 'Settings', href: '/settings', icon: Settings, description: 'Facility configuration, masters and print templates.' },
    ],
  },
];

export const DASHBOARD_ITEM: NavItem = {
  label: 'Overview',
  href: '/dashboard',
  icon: LayoutDashboard,
  description: 'Today at a glance.',
};

const ALL_ITEMS = [DASHBOARD_ITEM, ...NAV_GROUPS.flatMap((g) => g.items)];

export function findNavItem(slug: string): NavItem | undefined {
  return ALL_ITEMS.find((i) => i.href === `/${slug}`);
}
