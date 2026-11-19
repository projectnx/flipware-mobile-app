import React, { useEffect, useMemo, useRef, useState } from "react";
import ThemeToggle from "../components/ThemeToggle";
import { Link } from "react-router-dom";
import Logo from "../components/PublicLogo";
import logo2 from "../../public/logo2.png";
import { apiService } from "../services/api";
import JoinUsButton from "../services/joinsUsbutton";
import { Menu, X } from "lucide-react";
import Footer from "../components/Footer";

/**
 * GitBook Style Docs UI (Single Component)
 * - Left Sidebar (Search + Group + Nested Expand/Collapse)
 * - Right Content (Selected Topic)
 * - Tailwind Only
 */

/* =========================
   1) MANUAL_DATA (Nested)
   ========================= */


const MANUAL_DATA = [
  {
    group: "Getting Started",
    items: [
      {
        id: "intro",
        title: "Introduction",
        content: [
          { type: "h1", text: "Introduction" },

          {
            type: "p",
            text:
              "Welcome to the Service Management System (SMS). This comprehensive user manual is designed to provide a clear understanding of the platform’s features, workflows, modules, and role-based responsibilities. The system is built to streamline operational processes, improve coordination, and enhance overall service efficiency across organizations.",
          },

          {
            type: "p",
            text:
              "The Service Management System enables centralized control over job management, staff administration, vendor coordination, asset tracking, product categorization, scheduling, reporting, and support management. Each module is carefully structured to ensure transparency, accountability, and real-time operational visibility.",
          },

          {
            type: "p",
            text:
              "The platform follows a secure, tenant-based architecture. Each organization (tenant) operates in an isolated environment with its own data, users, configurations, and operational workflows. This ensures complete data privacy, security, and separation between different organizations using the system.",
          },

          {
            type: "p",
            text:
              "Role-based access control (RBAC) is implemented throughout the system. Every user is assigned specific permissions based on their role, ensuring that they can access only the modules and actions relevant to their responsibilities. This structured permission model enhances system security and operational clarity.",
          },

          {
            type: "p",
            text:
              "The system supports multiple user roles including Super Admin (Tenant Admin), Vendor, Branch Admin, Branch Manager, Field Technician (Mobile User), Customer, Client, and Public Users. Each role has clearly defined capabilities and workflows tailored to their operational needs.",
          },

          {
            type: "p",
            text:
              "This manual is organized role-wise and module-wise to provide step-by-step guidance for navigating dashboards, managing records, updating workflows, handling approvals, generating reports, and resolving support requests. Screenshots and practical explanations are included to help users quickly understand system functionality.",
          },

          {
            type: "p",
            text:
              "By following this guide, users can effectively utilize the platform to manage daily operations, maintain compliance, monitor performance, and ensure seamless coordination between internal teams and external stakeholders.",
          },

          {
            type: "p",
            text:
              "We recommend reviewing the relevant role section before using the system to understand permissions, workflows, and best practices. This will help ensure efficient usage and minimize operational errors.",
          }
        ]
      },

      {
        id: "key-concepts",
        title: "Key Concepts",
        children: [
          {
            id: "tenant-based-structure",
            title: "Tenant-Based Structure",
            content: [
              { type: "h1", text: "Tenant-Based Structure" },

              {
                type: "p",
                text:
                  "The Service Management System follows a secure multi-tenant architecture. In this structure, each organization is treated as an independent tenant with completely isolated data, users, configurations, and operational workflows."
              },

              {
                type: "p",
                text:
                  "This ensures that no data is shared between different organizations using the platform. Each tenant operates in a logically separated environment, maintaining strict data privacy and organizational boundaries."
              },

              {
                type: "p",
                text:
                  "Every tenant can configure its own staff, vendors, clients, products, assets, schedules, and reporting structure according to its operational needs. Custom configurations do not impact other tenants on the system."
              },

              {
                type: "p",
                text:
                  "Users must always select the correct tenant during login. Selecting the wrong tenant may restrict access or prevent users from viewing their intended data. This tenant-selection mechanism strengthens access control and ensures secure authentication."
              },

              {
                type: "p",
                text:
                  "The tenant-based model enhances scalability, allowing the system to support multiple organizations efficiently without compromising performance or security."
              }
            ]
          },

          {
            id: "role-based-access",
            title: "Role-Based Access Control (RBAC)",
            content: [
              { type: "h1", text: "Role-Based Access Control (RBAC)" },

              {
                type: "p",
                text:
                  "The platform implements Role-Based Access Control (RBAC) to manage user permissions across all modules. Access to features, data, and actions is strictly controlled based on assigned user roles."
              },

              {
                type: "p",
                text:
                  "Each role within the system has predefined permissions that determine what actions the user can perform, such as create, view, update, approve, reject, delete, or manage records."
              },

              {
                type: "p",
                text:
                  "For example, a Super Admin has full control over system configuration and operational modules, while a Vendor can only access assigned jobs, staff, and related workflows. Similarly, Customers and Clients have limited access specific to job tracking and service interactions."
              },

              {
                type: "p",
                text:
                  "This structured permission model improves operational efficiency by ensuring that users only interact with relevant modules. It also prevents unauthorized access and reduces the risk of accidental data modification."
              },

              {
                type: "p",
                text:
                  "RBAC enhances accountability by clearly defining responsibilities for each role. Every action within the system can be traced back to a specific user role, supporting compliance and audit requirements."
              },

              {
                type: "p",
                text:
                  "By combining tenant-based architecture with role-based access control, the system ensures high levels of security, operational clarity, and structured workflow management."
              }
            ]
          }
        ]
      },

      {
        id: "roles",
        title: "User Roles Overview",
        content: [
          { type: "h1", text: "User Roles Overview" },
          {
            type: "p",
            text:
              "The system supports multiple user roles, each with specific responsibilities and permissions:",
          },
          {
            type: "ul",
            items: [
              "Super Admin (Tenant Administrator)",
              "Vendor",
              "Branch Admin",
              "Branch Manager",
              "Field Technician (Mobile User)",
              "Customer",
              "Client",
              "Public Users (No Login Required)",
            ],
          },
        ],
      },

      {
        id: "access-index",
        title: "Role vs Module Access Matrix",
        content: [
          { type: "h1", text: "Role vs Module Access Matrix" },
          {
            type: "p",
            text:
              "Below is a summarized overview of module access permissions across different roles:",
          },
          {
            type: "table",
            columns: [
              "Module",
              "Super Admin",
              "Vendor",
              "Branch Admin",
              "Branch Manager",
              "Technician",
              "Customer",
            ],
            rows: [
              [
                "Job Management",
                "Full Access",
                "Assigned Jobs Only",
                "View",
                "View",
                "Update Assigned",
                "Create & Track",
              ],
              [
                "Staff Management",
                "Full Access",
                "Full Access",
                "No Access",
                "No Access",
                "No Access",
                "No Access",
              ],
              [
                "Asset Management",
                "Full Access",
                "View",
                "No Access",
                "No Access",
                "No Access",
                "No Access",
              ],
              [
                "Reports & Analytics",
                "Full Access",
                "View",
                "No Access",
                "No Access",
                "No Access",
                "No Access",
              ],
              [
                "Support & Tickets",
                "Full Access",
                "Full Access",
                "Full Access",
                "Full Access",
                "No Access",
                "Create & Track",
              ],
            ],
          },
        ],
      },


    ],
  },



  /* =========================
     2) SUPER ADMIN
     ========================= */
  {
    group: "Super Admin User Manual",
    items: [
      {
        id: "sa-dashboard",
        title: "Dashboard Overview",
        content: [
          { type: "h1", text: "Super Admin — Dashboard Overview" },
          {
            type: "p",
            text:
              "The Dashboard provides a centralized overview of operational, compliance, and performance metrics across the tenant.",
          },
          {
            type: "ul",
            items: [
              "Total Jobs, Active Jobs, Completed Jobs",
              "Vendor, Customer, Client, Staff, and Team summaries",
              "Asset utilization and risk indicators",
              "Compliance alerts and performance insights",
              "Quick access to critical system actions",
            ],
          },
        ],
      },

      {
        id: "sa-user-management",
        title: "User & Organizational Management",
        children: [
          {
            id: "sa-staff",
            title: "Staff Management",
            content: [
              { type: "h1", text: "Staff Management" },
              {
                type: "p",
                text:
                  "Manage internal staff members, roles, and operational responsibilities.",
              },
              {
                type: "ul",
                items: [
                  "Create new staff profiles",
                  "View and search staff list",
                  "Update staff information",
                  "Delete staff records",
                  "Activate / Deactivate staff accounts",
                  "Assign roles and permissions",
                ],
              },
            ],
          },
          {
            id: "sa-team",
            title: "Team Management",
            content: [
              { type: "h1", text: "Team Management" },
              {
                type: "p",
                text:
                  "Organize staff members into structured teams for better job allocation and supervision.",
              },
              {
                type: "ul",
                items: [
                  "Create teams",
                  "View team list",
                  "Update team details",
                  "Delete teams",
                  "Assign staff members to teams",
                ],
              },
            ],
          },
        ],
      },

      // {
      //   id: "sa-supplier",
      //   title: "Vendor / Supplier Management",
      //   content: [
      //     { type: "h1", text: "Vendor / Supplier Management" },
      //     {
      //       type: "ul",
      //       items: [
      //         "View supplier list and profiles",
      //         "Review supplier documentation",
      //         "Approve or reject supplier registrations",
      //         "Monitor supplier performance",
      //       ],
      //     },
      //   ],
      // },

      {
        id: "sa-customer",
        title: "Customer Management",
        content: [
          { type: "h1", text: "Customer Management" },
          {
            type: "ul",
            items: [
              "View and manage customer profiles",
              "Approve or reject customer registrations",
              "Review incoming job requests",
              "Accept or reject job submissions",
              "Automatically assign jobs to nearby vendors",
            ],
          },
        ],
      },

      {
        id: "sa-job",
        title: "Job Lifecycle Management",
        content: [
          { type: "h1", text: "Job Lifecycle Management" },
          {
            type: "ul",
            items: [
              "View all jobs across branches",
              "Access detailed job information",
              "Upload and manage job documents",
              "Add internal notes and audit comments",
              "Update job status and workflow stage",
              "Monitor SLA compliance",
            ],
          },
        ],
      },

      {
        id: "sa-client",
        title: "Client Management",
        content: [
          { type: "h1", text: "Client Management" },
          {
            type: "ul",
            items: [
              "View client list and details",
              "Approve or reject client job requests",
              "Monitor client-specific activity",
            ],
          },
        ],
      },

      {
        id: "sa-quotation",
        title: "Quotation & Bidding Management",
        content: [
          { type: "h1", text: "Quotation & Bidding Management" },
          {
            type: "ul",
            items: [
              "View quotation list",
              "Compare quotations from multiple vendors",
              "Analyze pricing and service details",
              "Select and approve the most suitable quotation",
            ],
          },
        ],
      },

      {
        id: "sa-schedule",
        title: "Schedule & Calendar Management",
        content: [
          { type: "h1", text: "Schedule & Calendar Management" },
          {
            type: "ul",
            items: [
              "View job schedules in calendar format",
              "Create new job schedules",
              "Edit or reschedule assignments",
              "Monitor technician availability",
            ],
          },
        ],
      },

      {
        id: "sa-product",
        title: "Product & Category Management",
        content: [
          { type: "h1", text: "Product & Category Management" },
          {
            type: "ul",
            items: [
              "Create, edit, and delete product categories",
              "Create, edit, and delete products",
              "Assign categories via dropdown selection",
              "Manage product pricing and specifications",
            ],
          },
        ],
      },

      {
        id: "sa-branch",
        title: "Branch Management",
        content: [
          { type: "h1", text: "Branch Management" },
          {
            type: "ul",
            items: [
              "Create new branches",
              "View branch details",
              "Edit branch information",
              "Delete branches",
              "Assign branch administrators",
            ],
          },
        ],
      },

      {
        id: "sa-edr",
        title: "Endpoint Detection & Response (EDR)",
        content: [
          { type: "h1", text: "Endpoint Detection & Response (EDR)" },
          {
            type: "ul",
            items: [
              "View EDR records",
              "Access EDR details and alerts",
              "Assign EDR systems to users or assets",
              "Monitor endpoint security status",
            ],
          },
        ],
      },

      {
        id: "sa-asset",
        title: "Asset Lifecycle Management",
        content: [
          { type: "h1", text: "Asset Lifecycle Management" },
          {
            type: "ul",
            items: [
              "Add, view, edit, and delete asset records",
              "Asset assignment to users or branches",
              "Maintenance tracking",
              "Depreciation tracking",
              "Asset disposal management",
            ],
          },
        ],
      },

      {
        id: "sa-master",
        title: "Master Data Administration",
        content: [
          { type: "h1", text: "Master Data Administration" },
          {
            type: "ul",
            items: [
              "Service Categories",
              "Skills & Certifications",
              "Materials Management",
              "Subscription Plans",
              "Currency & Country Settings",
              "Email Templates",
              "All modules support Add, Edit, and Delete actions",
            ],
          },
        ],
      },

      {
        id: "sa-reports",
        title: "Reports & Analytics",
        content: [
          { type: "h1", text: "Reports & Analytics" },
          {
            type: "ul",
            items: [
              "Job Performance Reports",
              "Team Productivity Reports",
              "Vendor Performance Reports",
              "Compliance Reports",
              "Export reports in multiple formats",
            ],
          },
        ],
      },

      {
        id: "sa-support",
        title: "Support & Ticket Management",
        content: [
          { type: "h1", text: "Support & Ticket Management" },
          {
            type: "ul",
            items: [
              "View support ticket list",
              "Create new support tickets",
              "Update ticket status",
              "Assign tickets to responsible staff",
            ],
          },
        ],
      },

      {
        id: "sa-settings",
        title: "System Settings",
        content: [
          { type: "h1", text: "System Settings" },
          {
            type: "ul",
            items: [
              "Update profile information",
              "Change password",
              "Configure display settings",
              "Manage notification preferences",
            ],
          },
        ],
      },
    ],
  },

  /* =========================
     3) VENDOR
     ========================= */
  {
    group: "Vendor User Manual",
    items: [
      {
        id: "v-dashboard",
        title: "Dashboard Overview",
        content: [
          { type: "h1", text: "Vendor — Dashboard Overview" },
          {
            type: "p",
            text:
              "The Vendor Dashboard provides a centralized view of operational activities, assigned jobs, and performance indicators.",
          },
          {
            type: "ul",
            items: [
              "Overview of Assigned, Active, and Completed Jobs",
              "SLA compliance and performance indicators",
              "Revenue and billing summary (if enabled)",
              "Staff and team allocation overview",
              "Asset assignment summary",
              "Quick access to priority tasks",
            ],
          },
        ],
      },

      {
        id: "v-my-profile",
        title: "Profile & Account Settings",
        children: [
          {
            id: "v-profile-details",
            title: "Profile Management",
            content: [
              { type: "h1", text: "Vendor — Profile Management" },
              {
                type: "p",
                text:
                  "Vendors can manage and update their organization details, contact information, and service coverage areas.",
              },
              {
                type: "ul",
                items: [
                  "Update company information",
                  "Update contact details",
                  "Upload or update documents",
                  "Modify service categories (if permitted)",
                ],
              },
            ],
          },
          {
            id: "v-change-password",
            title: "Security & Password Management",
            content: [
              { type: "h1", text: "Vendor — Security & Password Management" },
              {
                type: "ul",
                items: [
                  "Change account password securely",
                  "Ensure strong password compliance",
                  "Manage session security",
                ],
              },
            ],
          },
        ],
      },

      {
        id: "v-job",
        title: "Job Management",
        content: [
          { type: "h1", text: "Vendor — Job Management" },
          {
            type: "p",
            text:
              "Vendors manage assigned jobs and ensure timely completion in compliance with agreed SLAs.",
          },
          {
            type: "ul",
            items: [
              "View assigned jobs",
              "Access detailed job information",
              "Accept or acknowledge job assignments",
              "Upload job-related documents",
              "Add job comments and operational updates",
              "Update job status (as permitted)",
              "Track SLA deadlines",
            ],
          },
        ],
      },

      // {
      //   id: "v-quotation",
      //   title: "Quotation Management (If Enabled)",
      //   content: [
      //     { type: "h1", text: "Vendor — Quotation Management" },
      //     {
      //       type: "ul",
      //       items: [
      //         "Submit quotations for job requests",
      //         "View quotation history",
      //         "Modify quotations before approval",
      //         "Track quotation approval status",
      //       ],
      //     },
      //   ],
      // },

      // {
      //   id: "v-team",
      //   title: "Team & Staff Management (If Permitted)",
      //   content: [
      //     { type: "h1", text: "Vendor — Team & Staff Management" },
      //     {
      //       type: "ul",
      //       items: [
      //         "View internal staff list",
      //         "Assign technicians to jobs",
      //         "Monitor staff workload",
      //         "Track team performance metrics",
      //       ],
      //     },
      //   ],
      // },

      // {
      //   id: "v-support",
      //   title: "Support & Ticket Management",
      //   content: [
      //     { type: "h1", text: "Vendor — Support & Ticket Management" },
      //     {
      //       type: "ul",
      //       items: [
      //         "Create support tickets",
      //         "Track ticket status",
      //         "Respond to system queries",
      //         "View resolution history",
      //       ],
      //     },
      //   ],
      // },

      {
        id: "v-reports",
        title: "Reports & Performance Insights",
        content: [
          { type: "h1", text: "Vendor — Reports & Performance Insights" },
          {
            type: "ul",
            items: [
              "Job performance reports",
              "SLA compliance reports",
              "Revenue and billing reports (if enabled)",
              "Download reports in supported formats",
            ],
          },
        ],
      },

      {
        id: "v-compliance",
        title: "Compliance & Documentation",
        content: [
          { type: "h1", text: "Vendor — Compliance & Documentation" },
          {
            type: "ul",
            items: [
              "Upload compliance documents",
              "Monitor document expiry alerts",
              "Update certifications",
              "View compliance status",
            ],
          },
        ],
      },
    ],
  },

  {
  group: "Branch Admin User Manual",
  items: [
    {
      id: "ba-dashboard",
      title: "Dashboard",
      content: [
        { type: "h1", text: "Branch Admin — Dashboard" },
        {
          type: "ul",
          items: [
            "Branch-level job overview",
            "Products and operational summary"
          ]
        }
      ]
    },

    {
      id: "ba-product",
      title: "Product Management",
      content: [
        { type: "h1", text: "Product Management" },
        {
          type: "ul",
          items: [
            "View branch products",
            "Manage branch product availability"
          ]
        }
      ]
    },

    {
      id: "ba-job",
      title: "Job Management (View Only)",
      content: [
        { type: "h1", text: "Job Management" },
        {
          type: "ul",
          items: [
            "View branch jobs and status"
          ]
        }
      ]
    },

    {
      id: "ba-visibility",
      title: "Branch Visibility",
      content: [
        { type: "h1", text: "Branch Visibility" },
        {
          type: "ul",
          items: [
            "View branch-related vendors and customers"
          ]
        }
      ]
    },

    {
      id: "ba-support",
      title: "Support Management",
      content: [
        { type: "h1", text: "Support Management" },
        {
          type: "ul",
          items: [
            "Create and manage support tickets"
          ]
        }
      ]
    },

    {
      id: "ba-settings",
      title: "Settings",
      content: [
        { type: "h1", text: "Settings" },
        {
          type: "ul",
          items: [
            "Update profile",
            "Change password"
          ]
        }
      ]
    }
  ]
},

{
  group: "Branch Manager User Manual",
  items: [
    {
      id: "bm-dashboard",
      title: "Dashboard",
      content: [
        { type: "h1", text: "Branch Manager — Dashboard" },
        {
          type: "ul",
          items: [
            "Branch performance indicators",
            "Job and productivity summary"
          ]
        }
      ]
    },

    {
      id: "bm-job",
      title: "Job Management",
      content: [
        { type: "h1", text: "Job Management" },
        {
          type: "ul",
          items: [
            "View jobs assigned to the branch",
            "Monitor job progress"
          ]
        }
      ]
    },

    {
      id: "bm-product",
      title: "Product Management",
      content: [
        { type: "h1", text: "Product Management" },
        {
          type: "ul",
          items: [
            "View branch product list"
          ]
        }
      ]
    },

    {
      id: "bm-monitoring",
      title: "Branch Monitoring",
      content: [
        { type: "h1", text: "Branch Monitoring" },
        {
          type: "ul",
          items: [
            "Track branch workload and efficiency"
          ]
        }
      ]
    },

    {
      id: "bm-support",
      title: "Support Management",
      content: [
        { type: "h1", text: "Support Management" },
        {
          type: "ul",
          items: [
            "Create and manage support tickets"
          ]
        }
      ]
    },

    {
      id: "bm-settings",
      title: "Settings",
      content: [
        { type: "h1", text: "Settings" },
        {
          type: "ul",
          items: [
            "Update profile",
            "Change password"
          ]
        }
      ]
    }
  ]
},

{
  group: "Field Technician (Mobile User) Manual",
  items: [
    {
      id: "tech-dashboard",
      title: "Mobile Dashboard",
      content: [
        { type: "h1", text: "Mobile Dashboard" },
        {
          type: "ul",
          items: [
            "List of assigned jobs",
            "Job priority and status overview"
          ]
        }
      ]
    },

    {
      id: "tech-job",
      title: "Job Management",
      content: [
        { type: "h1", text: "Job Management" },
        {
          type: "ul",
          items: [
            "View job details",
            "Update job status in real time",
            "Add job remarks and notes"
          ]
        }
      ]
    },

    {
      id: "tech-tracking",
      title: "Live Tracking",
      content: [
        { type: "h1", text: "Live Tracking" },
        {
          type: "ul",
          items: [
            "Enable live location tracking during jobs"
          ]
        }
      ]
    },

    {
      id: "tech-media",
      title: "Media Upload",
      content: [
        { type: "h1", text: "Media Upload" },
        {
          type: "ul",
          items: [
            "Upload job photos, videos, and documents"
          ]
        }
      ]
    },

    {
      id: "tech-settings",
      title: "Settings",
      content: [
        { type: "h1", text: "Settings" },
        {
          type: "ul",
          items: [
            "Update profile",
            "Change password"
          ]
        }
      ]
    }
  ]
},

{
  group: "Customer User Manual",
  items: [
    {
      id: "cust-dashboard",
      title: "Dashboard",
      content: [
        { type: "h1", text: "Customer Dashboard" },
        {
          type: "ul",
          items: [
            "Overview of created jobs",
            "Job status tracking"
          ]
        }
      ]
    },

    {
      id: "cust-job",
      title: "Job Management",
      content: [
        { type: "h1", text: "Job Management" },
        {
          type: "ul",
          items: [
            "Create new job requests",
            "View job details",
            "Track job progress"
          ]
        }
      ]
    },

    {
      id: "cust-product",
      title: "Product View",
      content: [
        { type: "h1", text: "Product View" },
        {
          type: "ul",
          items: [
            "View available products"
          ]
        }
      ]
    },

    {
      id: "cust-support",
      title: "Support Management",
      content: [
        { type: "h1", text: "Support Management" },
        {
          type: "ul",
          items: [
            "Create support tickets",
            "Track support resolution"
          ]
        }
      ]
    },

    {
      id: "cust-settings",
      title: "Settings",
      content: [
        { type: "h1", text: "Settings" },
        {
          type: "ul",
          items: [
            "Update profile",
            "Change password"
          ]
        }
      ]
    }
  ]
},

{
  group: "Client User Manual",
  items: [
    {
      id: "client-dashboard",
      title: "Dashboard",
      content: [
        { type: "h1", text: "Client Dashboard" },
        {
          type: "ul",
          items: [
            "Overview of assigned jobs"
          ]
        }
      ]
    },

    {
      id: "client-job",
      title: "Job Management",
      content: [
        { type: "h1", text: "Job Management" },
        {
          type: "ul",
          items: [
            "View job list and details",
            "Track job completion status"
          ]
        }
      ]
    },

    {
      id: "client-feedback",
      title: "Feedback & Ratings",
      content: [
        { type: "h1", text: "Feedback & Ratings" },
        {
          type: "ul",
          items: [
            "Submit feedback for completed jobs",
            "Rate service quality"
          ]
        }
      ]
    },

    {
      id: "client-settings",
      title: "Settings",
      content: [
        { type: "h1", text: "Settings" },
        {
          type: "ul",
          items: [
            "Update profile",
            "Change password"
          ]
        }
      ]
    }
  ]
},
  /* =========================
     4) PUBLIC FLOWS
     ========================= */
  {
    group: "Public Services & Registration Portal",
    items: [
      {
        id: "p-service-request",
        title: "Service Request (/service-request)",
        content: [
          { type: "h1", text: "Public Flow — Service Request" },
          {
            type: "p",
            text:
              "Public users can submit a service request without logging into the system.",
          },
          {
            type: "p",
            text:
              "This flow is designed for quick job creation and automatic routing to administrators for review and assignment.",
          },
          {
            type: "ul",
            items: [
              "Fill service request form with required details",
              "Provide contact information",
              "Upload supporting documents (if required)",
              "Submit request for review",
              "Receive confirmation notification",
              "Request is reviewed by Super Admin or authorized role",
            ],
          },
        ],
      },

      {
        id: "p-vendor-application",
        title: "Vendor Application (/vendor-application)",
        content: [
          { type: "h1", text: "Public Flow — Vendor Application" },
          {
            type: "p",
            text:
              "Organizations can apply for vendor onboarding using the vendor application route.",
          },
          {
            type: "p",
            text:
              "Submitted applications go through a verification and approval workflow before system access is granted.",
          },
          {
            type: "ul",
            items: [
              "Complete vendor registration form",
              "Upload required compliance documents",
              "Submit application for review",
              "Application reviewed by Super Admin",
              "Approval or rejection notification sent to applicant",
              "Approved vendors receive login credentials",
            ],
          },
        ],
      },

      {
        id: "p-customer-application",
        title: "Customer Application (/customer-application)",
        content: [
          { type: "h1", text: "Public Flow — Customer Application" },
          {
            type: "p",
            text:
              "Organizations or individuals can apply for customer onboarding using the customer application route.",
          },
          {
            type: "ul",
            items: [
              "Submit customer registration details",
              "Provide organization or contact information",
              "Upload verification documents (if required)",
              "Await administrative review",
              "Receive approval or rejection notification",
              "Approved customers gain system access",
            ],
          },
        ],
      },

      {
        id: "p-pricing",
        title: "Pricing & Plans (/pricing)",
        content: [
          { type: "h1", text: "Public Flow — Pricing & Plans" },
          {
            type: "p",
            text:
              "Public users can view available subscription plans and pricing details without authentication.",
          },
          {
            type: "ul",
            items: [
              "View subscription plan comparison",
              "Review features included in each plan",
              "Check pricing details and billing cycles",
              "Select plan for onboarding (if enabled)",
            ],
          },
        ],
      },

      // {
      //   id: "p-security",
      //   title: "Security & Validation Controls",
      //   content: [
      //     { type: "h1", text: "Public Flow — Security & Validation Controls" },
      //     {
      //       type: "ul",
      //       items: [
      //         "All public forms are validated before submission",
      //         "Sensitive data is encrypted during transmission",
      //         "Applications require administrative approval",
      //         "Spam and duplicate submissions are restricted",
      //       ],
      //     },
      //   ],
      // },
    ],
  }
];


const SECTION_IMAGES = {

  /* ================================
     SUPER ADMIN (sa-)
  ================================= */

  "sa-dashboard": [
    "/user-manual/super-admin/dashboard_overview.png"
  ],

  "sa-staff": [
    "/user-manual/super-admin/staff/staff_create_form.png",
    "/user-manual/super-admin/staff/staff_list_view.png",
    "/user-manual/super-admin/staff/staff_edit_form.png",
    "/user-manual/super-admin/staff/staff_delete_popup.png",
    "/user-manual/super-admin/staff/staff_activate_deactivate.png",
  ],

  "sa-team": [
    "/user-manual/super-admin/team/team_create_form.png",
    "/user-manual/super-admin/team/team_list_view.png",
    "/user-manual/super-admin/team/team_edit_form.png",
    "/user-manual/super-admin/team/team_delete_popup.png",
  ],

  "sa-supplier": [
    "/user-manual/super-admin/supplier/supplier_list_view.png",
    "/user-manual/super-admin/supplier/supplier_details_view.png",
    "/user-manual/super-admin/supplier/supplier_approval_popup.png",
  ],

  "sa-customer": [
    "/user-manual/super-admin/customer/customer_list_view.png",
    "/user-manual/super-admin/customer/customer_details_view.png",
    "/user-manual/super-admin/customer/customer_approval_popup.png",
    "/user-manual/super-admin/customer/customer_job_review.png",
    "/user-manual/super-admin/customer/customer_auto_assign.png",
  ],

  "sa-job": [
    "/user-manual/super-admin/job/job_list_view.png",
    "/user-manual/super-admin/job/job_details_view.png",
    "/user-manual/super-admin/job/job_document_upload.png",
    "/user-manual/super-admin/job/job_internal_notes.png",
    "/user-manual/super-admin/job/job_status_update_popup.png",
  ],

  "sa-client": [
    // "/user-manual/super-admin/client/client_list_view.png",
    "/user-manual/super-admin/client/client_details_view.png",
    "/user-manual/super-admin/client/detail.png",
    "/user-manual/super-admin/client/job_requests.png",

  ],

  "sa-quotation": [
    "/user-manual/super-admin/quotation/list.png",
    "/user-manual/super-admin/quotation/detail.png",
  ],

  "sa-schedule": [
    // "/user-manual/super-admin/schedule/schedule_calendar_view.png",
    // "/user-manual/super-admin/schedule/schedule_create_popup.png",
    "/user-manual/super-admin/schedule/create.png",

    "/user-manual/super-admin/schedule/schedule_edit_popup.png",
    "/user-manual/super-admin/schedule/edit.png",

  ],

  "sa-product": [
    "/user-manual/super-admin/product/categroy.png",
    "/user-manual/super-admin/product/editCate.jpeg",

    "/user-manual/super-admin/product/deleteCate.png",
    "/user-manual/super-admin/product/product.jpeg",
    "/user-manual/super-admin/product/addproduct.png",
    "/user-manual/super-admin/product/viewimage.jpeg",

  ],

  "sa-branch": [
    "/user-manual/super-admin/branch/list.jpeg",
    "/user-manual/super-admin/branch/add.png",

    "/user-manual/super-admin/branch/edit.png",
    "/user-manual/super-admin/branch/detail.jpeg",
    "/user-manual/super-admin/branch/delete.jpeg",

  ],

  "sa-edr": [
    "/user-manual/super-admin/edr/list.png",
    "/user-manual/super-admin/edr/detail.png",
  ],

  "sa-asset": [
    "/user-manual/super-admin/assets/assets.png",
    "/user-manual/super-admin/assets/2.jpeg",
  ],

  "sa-master": [
    "/user-manual/super-admin/masterdata/1.png",
    "/user-manual/super-admin/masterdata/2.png",
    "/user-manual/super-admin/masterdata/3.png",
    "/user-manual/super-admin/masterdata/4.png",
    "/user-manual/super-admin/masterdata/5.png",
    "/user-manual/super-admin/masterdata/6.png",


  ],
  "sa-support": [
    "/user-manual/super-admin/support/1.png",
    "/user-manual/super-admin/support/2.png",
    "/user-manual/super-admin/support/3.png",
  ],
  "sa-settings": [
    "/user-manual/super-admin/setting/1.png",
    "/user-manual/super-admin/setting/2.png",
    "/user-manual/super-admin/setting/3.png",
  ],

  /* ================================
     VENDOR (v-)
  ================================= */

  "v-dashboard": [
    "/user-manual/vendor/dashboard_overview.png",
  ],

  "v-staff": [
    "/user-manual/vendor/staff/staff_create.png",
    "/user-manual/vendor/staff/staff_list.png",
    "/user-manual/vendor/staff/staff_edit.png",
  ],

  "v-team": [
    "/user-manual/vendor/team/team_manage.png",
  ],

  "v-job": [
    "/user-manual/vendor/job/job_list.png",
    "/user-manual/vendor/job/job_details.png",
    "/user-manual/vendor/job/job_status_update.png",
  ],

  "v-client": [
    "/user-manual/vendor/client/client_view.png",
  ],

  "v-schedule": [
    "/user-manual/vendor/schedule/schedule_calendar.png",
  ],

  "v-product": [
    "/user-manual/vendor/product/product_view.png",
  ],

  "v-asset": [
    "/user-manual/vendor/asset/asset_view.png",
  ],

  "v-reports": [
    // "/user-manual/vendor/reports/reports_view.png",
  ],

  "v-support": [
    "/user-manual/vendor/support/support_ticket.png",
  ],

  "v-settings": [
    "/user-manual/vendor/settings/settings.png",
  ],

  /* ================================
     PUBLIC (p-)
  ================================= */

  "p-service-request": [
    "/user-manual/public/service-request/service_request.png",
  ],

  "p-vendor-application": [
    "/user-manual/public/vendor-application/v1.jpeg",
  ],

  "p-customer-application": [
    "/user-manual/public/customer-application/c1.png",
  ],

  "p-pricing": [
    "/user-manual/public/pricing/p1.png",
    "/user-manual/public/pricing/p2.png",
    "/user-manual/public/pricing/p3.png",
    "/user-manual/public/pricing/p4.png",
  ],

};
/* =========================
   Helpers
   ========================= */
function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

function normalizeText(s = "") {
  return String(s).toLowerCase().trim();
}

/* =========================
   Component
   ========================= */
export default function UserManualDocs() {
  const [activeId, setActiveId] = useState("intro");
  const [query, setQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pdfBlobUrl, setPdfBlobUrl] = useState("");
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const mainScrollRef = useRef(null);
  const lastScroll = useRef(0);
  const sidebarRef = useRef(null);
  const sidebarScroll = useRef(0);
  // Expand state (parents)
  const [expanded, setExpanded] = useState({
    "key-concepts": true,
    "sa-user-management": true,
  });

  useEffect(() => {
    if (mainScrollRef.current) {
      mainScrollRef.current.scrollTop = lastScroll.current;
    }
  }, [activeId]);


  useEffect(() => {
    if (sidebarRef.current) {
      sidebarRef.current.scrollTop = sidebarScroll.current;
    }
  }, [activeId]);

  useEffect(() => {
    let objectUrl = "";

    const loadNDA = async () => {
      try {

        const response = await apiService.getUserManual(); // must return file response
        const blob = await response.blob();

        objectUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(objectUrl);
      } catch (err) {
        console.log("NDA download error:", err);
      }
    };

    loadNDA();

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);
  /* =========================
     Flatten for Content View
     ========================= */
  const flatItems = useMemo(() => {
    const arr = [];

    MANUAL_DATA.forEach((g) => {
      g.items.forEach((it) => {
        // parent content
        if (it.content) {
          arr.push({ ...it, group: g.group });
        }

        // children
        if (it.children?.length) {
          it.children.forEach((ch) => {
            arr.push({
              ...ch,
              group: g.group,
              parentId: it.id,
              parentTitle: it.title,
            });
          });
        }
      });
    });

    return arr;
  }, []);

  const activeItem = useMemo(() => {
    return flatItems.find((x) => x.id === activeId) || flatItems[0];
  }, [activeId, flatItems]);

  /* =========================
     Search Filter (Parent + Child)
     ========================= */
  const filteredData = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return MANUAL_DATA;

    return MANUAL_DATA.map((g) => {
      const items = g.items
        .map((it) => {
          const parentText = normalizeText(`${g.group} ${it.title}`);

          // parent match
          const parentMatches = parentText.includes(q);

          // children match
          const matchedChildren = (it.children || []).filter((ch) => {
            const childText = normalizeText(
              `${g.group} ${it.title} ${ch.title}`
            );
            return childText.includes(q);
          });

          // include item if parent matches OR has matching children
          if (parentMatches) return it;
          if (matchedChildren.length) return { ...it, children: matchedChildren };

          return null;
        })
        .filter(Boolean);

      return { ...g, items };
    }).filter((g) => g.items.length > 0);
  }, [query]);

  /* =========================
     Content Renderer
     ========================= */
  const renderContent = (block, idx) => {
    if (block.type === "h1") {
      return (
        <h1
          key={idx}
          className="text-2xl md:text-3xl font-extrabold text-gray-900"
        >
          {block.text}
        </h1>
      );
    }

    if (block.type === "h2") {
      return (
        <h2
          key={idx}
          className="text-xl md:text-2xl font-bold text-gray-900 mt-6"
        >
          {block.text}
        </h2>
      );
    }

    if (block.type === "p") {
      return (
        <p key={idx} className="text-sm md:text-base text-gray-700 leading-relaxed">
          {block.text}
        </p>
      );
    }

    if (block.type === "ul") {
      return (
        <ul
          key={idx}
          className="list-disc pl-5 space-y-2 text-sm md:text-base text-gray-700"
        >
          {block.items.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      );
    }

    if (block.type === "table") {
      return (
        <div
          key={idx}
          className="overflow-auto rounded-2xl border border-gray-200 bg-white"
        >
          <table className="min-w-[900px] w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                {block.columns.map((c) => (
                  <th
                    key={c}
                    className="text-left px-4 py-3 font-bold text-gray-700"
                  >
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, ri) => (
                <tr key={ri} className="border-b last:border-b-0">
                  {r.map((cell, ci) => (
                    <td key={ci} className="px-4 py-3 text-gray-700">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    return null;
  };

  /* =========================
     Sidebar Component
     ========================= */
  const Sidebar = ({ isMobile = false }) => {
    return (
      <div className="h-full flex flex-col bg-white">

        {/* NAV */}
        <div ref={sidebarRef} className="flex-1 overflow-auto px-3 py-4">
          {filteredData.map((g) => (
            <div key={g.group} className="mb-6">

              {/* Group Title */}
              <div className="px-2 mb-2">
                <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">
                  {g.group}
                </p>
              </div>

             <div className="space-y-1">
  {g.items.map((it) => {

    const isParent = !!it.children?.length;
    const isExpanded = !!expanded[it.id];
const isActiveParent = it.id === activeId;
const isActiveChild = isParent && it.children?.some((c) => c.id === activeId);

// Parent highlight
const isActive = isActiveParent || isActiveChild;

    return (
      <div key={it.id}>

        {/* Parent Row */}
        <div
          onClick={(e) => {
            e.preventDefault();

            sidebarScroll.current =
              sidebarRef.current?.scrollTop || 0;

            if (isParent) {
              setExpanded((prev) => ({
                ...prev,
                [it.id]: !prev[it.id],
              }));

              setActiveId(it.id); // parent active
            } else {
              setActiveId(it.id);
              setMobileNavOpen(false);
            }
          }}
          className={cn(
            "cursor-pointer group w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition",
            isActive
              ? "bg-blue-50 text-blue-800"
              : "text-gray-700 hover:bg-gray-50"
          )}
        >

          <div className="flex items-center gap-3 min-w-0">

            <span
              className={cn(
                "h-6 w-[3px] rounded-full",
                isActive ? "bg-blue-600" : "bg-transparent"
              )}
            />

            <span
              className={cn(
                "text-[14px] truncate",
                isActive ? "font-semibold" : "font-medium"
              )}
            >
              {it.title}
            </span>

          </div>

          {isParent && (
            <span
              className={cn(
                "text-gray-400 text-base transition-transform",
                isExpanded ? "rotate-90" : ""
              )}
            >
              ›
            </span>
          )}

        </div>

        {/* Children */}
        {isParent && isExpanded && (
          <div className="ml-6 mt-1 pl-3 border-l border-gray-200 space-y-1">

            {it.children.map((ch) => {

              const isActiveChildItem = ch.id === activeId;

              return (
                <button
                  key={ch.id}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();

                    sidebarScroll.current =
                      sidebarRef.current?.scrollTop || 0;

                    setActiveId(ch.id);
                    setMobileNavOpen(false);

                    setExpanded((prev) => ({
                      ...prev,
                      [it.id]: true,
                    }));
                  }}
                  className={cn(
                    "w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition",
                    isActiveChildItem
                      ? "bg-blue-50 text-blue-800"
                      : "text-gray-600 hover:bg-gray-50"
                  )}
                >

                  <div className="flex items-center gap-3 min-w-0">

                    <span
                      className={cn(
                        "h-5 w-[3px] rounded-full",
                        isActiveChildItem
                          ? "bg-blue-600"
                          : "bg-transparent"
                      )}
                    />

                    <span
                      className={cn(
                        "text-[13px] truncate",
                        isActiveChildItem
                          ? "font-semibold"
                          : "font-medium"
                      )}
                    >
                      {ch.title}
                    </span>

                  </div>

                  <span className="text-gray-300 text-base">
                    ›
                  </span>

                </button>
              );
            })}

          </div>
        )}

      </div>
    );
  })}
</div>

            </div>
          ))}

          {/* No Results */}
          {filteredData.length === 0 && (
            <div className="p-3">
              <p className="text-sm text-gray-600">
                No topics found for:{" "}
                <span className="font-semibold text-gray-900">{query}</span>
              </p>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-4 py-4 border-t border-gray-200 bg-white space-y-3">

          <div className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3">
            <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
              Powered By
            </p>

            <div className="mt-2 flex items-center gap-3">

              <div className="h-9 w-9 rounded-xl border border-gray-200 bg-white grid place-items-center overflow-hidden">
                <img
                  src={logo2}
                  alt="Company Logo"
                  className="h-full w-full object-contain p-1"
                />
              </div>

              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate">
                  Augsta Infosystems
                </p>
                <p className="text-xs text-gray-500 truncate">
                  Documentation Platform
                </p>
              </div>

            </div>

          </div>

        </div>

      </div>
    );
  };


  return (
    <div className="bg-gray-50 min-h-screen">
      {/* MAIN HEADER */}
        <header className="bg-white dark:bg-gray-800 custom:bg-custom-surface shadow-professional border-b border-gray-200 dark:border-gray-700 custom:border-gray-300 sticky top-0 z-50">
                     <div className="container-responsive">
                         <div className="flex items-center justify-between h-16">
                             {/* Logo */}
                             <div
                                 className="flex items-center cursor-pointer"
                                 onClick={() => {
                                     window.scrollTo({
                                         top: 0,
                                         behavior: "smooth", // enables smooth scrolling
                                     });
                                 }}
                             >
                                 <Link to="/">
                                     <Logo />
                                 </Link>
                             </div>
     
                             {/* Desktop Nav */}
                             <nav className="hidden lg:flex space-x-6">
                                 <Link
                                     to="/service-request"
                                     className="block text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary"
                                 >
                                     Raise a Complaint
                                 </Link>
                                 <a
                                     href="#services"
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                                 >
                                     Services
                                 </a>
                                 <a
                                     href="#features"
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                                 >
                                     Features
                                 </a>
                                 <a
                                     href="#testimonials"
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                                 >
                                     Testimonials
                                 </a>
                                 <Link
                                     to="/pricing"
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                                 >
                                     Pricing
                                 </Link>
                                 <Link
                                     to="/support"
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                                 >
                                     Contact
                                 </Link>
                                 <a
                                     href="/#about"
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                                 >
                                     About Us
                                 </a>
                             </nav>
     
                             {/* Desktop Buttons */}
                             <div className="hidden lg:flex items-center space-x-4">
                                 <ThemeToggle />
                                 <Link
                                     to="/login"
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text hover:text-blue-600 dark:hover:text-blue-400 custom:hover:text-custom-primary transition-colors"
                                 >
                                     Sign In
                                 </Link>
                                 <JoinUsButton />
                             </div>
     
                             {/* Mobile menu toggle */}
                             <div className="lg:hidden">
                                 <button
                                     onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                     className="text-gray-700 dark:text-gray-300 custom:text-custom-text"
                                 >
                                     {mobileMenuOpen ? (
                                         <X className="w-6 h-6" />
                                     ) : (
                                         <Menu className="w-6 h-6" />
                                     )}
                                 </button>
                             </div>
                         </div>
                     </div>
     
                     {/* Mobile Menu */}
                     {mobileMenuOpen && (
                         <div className="lg:hidden bg-white dark:bg-gray-800 custom:bg-custom-surface border-t border-gray-200 dark:border-gray-700 custom:border-gray-300 px-4 py-5 space-y-2 shadow-professional">
                             {/* Theme */}
                             <div className="flex justify-center pb-3">
                                 <ThemeToggle />
                             </div>
     
                             {/* Links */}
                             <nav className="flex flex-col divide-y divide-gray-100 dark:divide-gray-700">
                                 <Link
                                     to="/service-request"
                                     className="py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     Raise a Complaint
                                 </Link>
     
                                 <a
                                     href="#services"
                                     className="py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     Services
                                 </a>
     
                                 <a
                                     href="#features"
                                     className="py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     Features
                                 </a>
     
                                 <a
                                     href="#testimonials"
                                     className="py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     Testimonials
                                 </a>
     
                                 <Link
                                     to="/pricing"
                                     className="py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     Pricing
                                 </Link>
     
                                 <Link
                                     to="/support"
                                     className="py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     Contact
                                 </Link>
     
                                 <a
                                     href="/#about"
                                     className="py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     About Us
                                 </a>
                             </nav>
     
                             {/* Auth */}
                             <div className="pt-4 space-y-3">
                                 <Link
                                     to="/login"
                                     className="block py-3 text-gray-700 dark:text-gray-300"
                                 >
                                     Sign In
                                 </Link>
     
                                 <JoinUsButton />
                             </div>
                         </div>
                     )}
                 </header>

      {/* MAIN LAYOUT */}
      <div className="max-w-[1400px] mx-auto grid grid-cols-1 md:grid-cols-[360px_1fr]">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block h-[calc(100vh-64px)] sticky top-16 border-r border-gray-200 bg-white">
          <Sidebar />
        </aside>

        {/* Content */}
        <main ef={mainScrollRef} className="px-4 md:px-8 py-6 md:py-10">
          {/* Breadcrumb */}
          <div className="mb-4">
            <div className="flex items-center gap-2 text-xs text-gray-500">
              <span className="font-semibold text-gray-600">Docs</span>
              <span>›</span>
              <span>{activeItem.group}</span>

              {activeItem.parentTitle && (
                <>
                  <span>›</span>
                  <span>{activeItem.parentTitle}</span>
                </>
              )}

              <span>›</span>
              <span className="font-semibold text-gray-900">
                {activeItem.title}
              </span>
            </div>
          </div>

          {/* Content Card */}
          <div className="bg-white border border-gray-200 rounded-3xl shadow-sm">
            <div className="p-5 md:p-8">
              <div className="space-y-5">
                {/* Text Content */}
                {activeItem.content?.map((block, idx) =>
                  renderContent(block, idx)
                )}

                {/* 🔥 Section Images Render */}
                {/* 🔥 Section Images Render - Updated UI */}
                {SECTION_IMAGES[activeItem.id] && (
                  <div className="mt-12 space-y-12">
                    {SECTION_IMAGES[activeItem.id].map((img, index) => (
                      <div
                        key={index}
                        className="group relative bg-gray-50 rounded-3xl p-6 border border-gray-200 hover:shadow-lg transition duration-300"
                      >
                        <div className="overflow-hidden rounded-2xl bg-white">
                          <img
                            src={img}
                            alt={`Manual Screenshot ${index + 1}`}
                            className="w-full h-auto rounded-2xl transition-transform duration-500 group-hover:scale-[1.02]"
                            loading="lazy"
                          />
                        </div>

                        {/* Optional Screenshot Label */}
                        <div className="mt-4 text-sm text-gray-500">
                          Screenshot {index + 1}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

            <div className="px-5 md:px-8 py-4 border-t border-gray-200 bg-gray-50 rounded-b-3xl">
              <p className="text-xs text-gray-500">
                Source: Service Management System – Complete User Manual (PDF)
              </p>
            </div>
          </div>
        </main>
        
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-[999] md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileNavOpen(false)}
          />

          {/* Drawer */}
          <div className="absolute left-0 top-0 h-full w-[92%] max-w-[420px] bg-white shadow-2xl">
            <Sidebar isMobile />
          </div>
        </div>
      )}
      <Footer/>
    </div>


  );
}
