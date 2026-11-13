import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { deleteComplaint, getMyComplaints, updateComplaint } from '../../services/complaintService';
import ComplaintCard from '../../components/complaints/ComplaintCard';
import {
  FileText,
  PlusCircle,
  Search,
  Filter,
  RefreshCw,
  Loader2,
  AlertCircle,
  Edit3,
  X,
  UploadCloud,
  Save,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function MyComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [editingComplaint, setEditingComplaint] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [editImage, setEditImage] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  const [actionLoading, setActionLoading] = useState('');

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await getMyComplaints({
        page: 1,
        limit: 1000,
      });
      setComplaints(res.data.complaints);
      setPage(1);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to fetch complaints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filteredComplaints = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    return complaints.filter((complaint) => {
      const matchesStatus = !statusFilter || complaint.status === statusFilter;
      if (!matchesStatus) return false;
      if (!normalizedSearch) return true;

      const searchableText = [
        complaint.title,
        complaint.description,
        complaint.location?.building,
        complaint.location?.room,
        complaint.equipment?.name,
        complaint.equipment?.serialNo,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return searchableText.includes(normalizedSearch);
    });
  }, [complaints, search, statusFilter]);

  const pageSize = 9;
  const visibleComplaints = filteredComplaints.slice((page - 1) * pageSize, page * pageSize);
  const filteredPagination = {
    total: filteredComplaints.length,
    pages: Math.ceil(filteredComplaints.length / pageSize) || 1,
  };

  useEffect(() => {
    if (page > filteredPagination.pages) setPage(filteredPagination.pages);
  }, [page, filteredPagination.pages]);

  const openEditModal = (complaint) => {
    setEditingComplaint(complaint);
    setEditForm({
      title: complaint.title || '',
      description: complaint.description || '',
      category: complaint.category || 'Other',
      priority: complaint.priority || 'Medium',
      building: complaint.location?.building || '',
      floor: complaint.location?.floor || '',
      room: complaint.location?.room || '',
    });
    setEditImage(null);
    setEditImagePreview(null);
  };

  const closeEditModal = (force = false) => {
    if (actionLoading === 'update' && !force) return;
    setEditingComplaint(null);
    setEditForm(null);
    setEditImage(null);
    setEditImagePreview(null);
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    if (!editingComplaint || !editForm) return;

    setActionLoading('update');
    try {
      const formData = new FormData();
      Object.entries(editForm).forEach(([key, value]) => formData.append(key, value.trim()));
      if (editImage) formData.append('image', editImage);
      await updateComplaint(editingComplaint._id, formData);
      toast.success('Complaint updated successfully');
      closeEditModal(true);
      await fetchComplaints();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to update complaint');
    } finally {
      setActionLoading('');
    }
  };

  const handleDelete = async (complaint) => {
    const confirmed = window.confirm('Are you sure you want to delete this complaint? This action cannot be undone.');
    if (!confirmed) return;

    setActionLoading('delete');
    try {
      await deleteComplaint(complaint._id);
      toast.success('Complaint deleted successfully');
      if (complaints.length === 1 && page > 1) setPage((currentPage) => currentPage - 1);
      else await fetchComplaints();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to delete complaint');
    } finally {
      setActionLoading('');
    }
  };

  const handleEditImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5 * 1024 * 1024) {
      toast.error('Please choose an image smaller than 5 MB');
      return;
    }
    setEditImage(file);
    setEditImagePreview(URL.createObjectURL(file));
  };

  const statuses = ['All', 'Open', 'Assigned', 'In Progress', 'Resolved', 'Closed', 'Escalated'];
  const getStatusCount = (status) =>
    status === 'All'
      ? complaints.length
      : complaints.filter((complaint) => complaint.status === status).length;

  return (
    <div className="py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2">
            <FileText className="w-4 h-4 mr-1" />
            <span>Student Issue Reporting Portal</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <FileText className="w-6 h-6 mr-2 text-indigo-600" />
            My Reported Issues
          </h1>
          <p className="text-xs text-slate-500">
            Track real-time SLA progress, review technician responses, and provide ratings after resolution.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchComplaints}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/student/new-complaint"
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-200 transition-colors"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            New Complaint
          </Link>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="space-y-3">
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-2 scrollbar-none">
          {statuses.map((s) => {
            const active = (statusFilter === '' && s === 'All') || statusFilter === s;
            return (
              <button
                key={s}
                onClick={() => {
                  setStatusFilter(s === 'All' ? '' : s);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {s} <span className={active ? 'text-indigo-100' : 'text-slate-400'}>({getStatusCount(s)})</span>
              </button>
            );
          })}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search within my complaints by keyword, building, or room..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm bg-white"
          />
        </div>
      </div>

      {/* Complaint Cards Grid */}
      {loading && complaints.length === 0 ? (
        <div className="py-20 text-center space-y-2">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <p className="text-xs text-slate-500">Loading your complaints...</p>
        </div>
      ) : filteredComplaints.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 text-base">
              {complaints.length === 0 ? 'No complaints reported' : 'No matching complaints'}
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {complaints.length === 0
                ? "You haven't reported any maintenance or facility issues yet. Notice an issue in your hostel or lab?"
                : 'No complaints match the selected status and search terms.'}
            </p>
          </div>
          <Link
            to="/student/new-complaint"
            className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white font-semibold text-xs shadow-md shadow-indigo-200 hover:bg-indigo-700"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Report Issue Now
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleComplaints.map((c) => (
            <ComplaintCard
              key={c._id}
              complaint={c}
              onEdit={['Resolved', 'Closed'].includes(c.status) ? undefined : openEditModal}
              onDelete={['Resolved', 'Closed'].includes(c.status) ? undefined : handleDelete}
              actionLoading={actionLoading}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      {filteredPagination.pages > 1 && (
        <div className="p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {page} of {filteredPagination.pages} ({filteredPagination.total} total)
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
              disabled={page >= filteredPagination.pages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {editingComplaint && editForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="edit-complaint-title">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700"><Edit3 className="h-3.5 w-3.5" /> Edit complaint</div>
                <h2 id="edit-complaint-title" className="text-xl font-bold text-slate-900">Update issue details</h2>
                <p className="mt-1 text-xs text-slate-500">Status, assignment, SLA, and audit history are managed by CampusPulse.</p>
              </div>
              <button type="button" onClick={closeEditModal} className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700" aria-label="Close edit complaint dialog"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Title
                <input required minLength="5" maxLength="150" value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </label>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Description
                <textarea required minLength="10" rows="4" value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Category
                  <select value={editForm.category} onChange={(event) => setEditForm({ ...editForm, category: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                    {['Electrical', 'Plumbing', 'Network', 'Furniture', 'Cleanliness', 'Lab Equipment', 'Other'].map((category) => <option key={category}>{category}</option>)}
                  </select>
                </label>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">Priority
                  <select value={editForm.priority} onChange={(event) => setEditForm({ ...editForm, priority: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                    {['Low', 'Medium', 'High', 'Critical'].map((priority) => <option key={priority}>{priority}</option>)}
                  </select>
                </label>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {['building', 'floor', 'room'].map((field) => <label key={field} className="block text-xs font-semibold uppercase tracking-wider text-slate-700">{field}
                  <input required value={editForm[field]} onChange={(event) => setEditForm({ ...editForm, [field]: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20" />
                </label>)}
              </div>
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-xs font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50">
                <UploadCloud className="h-4 w-4 text-indigo-600" /> {editImage ? editImage.name : 'Replace supporting image (optional)'}
                <input type="file" accept="image/*" onChange={handleEditImage} className="sr-only" />
              </label>
              {editImagePreview && <img src={editImagePreview} alt="New complaint attachment preview" className="h-28 w-full rounded-xl object-cover" />}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button type="button" onClick={closeEditModal} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={actionLoading === 'update'} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"><Save className="h-4 w-4" />{actionLoading === 'update' ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
