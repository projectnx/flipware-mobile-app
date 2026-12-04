import {
  BarChart2,
  BarChart3,
  Boxes,
  Briefcase,
  Building2,
  CalendarClock,
  ClipboardList,
  Clock,
  CreditCard,

  Factory,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GitBranch,
  HelpCircle,
  LayoutDashboard,
  MapPin,
  Monitor,
  Receipt,
  Settings,
  Smartphone,
  Sparkles,
  Truck,
  User,
  UserCheck,
  UserCircle,
  Users
} from "lucide-react";

export const roleSidebarConfig: Record<string, any[]> = {
  SuperAdmin: [
    { name: "Home", href: "/admin", icon: LayoutDashboard },
    { name: "BO Office", href: "http://pms-bo.flipware.org/admin", icon: Building2 },
    // { name: "My Account", href: "/admin/settings", icon: UserCircle },
    { name: "Suppliers", href: "/admin/vendors", icon: Truck },
    { name: "Customer", href: "/admin/customers", icon: UserCircle },
    { name: "Staff", href: "/admin/users", icon: Users },
    // { name: "Team", href: "/admin/teams", icon: Users },
    { name: "Jobs", href: "/admin/jobs", icon: ClipboardList },
    { name: "Bulk Import", href: "/admin/bulk-import", icon: FileSpreadsheet },
    { name: "Clients", href: "/admin/client", icon: UserCheck },
    { name: "Quotations", href: "/admin/quotation", icon: FileText },

    { name: "Schedule", href: "/admin/schedule", icon: CalendarClock },
    { name: "Day Planner", href: "/admin/day-planner", icon: MapPin },
    { name: "Invoices", href: "/admin/invoices", icon: Receipt },
    { name: "Products", href: "/admin/products", icon: Boxes },
    { name: "Branches", href: "/admin/branches", icon: Building2 },
    // { name: "EDR", href: "/admin/edr", icon: Database },
    { name: "Asset Tracking", href: "/admin/asset-tracking", icon: Monitor },
    { name: "Master Data", href: "/admin/master-data", icon: Factory },
    { name: "SLA", href: "/admin/sla", icon: Clock, moduleType: 13 },
    { name: "Reports", href: "/admin/reports", icon: BarChart2 },
    { name: "AI Assistant", href: "/admin/ai-assistant", icon: Sparkles },
    { name: "AI Plans & Wallet", href: "/admin/ai-billing", icon: CreditCard },
    { name: "Support", href: "/admin/support", icon: HelpCircle },
    { name: "Settings", href: "/admin/settings", icon: Settings },

    { name: "global", href: "/admin/global-search", icon: Settings, NotVisible: true },
  ],
  TenantAdmin: [
    { name: "Project Dashboard", href: "/admin", icon: LayoutDashboard, moduleType: 2 },
    { name: "Job Dashboard", href: "/admin/myadmin", icon: Briefcase },
    { name: "Day Planner", href: "/admin/day-planner", icon: MapPin },

    {
      name: "Projects",
      href: "/admin/projects",
      icon: FolderOpen,
      moduleType: 2,
    },

    {
      name: "Phases",
      href: "/admin/phases",
      icon: GitBranch,
      moduleType: 2,
    },

    // { name: "My Account", href: "/admin/settings", icon: UserCircle },
    { name: "Suppliers", href: "/admin/vendors", icon: Truck },
    { name: "Customer", href: "/admin/customers", icon: UserCircle },
    { name: "Staff", href: "/admin/users", icon: Users },
    // { name: "Team", href: "/admin/teams", icon: Users },
    { name: "Jobs", href: "/admin/jobs", icon: ClipboardList },
    { name: "Bulk Import", href: "/admin/bulk-import", icon: FileSpreadsheet },
    { name: "Clients", href: "/admin/client", icon: UserCheck },
    { name: "Quotations", href: "/admin/quotation", icon: FileText },

    // { name: "Schedule", href: "/admin/schedule", icon: CalendarClock },
    { name: "Invoices", href: "/admin/invoices", icon: Receipt },
    { name: "Products", href: "/admin/products", icon: Boxes },
    { name: "Branches", href: "/admin/branches", icon: Building2 },
    // { name: "EDR", href: "/admin/edr", icon: Database },
    { name: "Asset Tracking", href: "/admin/asset-tracking", icon: Monitor },
    { name: "Master Data", href: "/admin/master-data", icon: Factory },
    { name: "SLA", href: "/admin/sla", icon: Clock, moduleType: 13 },
    { name: "Reports", href: "/admin/reports", icon: BarChart2 },
    { name: "Project Reports", href: "/admin/project-reports", icon: BarChart3 },
    { name: "AI Assistant", href: "/admin/ai-assistant", icon: Sparkles },
    { name: "Support", href: "/admin/support", icon: HelpCircle },

    { name: "Subscriptions", href: "/admin/subscription", icon: CreditCard },
    { name: "Settings", href: "/admin/settings", icon: Settings },

    { name: "global", href: "/admin/global-search", icon: Settings, NotVisible: true },
  ],
  OfficeAdmin: [
    { name: "Home", href: "/office", icon: LayoutDashboard },
    { name: "My Account", href: "#", icon: UserCircle },
    { name: "Team", href: "/office/teams", icon: Users },
    { name: "Clients", href: "#", icon: UserCheck },
    { name: "Jobs", href: "/office/jobs", icon: ClipboardList },
    { name: "Suppliers", href: "/office/vendors", icon: Truck },
    { name: "Schedule", href: "#", icon: CalendarClock },
    // { name: "Quotations", href: "#", icon: FileText },
    { name: "Invoices", href: "#", icon: Receipt },
    { name: "Products", href: "#", icon: Boxes },
    { name: "Branches", href: "#", icon: Building2 },
    { name: "Reports", href: "#", icon: BarChart2 },
    { name: "Settings", href: "/office/settings", icon: Settings },
  ],
  Dispatcher: [
    { name: "Home", href: "/dispatcher", icon: LayoutDashboard },
    { name: "My Account", href: "#", icon: UserCircle },
    { name: "Jobs", href: "/dispatcher/jobs", icon: ClipboardList },
    { name: "Schedule", href: "#", icon: CalendarClock },
    { name: "Team", href: "/dispatcher/teams", icon: Users },
    { name: "Clients", href: "#", icon: UserCheck },
    { name: "Suppliers", href: "/dispatcher/vendors", icon: Truck },
    { name: "Reports", href: "#", icon: BarChart2 },
  ],
  Supervisor: [
    // { name: "Home", href: "/supervisor", icon: LayoutDashboard },
    { name: "Jobs", href: "/supervisor/jobs", icon: ClipboardList },
    { name: "Schedule", href: "/supervisor/schedule", icon: CalendarClock },

    { name: "Reports", href: "/supervisor/reports", icon: BarChart2 },

  ],
  FieldTechnician: [
    { name: "Home", href: "/technician", icon: LayoutDashboard },
    { name: "Jobs", href: "/technician/jobs", icon: ClipboardList },
    { name: "Day Planner", href: "/technician/day-planner", icon: MapPin },
    { name: "Products", href: "/technician/products", icon: Boxes },
    { name: "Registered Device", href: "/technician/device", icon: Smartphone },
  ],
  Labourer: [
    { name: "Home", href: "/labour", icon: LayoutDashboard },
    { name: "My Account", href: "#", icon: UserCircle },
    { name: "Jobs", href: "/labour/jobs", icon: ClipboardList },
    { name: "Schedule", href: "#", icon: CalendarClock },
  ],
  Auditor: [
    // { name: "Home", href: "/auditor", icon: LayoutDashboard },
    { name: "Jobs", href: "/auditor/jobs", icon: ClipboardList },

    { name: "Reports", href: "/auditor/reports", icon: BarChart2 },


  ],
  FinanceAdmin: [
    { name: "Home", href: "/finance", icon: LayoutDashboard },
    { name: "My Account", href: "#", icon: UserCircle },
    { name: "Invoices", href: "#", icon: Receipt },
    // { name: "Quotations", href: "#", icon: FileText },
    { name: "Reports", href: "#", icon: BarChart2 },
    { name: "Settings", href: "/finance/settings", icon: Settings },
  ],
  TrainingCoordinator: [
    { name: "Home", href: "/training", icon: LayoutDashboard },
    { name: "My Account", href: "#", icon: UserCircle },
    { name: "Team", href: "/training/teams", icon: Users },
    { name: "Staff", href: "/training/staff", icon: Users },
    { name: "Reports", href: "#", icon: BarChart2 },
  ],
  ThirdPartyVendorAdmin: [
    { name: "Home", href: "/vendor-admin", icon: LayoutDashboard },
    { name: "My Account", href: "#", icon: UserCircle },
    { name: "Jobs", href: "/vendor-admin/jobs", icon: ClipboardList },
    // { name: "Quotations", href: "#", icon: FileText },
    { name: "Invoices", href: "#", icon: Receipt },
    { name: "Support", href: "#", icon: HelpCircle },
  ],
  VendorAdmin: [
    { name: "Home", href: "/vendor", icon: LayoutDashboard },
    // { name: "My Account", href: "/vendor/settings", icon: UserCircle },
    { name: "Staff", href: "/vendor/users", icon: Users },
    { name: "Team", href: "/vendor/teams", icon: Users },
    { name: "Jobs", href: "/vendor/jobs", icon: Briefcase },
    { name: "Clients", href: "/vendor/client", icon: User },
    { name: "Schedule", href: "/vendor/schedule", icon: CalendarClock },
    { name: "Day Planner", href: "/vendor/day-planner", icon: MapPin },
    // { name: "Quotations", href: "#", icon: FileText },
    { name: "Invoices", href: "/vendor/invoices", icon: Receipt },
    { name: "Products", href: "/vendor/product", icon: Boxes },
    // { name: "Branches", href: "#", icon: Building2 },

    { name: "Asset Tracking", href: "/vendor/asset-tracking", icon: Monitor },
    { name: "Reports", href: "/vendor/reports", icon: BarChart2 },
    { name: "Support", href: "/vendor/support", icon: HelpCircle },

    { name: "Settings", href: "/vendor/settings", icon: Settings },
  ],
  TeamLead: [
    { name: "Home", href: "/team-lead", icon: LayoutDashboard },
    { name: "My Account", href: "#", icon: UserCircle },
    { name: "Team", href: "#", icon: Users },
    { name: "Jobs", href: "#", icon: ClipboardList },
    { name: "Reports", href: "#", icon: BarChart2 },
    { name: "Registered Device", href: "/team-lead/device", icon: Smartphone },
  ],
  Client: [

    { name: "Jobs", href: "/client/jobs", icon: ClipboardList },
    { name: "Invoices", href: "/client/invoices", icon: Receipt },

  ],
  Customer: [
    { name: "Home", href: "/customer", icon: LayoutDashboard },
    { name: "Jobs", href: "/customer/jobs", icon: Briefcase },
    { name: "Products", href: "/customer/product", icon: Boxes },
    { name: "Invoices", href: "/customer/invoices", icon: Receipt },

    { name: "Support", href: "#", icon: HelpCircle },
    { name: "Settings", href: "/customer/settings", icon: Settings },

  ],
  BranchAdmin: [
    { name: "Home", href: "/branch-Admin", icon: LayoutDashboard },
    { name: "Products", href: "/branch-Admin/product", icon: Boxes },
    { name: "Jobs", href: "/branch-Admin/jobs", icon: ClipboardList },
    { name: "Staff", href: "/branch-Admin/users", icon: Users },
    { name: "Team", href: "/branch-Admin/teams", icon: Users },
    { name: "Customer", href: "/branch-Admin/customers", icon: UserCircle },
    { name: "Clients", href: "/branch-Admin/client", icon: UserCheck },
    { name: "Branches", href: "/branch-Admin/branches", icon: Building2 },
    { name: "Support", href: "/branch-Admin/support", icon: HelpCircle },
    { name: "Settings", href: "/branch-Admin/settings", icon: Settings },
  ],
  BranchManager: [
    { name: "Home", href: "/branch-Manager", icon: LayoutDashboard },
    { name: "Jobs", href: "/branch-Manager/jobs", icon: ClipboardList },
    { name: "Staff", href: "/branch-Manager/users", icon: Users },
    { name: "Team", href: "/branch-Manager/teams", icon: Users },

    { name: "Customer", href: "/branch-Manager/customers", icon: UserCircle },
    { name: "Clients", href: "/branch-Manager/client", icon: UserCheck },

    { name: "Products", href: "/branch-Manager/product", icon: Boxes },
    { name: "Branches", href: "/branch-Manager/branches", icon: Building2 },
    { name: "Support", href: "/branch-Manager/support", icon: HelpCircle },
    { name: "Settings", href: "/branch-Manager/settings", icon: Settings },

  ],
  ProjectManager: [
    {
      name: "Projects",
      href: "/project-manager/projects",
      icon: FolderOpen,
      moduleType: 2,
    },

    {
      name: "Phases",
      href: "/project-manager/phases",
      icon: GitBranch,
      moduleType: 2,
    },
  ],
  CallCenterSupport: [
    { name: "Jobs", href: "/call-center-support/jobs", icon: ClipboardList },
    { name: "Clients", href: "/call-center-support/client", icon: UserCheck },
    { name: "Quotations", href: "/call-center-support/quotation", icon: FileText },
  ],
  Default: [
    { name: "Home", href: "/", icon: LayoutDashboard },
    { name: "Support", href: "#", icon: HelpCircle },

    { name: "Settings", href: "#", icon: Settings },
  ]
};
