import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  getAllUsers,
  createStaffOrAdmin,
  changeUserRole,
  toggleUserStatus,
  deleteUser,
} from '../../services/userService';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Shield,
  Wrench,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  X,
  Phone,
  Building,
  Mail,
  Lock,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { getMobileValidationMessage, sanitizeMobileNumber } from '../../utils/phoneValidation';

export default function UserManagementPage() {
  const { user, role } = useAuth();
  const isMainAdmin = role === 'admin' && user?.email?.toLowerCase() === 'admin@campuspulse.edu';
  const isSubadmin = role === 'subadmin';
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  // Modal for creating staff
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalData, setModalData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'staff',
    department: 'Electrical Maintenance',
    phone: '',
  });
  const [creatingUser, setCreatingUser] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deletingUser, setDeletingUser] = useState(false);
  const [phoneError, setPhoneError] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await getAllUsers({
        search,
        role: roleFilter || undefined,
        page,
        limit: 10,
      });
      setUsers(res.data.users);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, roleFilter, page]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await changeUserRole(userId, newRole);
      toast.success(`Role updated to ${newRole}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to change role');
    }
  };

  const handleStatusToggle = async (userId, currentStatus) => {
    try {
      const nextStatus = !currentStatus;
      await toggleUserStatus(userId, nextStatus);
      toast.success(`User ${nextStatus ? 'activated' : 'deactivated'}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to change user status');
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    const currentPhoneError = modalData.phone
      ? getMobileValidationMessage(modalData.phone)
      : 'Mobile number must contain exactly 10 digits.';
    if (currentPhoneError) {
      setPhoneError(currentPhoneError);
      return;
    }
    setCreatingUser(true);
    try {
      await createStaffOrAdmin(modalData);
      toast.success(`${modalData.role === 'subadmin' ? 'Subadmin' : 'Staff'} account created successfully`);
      setIsModalOpen(false);
      setModalData({
        name: '',
        email: '',
        password: '',
        role: 'staff',
        department: 'Electrical Maintenance',
        phone: '',
      });
      setPhoneError('');
      fetchUsers();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to create user');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    setDeletingUser(true);
    try {
      await deleteUser(selectedUser._id);
      toast.success('User account deleted successfully');
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to delete user');
    } finally {
      setDeletingUser(false);
    }
  };

  const getRoleBadge = (role) => {
    switch (role) {
      case 'admin':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800">
            <Shield className="w-3 h-3 mr-1" />
            Admin
          </span>
        );
      case 'staff':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <Wrench className="w-3 h-3 mr-1" />
            Staff
          </span>
        );
      case 'subadmin':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-100 text-violet-800">
            <Shield className="w-3 h-3 mr-1" />
            Subadmin
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <GraduationCap className="w-3 h-3 mr-1" />
            Student
          </span>
        );
    }
  };

  return (
    <div className="py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <Users className="w-6 h-6 mr-2 text-indigo-600" />
            User Management & Role-Based Access Control
          </h1>
          <p className="text-xs text-slate-500">
            Total {pagination.total} registered campus accounts. Manage permissions, create staff, and activate accounts.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchUsers}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-sm transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {isMainAdmin && (
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-200 transition-colors"
            >
              <UserPlus className="w-4 h-4 mr-2" />
              Create Staff / Subadmin
            </button>
          )}
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or department..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm bg-white"
          />
        </div>

        <div className="relative w-full sm:w-48">
          <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm bg-white"
          >
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="staff">Staff</option>
            <option value="admin">Main Admin</option>
            <option value="subadmin">Subadmin</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Current Role</th>
                <th className="px-6 py-4">Department</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Role Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12">
                    <Loader2 className="w-6 h-6 text-indigo-600 animate-spin mx-auto mb-2" />
                    <span className="text-xs text-slate-500">Loading user records...</span>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 text-sm">
                    No users matching the search query or filter.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      {getRoleBadge(u.role)}
                      {u.email?.toLowerCase() === 'admin@campuspulse.edu' && (
                        <span className="mt-1 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                          Main Admin - Protected
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs font-medium text-slate-700">
                      {u.department || 'General'}
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-500">{u.phone || '—'}</td>
                    <td className="px-6 py-4">
                      {u.email?.toLowerCase() === 'admin@campuspulse.edu' || !isMainAdmin ? (
                        <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          {u.email?.toLowerCase() === 'admin@campuspulse.edu' || u.isActive ? 'Active' : 'Deactivated'}
                        </span>
                      ) : (
                        <button
                          onClick={() => handleStatusToggle(u._id, u.isActive)}
                          className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                          u.isActive
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                            : 'bg-red-50 text-red-700 hover:bg-red-100'
                          }`}
                        >
                          {u.isActive ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5 mr-1 text-red-600" />
                              Deactivated
                            </>
                          )}
                        </button>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                      {u.email?.toLowerCase() === 'admin@campuspulse.edu' ? (
                        <span className="text-xs text-slate-400">Protected</span>
                      ) : (isMainAdmin && ['student', 'staff', 'subadmin'].includes(u.role)) ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="text-xs font-medium rounded-lg border border-slate-200 bg-white px-2 py-1 focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="student">Student</option>
                          <option value="staff">Staff</option>
                          <option value="subadmin">Subadmin</option>
                        </select>
                      ) : (isSubadmin && ['student', 'staff'].includes(u.role)) ? (
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="text-xs font-medium rounded-lg border border-slate-200 bg-white px-2 py-1 focus:ring-1 focus:ring-indigo-500"
                        >
                          <option value="student">Student</option>
                          <option value="staff">Staff</option>
                        </select>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {u.role === 'subadmin' && isSubadmin ? 'View only' : 'Protected'}
                        </span>
                      )}
                      {isMainAdmin &&
                        u.email?.toLowerCase() !== 'admin@campuspulse.edu' &&
                        u._id?.toString() !== user?._id?.toString() && (
                          <button
                            type="button"
                            onClick={() => setSelectedUser(u)}
                            title={`Delete ${u.name}`}
                            aria-label={`Delete ${u.name}`}
                            className="inline-flex items-center rounded-lg border border-red-200 p-1.5 text-red-600 transition-colors hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>
              Page {pagination.page} of {pagination.pages}
            </span>
            <div className="flex space-x-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"
              >
                Previous
              </button>
              <button
                disabled={page >= pagination.pages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Create Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <UserPlus className="w-5 h-5 mr-2 text-indigo-600" />
                Create Staff or Subadmin Account
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStaff} className="space-y-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                <input
                  type="text"
                  required
                  value={modalData.name}
                  onChange={(e) => setModalData({ ...modalData, name: e.target.value })}
                  placeholder="Priya Verma"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Email Address *</label>
                <input
                  type="email"
                  required
                  value={modalData.email}
                  onChange={(e) => setModalData({ ...modalData, email: e.target.value })}
                  placeholder="priya.verma@campuspulse.edu"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Password *</label>
                <input
                  type="password"
                  required
                  value={modalData.password}
                  onChange={(e) => setModalData({ ...modalData, password: e.target.value })}
                  placeholder="Min 6 characters"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Role *</label>
                  <select
                    value={modalData.role}
                    onChange={(e) => setModalData({ ...modalData, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="staff">Staff</option>
                    <option value="subadmin">Subadmin</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Department</label>
                  <input
                    type="text"
                    value={modalData.department}
                    onChange={(e) => setModalData({ ...modalData, department: e.target.value })}
                    placeholder="Electrical Maintenance"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">Phone *</label>
                <input
                  type="tel"
                  value={modalData.phone}
                  onChange={(e) => {
                    const value = sanitizeMobileNumber(e.target.value);
                    setModalData({ ...modalData, phone: value });
                    setPhoneError(getMobileValidationMessage(value));
                  }}
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="9876543210"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              {phoneError && <p className="text-xs text-red-600">{phoneError}</p>}

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm flex items-center disabled:opacity-50"
                >
                  {creatingUser ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    'Create Account'
                  )}

                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="w-full max-w-md space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 id="delete-user-title" className="text-lg font-bold text-slate-900">
                  Delete User
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Are you sure you want to delete this user? This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm">
              <div className="font-semibold text-slate-900">{selectedUser.name}</div>
              <div className="mt-1 text-xs text-slate-500">{selectedUser.email}</div>
              <div className="mt-3">{getRoleBadge(selectedUser.role)}</div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                disabled={deletingUser}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={deletingUser}
                className="inline-flex items-center rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {deletingUser ? (
                  <>
                    <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                    Delete User
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
