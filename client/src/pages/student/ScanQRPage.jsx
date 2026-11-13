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

const createProcessedImage = (file, mode) =>
  new Promise((resolve, reject) => {
    const image = new Image();
    const sourceUrl = URL.createObjectURL(file);
    image.onload = () => {
      const sourceWidth = image.naturalWidth;
      const sourceHeight = image.naturalHeight;
      const crop = mode === 'crop'
        ? {
          x: Math.round(sourceWidth * 0.12),
          y: Math.round(sourceHeight * 0.12),
          width: Math.round(sourceWidth * 0.76),
          height: Math.round(sourceHeight * 0.76),
        }
        : { x: 0, y: 0, width: sourceWidth, height: sourceHeight };
      const maxDimension = mode === 'resize' ? 1400 : Math.max(crop.width, crop.height);
      const scale = Math.min(1, maxDimension / Math.max(crop.width, crop.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(crop.width * scale));
      canvas.height = Math.max(1, Math.round(crop.height * scale));
      const context = canvas.getContext('2d');
      if (!context) {
        URL.revokeObjectURL(sourceUrl);
        reject(new Error('Unable to prepare image for QR decoding'));
        return;
      }
      context.drawImage(
        image,
        crop.x,
        crop.y,
        crop.width,
        crop.height,
        0,
        0,
        canvas.width,
        canvas.height,
      );
      canvas.toBlob((blob) => {
        URL.revokeObjectURL(sourceUrl);
        if (!blob) {
          reject(new Error('Unable to prepare image for QR decoding'));
          return;
        }
        resolve(new File([blob], `qr-${mode}.png`, { type: 'image/png' }));
      }, 'image/png');
    };
    image.onerror = () => {
      URL.revokeObjectURL(sourceUrl);
      reject(new Error('Unable to load QR image'));
    };
    image.src = sourceUrl;
  });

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

  const handleDecodedText = async (decodedText) => {
    if (processing) return;
    setProcessing(true);
    setErrorMessage('');

    try {
      const payload = decodedText.trim();
      const lookupKeys = [];
      const addLookupKey = (key) => {
        if (key && !lookupKeys.includes(key)) lookupKeys.push(key);
      };

      try {
        const url = new URL(payload);
        addLookupKey(url.searchParams.get('equipmentId'));
        addLookupKey(url.searchParams.get('serialNo'));
      } catch (urlError) {
        // The QR may contain a plain serial number or JSON.
      }

      try {
        const parsed = JSON.parse(payload);
        addLookupKey(parsed.equipmentId || parsed.id || parsed._id);
        addLookupKey(parsed.serialNo || parsed.serialNumber);
      } catch (jsonError) {
        // Continue with the plain decoded value.
      }

      addLookupKey(payload);

      let eqData = null;
      for (const lookupKey of lookupKeys) {
        try {
          const response = await getEquipmentById(lookupKey);
          eqData = response.data.equipment;
          break;
        } catch (idError) {
          try {
            const response = await getEquipmentBySerial(lookupKey);
            eqData = response.data.equipment;
            break;
          } catch (serialError) {
            // Try the next supported identifier format.
          }
        }
      }

      if (eqData) {
        toast.success('Equipment identified successfully');
        if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
          await html5QrCodeRef.current.stop();
        }
        const queryParams = new URLSearchParams({ equipmentId: eqData._id });
        navigate(`/student/new-complaint?${queryParams.toString()}`);
      } else {
        setErrorMessage('This equipment is not registered in CampusPulse.');
      }
    } catch (err) {
      setErrorMessage('Unable to process this QR code. Please try again.');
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
    const decoder = new Html5Qrcode('file-qr-reader');
    try {
      const imageAttempts = [file];
      for (const mode of ['resize', 'crop']) {
        try {
          imageAttempts.push(await createProcessedImage(file, mode));
        } catch (preprocessError) {
          // Keep the original image attempt available even if preprocessing fails.
        }
      }

      let decodedText = null;
      for (const imageAttempt of imageAttempts) {
        try {
          decodedText = await decoder.scanFile(imageAttempt, true);
          if (decodedText) break;
        } catch (decodeError) {
          // Try the next image representation before reporting failure.
        }
      }

      if (!decodedText) {
        setErrorMessage('No valid equipment QR code found. Please upload the original QR image.');
        return;
      }
      await handleDecodedText(decodedText);
    } finally {
      e.target.value = '';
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
