import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getComplaints, assignComplaint } from '../../services/complaintService';
import { getAllUsers } from '../../services/userService';
import StatusBadge from '../../components/complaints/StatusBadge';
import PriorityBadge from '../../components/complaints/PriorityBadge';
import SLACountdownBadge from '../../components/complaints/SLACountdownBadge';
import {
  FileText,
  Search,
  Filter,
  RefreshCw,
  Loader2,
  Wrench,
  User,
  ArrowRight,
  MapPin,
  X,
  AlertTriangle,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function AllComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  // Quick Assign Modal
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await getComplaints({
        search,
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
        page,
        limit: 15,
      });
      setComplaints(res.data.complaints);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [search, categoryFilter, statusFilter, priorityFilter, page]);

  const openAssignModal = async (complaint) => {
    setSelectedComplaint(complaint);
    setIsModalOpen(true);
    try {
      const res = await getAllUsers({ role: 'staff', limit: 50 });
      setStaffList(res.data.users);
      if (res.data.users.length > 0) {
        setSelectedStaffId(res.data.users[0]._id);
      }
    } catch (e) {
      toast.error('Failed to load staff list');
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!selectedStaffId || !selectedComplaint) return;
    setAssigning(true);
    try {
      await assignComplaint(selectedComplaint._id, selectedStaffId, assignNote);
      toast.success('Technician assigned successfully');
      setIsModalOpen(false);
      setAssignNote('');
      fetchComplaints();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to assign staff');
    } finally {
      setAssigning(false);
    }
  };

  const categories = [
    'All Categories',
    'Electrical',
    'Plumbing',
    'Network',
    'Furniture',
    'Cleanliness',
    'Lab Equipment',
    'Other',
  ];

  const statuses = ['All Statuses', 'Open', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Escalated'];
  const priorities = ['All Priorities', 'Critical', 'High', 'Medium', 'Low'];

  return (
    <div className="py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <FileText className="w-6 h-6 mr-2 text-indigo-600" />
            Campus-Wide Complaints Master Register
          </h1>
          <p className="text-xs text-slate-500">
            Total {pagination.total} complaints reported campus-wide. Assign personnel, supervise SLA compliance, and monitor resolution timelines.
          </p>
        </div>

        <button
          onClick={fetchComplaints}
          disabled={loading}
          className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, room, desc..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
        </div>

        <div>
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value === 'All Categories' ? '' : e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value === 'All Statuses' ? '' : e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value === 'All Priorities' ? '' : e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
          >
            {priorities.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">Complaint</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4">Priority & SLA</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Assigned To</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && complaints.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12">
                    <Loader2 className="w-6 h-6 text-indigo-600 animate-spin mx-auto mb-2" />
                    <span className="text-xs text-slate-500">Loading campus complaints...</span>
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 text-sm">
                    No complaints matching the specified filter criteria.
                  </td>
                </tr>
              ) : (
                complaints.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <Link
                        to={`/complaints/${c._id}`}
                        className="font-bold text-slate-900 hover:text-indigo-600 line-clamp-1 block"
                      >
                        {c.title}
                      </Link>
                      <div className="text-xs text-slate-400 flex items-center space-x-2 mt-0.5">
                        <span className="font-semibold text-slate-600">{c.category}</span>
                        <span>•</span>
                        <span>By {c.createdBy?.name || 'Student'}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-xs">
                      <div className="font-semibold text-slate-800 flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {c.location?.building}
                      </div>
                      <div className="text-slate-400">
                        {c.location?.floor}, {c.location?.room}
                      </div>
                    </td>

                    <td className="px-6 py-4 space-y-1">
                      <PriorityBadge priority={c.priority} />
                      <div>
                        <SLACountdownBadge
                          slaDueAt={c.slaDueAt}
                          status={c.status}
                          resolvedAt={c.resolvedAt}
                        />
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <StatusBadge status={c.status} />
                    </td>

                    <td className="px-6 py-4 text-xs">
                      {c.assignedTo ? (
                        <div className="flex items-center space-x-1.5 font-medium text-slate-800">
                          <Wrench className="w-3.5 h-3.5 text-amber-500" />
                          <span>{c.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                          Unassigned
                        </span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openAssignModal(c)}
                        className="px-2.5 py-1 rounded-lg border border-indigo-200 hover:bg-indigo-50 text-indigo-700 text-xs font-semibold transition-colors"
                      >
                        {c.assignedTo ? 'Reassign' : 'Assign'}
                      </button>
                      <Link
                        to={`/complaints/${c._id}`}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold inline-flex items-center transition-colors"
                      >
                        View <ArrowRight className="w-3 h-3 ml-1" />
                      </Link>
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

      {/* Assign Modal */}
      {isModalOpen && selectedComplaint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center">
                <Wrench className="w-4 h-4 mr-2 text-indigo-600" />
                Assign Complaint
              </h3>
              <button onClick={() => setIsModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl space-y-1 text-xs">
              <span className="font-semibold text-slate-800 line-clamp-1">
                {selectedComplaint.title}
              </span>
              <span className="text-slate-500 block">
                {selectedComplaint.location?.building}, {selectedComplaint.location?.room}
              </span>
            </div>

            <form onSubmit={handleAssignSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Select Staff Technician *
                </label>
                <select
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white font-medium"
                >
                  {staffList.map((st) => (
                    <option key={st._id} value={st._id}>
                      {st.name} — {st.department || 'Maintenance'} ({st.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Assignment Note / Directive
                </label>
                <textarea
                  rows={2}
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="e.g. Inspect voltage regulator on priority..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigning}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm flex items-center"
                >
                  {assigning ? 'Assigning...' : 'Assign Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

