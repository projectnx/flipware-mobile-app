// roleRoutes.js
// import SuperAdminDashboard from './pages/SuperAdminDashboard';
// import OfficeAdminDashboard from './pages/OfficeAdminDashboard';
// import DispatcherDashboard from './pages/DispatcherDashboard';
// import SupervisorDashboard from './pages/SupervisorDashboard';
// import FieldTechnicianDashboard from './pages/FieldTechnicianDashboard';
// import LabourerDashboard from './pages/LabourerDashboard';
// import AuditorDashboard from './pages/AuditorDashboard';
// import FinanceAdminDashboard from './pages/FinanceAdminDashboard';
// import TrainingCoordinatorDashboard from './pages/TrainingCoordinatorDashboard';
// import VendorDashboard from './pages/VendorDashboard';

import CallCenterSupportDashboard from "../pages/CallCenterSupportDashboard";
import ClientDashboard from "../pages/ClientDashboard";
import DefaultUserDashboard from "../pages/DefaultUser";
import FieldTechnicianDashboard from "../pages/FieldTechnicianDashboard";
import SuperAdminDashboard from "../pages/SuperAdminDashboard";
import TeamLeadDashboard from "../pages/TeamLeadDashboard";
import VendorDashboard from "../pages/VendorDashboard";
import CustomerDashboard from "../pages/CustomerDashBoard";
import BranchManagerDashBoard from "../pages/BranchManagerDashBoard";
import BranchAdminDashBoard from "../pages/BranchAdminDashBoard";
import SupervisorDashboard from "../pages/SupervisorDashboard";
import AuditorDashboard from "../pages/AuditorDashboard";
import ProjectManagerDashboard from "../pages/ProjectManagerDashboard";


export const   RoleRoutes = {
  SuperAdmin: {
    path: "/admin/*",
    component: SuperAdminDashboard,
  },
    TenantAdmin: {
    path: "/admin/*",
    component: SuperAdminDashboard,
  },
  FieldTechnician: {
    path: "/technician/*",
    component: FieldTechnicianDashboard,
  },
  TeamLead: {
   path: "/team-lead/*",
   component: TeamLeadDashboard,
 },
  VendorAdmin: {
    path: "/vendor/*",
    component: VendorDashboard,
  },
    Client: {
    path: "/client/*",
    component: ClientDashboard,
  },
    Supervisor: {
    path: "/supervisor/*",
    component: SupervisorDashboard,
  },
   Auditor: {
    path: "/auditor/*",
    component: AuditorDashboard,
  },
   CallCenterSupport: {
    path: "/call-center-support/*",
    component: CallCenterSupportDashboard,
  },
  Customer:{
     path: "/customer/*",
    component: CustomerDashboard,
  },
   BranchAdmin:{
     path: "/branch-Admin/*",
    component: BranchAdminDashBoard,
  },
   BranchManager:{
     path: "/branch-Manager/*",
    component: BranchManagerDashBoard,
  },
   ProjectManager:{
     path: "/project-manager/*",
    component: ProjectManagerDashboard,
  },
  Default: {
    path: "*",
    component: DefaultUserDashboard,  // Replace with your default component
  },
};
