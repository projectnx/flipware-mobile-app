import { Briefcase, Building2, Clock, Users } from "lucide-react";

export const UserType = {
  SuperAdmin: 1,
  Vendor: 2,
  User: 3,
};

export const UserRoleEnum = {
  SuperAdmin: 1,
  VendorAdmin: 2,
  TeamLead: 3,
  Technician: 4,
};

export const UserStatus = {
  Active: 1,
  Inactive: 2,
  Suspended: 3,
};

export const VendorStatus = {
  Pending: 1,
  Active: 2,
  Suspended: 3,
  Rejected: 4,
};

export const JobStatus = {
  Pending: 1,
  Assigned: 2,
  InProgress: 3,
  Completed: 4,
  Cancelled: 5,
  OnHold: 6,
};

export const JobPriority = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export const TeamStatus = {
  Active: 1,
  Inactive: 2,
  OnBreak: 3,
};

export const LogCategory = {
  System: 1,
  Security: 2,
  UserManagement: 3,
  JobManagement: 4,
  TeamManagement: 5,
  VendorManagement: 6,
  Application: 7,
};

export const DocType = {
  CKDocument: 1,
  TCCDocument: 2,
  SCDocument: 3,
  CSDDocument: 4,
};

export const DirectoryType = {
  VendorDocument: 1,
  ProductsImg: 2,
  UsersImg: 3,
  POWImg: 4,
};

export const SkillLevel = {
  Basic: 1,
  Intermediate: 2,
  Advanced: 3,
  Expert: 4,
};


export const getLocalDateTime =  (utcValue) => {
  if (!utcValue) return "";

  // Ensure we’re always working with a string
  const utcString = typeof utcValue === "string" ? utcValue : utcValue.toISOString();
  
  const date = new Date(utcString.endsWith("Z") ? utcString : utcString + "Z");

  // Format: YYYY-MM-DD HH:mm:ss (local time)
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};

 export  const stats = [
      {
        name: "Total Jobs",
        value: "2,847",
        change: "+12%",
        changeType: "increase",
        icon: Briefcase,
      },
      {
        name: "Active Vendors",
        value: "142",
        change: "+5%",
        changeType: "increase",
        icon: Building2,
      },
      {
        name: "Pending Applications",
        value: "28",
        change: "-3%",
        changeType: "decrease",
        icon: Clock,
      },
      {
        name: "Active Users",
        value: "1,024",
        change: "+8%",
        changeType: "increase",
        icon: Users,
      },
    ];
  export  const recentJobsData = [
      { name: "Mon", completed: 45, pending: 12, inProgress: 8 },
      { name: "Tue", completed: 52, pending: 15, inProgress: 10 },
      { name: "Wed", completed: 38, pending: 8, inProgress: 6 },
      { name: "Thu", completed: 61, pending: 18, inProgress: 12 },
      { name: "Fri", completed: 55, pending: 14, inProgress: 9 },
      { name: "Sat", completed: 35, pending: 6, inProgress: 4 },
      { name: "Sun", completed: 28, pending: 4, inProgress: 3 },
    ];

 export   const categoryData = [
      { name: "Plumbing", value: 35, color: "#3B82F6" },
      { name: "Electrical", value: 28, color: "#10B981" },
      { name: "HVAC", value: 18, color: "#F59E0B" },
      { name: "General", value: 19, color: "#EF4444" },
    ];

 export   const recentApplications = [
      {
        id: 1,
        company: "ABC Plumbing Services",
        status: "pending",
        submittedDate: "2025-01-15",
        category: "Plumbing",
      },
      {
        id: 2,
        company: "ElectriTech Solutions",
        status: "approved",
        submittedDate: "2025-01-14",
        category: "Electrical",
      },
      {
        id: 3,
        company: "CoolAir HVAC",
        status: "under_review",
        submittedDate: "2025-01-13",
        category: "HVAC",
      },
      {
        id: 4,
        company: "FixIt General Maintenance",
        status: "pending",
        submittedDate: "2025-01-12",
        category: "General",
      },
    ];



  
