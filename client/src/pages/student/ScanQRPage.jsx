import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { getEquipmentBySerial, getEquipmentById } from '../../services/equipmentService';
import {
  QrCode,
  Camera,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Loader2,
  RefreshCw,
  Cpu,
} from 'lucide-react';
import { toast } from 'react-hot-toast';

export default function ScanQRPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('camera'); // 'camera' or 'file'
  const [scanning, setScanning] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const html5QrCodeRef = useRef(null);

  // Clean up scanner on unmount
  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch((e) => console.warn('Scanner stop error:', e));
      }
    };
  }, []);

  // Handle successful scan string
  const handleDecodedText = async (decodedText) => {
    if (processing) return;
    setProcessing(true);
    setErrorMessage('');

    try {
      // 1. If scanned text is a full URL containing query parameters
      if (decodedText.includes('equipmentId=') || decodedText.includes('serialNo=')) {
        try {
          const url = new URL(decodedText);
          const params = url.searchParams;
          const equipmentId = params.get('equipmentId');
          const serialNo = params.get('serialNo');
          const building = params.get('building') || '';
          const floor = params.get('floor') || '';
          const room = params.get('room') || '';
          const name = params.get('name') || '';

          toast.success(`Equipment identified: ${name || serialNo}`);

          // Stop scanner before navigation
          if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
            await html5QrCodeRef.current.stop();
          }

          navigate(
            `/student/new-complaint?equipmentId=${equipmentId}&serialNo=${serialNo}&building=${encodeURIComponent(
              building
            )}&floor=${encodeURIComponent(floor)}&room=${encodeURIComponent(room)}`
          );
          return;
        } catch (urlErr) {
          // If not a valid full URL, fallback to param string extraction
        }
      }

      // 2. If scanned text is JSON or serial string
      let lookupKey = decodedText.trim();
      try {
        const parsed = JSON.parse(decodedText);
        if (parsed.id) lookupKey = parsed.id;
        else if (parsed.serialNo) lookupKey = parsed.serialNo;
      } catch (jsonErr) {
        // Plain text serial or ID
      }

      // Query backend for equipment details
      let eqData = null;
      try {
        const res = await getEquipmentBySerial(lookupKey);
        eqData = res.data.equipment;
      } catch (err1) {
        try {
          const res2 = await getEquipmentById(lookupKey);
          eqData = res2.data.equipment;
        } catch (err2) {
          // Failed both lookups
        }
      }

      if (eqData) {
        toast.success(`Identified: ${eqData.name} (${eqData.serialNo})`);
        if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        navigate(
          `/student/new-complaint?equipmentId=${eqData._id}&serialNo=${eqData.serialNo}&building=${encodeURIComponent(
            eqData.location.building
          )}&floor=${encodeURIComponent(eqData.location.floor)}&room=${encodeURIComponent(
            eqData.location.room
          )}`
        );
      } else {
        setErrorMessage(
          `QR code detected ("${decodedText.slice(0, 40)}..."), but could not match any registered campus equipment.`
        );
      }
    } catch (err) {
      setErrorMessage(err.message || 'Error processing scanned QR code');
    } finally {
      setProcessing(false);
    }
  };

  const startCameraScanner = async () => {
    setErrorMessage('');
    try {
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode('qr-reader');
      }

      const qrConfig = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      await html5QrCodeRef.current.start(
        { facingMode: 'environment' },
        qrConfig,
        (decodedText) => handleDecodedText(decodedText),
        (scanError) => {
          // Frame-by-frame non-match; suppress continuous logging
        }
      );

      setScanning(true);
    } catch (err) {
      setScanning(false);
      setErrorMessage(
        'Unable to access camera. Please allow camera permissions, or use the "Upload QR Image" option below.'
      );
    }
  };

  const stopCameraScanner = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      await html5QrCodeRef.current.stop();
      setScanning(false);
    }
  };

  const handleFileUploadScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setErrorMessage('');
    setProcessing(true);

    try {
      const html5QrCode = new Html5Qrcode('file-qr-reader');
      const decodedText = await html5QrCode.scanFile(file, true);
      await handleDecodedText(decodedText);
    } catch (err) {
      setErrorMessage('Could not find a valid QR code in this image. Please upload a clear photo.');
      setProcessing(false);
    }
  };

  return (
    <div className="py-8 max-w-xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/student/dashboard"
          className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Dashboard
        </Link>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
          Equipment QR Flow
        </span>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xl shadow-slate-100 p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto shadow-sm">
            <QrCode className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Scan Equipment QR Code
          </h1>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Scan the QR sticker on any lab desktop, projector, or air conditioner to immediately open a pre-filled complaint form.
          </p>
        </div>

        {/* Tab Selection: Camera vs File Upload */}
        <div className="flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('camera');
              setErrorMessage('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center ${
              activeTab === 'camera'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5 mr-1.5" />
            Live Camera Scanner
          </button>
          <button
            type="button"
            onClick={() => {
              stopCameraScanner();
              setActiveTab('file');
              setErrorMessage('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all flex items-center justify-center ${
              activeTab === 'file'
                ? 'bg-white text-indigo-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5 mr-1.5" />
            Upload QR Image (Demo)
          </button>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-start space-x-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Tab 1: Camera Scanner */}
        {activeTab === 'camera' && (
          <div className="space-y-4">
            <div
              id="qr-reader"
              className="w-full aspect-square max-w-[320px] mx-auto rounded-2xl overflow-hidden bg-slate-950 border-2 border-indigo-500/50 flex items-center justify-center text-slate-400 relative"
            >
              {!scanning && (
                <div className="text-center p-6 space-y-3">
                  <Camera className="w-10 h-10 mx-auto text-slate-500" />
                  <p className="text-xs text-slate-400">
                    Camera preview will appear here. Point at the equipment QR label.
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-center space-x-3">
              {!scanning ? (
                <button
                  type="button"
                  onClick={startCameraScanner}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-md shadow-indigo-200 transition-colors flex items-center"
                >
                  <Camera className="w-4 h-4 mr-1.5" />
                  Start Camera Scanner
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCameraScanner}
                  className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs transition-colors flex items-center"
                >
                  Stop Camera
                </button>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: File Upload Scanner */}
        {activeTab === 'file' && (
          <div className="space-y-4">
            <div id="file-qr-reader" className="hidden" />
            <label className="border-2 border-dashed border-indigo-200 hover:border-indigo-400 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors bg-indigo-50/20 hover:bg-indigo-50/40 text-center space-y-2 group">
              <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                <UploadCloud className="w-6 h-6" />
              </div>
              <span className="text-xs font-semibold text-slate-800">
                Click to browse or drop equipment QR image
              </span>
              <span className="text-[11px] text-slate-400">
                JPG, PNG, WEBP (Useful when testing on laptop/desktop without webcam)
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUploadScan}
                className="hidden"
              />
            </label>
          </div>
        )}

        {processing && (
          <div className="p-4 rounded-2xl bg-indigo-50 text-indigo-900 border border-indigo-200 flex items-center justify-center space-x-2 text-xs font-medium">
            <Loader2 className="w-4 h-4 text-indigo-600 animate-spin" />
            <span>Decoding QR and locating equipment records...</span>
          </div>
        )}
      </div>
    </div>
  );
}
