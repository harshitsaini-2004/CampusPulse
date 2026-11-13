import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getComplaintById,
  assignComplaint,
  updateComplaintStatus,
  addRemark,
  rateComplaint,
} from '../../services/complaintService';
import { getAllUsers } from '../../services/userService';
import { useAuth } from '../../context/AuthContext';
import { assetUrl } from '../../utils/assetUrl';

import StatusBadge from '../../components/complaints/StatusBadge';
import PriorityBadge from '../../components/complaints/PriorityBadge';
import SLACountdownBadge from '../../components/complaints/SLACountdownBadge';
import ComplaintTimeline from '../../components/complaints/ComplaintTimeline';

import {
  ArrowLeft,
  MapPin,
  Calendar,
  User,
  Wrench,
  Clock,
  MessageSquare,
  Star,
  CheckCircle2,
  Cpu,
  Image as ImageIcon,
  Loader2,
  UploadCloud,
  X,
  Shield,
  Send,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, role } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  // Modals & form state
  const [staffList, setStaffList] = useState([]);
  const [selectedStaffId, setSelectedStaffId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // Status update state
  const [newStatus, setNewStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Remark state
  const [remarkText, setRemarkText] = useState('');
  const [addingRemark, setAddingRemark] = useState(false);

  // Rating state
  const [ratingVal, setRatingVal] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);

  // Photo modal
  const [lightboxImage, setLightboxImage] = useState(null);

  const fetchComplaint = async () => {
    try {
      const res = await getComplaintById(id);
      setComplaint(res.data.complaint);
      setNewStatus(res.data.complaint.status);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to load complaint');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaint();
  }, [id]);

  // Fetch staff accounts if admin opens assign modal
  const handleOpenAssignModal = async () => {
    setIsAssignModalOpen(true);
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

  const handleAssignStaff = async (e) => {
    e.preventDefault();
    if (!selectedStaffId) return;
    setAssigning(true);
    try {
      await assignComplaint(id, selectedStaffId, assignNote);
      toast.success('Technician assigned successfully');
      setIsAssignModalOpen(false);
      setAssignNote('');
      fetchComplaint();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to assign staff');
    } finally {
      setAssigning(false);
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setUpdatingStatus(true);
    try {
      if (proofFile) {
        const formData = new FormData();
        formData.append('status', newStatus);
        formData.append('note', statusNote);
        formData.append('image', proofFile);
        await updateComplaintStatus(id, formData);
      } else {
        await updateComplaintStatus(id, { status: newStatus, note: statusNote });
      }
      toast.success(`Complaint updated to ${newStatus}`);
      setIsStatusModalOpen(false);
      setStatusNote('');
      setProofFile(null);
      setProofPreview(null);
      fetchComplaint();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddRemark = async (e) => {
    e.preventDefault();
    if (!remarkText.trim()) return;
    setAddingRemark(true);
    try {
      await addRemark(id, remarkText);
      toast.success('Remark added to timeline');
      setRemarkText('');
      fetchComplaint();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to add remark');
    } finally {
      setAddingRemark(false);
    }
  };

  const handleRate = async (e) => {
    e.preventDefault();
    setSubmittingRating(true);
    try {
      await rateComplaint(id, ratingVal, feedbackText);
      toast.success('Thank you! Issue closed with your feedback.');
      fetchComplaint();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to submit rating');
    } finally {
      setSubmittingRating(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center space-y-2">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
        <p className="text-xs text-slate-500">Loading complaint details & timeline...</p>
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Complaint Not Found</h2>
        <Link
          to="/"
          className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const isCreator = complaint.createdBy?._id?.toString() === user?.id || complaint.createdBy?._id?.toString() === user?._id;
  const canRate = isCreator && (complaint.status === 'Resolved' || (complaint.status === 'Closed' && !complaint.rating));
  const canUpdateStatus = role === 'staff' || role === 'admin';
  const canAssign = role === 'admin';

  return (
    <div className="py-8 max-w-4xl mx-auto space-y-8">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back
        </button>
        <span className="text-xs font-mono text-slate-400">ID: {complaint._id}</span>
      </div>

      {/* Main Issue Card */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        {/* Header badges */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
              {complaint.category}
            </span>
            <PriorityBadge priority={complaint.priority} />
            <StatusBadge status={complaint.status} />
          </div>

          <SLACountdownBadge
            slaDueAt={complaint.slaDueAt}
            status={complaint.status}
            resolvedAt={complaint.resolvedAt}
            className="text-xs px-3 py-1"
          />
        </div>

        {/* Title & Description */}
        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {complaint.title}
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
            {complaint.description}
          </p>
        </div>

        {/* Photo Thumbnail if attached */}
        {complaint.image && (
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-700 flex items-center">
              <ImageIcon className="w-3.5 h-3.5 mr-1 text-indigo-600" />
              Attached Proof Photo:
            </span>
            <div
              onClick={() => setLightboxImage(assetUrl(complaint.image))}
              className="relative w-48 h-32 rounded-2xl overflow-hidden border border-slate-200 cursor-pointer group shadow-sm"
            >
              <img
                src={assetUrl(complaint.image)}
                alt="Issue attachment"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-slate-900/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold">
                Click to Expand
              </div>
            </div>
          </div>
        )}

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-slate-100 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="font-semibold text-slate-400 block uppercase tracking-wider text-[10px]">
              Location
            </span>
            <div className="font-bold text-slate-800 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1 text-slate-500 shrink-0" />
              <span>{complaint.location?.building}</span>
            </div>
            <span className="text-slate-500 block">
              {complaint.location?.floor}, Room {complaint.location?.room}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="font-semibold text-slate-400 block uppercase tracking-wider text-[10px]">
              Reported By
            </span>
            <div className="font-bold text-slate-800 flex items-center">
              <User className="w-3.5 h-3.5 mr-1 text-indigo-500 shrink-0" />
              <span>{complaint.createdBy?.name || 'Student'}</span>
            </div>
            <span className="text-slate-500 block">
              {complaint.createdBy?.department || 'Student'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="font-semibold text-slate-400 block uppercase tracking-wider text-[10px]">
              Assigned Staff
            </span>
            <div className="font-bold text-slate-800 flex items-center">
              <Wrench className="w-3.5 h-3.5 mr-1 text-amber-500 shrink-0" />
              <span>{complaint.assignedTo?.name || 'Unassigned'}</span>
            </div>
            <span className="text-slate-500 block">
              {complaint.assignedTo ? complaint.assignedTo.department : 'Pending Admin'}
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl space-y-1">
            <span className="font-semibold text-slate-400 block uppercase tracking-wider text-[10px]">
              SLA Deadline
            </span>
            <div className="font-bold text-slate-800 flex items-center">
              <Clock className="w-3.5 h-3.5 mr-1 text-violet-500 shrink-0" />
              <span>
                {new Date(complaint.slaDueAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
            <span className="text-slate-500 block">
              Escalations: Level {complaint.escalationLevel || 0}
            </span>
          </div>
        </div>

        {/* Action Buttons for Staff / Admin */}
        {(canUpdateStatus || canAssign) && (
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center gap-3">
            {canAssign && (
              <button
                type="button"
                onClick={handleOpenAssignModal}
                className="inline-flex items-center px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-200 transition-colors"
              >
                <User className="w-3.5 h-3.5 mr-1.5" />
                {complaint.assignedTo ? 'Reassign Staff' : 'Assign to Staff'}
              </button>
            )}

            {canUpdateStatus && (
              <button
                type="button"
                onClick={() => setIsStatusModalOpen(true)}
                className="inline-flex items-center px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-md shadow-amber-200 transition-colors"
              >
                <Wrench className="w-3.5 h-3.5 mr-1.5" />
                Update Lifecycle Status
              </button>
            )}
          </div>
        )}
      </div>

      {/* Student Rating Box (if resolved or closed) */}
      {canRate && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 text-amber-900 font-bold text-base">
            <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
            <span>Rate Issue Resolution</span>
          </div>
          <p className="text-xs text-amber-800">
            The maintenance technician has marked this issue as <strong>Resolved</strong>. Please rate your satisfaction and confirm closure:
          </p>

          <form onSubmit={handleRate} className="space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-slate-700 mr-2">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRatingVal(star)}
                  className="p-1 hover:scale-125 transition-transform"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= ratingVal
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-amber-800 ml-2">
                {ratingVal} of 5 Stars
              </span>
            </div>

            <textarea
              rows={2}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Provide comments or feedback regarding resolution quality (optional)..."
              className="w-full p-3 rounded-xl border border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-500/30 text-xs bg-white"
            />

            <button
              type="submit"
              disabled={submittingRating}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-md shadow-amber-200 transition-colors flex items-center disabled:opacity-50"
            >
              {submittingRating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                  Recording...
                </>
              ) : (
                'Submit Rating & Close Issue'
              )}
            </button>
          </form>
        </div>
      )}

      {/* Already Rated Banner */}
      {complaint.rating && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-6 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-800 flex items-center">
              <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
              Student Feedback Recorded ({complaint.rating}/5 Stars)
            </span>
            {complaint.feedback && (
              <p className="text-xs text-emerald-700 italic">
                "{complaint.feedback}"
              </p>
            )}
          </div>
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${
                  i < complaint.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* Visual Timeline Section */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 flex items-center">
              <Clock className="w-5 h-5 mr-2 text-indigo-600" />
              Audit Trail & Timeline
            </h2>
            <p className="text-xs text-slate-500">
              Verified record of every status change, technician note, and resolution step.
            </p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {complaint.timeline?.length || 0} Events
          </span>
        </div>

        {/* Timeline Component */}
        <ComplaintTimeline timeline={complaint.timeline} />

        {/* Add Remark Input */}
        <form onSubmit={handleAddRemark} className="pt-4 border-t border-slate-100 flex gap-2">
          <input
            type="text"
            value={remarkText}
            onChange={(e) => setRemarkText(e.target.value)}
            placeholder="Add a remark or update note to the timeline..."
            className="flex-1 px-4 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
          />
          <button
            type="submit"
            disabled={addingRemark || !remarkText.trim()}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs flex items-center disabled:opacity-40"
          >
            {addingRemark ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <>
                <Send className="w-3 h-3 mr-1" />
                Add Remark
              </>
            )}
          </button>
        </form>
      </div>

      {/* Modal: Assign Staff (Admin) */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center">
                <Wrench className="w-4 h-4 mr-2 text-indigo-600" />
                Assign Issue to Staff
              </h3>
              <button onClick={() => setIsAssignModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleAssignStaff} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Select Maintenance Staff Member *
                </label>
                <select
                  value={selectedStaffId}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  {staffList.map((st) => (
                    <option key={st._id} value={st._id}>
                      {st.name} — {st.department || 'Staff'} ({st.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Assignment Instructions / Note
                </label>
                <textarea
                  rows={2}
                  value={assignNote}
                  onChange={(e) => setAssignNote(e.target.value)}
                  placeholder="e.g. Please check line voltage first before replacing transformer..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAssignModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assigning}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm flex items-center"
                >
                  {assigning ? 'Assigning...' : 'Confirm Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Update Status (Staff/Admin) */}
      {isStatusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center">
                <Wrench className="w-4 h-4 mr-2 text-amber-600" />
                Update Complaint Lifecycle Status
              </h3>
              <button onClick={() => setIsStatusModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  New Status *
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white font-semibold"
                >
                  <option value="Open">Open</option>
                  <option value="Assigned">Assigned</option>
                  <option value="In Progress">In Progress (Work Underway)</option>
                  <option value="Resolved">Resolved (Work Completed)</option>
                  <option value="Closed">Closed</option>
                  <option value="Escalated">Escalated</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Status Remarks / Details
                </label>
                <textarea
                  rows={2}
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                  placeholder="Describe work completed, parts replaced, or ongoing diagnostics..."
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Attach Proof of Resolution Photo (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files[0];
                    if (f) {
                      setProofFile(f);
                      setProofPreview(URL.createObjectURL(f));
                    }
                  }}
                  className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
              </div>

              {proofPreview && (
                <div className="w-32 h-20 rounded-xl overflow-hidden border border-slate-200">
                  <img src={proofPreview} alt="Proof" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsStatusModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingStatus}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shadow-sm flex items-center"
                >
                  {updatingStatus ? 'Updating...' : 'Save Status Update'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Image Preview */}
      {lightboxImage && (
        <div
          onClick={() => setLightboxImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm cursor-pointer"
        >
          <div className="relative max-w-3xl max-h-[85vh] overflow-hidden rounded-2xl shadow-2xl">
            <img
              src={assetUrl(lightboxImage)}
              alt="Full size view"
              className="w-full h-full object-contain"
            />
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-900/60 text-white hover:bg-slate-900"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
