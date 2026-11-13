import React, { useState, useEffect } from 'react';
import {
  getAllEquipment,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  downloadEquipmentQR,
} from '../../services/equipmentService';
import {
  Layers,
  PlusCircle,
  Search,
  Filter,
  RefreshCw,
  QrCode,
  Download,
  Printer,
  Trash2,
  Edit2,
  X,
  MapPin,
  Cpu,
  CheckCircle2,
  Loader2,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

const loadImage = (source) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Unable to load QR image'));
    image.src = source;
  });

const roundedRect = (context, x, y, width, height, radius) => {
  context.beginPath();
  if (typeof context.roundRect === 'function') {
    context.roundRect(x, y, width, height, radius);
  } else {
    context.moveTo(x + radius, y);
    context.arcTo(x + width, y, x + width, y + height, radius);
    context.arcTo(x + width, y + height, x, y + height, radius);
    context.arcTo(x, y + height, x, y, radius);
    context.arcTo(x, y, x + width, y, radius);
  }
  context.closePath();
};

export default function EquipmentManagerPage() {
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });

  // Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'Desktop PC',
    serialNo: '',
    building: 'Computer Science Block',
    floor: '2nd Floor',
    room: 'Lab 201',
  });
  const [saving, setSaving] = useState(false);

  // QR Sticker View Modal
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const [isStickerModalOpen, setIsStickerModalOpen] = useState(false);
  const [qrAction, setQrAction] = useState('');

  const fetchEquipment = async () => {
    setLoading(true);
    try {
      const res = await getAllEquipment({
        search,
        type: typeFilter || undefined,
        page,
        limit: 12,
      });
      setEquipmentList(res.data.equipment);
      setPagination(res.data.pagination);
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to fetch equipment');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [search, typeFilter, page]);

  const handleOpenAddModal = () => {
    setEditingId(null);
    setFormData({
      name: '',
      type: 'Desktop PC',
      serialNo: '',
      building: 'Computer Science Block',
      floor: '2nd Floor',
      room: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (eq) => {
    setEditingId(eq._id);
    setFormData({
      name: eq.name,
      type: eq.type,
      serialNo: eq.serialNo,
      building: eq.location.building,
      floor: eq.location.floor,
      room: eq.location.room,
    });
    setIsModalOpen(true);
  };

  const handleOpenStickerModal = (eq) => {
    setSelectedEquipment(eq);
    setIsStickerModalOpen(true);
  };

  const handleDownloadQR = async (equipment) => {
    setQrAction(`download-${equipment._id}`);
    let objectUrl = null;
    try {
      let qrSource = equipment.qrCodeUrl;
      if (!qrSource) {
        const qrBlob = await downloadEquipmentQR(equipment._id);
        objectUrl = URL.createObjectURL(qrBlob);
        qrSource = objectUrl;
      }

      const qrImage = await loadImage(qrSource);
      const scale = 3;
      const canvas = document.createElement('canvas');
      canvas.width = 720 * scale;
      canvas.height = 860 * scale;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Unable to prepare sticker image');
      context.scale(scale, scale);
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, 720, 860);

      context.strokeStyle = '#1e293b';
      context.lineWidth = 5;
      roundedRect(context, 4, 4, 712, 852, 28);
      context.stroke();

      context.fillStyle = '#0f172a';
      context.textAlign = 'center';
      context.font = '900 25px Arial, sans-serif';
      context.fillText('CAMPUSPULSE – EQUIPMENT QR CODE', 360, 56);
      context.strokeStyle = '#cbd5e1';
      context.lineWidth = 1;
      context.beginPath();
      context.moveTo(54, 78);
      context.lineTo(666, 78);
      context.stroke();

      context.fillStyle = '#475569';
      context.font = '500 18px Arial, sans-serif';
      context.fillText('Scan this QR code to report an issue.', 360, 108);

      const qrSize = 490;
      context.drawImage(qrImage, 115, 145, qrSize, qrSize);

      context.strokeStyle = '#cbd5e1';
      context.beginPath();
      context.moveTo(54, 665);
      context.lineTo(666, 665);
      context.stroke();
      context.fillStyle = '#0f172a';
      context.font = '700 24px Arial, sans-serif';
      context.fillText(equipment.name, 360, 708);
      context.fillStyle = '#312e81';
      context.font = '700 20px monospace';
      context.fillText(`SERIAL: ${equipment.serialNo}`, 360, 742);
      context.fillStyle = '#475569';
      context.font = '500 18px Arial, sans-serif';
      context.fillText(equipment.type, 360, 774);
      context.font = '500 17px Arial, sans-serif';
      context.fillText(
        `${equipment.location?.building || ''} • ${equipment.location?.floor || ''} • Room ${equipment.location?.room || ''}`,
        360,
        808,
      );

      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob((result) => (result ? resolve(result) : reject(new Error('Unable to export sticker'))), 'image/png');
      });
      const stickerUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = stickerUrl;
      link.download = `CampusPulse-QR-${equipment.serialNo}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(stickerUrl);
      toast.success('QR code downloaded');
    } catch (err) {
      toast.error(err.friendlyMessage || err.message || 'Failed to download QR sticker');
    } finally {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      setQrAction('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await updateEquipment(editingId, formData);
        toast.success('Equipment and QR code updated');
      } else {
        await createEquipment(formData);
        toast.success('Equipment registered & unique QR generated');
      }
      setIsModalOpen(false);
      fetchEquipment();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to save equipment');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await deleteEquipment(id);
      toast.success('Equipment item deleted');
      fetchEquipment();
    } catch (err) {
      toast.error(err.friendlyMessage || 'Failed to delete equipment');
    }
  };

  const equipmentTypes = [
    'All Types',
    'Desktop PC',
    'Projector',
    'Air Conditioner',
    'Network Switch',
    'UPS Inverter',
    'Lab Instrument',
    'Printer / Scanner',
    'Water Cooler',
    'Other',
  ];

  return (
    <div className="py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center">
            <Layers className="w-6 h-6 mr-2 text-indigo-600" />
            Equipment & QR Sticker Manager
          </h1>
          <p className="text-xs text-slate-500">
            Total {pagination.total} registered equipment assets. Generate, print, and attach unique QR labels for seamless student issue reporting.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchEquipment}
            disabled={loading}
            className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleOpenAddModal}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-200 transition-colors"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Register Equipment
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by equipment name, serial number, or room..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-sm bg-white"
          />
        </div>

        <div className="w-full sm:w-56">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value === 'All Types' ? '' : e.target.value);
              setPage(1);
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs bg-white"
          >
            {equipmentTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Equipment Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500 tracking-wider">
              <tr>
                <th className="px-6 py-4">Equipment</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Serial Number</th>
                <th className="px-6 py-4">Location</th>
                <th className="px-6 py-4 text-center">QR Label</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && equipmentList.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12">
                    <Loader2 className="w-6 h-6 text-indigo-600 animate-spin mx-auto mb-2" />
                    <span className="text-xs text-slate-500">Loading equipment records...</span>
                  </td>
                </tr>
              ) : equipmentList.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-12 text-slate-400 text-sm">
                    No equipment registered matching your filters.
                  </td>
                </tr>
              ) : (
                equipmentList.map((eq) => (
                  <tr key={eq._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{eq.name}</div>
                      <div className="text-[11px] text-slate-400">ID: {eq._id}</div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {eq.type}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-mono font-bold text-slate-800 text-xs">
                      {eq.serialNo}
                    </td>

                    <td className="px-6 py-4 text-xs">
                      <div className="font-semibold text-slate-800 flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {eq.location?.building}
                      </div>
                      <div className="text-slate-500">
                        {eq.location?.floor}, {eq.location?.room}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      {eq.qrCodeUrl ? (
                        <button
                          type="button"
                          onClick={() => handleOpenStickerModal(eq)}
                          className="p-1 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-xs transition-all inline-block group"
                          title="Click to view & print QR label sticker"
                        >
                          <img
                            src={eq.qrCodeUrl}
                            alt="QR"
                            className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
                          />
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Generating...</span>
                      )}
                    </td>

                    <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleOpenEditModal(eq)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="Edit Equipment"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(eq._id, eq.name)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete Equipment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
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

      {/* Add / Edit Equipment Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center">
                <Cpu className="w-5 h-5 mr-2 text-indigo-600" />
                {editingId ? 'Edit Equipment Details' : 'Register New Campus Equipment'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Equipment Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Dell OptiPlex 7090 Desktop PC"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  >
                    <option value="Desktop PC">Desktop PC</option>
                    <option value="Projector">Projector</option>
                    <option value="Air Conditioner">Air Conditioner</option>
                    <option value="Network Switch">Network Switch</option>
                    <option value="UPS Inverter">UPS Inverter</option>
                    <option value="Lab Instrument">Lab Instrument</option>
                    <option value="Printer / Scanner">Printer / Scanner</option>
                    <option value="Water Cooler">Water Cooler</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700">
                    Serial Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.serialNo}
                    onChange={(e) =>
                      setFormData({ ...formData, serialNo: e.target.value.toUpperCase() })
                    }
                    placeholder="e.g. DELL-LAB201-04"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono uppercase"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-700">Location Details *</span>
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    value={formData.building}
                    onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                    placeholder="Building"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    placeholder="Floor"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                  <input
                    type="text"
                    required
                    value={formData.room}
                    onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                    placeholder="Room/Lab"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-sm flex items-center disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      Saving & Generating QR...
                    </>
                  ) : (
                    'Save Equipment & Generate QR'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Sticker View & Print Modal */}
      {isStickerModalOpen && selectedEquipment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center">
                <QrCode className="w-4 h-4 mr-2 text-indigo-600" />
                Equipment QR Sticker
              </h3>
              <button onClick={() => setIsStickerModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400 hover:text-slate-600" />
              </button>
            </div>

            {/* Printable Label Card */}
            <div id="printable-qr-sticker" className="printable-qr-sticker bg-white border-2 border-slate-800 rounded-2xl p-5 text-center space-y-3 shadow-md">
              <div className="border-b border-slate-300 pb-2">
                <span className="text-[11px] font-black tracking-widest text-slate-900 uppercase block">
                  CAMPUSPULSE – EQUIPMENT QR CODE
                </span>
                <span className="text-[10px] font-medium text-slate-600 block">Scan this QR code to report an issue.</span>
              </div>

              {/* QR Image */}
              <div className="flex justify-center py-1">
                <img src={selectedEquipment.qrCodeUrl} alt={`QR code for ${selectedEquipment.name}`} className="w-56 h-56 object-contain" />
              </div>

              <div className="space-y-0.5 border-t border-slate-300 pt-2 text-slate-800">
                <div className="font-bold text-sm text-slate-900 line-clamp-1">
                  {selectedEquipment.name}
                </div>
                <div className="font-mono font-bold text-xs text-indigo-900">
                  SERIAL: {selectedEquipment.serialNo}
                </div>
                <div className="text-[11px] text-slate-600">{selectedEquipment.type}</div>
                <div className="text-[11px] text-slate-600">
                  {selectedEquipment.location?.building} • {selectedEquipment.location?.floor} • Room {selectedEquipment.location?.room}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => handleDownloadQR(selectedEquipment)}
                disabled={qrAction === `download-${selectedEquipment._id}`}
                className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors disabled:opacity-50"
              >
                {qrAction === `download-${selectedEquipment._id}` ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Download className="w-3.5 h-3.5 mr-1.5" />}
                Download QR
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-200 transition-colors"
              >
                <Printer className="w-3.5 h-3.5 mr-1.5" />
                Print QR
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
