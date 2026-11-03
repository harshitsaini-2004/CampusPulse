import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { createComplaint } from '../../services/complaintService';
import { getEquipmentById, getEquipmentBySerial } from '../../services/equipmentService';
import {
  FilePlus2,
  UploadCloud,
  X,
  AlertCircle,
  Clock,
  MapPin,
  Building,
  Layers,
  Cpu,
  Loader2,
  ArrowLeft,
  CheckCircle2,
  QrCode,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function NewComplaintPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Electrical');
  const [priority, setPriority] = useState('Medium');
  const [building, setBuilding] = useState('Main Academic Block');
  const [floor, setFloor] = useState('Ground Floor');
  const [room, setRoom] = useState('');
  const [equipmentId, setEquipmentId] = useState('');
  const [linkedEquipment, setLinkedEquipment] = useState(null);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Pre-fill equipment ID if scanned from QR code in URL params
  useEffect(() => {
    const qEquipment = searchParams.get('equipmentId');
    const qSerial = searchParams.get('serialNo');
    const qBuilding = searchParams.get('building');
    const qFloor = searchParams.get('floor');
    const qRoom = searchParams.get('room');
    const qName = searchParams.get('name');

    if (qEquipment) setEquipmentId(qEquipment);
    if (qBuilding) setBuilding(qBuilding);
    if (qFloor) setFloor(qFloor);
    if (qRoom) setRoom(qRoom);

    // If equipment ID or serial is available, query equipment details
    const loadEquipment = async () => {
      try {
        let eq = null;
        if (qEquipment) {
          const res = await getEquipmentById(qEquipment);
          eq = res.data.equipment;
        } else if (qSerial) {
          const res = await getEquipmentBySerial(qSerial);
          eq = res.data.equipment;
        }

        if (eq) {
          setLinkedEquipment(eq);
          setEquipmentId(eq._id);
          if (eq.location) {
            if (eq.location.building) setBuilding(eq.location.building);
            if (eq.location.floor) setFloor(eq.location.floor);
            if (eq.location.room) setRoom(eq.location.room);
          }
          if (eq.type?.toLowerCase().includes('pc') || eq.type?.toLowerCase().includes('lab') || eq.type?.toLowerCase().includes('instrument')) {
            setCategory('Lab Equipment');
          }
          if (!title) {
            setTitle(`${eq.name} hardware issue (${eq.serialNo})`);
          }
        }
      } catch (e) {
        console.warn('Failed to load linked equipment details:', e);
      }
    };

    if (qEquipment || qSerial) {
      loadEquipment();
    }
  }, [searchParams]);

  const categories = [
    'Electrical',
    'Plumbing',
    'Network',
    'Furniture',
    'Cleanliness',
    'Lab Equipment',
    'Other',
  ];

  const prioritySLAs = [
    { level: 'Critical', time: '24 Hours (1 Day)', color: 'border-red-500 bg-red-50 text-red-700' },
    { level: 'High', time: '48 Hours (2 Days)', color: 'border-orange-500 bg-orange-50 text-orange-700' },
    { level: 'Medium', time: '72 Hours (3 Days)', color: 'border-amber-500 bg-amber-50 text-amber-700' },
    { level: 'Low', time: '120 Hours (5 Days)', color: 'border-emerald-500 bg-emerald-50 text-emerald-700' },
  ];

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size exceeds 5 MB limit');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (title.trim().length < 5) {
      setError('Title must be at least 5 characters long');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please provide a detailed description (min 10 characters)');
      return;
    }
    if (!room.trim()) {
      setError('Please enter a specific room or area number');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('priority', priority);
      formData.append('building', building);
      formData.append('floor', floor);
      formData.append('room', room);
      if (equipmentId) formData.append('equipment', equipmentId);
      if (imageFile) formData.append('image', imageFile);

      const res = await createComplaint(formData);
      toast.success('Complaint registered! SLA tracking started.');
      navigate(`/complaints/${res.data.complaint._id}`);
    } catch (err) {
      setError(err.friendlyMessage || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-8 max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/student/my-complaints"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to My Complaints
        </Link>
        <div className="text-xs text-slate-400">
          Estimated SLA: <span className="font-semibold text-indigo-600">{prioritySLAs.find(p => p.level === priority)?.time}</span>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-100 p-8 space-y-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-2">
            <FilePlus2 className="w-4 h-4 mr-1" />
            <span>Student Issue Reporting Portal</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Register New Campus Issue
          </h1>
          <p className="text-xs text-slate-500">
            Provide detailed information and an optional photo to route this issue to the responsible staff immediately.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center">
            <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Issue Title */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Issue Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Projector power fault in Seminar Hall 2"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm"
            />
          </div>

          {/* Category & Priority */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm bg-white"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                SLA Priority Level
              </label>
              <div className="grid grid-cols-2 gap-2">
                {prioritySLAs.map((p) => {
                  const selected = priority === p.level;
                  return (
                    <button
                      key={p.level}
                      type="button"
                      onClick={() => setPriority(p.level)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all text-left flex flex-col ${
                        selected
                          ? `${p.color} ring-2 ring-indigo-500/30 font-extrabold`
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>{p.level}</span>
                      <span className="text-[10px] font-normal opacity-75">{p.time.split(' ')[0]} SLA</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Location Fields */}
          <div className="space-y-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-800 flex items-center">
              <MapPin className="w-3.5 h-3.5 mr-1 text-indigo-600" />
              Location Details *
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Building
                </label>
                <select
                  value={building}
                  onChange={(e) => setBuilding(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="Main Academic Block">Main Academic Block</option>
                  <option value="Computer Science Block">Computer Science Block</option>
                  <option value="Engineering Block">Engineering Block</option>
                  <option value="Boys Hostel Block A">Boys Hostel Block A</option>
                  <option value="Boys Hostel Block B">Boys Hostel Block B</option>
                  <option value="Girls Hostel">Girls Hostel</option>
                  <option value="Central Library">Central Library</option>
                  <option value="Auditorium">Auditorium</option>
                  <option value="Campus Cafeteria">Campus Cafeteria</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Floor
                </label>
                <select
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="Ground Floor">Ground Floor</option>
                  <option value="1st Floor">1st Floor</option>
                  <option value="2nd Floor">2nd Floor</option>
                  <option value="3rd Floor">3rd Floor</option>
                  <option value="4th Floor">4th Floor</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Room / Area No. *
                </label>
                <input
                  type="text"
                  required
                  value={room}
                  onChange={(e) => setRoom(e.target.value)}
                  placeholder="e.g. Lab 202 / Room 104"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>
          </div>

          {/* Scanned Equipment Banner */}
          {linkedEquipment ? (
            <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start justify-between space-x-3">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-slate-900">{linkedEquipment.name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-200/80 text-indigo-900 uppercase">
                      {linkedEquipment.type}
                    </span>
                  </div>
                  <div className="text-xs text-indigo-700 font-mono mt-0.5">
                    SERIAL: {linkedEquipment.serialNo}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex items-center">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 mr-1" />
                    Location verified via QR scan: {linkedEquipment.location?.building}, {linkedEquipment.location?.room}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLinkedEquipment(null);
                  setEquipmentId('');
                }}
                className="text-xs font-medium text-slate-400 hover:text-red-600"
              >
                Remove Tag
              </button>
            </div>
          ) : equipmentId ? (
            <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs text-indigo-900 flex items-center justify-between">
              <span className="flex items-center">
                <Cpu className="w-4 h-4 mr-1.5 text-indigo-600" />
                Linked to Equipment ID: <code className="font-mono ml-1 font-bold">{equipmentId}</code>
              </span>
              <button
                type="button"
                onClick={() => setEquipmentId('')}
                className="text-xs text-indigo-500 hover:text-indigo-700"
              >
                Clear
              </button>
            </div>
          ) : null}

          {/* Description */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Issue Description *
            </label>
            <textarea
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide specific details about the issue to help maintenance technicians prepare..."
              className="w-full p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm"
            />
          </div>

          {/* Photo Upload (Max 5MB) */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Upload Issue Photo (Optional, Max 5 MB)
            </label>

            {imagePreview ? (
              <div className="relative w-48 h-36 rounded-2xl overflow-hidden border border-slate-200 shadow-sm group">
                <img
                  src={imagePreview}
                  alt="Upload preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2 right-2 p-1 rounded-full bg-red-600 text-white shadow-md hover:bg-red-700 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-slate-200 hover:border-indigo-400 rounded-2xl p-6 flex flex-col items-center justify-center cursor-pointer transition-colors bg-slate-50/50 hover:bg-indigo-50/30 group">
                <UploadCloud className="w-8 h-8 text-slate-400 group-hover:text-indigo-600 transition-colors mb-2" />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-indigo-700">
                  Click to select photo or drag here
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">
                  PNG, JPG, WEBP, GIF up to 5 MB
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/student/my-complaints')}
              className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-200 transition-colors flex items-center disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting Issue...
                </>
              ) : (
                'Submit Issue & Start SLA'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

