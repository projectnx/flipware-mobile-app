# RosterSystem - .NET Core API

## Overview
Complete .NET Core Web API for the RosterSystem application with comprehensive fault reporting and dispatch platform functionality.

## Architecture

### Project Structure
```
RosterSystem/
├── RosterSystem.API/              # Main Web API project
├── RosterSystem.Entities/         # Entity models and enums
├── RosterSystem.Repository/       # Data access layer with Entity Framework
├── RosterSystem.Services/         # Business logic layer
├── RosterSystem.Common/           # Utilities and shared code
├── RosterSystem.DTOs/             # Data Transfer Objects
└── RosterSystem.sln               # Solution file
```

### Key Features
- **JWT Authentication** with role-based authorization
- **Entity Framework Core** with SQL Server
- **AutoMapper** for DTO mapping
- **Swagger UI** with password protection
- **Comprehensive logging** with Serilog
- **Repository pattern** with generic base repository
- **Service layer** with ResponseDTO pattern
- **Database migrations** enabled
- **CORS** configured for React frontend

## Setup Instructions

### Prerequisites
- .NET 8.0 SDK
- SQL Server (LocalDB or full instance)
- Visual Studio 2022 or VS Code

### Installation
1. Clone the repository
2. Open `RosterSystem.sln` in Visual Studio
3. Update connection string in `appsettings.json`
4. Run the following commands:

```bash
# Restore packages
dotnet restore

# Update database
dotnet ef database update --project RosterSystem.API

# Run the application
dotnet run --project RosterSystem.API
```

### Configuration

#### Database Connection
Update the connection string in `RosterSystem.API/appsettings.json`:
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=your-server;Database=RosterSystemDb;Trusted_Connection=true;"
  }
}
```

#### JWT Settings
Configure JWT settings in `appsettings.json`:
```json
{
  "JwtSettings": {
    "Secret": "YourSuperSecretKeyForJWTTokenGeneration",
    "ExpiryInHours": 24
  }
}
```

#### Swagger Authentication
Configure Swagger credentials in `appsettings.json`:
```json
{
  "SwaggerSettings": {
    "Username": "admin",
    "Password": "admin123"
  }
}
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login with email/password
- `POST /api/auth/login-otp` - User login with OTP
- `POST /api/auth/register` - User registration
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password with token
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/resend-otp` - Resend OTP
- `POST /api/auth/change-password` - Change password (authenticated)
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user info

### Users
- `GET /api/users` - Get all users with filtering
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user
- `GET /api/users/vendor/{vendorId}` - Get users by vendor
- `GET /api/users/role/{role}` - Get users by role
- `POST /api/users/{id}/activate` - Activate user
- `POST /api/users/{id}/deactivate` - Deactivate user
- `GET /api/users/stats` - Get user statistics

### Vendors
- `GET /api/vendors` - Get all vendors with filtering
- `GET /api/vendors/{id}` - Get vendor by ID
- `POST /api/vendors/apply` - Submit vendor application
- `PUT /api/vendors/{id}` - Update vendor
- `DELETE /api/vendors/{id}` - Delete vendor
- `POST /api/vendors/{id}/approve` - Approve vendor
- `POST /api/vendors/{id}/reject` - Reject vendor
- `POST /api/vendors/{id}/suspend` - Suspend vendor
- `GET /api/vendors/applications` - Get vendor applications
- `GET /api/vendors/stats` - Get vendor statistics
- `POST /api/vendors/{id}/documents` - Upload vendor document
- `GET /api/vendors/{id}/documents` - Get vendor documents

### Jobs
- `GET /api/jobs` - Get all jobs with filtering
- `GET /api/jobs/{id}` - Get job by ID
- `POST /api/jobs` - Create new job
- `PUT /api/jobs/{id}` - Update job
- `DELETE /api/jobs/{id}` - Delete job
- `POST /api/jobs/{id}/assign` - Assign job to user/team
- `POST /api/jobs/{id}/status` - Update job status
- `POST /api/jobs/{id}/start` - Start job
- `POST /api/jobs/{id}/complete` - Complete job
- `POST /api/jobs/{i}/cancel` - Cancel job
- `GET /api/jobs/vendor/{vendorId}` - Get jobs by vendor
- `GET /api/jobs/user/{userId}` - Get jobs by user
- `GET /api/jobs/team/{teamId}` - Get jobs by team
- `GET /api/jobs/stats` - Get job statistics
- `GET /api/jobs/overdue` - Get overdue jobs

### Teams
- `GET /api/teams` - Get all teams
- `GET /api/teams/{id}` - Get team by ID
- `POST /api/teams` - Create new team
- `PUT /api/teams/{id}` - Update team
- `DELETE /api/teams/{id}` - Delete team
- `GET /api/teams/vendor/{vendorId}` - Get teams by vendor
- `POST /api/teams/{teamId}/members` - Add team member
- `DELETE /api/teams/{teamId}/members/{userId}` - Remove team member
- `GET /api/teams/stats` - Get team statistics

### Master Data
- `GET /api/masterdata/job-categories` - Get job categories
- `POST /api/masterdata/job-categories` - Create job category
- `PUT /api/masterdata/job-categories/{id}` - Update job category
- `DELETE /api/masterdata/job-categories/{id}` - Delete job category
- `GET /api/masterdata/user-roles` - Get user roles
- `GET /api/masterdata/service-areas` - Get service areas
- `GET /api/masterdata/skills` - Get skills

### System Logs
- `GET /api/systemlogs` - Get system logs with filtering
- `GET /api/systemlogs/{id}` - Get log by ID
- `POST /api/systemlogs` - Create system log
- `GET /api/systemlogs/user/{userId}` - Get logs by user
- `GET /api/systemlogs/stats` - Get log statistics
- `GET /api/systemlogs/export` - Export logs

## Frontend Integration

The React frontend is configured to connect to this API. Update the API base URL in `src/services/api.ts`:

```typescript
const API_BASE_URL = 'https://localhost:7001/api'; // Your API URL
```

## Database Schema

The application uses Entity Framework Core with the following main entities:
- **Users** - System users with roles and vendor associations
- **Vendors** - Service provider companies
- **Jobs** - Maintenance tasks and assignments
- **Teams** - Work groups within vendors
- **SystemLogs** - Audit trail and activity logs
- **Master Data** - Categories, roles, areas, and skills

## Security

- **JWT Bearer Authentication** for API access
- **Role-based authorization** (SuperAdmin, VendorAdmin, TeamLead, Technician)
- **Password hashing** with BCrypt
- **Swagger UI protection** with basic authentication
- **CORS** configured for frontend access

## Deployment

1. Update connection strings for production
2. Configure JWT secrets
3. Set up file upload directories
4. Configure email settings for notifications
5. Deploy to IIS or Azure App Service

## Development

### Adding New Migrations
```bash
dotnet ef migrations add MigrationName --project RosterSystem.API
dotnet ef database update --project RosterSystem.API
```

### Running Tests
```bash
dotnet test
```

### Building for Production
```bash
dotnet publish -c Release -o ./publish
```