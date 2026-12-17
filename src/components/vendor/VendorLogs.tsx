import React, { useState } from 'react';
import { exportToCsv } from '../../services/exportUtils';
import { 
  Search, 
  Filter, 
  Download, 
  Calendar,
  User,
  Activity,
  CheckCircle,
  AlertTriangle,
  Info,
  Eye,
  RefreshCw
} from 'lucide-react';

const VendorLogs = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [levelFilter, setLevelFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateRange, setDateRange] = useState('today');
  const [showModal, setShowModal] = useState(false);
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const logs = [
    {
      id: 1,
      timestamp: '2024-01-25 14:30:25',
      level: 'success',
      category: 'job_management',
      user: 'john.smith@company.com',
      action: 'Job Completed',
      description: 'Job #1234 marked as completed',
      details: {
        jobId: 1234,
        jobTitle: 'Pipe leak repair at Building A',
        duration: '2.5 hours',
        cost: 'R1,200'
      }
    },
    {
      id: 2,
      timestamp: '2024-01-25 14:25:12',
      level: 'info',
      category: 'team_management',
      user: 'sarah.johnson@company.com',
      action: 'Team Assignment',
      description: 'Assigned to Emergency Response Team',
      details: {
        teamId: 1,
        teamName: 'Emergency Response Team',
        role: 'Team Lead'
      }
    },
    {
      id: 3,
      timestamp: '2024-01-25 14:20:45',
      level: 'warning',
      category: 'job_management',
      user: 'mike.wilson@company.com',
      action: 'Job Delayed',
      description: 'Job #5678 delayed due to equipment issues',
      details: {
        jobId: 5678,
        reason: 'Equipment malfunction',
        newDueDate: '2024-01-27'
      }
    },
    {
      id: 4,
      timestamp: '2024-01-25 14:15:33',
      level: 'info',
      category: 'user_action',
      user: 'john.smith@company.com',
      action: 'User Login',
      description: 'User successfully logged in',
      details: {
        loginMethod: 'password',
        ipAddress: '192.168.1.100',
        device: 'Mobile App'
      }
    },
    {
      id: 5,
      timestamp: '2024-01-25 14:10:18',
      level: 'success',
      category: 'job_management',
      user: 'sarah.johnson@company.com',
      action: 'Job Started',
      description: 'Started working on job #9876',
      details: {
        jobId: 9876,
        jobTitle: 'HVAC maintenance check',
        startTime: '14:10:18'
      }
    }
  ];

  const getLevelIcon = (level: string) => {
    switch (level) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'info':
      default:
        return <Info className="w-4 h-4 text-blue-500" />;
    }
  };

  const getLevelBadge = (level: string) => {
    const levelConfig = {
      warning: { color: 'bg-yellow-100 text-yellow-800', text: 'Warning' },
      success: { color: 'bg-green-100 text-green-800', text: 'Success' },
      info: { color: 'bg-blue-100 text-blue-800', text: 'Info' },
    };
    const config = levelConfig[level as keyof typeof levelConfig];
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const getCategoryBadge = (category: string) => {
    const categoryConfig = {
      user_action: { color: 'bg-purple-100 text-purple-800', text: 'User Action' },
      job_management: { color: 'bg-blue-100 text-blue-800', text: 'Job Management' },
      team_management: { color: 'bg-green-100 text-green-800', text: 'Team Management' },
      system: { color: 'bg-gray-100 text-gray-800', text: 'System' },
    };
    const config = categoryConfig[category as keyof typeof categoryConfig] || 
                  { color: 'bg-gray-100 text-gray-800', text: category };
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
        {config.text}
      </span>
    );
  };

  const handleViewDetails = (log: any) => {
    setSelectedLog(log);
    setShowModal(true);
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.user.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesLevel = levelFilter === 'all' || log.level === levelFilter;
    const matchesCategory = categoryFilter === 'all' || log.category === categoryFilter;
    return matchesSearch && matchesLevel && matchesCategory;
  });

  const handleExportLogs = () => {
    const rows = filteredLogs.map((log) => ({
      Timestamp: log.timestamp,
      Level: log.level,
      Category: log.category,
      User: log.user,
      Action: log.action,
      Description: log.description,
    }));
    void exportToCsv(rows, `vendor_logs_${new Date().toISOString().split('T')[0]}`);
  };

  const handleRefreshLogs = () => {
    console.log('Refreshing logs...');
    // In a real app, this would fetch fresh data from the API
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Activity Logs</h1>
          <p className="text-sm text-gray-600 dark:text-gray-300">Track team activities and system events</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={handleRefreshLogs} 
            className="bg-gray-600 hover:bg-gray-700 text-white px-3.5 sm:px-4 py-2 rounded-lg flex items-center text-sm"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </button>
          <button 
            onClick={handleExportLogs} 
            className="bg-green-600 hover:bg-green-700 text-white px-3.5 sm:px-4 py-2 rounded-lg flex items-center text-sm"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Logs
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-green-100 p-3 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Jobs Completed</p>
              <p className="text-2xl font-semibold text-gray-900">23</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Warnings</p>
              <p className="text-2xl font-semibold text-gray-900">5</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Activity className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Events</p>
              <p className="text-2xl font-semibold text-gray-900">156</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
          <div className="flex items-center">
            <div className="bg-purple-100 p-3 rounded-lg">
              <User className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Active Users</p>
              <p className="text-2xl font-semibold text-gray-900">8</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              >
                <option value="all">All Levels</option>
                <option value="warning">Warning</option>
                <option value="success">Success</option>
                <option value="info">Info</option>
              </select>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              >
                <option value="all">All Categories</option>
                <option value="user_action">User Action</option>
                <option value="job_management">Job Management</option>
                <option value="team_management">Team Management</option>
                <option value="system">System</option>
              </select>
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full px-3 sm:px-4 py-2 border border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              >
                <option value="today">Today</option>
                <option value="yesterday">Yesterday</option>
                <option value="week">Last 7 days</option>
                <option value="month">Last 30 days</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mobile Cards View */}
        <div className="md:hidden divide-y divide-gray-200 dark:divide-gray-700">
          {filteredLogs.map((log) => (
            <div key={log.id} className="p-4 space-y-2.5 bg-white dark:bg-gray-900">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    {getLevelIcon(log.level)}
                    {getLevelBadge(log.level)}
                    {getCategoryBadge(log.category)}
                  </div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-white mt-2">
                    {log.action}
                  </p>
                </div>
                <button
                  onClick={() => handleViewDetails(log)}
                  className="p-2 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-gray-800 shrink-0"
                  title="View Details"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 line-clamp-2">
                {log.description}
              </p>
              <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                <span className="flex items-center gap-1 truncate">
                  <User className="w-3.5 h-3.5 shrink-0" />
                  {log.user}
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  {log.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Logs Table (Desktop) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Level
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  User
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                      {log.timestamp}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {getLevelIcon(log.level)}
                      <span className="ml-2">{getLevelBadge(log.level)}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getCategoryBadge(log.category)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-900">
                      <User className="w-4 h-4 mr-2 text-gray-400" />
                      {log.user}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {log.action}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate">
                      {log.description}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button
                      onClick={() => handleViewDetails(log)}
                      className="text-green-600 hover:text-green-900"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Details Modal */}
      {showModal && selectedLog && (
        <div className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-gray-600 bg-opacity-50 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[92dvh] w-full overflow-y-auto rounded-t-[28px] border bg-white p-5 shadow-lg sm:w-3/4 sm:rounded-3xl lg:w-1/2">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-gray-300 sm:hidden" />
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">Activity Details</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Timestamp</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedLog.timestamp}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Level</label>
                    <div className="mt-1">{getLevelBadge(selectedLog.level)}</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Category</label>
                    <div className="mt-1">{getCategoryBadge(selectedLog.category)}</div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">User</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedLog.user}</p>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700">Action</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedLog.action}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedLog.description}</p>
                </div>

                {selectedLog.details && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Additional Details</label>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <pre className="text-sm text-gray-900 whitespace-pre-wrap">
                        {JSON.stringify(selectedLog.details, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VendorLogs;
