import { showError } from "./toast";

export const BASE_URL = 'http://laxmibhushan-001-site22.ltempurl.com'
export const PayStack = 'pk_test_803e85209844cd703842a9f6fef3b7d8ef5153df'


const API_BASE_URL = `${BASE_URL}/api`
class ApiService {
  private getAuthHeaders(skipJson: boolean = false): HeadersInit {
    const token = localStorage.getItem('authToken') || localStorage.getItem('authToken');
    return {
      ...(!skipJson && { "Content-Type": "application/json" }), // add JSON header unless skipJson is true
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

private async handleResponse(response: Response) {
  let data: any = null;

  const contentType = response.headers.get("content-type");

  try {
    if (contentType && contentType.includes("application/json")) {
      data = await response.json();
    } else {
      const text = await response.text();
      data = text ? { message: text } : null;
    }
  } catch (err) {
    
     if (err.status === 401) {
    localStorage.clear()
  }
    data = null;
  }

   // ❌ Error Handling
  if (!response.ok) {
    let errorMessage = "";

    switch (response.status) {
      case 400:
        errorMessage = data?.message || "Bad Request (Invalid Data)";
        break;

      case 401:
        errorMessage = "Unauthorized. Please login again.";
    localStorage.clear()
        break;

        

      case 404:
        errorMessage = "Requested resource not found.";
        break;

      case 409:
        errorMessage = data?.message || "Conflict occurred.";
        break;

      case 422:
        errorMessage = data?.message || "Validation failed.";
        break;

      case 429:
        errorMessage = "Too many requests. Please try again later.";
        break;

      case 500:
        errorMessage =
          "Server error. Our technical team will fix it soon.";
        break;

      case 502:
      case 503:
      case 504:
        errorMessage =
          "Service unavailable. Please try again after some time.";
        break;

      default:
        errorMessage =
          data?.message ||
          data?.error ||
          `Something went wrong (Status: ${response.status})`;
    }
  if(response.status !== 402){
     showError(errorMessage)}
    throw new Error(errorMessage);
  }
  return data;
}


  // Auth APIs
  async login(email: string, password: string, rememberMe: boolean = false) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ email, password, rememberMe })
    });
    return this.handleResponse(response);
  }


  async loginWithOtpByMobile(mobile: string, otp: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login-mobile-otp`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ emailOrMobile: String(mobile), otp: otp })
    });
    return this.handleResponse(response);
  }

  async loginWithEmailOtp(email: string, otp: string) {
    const response = await fetch(`${API_BASE_URL}/auth/login-email-otp`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ emailOrMobile: email, otp: otp })
    });
    return this.handleResponse(response);
  }

  async register(userData: any) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async forgotPassword(email: string) {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ email })
    });
    return this.handleResponse(response);
  }

    async tenantPaymentTerms(id: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/by-tenant?tenantId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  

  async ChangesPassword(data: string) {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async ResetPassword(data: string) {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }


  async verifyOtp(email: string, otp: string, purpose: string) {
    const response = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ email, otp, purpose })
    });
    return this.handleResponse(response);
  }

  async resendOtp(email: string, purpose: string) {
    const response = await fetch(`${API_BASE_URL}/auth/resend-otp?email=${email}&purpose=${purpose}`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCurrentUser() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



  async logout() {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // User APIs
  async getUsers(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/users/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUser() {
    const response = await fetch(`${API_BASE_URL}/users`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserById(id: string) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getUserByVendorId(id: string) {
    const response = await fetch(`${API_BASE_URL}/users/vendor/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createSupport(userData: any) {
    const response = await fetch(`${API_BASE_URL}/support-ticket`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async createUser(userData: any) {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  
  async createStaff(userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/admin-staff`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

 async updateStaff(id: string, userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/admin-staff/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }
  

  async updateUser(id: string, userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }
  async updateUserProfile(id: string, userData: any) {
    const response = await fetch(`${API_BASE_URL}/users/profile/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: userData
    });
    return this.handleResponse(response);
  }

  async deleteUser(id: Number) {
    const response = await fetch(`${API_BASE_URL}/users/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserStats() {
    const response = await fetch(`${API_BASE_URL}/users/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Vendor APIs
  async getVendors(filter: any = {}) {
    const params = new URLSearchParams(filter);


    const response = await fetch(`${API_BASE_URL}/vendors?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

    async getDropdownVendors(filter: any = {}) {
    const params = new URLSearchParams(filter);


    const response = await fetch(`${API_BASE_URL}/vendors/dropdown`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAllVendors() {
    const response = await fetch(`${API_BASE_URL}/vendors`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getVendorById(id: string) {

    const response = await fetch(`${API_BASE_URL}/vendors/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getVendorDocumentById(id: string) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}/VendorDocuments`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createVendorApplication(vendorData: any) {
    const response = await fetch(`${API_BASE_URL}/auth/vendor/application`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: vendorData
    });
    return this.handleResponse(response);
  }

  async UpdateVendor(id: Number, data: any) {
    const response = await fetch(`${API_BASE_URL}/vendors/update/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }

  async BOQExtract(data: any) {
    const response = await fetch(`${API_BASE_URL}/boq/extract`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }




  async uploadVendordocument(vendorData: FormData, id: number) {

    const response = await fetch(`${API_BASE_URL}/auth/vendor/upload-files?vendorId=${id}`, {
      method: 'POST',

      body: vendorData
    });
    return this.handleResponse(response);
  }


  async updateVendor(id: string, vendorData: any) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(vendorData)
    });
    return this.handleResponse(response);
  }

  async approveVendor(id: Number) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}/approve`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async rejectVendor(id: Number, reason: string) {
    const response = await fetch(`${API_BASE_URL}/vendors/${id}/reject`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ rejectionReason: reason })
    });
    return this.handleResponse(response);
  }

  async deleteVendor(id: Number) {
    const response = await fetch(`${API_BASE_URL}/Vendors/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getVendorStats() {
    const response = await fetch(`${API_BASE_URL}/vendors/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }




  // Job APIs
  async getJob(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/jobs?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobs(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/jobs/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

   async getJobGeos(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/jobs/geo?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobByVendorId(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/vendor-by-status/${id}?jobStatus=6`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobAssignStatusById(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/vendor-accept`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }


  async createJob(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }

  async updateJob(id: string, jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }



  async jobStatusChange(jobData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/job-status-change`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(jobData)
    });
    return this.handleResponse(response);
  }

  async assignJob(id: string, assignmentData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/assign`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(assignmentData)
    });
    return this.handleResponse(response);
  }

  async updateJobStatus(id: string, statusData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/status`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(statusData)
    });
    return this.handleResponse(response);
  }

  async startJob(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/start`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async completeJob(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}/complete`, {
      method: 'POST',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobStats() {
    const response = await fetch(`${API_BASE_URL}/jobs/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobDocumentById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/attachments?jobId=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async uploadJobdocument(uploadFiles: FormData, id: number) {

    // Remove Content-Type if present (important for FormData)

    const response = await fetch(`${API_BASE_URL}/jobs/upload-attachments?jobId=${id}`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: uploadFiles
    });
    return this.handleResponse(response);
  }


  //schedulejob 
  async getScheeduleJob(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/jobs/schedules?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updatescheduleJob(data: any, id: string) {

    const response = await fetch(`${API_BASE_URL}/jobs/${id}/schedule`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async AddNoteInJob(data: any) {

    const response = await fetch(`${API_BASE_URL}/jobs/notes`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async updateNote(data: any) {

    const response = await fetch(`${API_BASE_URL}/jobs/notes`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async deleteNote(id: Number) {
    const response = await fetch(`${API_BASE_URL}/jobs/notes/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getNotesListbyJobId(id: number) {
    const response = await fetch(`${API_BASE_URL}/jobs/notes/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  //support 
  async getSupports(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();

    const response = await fetch(`${API_BASE_URL}/support-ticket/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getTicketTypes() {
    const response = await fetch(`${API_BASE_URL}/settingdata/ticket-types`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getInvoiceStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-invoice-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getpaymentStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-payment-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getEmailcategories() {
    const response = await fetch(`${API_BASE_URL}/settingdata/email-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getActiveBranch(leti: any, long: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/nearest-branches?Latitude=${leti}&Longitude=${long}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

    async getActiveBranchByTenant(id: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/active-branches?tenantId=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getcountries() {
    const response = await fetch(`${API_BASE_URL}/settingdata/countries-isd`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getOperationHour() {
    const response = await fetch(`${API_BASE_URL}/settingdata/operating-hours`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSkillLevels() {
    const response = await fetch(`${API_BASE_URL}/settingdata/skill-levels`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserByRoles(id: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/user-by-roles?roles=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getModuleData(id: any) {
    const response = await fetch(`${API_BASE_URL}/dashboards/module-data?module=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCountriess() {
    const response = await fetch(`${API_BASE_URL}/settingdata/countries-currencies`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTicketPriorities() {
    const response = await fetch(`${API_BASE_URL}/settingdata/ticket-priorities`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTicketStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/ticket-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  // Team APIs
  async getTeams(filter: any = {}) {
    const params = new URLSearchParams(filter);


    const response = await fetch(`${API_BASE_URL}/teams/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAllTeams() {
    const response = await fetch(`${API_BASE_URL}/teams`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getTeamById(id: string) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTicketById(id: string) {
    const response = await fetch(`${API_BASE_URL}/support-ticket/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async SupportStatusUpdate(id: string, teamData: any) {
    const response = await fetch(`${API_BASE_URL}/support-ticket/${id}/status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(teamData)
    });
    return this.handleResponse(response);
  }

  async getTeamByVendorId(id: string) {
    const response = await fetch(`${API_BASE_URL}/teams/vendor/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createTeam(teamData: any) {
    const response = await fetch(`${API_BASE_URL}/teams`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(teamData)
    });
    return this.handleResponse(response);
  }

  async updateTeam(id: string, teamData: any) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(teamData)
    });
    return this.handleResponse(response);
  }

  async AddTeamInMember(id: string, MemberData: any) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}/members`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(MemberData)
    });
    return this.handleResponse(response);
  }


  async deleteTeam(id: string) {
    const response = await fetch(`${API_BASE_URL}/teams/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTeamStats() {
    const response = await fetch(`${API_BASE_URL}/teams/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // Master Data APIs

  async ExportMaterilDoc() {
    const response = await fetch(`${API_BASE_URL}/MasterData/export-materials`, {
      headers: this.getAuthHeaders()
    });
    return response.blob()
  }

  async CheckApprovelStatus(id: any, jobId: any) {
    const response = await fetch(`${API_BASE_URL}/materials/check-approval-status/${id}?jobId=${jobId}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async UploadMaterilDoc(data: FormData) {
    const response = await fetch(`${API_BASE_URL}/materials/vendor/upload`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }

  async MaterilAddedInJob(data: any) {
    const response = await fetch(`${API_BASE_URL}/materials/vendor-job`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }


  async getJobCategories() {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



  async getserviceCategories() {
    const response = await fetch(`${API_BASE_URL}/settingdata/service-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getemailTypes() {
    const response = await fetch(`${API_BASE_URL}/settingdata/email-types`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getemailPlaceholders() {
    const response = await fetch(`${API_BASE_URL}/settingdata/email-placeholders`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAssetStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getVendorStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/vendor-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getTeamStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/team-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }




  async getsUserBytypes(type: any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/users-by-types?includedTypes=${type}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getuoms() {
    const response = await fetch(`${API_BASE_URL}/settingdata/uoms`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getReasons() {
    const response = await fetch(`${API_BASE_URL}/settingdata/disposal-reasons`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAssetsCondition() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-conditions`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }




  async createServiceCategory(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async updateServiceCategory(id: string, categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteServiceCategory(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/service-categories/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getMaterial(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials?categoryId=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getMaterialsList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/MasterData/materials/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async createMaterial(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async updateMaterial(id: string, categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteMaterial(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/materials/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getUserRoles(id:any) {
    const response = await fetch(`${API_BASE_URL}/settingdata/staff-roles?userType=${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getUserRolesVendor() {
    const response = await fetch(`${API_BASE_URL}/settingdata/user-roles-excluded`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getUserStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/user-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getAssesCategories() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-categories`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getAssestDepartment() {
    const response = await fetch(`${API_BASE_URL}/settingdata/asset-departments`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSkills() {
    const response = await fetch(`${API_BASE_URL}/settingdata/skills`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSkillBycategoryId(ids: any) {

    const validIds = Array.isArray(ids) ? ids : [];

    const queryString = validIds?.map(id => `categoryIds=${id}`).join("&");

    const response = await fetch(`${API_BASE_URL}/settingdata/skills-by-categories?${queryString}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createSkill(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/masterData/skills`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async updateSkill(id: string, categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/MasterData/skills/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteSkill(id: Number) {
    const response = await fetch(`${API_BASE_URL}/MasterData/skills/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  // System Log APIs
  async getSystemLogs(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/systemlogs?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getSystemLogStats() {
    const response = await fetch(`${API_BASE_URL}/systemlogs/stats`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



  async exportLogs(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/systemlogs/export?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //settingdata 
  async getjobStatus() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-status`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobpriorities() {
    const response = await fetch(`${API_BASE_URL}/settingdata/job-priorities`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //Client 
  async createClinetRequest(data: any) {
    const response = await fetch(`${API_BASE_URL}/clients`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

   async createJobRequest(data: FormData) {
    const response = await fetch(`${API_BASE_URL}/clients/job`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: data
    });
    return this.handleResponse(response);
  }

  async getClients(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/jobs/clients?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/clients/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientDetailById(id: string) {
    const response = await fetch(`${API_BASE_URL}/clients/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobRatingClientById(id: string) {
    const response = await fetch(`${API_BASE_URL}/clients/job-ratings/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCustomerById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCustmerById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/customers/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getCustmerJobById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getJobStatusById(id: string) {
    const response = await fetch(`${API_BASE_URL}/clients/jobs/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getJobApproveById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/accept/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  async getJobRejectById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/reject/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)

    });
    return this.handleResponse(response);
  }

  async getCustomerJobApproveById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/accept/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  async getCustomerJobRejectById(id: number, payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/customer-jobs/reject/${id}`, {

      headers: this.getAuthHeaders(),
      method: 'PUT',
      body: JSON.stringify(payload)

    });
    return this.handleResponse(response);
  }

  async JobAssignToVendor(categoryData: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/assign-vendors`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(categoryData)
    });
    return this.handleResponse(response);
  }

  async deleteClientJob(id: Number) {
    const response = await fetch(`${API_BASE_URL}/jobs/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async ForgetJObid(email: string, phone: string) {
    const response = await fetch(`${API_BASE_URL}/clients/jobs?email=${email}&phone=${phone}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getClinetJObListById(id: string) {
    const response = await fetch(`${API_BASE_URL}/jobs/client-jobs/${id}`, {
      headers: this.getAuthHeaders(),

    });
    return this.handleResponse(response);
  }

  async getNearByVendor(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/vendors/nearest?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async sendQuatation(payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/vendor-quotation`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: payload
    });
    return this.handleResponse(response);
  }


  async AllotVendor(payload: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/allot-vendor`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  //quotations
  async getQuotations(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/quotations/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getQuotationsDetailById(id: string) {
    const response = await fetch(`${API_BASE_URL}/quotations/details/${id}`, {
      headers: this.getAuthHeaders(),

    });
    return this.handleResponse(response);
  }


  async FeedbackClinet(payload: any) {
    const response = await fetch(`${API_BASE_URL}/clients/ratings`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload)
    });
    return this.handleResponse(response);
  }

  async checkUserAvability(id: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/check-user-availability?AssignedUserId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async checkTeamAvability(id: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/check-team-availability?TeamId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  // Product APIs
  async getProductList(filter: any = {}) {
    const params = new URLSearchParams();

    Object.keys(filter).forEach((key) => {
      const value = filter[key];
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, v)); // append each item separately
      } else if (value !== undefined && value !== null) {
        params.append(key, value);
      }
    });
    const response = await fetch(`${API_BASE_URL}/products/list?${params.toString()}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getProducts() {
    const response = await fetch(`${API_BASE_URL}/products`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getProducttById(id: string) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateProduct(product: any) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async createProdcut(product: any) {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }



  async deleteProduct(id: Number) {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async uploadProductImage(vendorData: FormData) {

    const response = await fetch(`${API_BASE_URL}/productimages/upload`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: vendorData
    });
    return this.handleResponse(response);
  }


  async getProductImageById(id: string) {
    const response = await fetch(`${API_BASE_URL}/productimages/product/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getProductImageDeleteById(id: string) {
    const response = await fetch(`${API_BASE_URL}/productimages/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  // AddTo Card

  async AddToCartProdcut(product: any) {
    const response = await fetch(`${API_BASE_URL}/carts`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async AddToCartProductList() {
    const response = await fetch(`${API_BASE_URL}/carts`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async AddToCardDelete(id: string) {
    const response = await fetch(`${API_BASE_URL}/carts/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }



   // Product Catelog APIs
async getProductCatelogList(filter: any = {}) {
  const params = new URLSearchParams(filter).toString();

  const url = params
    ? `${API_BASE_URL}/productcategories/list?${params}`
    : `${API_BASE_URL}/productcategories`;

  const response = await fetch(url, {
    headers: this.getAuthHeaders(),
  });

  return this.handleResponse(response);
}

  async getProductCatelogs(filter: any = {}) {
    const params = new URLSearchParams(filter);

    const response = await fetch(`${API_BASE_URL}/productcategories?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getProductCatelogById(id: string) {
    const response = await fetch(`${API_BASE_URL}/productcategories/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateProductCatelog(product: any) {
    const response = await fetch(`${API_BASE_URL}/productcategories`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async createProductCatelog(product: any) {
    const response = await fetch(`${API_BASE_URL}/productcategories`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(product)
    });
    return this.handleResponse(response);
  }

  async deleteProductCatelog(id: Number) {
    const response = await fetch(`${API_BASE_URL}/productcategories/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //Assets
  async getAssests() {
    const response = await fetch(`${API_BASE_URL}/asset`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssets(asset: any) {
    const response = await fetch(`${API_BASE_URL}/asset`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: asset
    });
    return this.handleResponse(response);
  }

  async updateAssets(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/asset/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(true),
      body: asset
    });
    return this.handleResponse(response);
  }

  async deleteAssets(id: string) {
    const response = await fetch(`${API_BASE_URL}/asset/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async getAssestsList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/asset/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async ExportAssetsDoc() {
    const response = await fetch(`${API_BASE_URL}/asset/download-template`, {
      headers: this.getAuthHeaders()
    });
    return response.blob()
  }

  async ImportAssetsDoc(asset: FormData) {
    const response = await fetch(`${API_BASE_URL}/asset/import`, {
      method: 'POST',
      headers: this.getAuthHeaders(true),
      body: asset
    });
    return this.handleResponse(response);
  }




  //AssetAssignment
  async getAssetAssignment(filter: any) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/assetassignment/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetassignment(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetassignment`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetassignment(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetassignment/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async deleteAssetassignment(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetassignment/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //AssetDepreciation
  async getAssetDepreciation(filter: any) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/assetdepreciation/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetDepreciation(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetdepreciation`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetDepreciation(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetdepreciation/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async deleteAssetDepreciation(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetdepreciation/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //AssetDisposal
  async getAssetDisposal(filter: any) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/assetdisposal/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetDisposal(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetdisposal`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetDisposal(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetdisposal/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async deleteAssetDisposal(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetdisposal/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //AssetMaintenance
  async getAssetMaintenance(filter: FormData) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/assetmaintenance/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async createAssetMaintenance(asset: any) {
    const response = await fetch(`${API_BASE_URL}/assetmaintenance`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }

  async updateAssetMaintenance(asset: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/assetmaintenance/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(asset)
    });
    return this.handleResponse(response);
  }


  async deleteAssetMaintenance(id: string) {
    const response = await fetch(`${API_BASE_URL}/assetmaintenance/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }
  async getAssestById(id: string) {
    const response = await fetch(`${API_BASE_URL}/asset/${id}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  /** 🔍 GET — Fetch EDR List */
  async getEDRs(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/edrs/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  /** ➕ POST — Create New EDR */
  async createEDR(data: any) {
    const response = await fetch(`${API_BASE_URL}/edrs`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  /** ✏️ PUT — Update EDR by ID */
  async updateEDR(id: number | string, data: any) {
    const response = await fetch(`${API_BASE_URL}/edrs/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  /** 🗑️ DELETE — Remove EDR by ID */
  async deleteEDR(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/edrs/${id}`, {
      method: "DELETE",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  /** 🔍 GET — Fetch Single EDR by ID */
  async getEDRById(id: number | string) {
    const response = await fetch(`${API_BASE_URL}/edrs/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async createCustomer(data: any) {
    const response = await fetch(`${API_BASE_URL}/customers/create`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async getCustomers(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/customers/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getClinetAssignVendor(jobId: any) {
    const response = await fetch(`${API_BASE_URL}/jobs/assigned-vendors/${jobId}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async UserLockUnlock(data: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/users/lock-unlock/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async UserStatusUpdate(data: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/users/update-status/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

   async UserProfileCreate(data: any, id: number) {
    const response = await fetch(`${API_BASE_URL}/users/${id}/profile-image`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async createSubscription(data: any,) {
    const response = await fetch(`${API_BASE_URL}/subscription/plans`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateSubscription(data: any) {
    const response = await fetch(`${API_BASE_URL}/subscription/plans`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }


  async getSubscription() {
    const response = await fetch(`${API_BASE_URL}/subscription/plans`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

    async getCurrentSubscription(id:any) {
    const response = await fetch(`${API_BASE_URL}/subscription/active/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async deleteSubscription(id: Number) {
    const response = await fetch(`${API_BASE_URL}/subscription/delete/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async subscribe(customerId: any, planId: any, userType: any) {
    const response = await fetch(`${API_BASE_URL}/subscription/subscribe?customerId=${customerId}&planId=${planId}&userType=${userType}&paymentRef=323232`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

    async Renewsubscribe(customerId: any, planId: any, userType: any) {
    const response = await fetch(`${API_BASE_URL}/subscription/renew?customerId=${customerId}&planId=${planId}&userType=${userType}&paymentRef=323232`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async updateCustomerStatus(data: any, id: any) {
    const response = await fetch(`${API_BASE_URL}/customers/status-update/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async getglobalsearch(data: any) {
    const response = await fetch(`${API_BASE_URL}/globalsearch?search=${data}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async createCurrencies(data: any) {
    const response = await fetch(`${API_BASE_URL}/currencies`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  async createEmailtemplates(data: any) {
    const response = await fetch(`${API_BASE_URL}/emailtemplates`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getEmailtemplate(filters: any) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/emailtemplates/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async deleteEmailtemplate(id: Number) {
    const response = await fetch(`${API_BASE_URL}/emailtemplates/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateEmailtemplate(id: any, data: any) {
    const response = await fetch(`${API_BASE_URL}/emailtemplates/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async deleteCurrencies(id: Number) {
    const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async deleteBranches(id: Number) {
    const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async updateCurrencies(id: any, data: any) {
    const response = await fetch(`${API_BASE_URL}/currencies/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }


  async getCurrencies() {
    const response = await fetch(`${API_BASE_URL}/currencies`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }



  async getDashboardAdmin() {
    const response = await fetch(`${API_BASE_URL}/dashboards/admin`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async getDashboardVendor() {
    const response = await fetch(`${API_BASE_URL}/dashboards/vendor`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async SendOTPonMobile(data: any) {
    const response = await fetch(`${API_BASE_URL}/mobilemessages/send`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async SendOTPonEmail(email: any) {
    const response = await fetch(`${API_BASE_URL}/auth/send-email-otp?email=${email}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: '',
    });
    return this.handleResponse(response);
  }

  async getMaterialsPendingApproval(filters:any) {
        const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/materials/pending-approval/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  async MaterialApprove(id: any) {
    const response = await fetch(`${API_BASE_URL}/materials/approve/${id}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async MaterialReject(id: any) {
    const response = await fetch(`${API_BASE_URL}/materials/reject/${id}`, {
      method: "POST",
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async CreateBranch(data: any) {
    const response = await fetch(`${API_BASE_URL}/branches`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updateBranch( id: any, data: any) {
    
    const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  async getBranches(filters: Record<string, any> = {}) {
    const params = new URLSearchParams(filters).toString();
    const response = await fetch(`${API_BASE_URL}/branches/list?${params}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getBranchById(id: any) {
    const response = await fetch(`${API_BASE_URL}/branches/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  //Report job
  async JobDashboardReportKpis(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobDashboardReportpriority(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/priority`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobDashboardReportStatus(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/status`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobDashboardReportCategory(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/dashboard/category`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportClient(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/clients`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportVendors(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/vendors`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportPrioritySla(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/priority-sla`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportcategoryCost(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/category-cost`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportcategoryHours(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/category-hours`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobPerformanceReportCustomers(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/performance/customers`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobRiskReportOverdue(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/risk/overdue`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobRiskReportPriority(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/risk/priority`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobRiskReportLocation(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/jobs/risk/location`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  // Report Team

  async JobTeamOverviewHelthReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/overview/health`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOverviewChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/overview/status-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOverviewspecializationChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/overview/specialization-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOprationLocationchartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/operations/location-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamOverviewPerfromanceCapacityChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/performance/capacity-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobTeamDetailReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/teams/details`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  // Report vendors
  async JobVendorDashboardKPisReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/dashboard/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorDashboardStatusChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/dashboard/status-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  async JobVendorDashboardTypechartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/dashboard/type-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorPerformanceEngagementEngagmentReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/performance-engagement/engagement`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorPerformanceEngagementGEOReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/performance-engagement/geo`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorPerformanceEngagementReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/performance-engagement/job-performance`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorComplianceQualityComplianceReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/compliance-quality/compliance`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorComplianceQualityAgingReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/compliance-quality/aging`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async JobVendorComplianceQualityContactReachReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/vendors/compliance-quality/contact-reach`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  //Assets Report 
  async AssetsKpisReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsCategroryWiseReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/category-wise`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsStatusReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/status`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsconditionReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/condition`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async AssetsAgingReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/assets/aging`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  //Branch Report

  async BranchsOverviewHelthReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/overview/health`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsOverviewStatusChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/overview/status-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsPerformanceVendorChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/performance/vendors-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsOprationalLocationChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/operations/location-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsOPrationCapapcityChartReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/operations/capacity-chart`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async BranchsDetailsReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/branches/details`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }


  // Product Report 
  async ProductKpisReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/kpis`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async ProductCategroyWiseReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/category-wise`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async ProductStockReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/stock`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async ProductPriceRangeReporth(data: any) {
    const response = await fetch(`${API_BASE_URL}/reports/products/price-range`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
  //Display setting 
  async DisplaySetting(id: number) {
    const response = await fetch(`${API_BASE_URL}/display-settings?userId=${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async CreateOrUpdateDisplay(data: any) {
    const response = await fetch(`${API_BASE_URL}/display-settings`, {
      method: "POST",
      headers: this.getAuthHeaders(true),
      body: data,
    });
    return this.handleResponse(response);
  }

  //job invoice 
  async CreateJobInvoice(data: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async UpdateInvoiceStatus(userData: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/update-invoice-status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async UpdatePaymentStatus(userData: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/update-payment-status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async MakePayment(userData: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/make-payment`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(userData)
    });
    return this.handleResponse(response);
  }

  async GetInvoiceById(id: number) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async deleteInvoice(data: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/delete-invoice`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data)
    });
    return this.handleResponse(response);
  }

  async GetInvoiceByJobId(id: number) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/job/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async getAdminJobInvoice(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/job-invoices/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getVendorJobInvoice(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/job-invoices/vendor/list??${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async getClientOrCoustomerJobInvoice(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/job-invoices/job-requesters/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }


  //Payment Term
  async createPaymentTerms(data: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms`, {
      method: "POST",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async updatePaymentTerms(id: any, data: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/${id}`, {
      method: "PUT",
      headers: this.getAuthHeaders(),
      body: JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  async getPaymentTermList(filter: any = {}) {
    const params = new URLSearchParams(filter);
    const response = await fetch(`${API_BASE_URL}/paymentterms/list?${params}`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async deletePayment(id: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }


  async getPaymentTermsData(filter: any = {}) {
    const response = await fetch(`${API_BASE_URL}/paymentterms`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  async PaymentDetailById(id: any) {
    const response = await fetch(`${API_BASE_URL}/paymentterms/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  async calculatePayment(id: any) {
    const response = await fetch(`${API_BASE_URL}/job-invoices/calculate-payment/${id}`, {
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

async UnReadnotifications(status: number) {
  const response = await fetch(
    `${API_BASE_URL}/notifications/unread?status=${status}`,
    {
      method: "GET",
      headers: this.getAuthHeaders(),
    }
  );
  const warning = response.headers.get("X-Subscription-Warning");
      if (warning) {
        localStorage.setItem("subscriptionWarning", warning);
      }

  return this.handleResponse(response);
}

  async MarkNotificationRead(id: any) {
    const response = await fetch(`${API_BASE_URL}/notifications/read/${id}`, {
      headers: this.getAuthHeaders(),
      method: 'POST',
    });
    return this.handleResponse(response);
  }

// Tenants
   async createTenants(data:any) {
    const response = await fetch(`${API_BASE_URL}/tenants`, {
       method: "POST",
      headers: this.getAuthHeaders(),
      body:    JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

    async getTenants() {
    const response = await fetch(`${API_BASE_URL}/tenants`, {
      headers: this.getAuthHeaders()
    });
    return this.handleResponse(response);
  }

  //biling 
  async initializebilling (data:any) {
    const response = await fetch(`${API_BASE_URL}/billing/initialize`, {
       method: "POST",
      headers: this.getAuthHeaders(),
      body:    JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
   async RedemVoucher (data:any) {
    const response = await fetch(`${API_BASE_URL}/ott-vouchers/redemption/remit`, {
     method: "POST",
      headers: this.getAuthHeaders(),
     body:    JSON.stringify(data),
    });
    return this.handleResponse(response);
  }
   async verifyPayment (data:any) {
    const response = await fetch(`${API_BASE_URL}/billing/verify`, {
     method: "POST",
      headers: this.getAuthHeaders(),
     body:    JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  //OTT voucher 
    async OTTRedemption (data:any) {
    const response = await fetch(`${API_BASE_URL}/ott-vouchers/redemption/check/${data}`, {
      
      headers: this.getAuthHeaders(),
    });
    return this.handleResponse(response);
  }

  //Tanenet Google Sign 
    async TanentSignUpWithGoogle(data:any) {
    const response = await fetch(`${API_BASE_URL}/tenants/google-login`, {
       method: "POST",
      headers: this.getAuthHeaders(),
      body:    JSON.stringify(data),
    });
    return this.handleResponse(response);
  }

  // PUT  /api/campaigncontacts/accept
async AcceptCampaignContacts(data: any) {
  const response = await fetch(`${API_BASE_URL}/campaigncontacts/accept?code=${data}`, {
    method: "PUT",
    headers: this.getAuthHeaders(),
    body: JSON.stringify(data),
  });
  return this.handleResponse(response);
}

async OpenCampaignContacts(data: any) {
  const response = await fetch(`${API_BASE_URL}/campaigncontacts/open?code=${data}`, {
    method: "PUT",
    headers: this.getAuthHeaders(),
   
  });
  return this.handleResponse(response);
}

  async getUserManual() {
    const response = await fetch(`${API_BASE_URL}/globaldocuments/user-manual`, {
      headers: this.getAuthHeaders()
    });
    return response;
  }

    async getNDA() {
    const response = await fetch(`${API_BASE_URL}/globaldocuments/nda`, {
      headers: this.getAuthHeaders()
    });
    return response;
  }

}
export const apiService = new ApiService();