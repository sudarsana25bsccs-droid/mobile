import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  QrCode,
  ScanBarcode,
  Sparkles,
  Upload,
  X,
} from 'lucide-react';
import { COVER_GRADIENTS, GENRE_STYLES } from '../data/mockData';
import type { Genre, LibraryCatalogBook } from '../types';
import { BookCover } from './BookCover';

interface BarcodeDetectorResult {
  rawValue: string;
  format: string;
}

interface BarcodeDetectorLike {
  detect: (
    source: HTMLVideoElement | ImageBitmap
  ) => Promise<BarcodeDetectorResult[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
}

interface ScannerModalProps {
  catalog: LibraryCatalogBook[];
  onClose: () => void;
  onBorrowCatalogBook: (
    book: LibraryCatalogBook,
    initialMinutes: number,
    initialPages: number
  ) => void;
  onBorrowCustomBook: (payload: {
    title: string;
    author: string;
    genre: Genre;
    totalPages: number;
    scannedCode: string;
    initialMinutes: number;
    initialPages: number;
  }) => void;
}

const SAMPLE_SCANS = [
  { label: 'QR: Wings of Fire', code: 'RQ-LIB-002' },
  { label: 'ISBN: The Westing Game', code: '9780142401200' },
  { label: 'QR: Wonder', code: 'RQ-LIB-007' },
];

export function ScannerModal({
  catalog,
  onClose,
  onBorrowCatalogBook,
  onBorrowCustomBook,
}: ScannerModalProps) {
  const [scanTab, setScanTab] = useState<'camera' | 'manual'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');

  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [matchedBook, setMatchedBook] = useState<LibraryCatalogBook | null>(
    null
  );

  // Quick-log fields when borrowing
  const [initialMinutes, setInitialMinutes] = useState(15);
  const [initialPages, setInitialPages] = useState(12);

  // Custom book fallback if scanned ISBN isn't in catalog
  const [customTitle, setCustomTitle] = useState('');
  const [customAuthor, setCustomAuthor] = useState('');
  const [customGenre, setCustomGenre] = useState<Genre>('Adventure');
  const [customTotalPages, setCustomTotalPages] = useState(200);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  function stopCamera() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  function processScannedValue(raw: string) {
    const cleaned = raw.trim();
    if (!cleaned) return;
    const normalized = cleaned.replace(/[-\s]/g, '').toLowerCase();

    const found =
      catalog.find(
        (b) =>
          b.qrCode?.toLowerCase() === cleaned.toLowerCase() ||
          b.isbn?.replace(/[-\s]/g, '').toLowerCase() === normalized ||
          b.id.toLowerCase() === cleaned.toLowerCase()
      ) ?? null;

    stopCamera();
    setScannedCode(cleaned);
    setMatchedBook(found);
  }

  async function startCameraScan() {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera access is not available in this browser. Use Upload Image or Enter Code below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);

      const DetectorCtor = (
        window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
      ).BarcodeDetector;

      if (!DetectorCtor) {
        setCameraError(
          'Live barcode detection is not supported in this browser. You can still upload a QR/barcode image or enter the code manually.'
        );
        return;
      }

      const detector = new DetectorCtor({
        formats: [
          'qr_code',
          'ean_13',
          'ean_8',
          'upc_a',
          'upc_e',
          'code_128',
          'code_39',
        ],
      });

      const tick = async () => {
        if (!videoRef.current || !streamRef.current) return;
        try {
          const results = await detector.detect(videoRef.current);
          if (results.length > 0 && results[0].rawValue) {
            processScannedValue(results[0].rawValue);
            return;
          }
        } catch {
          // Continue scanning frames
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setCameraError(
        'Could not access camera (permission denied or no camera detected). Try uploading a barcode image or using Quick Scan below.'
      );
    }
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError(null);

    const DetectorCtor = (
      window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
    ).BarcodeDetector;

    if (!DetectorCtor) {
      setCameraError(
        'Image barcode decoding requires a Chromium-based browser with BarcodeDetector. Please enter the ISBN or QR code manually.'
      );
      return;
    }

    try {
      const bitmap = await createImageBitmap(file);
      const detector = new DetectorCtor({
        formats: [
          'qr_code',
          'ean_13',
          'ean_8',
          'upc_a',
          'upc_e',
          'code_128',
        ],
      });
      const results = await detector.detect(bitmap);
      if (results.length > 0 && results[0].rawValue) {
        processScannedValue(results[0].rawValue);
      } else {
        setCameraError(
          'No QR code or barcode detected in that image. Try another photo or enter the code manually.'
        );
      }
    } catch {
      setCameraError('Could not read the selected image.');
    }
  }

  function handleResetScan() {
    setScannedCode(null);
    setMatchedBook(null);
    setCameraError(null);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="animate-pop w-full max-w-lg rounded-3xl bg-white border border-amber-100 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-sky-500 via-indigo-600 to-purple-600 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="font-display text-lg font-bold leading-tight">
                QR &amp; Barcode Book Scanner
              </h2>
              <p className="text-[11px] text-sky-100">
                Scan a library sticker or ISBN barcode to borrow &amp; log
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {!scannedCode ? (
            <>
              {/* Mode Switcher */}
              <div className="flex gap-2 bg-amber-50 p-1 rounded-2xl border border-amber-100">
                <button
                  type="button"
                  onClick={() => setScanTab('camera')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    scanTab === 'camera'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  Camera &amp; Image Scan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopCamera();
                    setScanTab('manual');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    scanTab === 'manual'
                      ? 'bg-white text-indigo-600 shadow-xs'
                      : 'text-slate-600'
                  }`}
                >
                  <ScanBarcode className="w-3.5 h-3.5" />
                  Enter ISBN / QR Code
                </button>
              </div>

              {cameraError && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">
                  {cameraError}
                </div>
              )}

              {scanTab === 'camera' ? (
                <div className="space-y-3">
                  <div className="relative rounded-2xl bg-slate-900 aspect-video overflow-hidden flex items-center justify-center border-2 border-indigo-200">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className={`w-full h-full object-cover ${
                        cameraActive ? 'block' : 'hidden'
                      }`}
                    />
                    {cameraActive ? (
                      <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                        <div className="w-52 h-36 rounded-2xl border-2 border-amber-300 shadow-[0_0_0_9999px_rgba(15,23,42,0.35)]" />
                      </div>
                    ) : (
                      <div className="text-center p-6 space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-white/10 text-sky-300 flex items-center justify-center mx-auto">
                          <ScanBarcode className="w-6 h-6" />
                        </div>
                        <p className="text-xs text-slate-300 max-w-xs">
                          Point your camera at a book&apos;s back ISBN barcode
                          or ReadQuest library QR sticker.
                        </p>
                        <button
                          type="button"
                          onClick={startCameraScan}
                          className="px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold cursor-pointer"
                        >
                          Start Camera Scanner
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    {cameraActive && (
                      <button
                        type="button"
                        onClick={stopCamera}
                        className="px-3.5 py-2 rounded-xl bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer"
                      >
                        Stop Camera
                      </button>
                    )}
                    <label className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Upload QR / Barcode Image
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    processScannedValue(manualCode);
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">
                      ISBN Barcode or Library QR Code
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={manualCode}
                        onChange={(e) => setManualCode(e.target.value)}
                        placeholder="e.g. RQ-LIB-002 or 9780545349185"
                        className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-400"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold cursor-pointer"
                      >
                        Look Up
                      </button>
                    </div>
                  </div>
                </form>
              )}

              {/* Quick Demo Scans */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Quick Test Library Scans
                </div>
                <div className="flex flex-wrap gap-2">
                  {SAMPLE_SCANS.map((sample) => (
                    <button
                      key={sample.code}
                      type="button"
                      onClick={() => processScannedValue(sample.code)}
                      className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold cursor-pointer transition-colors"
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          ) : matchedBook ? (
            /* Matched Book from Library Catalog */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-extrabold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Library Book Matched ({scannedCode})
                </span>
                <button
                  type="button"
                  onClick={handleResetScan}
                  className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Scan Another
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-100 flex gap-4 items-center">
                <BookCover
                  title={matchedBook.title}
                  emoji={matchedBook.coverEmoji}
                  gradient={matchedBook.coverGradient}
                  size="md"
                />
                <div className="min-w-0 flex-1">
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${GENRE_STYLES[matchedBook.genre].bg} ${GENRE_STYLES[matchedBook.genre].text} ${GENRE_STYLES[matchedBook.genre].border}`}
                  >
                    {matchedBook.genre}
                  </span>
                  <h3 className="font-display text-lg font-bold text-slate-800 mt-1">
                    {matchedBook.title}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {matchedBook.author} • {matchedBook.totalPages} pages
                  </p>
                  {matchedBook.isbn && (
                    <p className="text-[11px] font-semibold text-slate-400 mt-1">
                      ISBN: {matchedBook.isbn}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Initial Minutes (optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={initialMinutes}
                    onChange={(e) => setInitialMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Pages Read Today
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={matchedBook.totalPages}
                    value={initialPages}
                    onChange={(e) => setInitialPages(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm font-bold"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onBorrowCatalogBook(
                    matchedBook,
                    initialMinutes,
                    initialPages
                  )
                }
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 text-white text-sm font-bold shadow-md hover:opacity-95 cursor-pointer"
              >
                Borrow &amp; Log Book (+
                {initialPages + initialMinutes * 2} XP)
              </button>
            </div>
          ) : (
            /* Unrecognized ISBN / Barcode -> Quick Add */
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!customTitle.trim()) return;
                onBorrowCustomBook({
                  title: customTitle.trim(),
                  author: customAuthor.trim() || 'Library Author',
                  genre: customGenre,
                  totalPages: Math.max(10, customTotalPages),
                  scannedCode,
                  initialMinutes,
                  initialPages,
                });
              }}
              className="space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-bold">
                  Scanned Code: {scannedCode}
                </span>
                <button
                  type="button"
                  onClick={handleResetScan}
                  className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
                >
                  Scan Another
                </button>
              </div>
              <p className="text-xs text-slate-500">
                This barcode isn&apos;t in the local catalog yet—enter the book
                details to borrow and log it!
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Book Title *"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
                <input
                  type="text"
                  value={customAuthor}
                  onChange={(e) => setCustomAuthor(e.target.value)}
                  placeholder="Author"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={customGenre}
                  onChange={(e) => setCustomGenre(e.target.value as Genre)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                >
                  {(Object.keys(GENRE_STYLES) as Genre[]).map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={10}
                  value={customTotalPages}
                  onChange={(e) => setCustomTotalPages(Number(e.target.value))}
                  placeholder="Total pages"
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-pink-500 text-white text-sm font-bold shadow-md cursor-pointer"
              >
                Add &amp; Log Borrowed Book
              </button>
              <div className="hidden">{COVER_GRADIENTS[0].value}</div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
