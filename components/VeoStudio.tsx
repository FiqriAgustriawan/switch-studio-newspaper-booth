import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Upload, Camera, CameraOff, Loader2, RefreshCw, Printer, Settings, Check, ChevronRight, Download, ImagePlus, Trash2, Maximize2, Minimize2, Folder } from 'lucide-react';
import { Button } from './Button';
import { generateNewspaperContent, checkApiKey, promptSelectApiKey, getKeySnippet } from '../services/geminiService';
import { VeoState, NewspaperData, NewspaperTemplate, TemplateId } from '../types';
import html2canvas from 'html2canvas';

const TEMPLATES: NewspaperTemplate[] = [
  {
    id: 'bandung',
    name: 'Braga News',
    description: 'Classic. 1920s.',
    headerTitle: 'BANDUNG',
    tone: 'Colonial, 1920s, Dutch-Indo, "Parijs van Java". Formal but lively.',
    logoIcon: <img src="/assets/gedung-sate.png" className="w-full h-full object-contain" alt="Gedung Sate" />
  },
  {
    id: 'celebes',
    name: 'Celebes News',
    description: 'Port City. 1950s.',
    headerTitle: 'THE CELEBES',
    tone: 'Maritime, trading, bold, 1950s. Detailed and descriptive.',
    logoIcon: <img src="/assets/pinisi.png" className="w-full h-full object-contain" alt="Pinisi" />
  },
  {
    id: 'british',
    name: 'British News',
    description: 'Royal. 1890s.',
    headerTitle: 'THE LONDON TIMES',
    tone: 'Victorian, formal, very detailed, aristocratic.',
    logoIcon: <img src="/assets/british-coat.png" className="w-full h-full object-contain" alt="Royal Coat" />
  }
];

export const NewspaperBooth: React.FC = () => {
  // Capture State
  const [mainImage, setMainImage] = useState<string | null>(null);
  const [secondImage, setSecondImage] = useState<string | null>(null);
  const [captureStep, setCaptureStep] = useState<1 | 2>(1);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showCaptureAnimation, setShowCaptureAnimation] = useState(false);
  const [lastCapturedImage, setLastCapturedImage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);


  // App State
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('bandung');
  const [keySnippet, setKeySnippet] = useState<string>('');
  const [state, setState] = useState<VeoState>({
    isLoading: false,
    progress: '',
    result: null,
    error: null,
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const videoRefFullscreen = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setKeySnippet(getKeySnippet());
  }, [state]);

  useEffect(() => {
    const initCamera = async () => {
      if (isCameraOpen && videoRef.current) {
        try {
          if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
          const stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 } }
          });
          streamRef.current = stream;
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        } catch (err: any) {
          console.error("Camera error:", err);
          setState(prev => ({ ...prev, error: "Camera access denied." }));
          setIsCameraOpen(false);
        }
      }
    };

    if (isCameraOpen) {
      initCamera();
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
    }
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
    };
  }, [isCameraOpen]);

  // Sync stream to fullscreen video when active
  useEffect(() => {
    if (isFullscreen && videoRefFullscreen.current && streamRef.current) {
      videoRefFullscreen.current.srcObject = streamRef.current;
      videoRefFullscreen.current.play().catch(console.error);
    }
  }, [isFullscreen]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg', 0.9);
        const base64 = dataUrl.split(',')[1];

        // Trigger Animation
        setLastCapturedImage(base64);
        setShowCaptureAnimation(true);

        // Wait for animation to finish before processing state
        setTimeout(() => {
          if (captureStep === 1) {
            setMainImage(base64);
            setCaptureStep(2);
          } else {
            setSecondImage(base64);
            setIsCameraOpen(false);
            setIsFullscreen(false);
          }
          setShowCaptureAnimation(false);
        }, 800);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        if (captureStep === 1) {
          setMainImage(base64);
          setCaptureStep(2);
        } else {
          setSecondImage(base64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = async () => {
    if (!printRef.current) return;
    try {
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#fdfbf7',
        allowTaint: true,
        width: printRef.current.offsetWidth,
        height: printRef.current.offsetHeight,
        windowWidth: document.documentElement.offsetWidth,
        windowHeight: document.documentElement.offsetHeight,
      });
      const link = document.createElement('a');
      link.download = `Newspaper_${selectedTemplate}_${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error("Download failed", err);
    }
  };

  const handleChangeKey = async () => {
    await promptSelectApiKey();
    setKeySnippet(getKeySnippet());
  };

  const handleGenerate = async () => {
    if (!mainImage || !secondImage) return;

    setState({ isLoading: true, progress: 'Analyzing Photos...', result: null, error: null });

    try {
      if (!await checkApiKey()) await promptSelectApiKey();
      setKeySnippet(getKeySnippet());

      setState(prev => ({ ...prev, progress: 'Writing Articles...' }));
      const template = TEMPLATES.find(t => t.id === selectedTemplate) || TEMPLATES[0];
      const data = await generateNewspaperContent(mainImage, secondImage, template.tone);

      setState({ isLoading: false, progress: 'Done', result: data, error: null });

    } catch (err: any) {
      let msg = err.message || "Generation failed";
      if (msg.includes('403')) msg = "Valid Billing API Key Required.";
      setState({ isLoading: false, progress: '', result: null, error: msg });
    }
  };

  const reset = () => {
    setMainImage(null);
    setSecondImage(null);
    setCaptureStep(1);
    setState(prev => ({ ...prev, result: null, error: null }));
  };

  const currentTemplate = TEMPLATES.find(t => t.id === selectedTemplate) || TEMPLATES[0];
  const canSelectKey = typeof window !== 'undefined' && (window as any).aistudio;
  const hasBothImages = mainImage && secondImage;

  // --- LAYOUT RENDERING ---
  const renderContent = () => { // FIXED
    if (!state.result) return null;

    // BANDUNG LAYOUT
    // BANDUNG LAYOUT (Optimized - Dense)
    if (selectedTemplate === 'bandung') {
      return (
        <div className="flex flex-col h-full font-serif text-black overflow-hidden bg-[#fdfbf7]">
          {/* Header Area - Compact */}
          <div className="border-b-[3px] border-black pb-2 mb-2 text-center relative">
            <div className="absolute top-0 left-0 text-[10px] font-bold uppercase tracking-widest">{state.result.date}</div>
            <div className="absolute top-0 right-0 text-[10px] font-bold uppercase tracking-widest">{state.result.volume}</div>

            <h1 className="text-7xl md:text-8xl font-black tracking-tight leading-none mt-4 mb-2">{currentTemplate.headerTitle}</h1>

            <div className="border-t border-black pt-1 flex justify-center gap-8 text-[9px] font-bold uppercase tracking-[0.2em]">
              <span>{state.result.location}</span>
              <span>•</span>
              <span>City Edition</span>
              <span>•</span>
              <span>Price: 5 Cents</span>
            </div>
          </div>

          {/* Main Headline - Huge & Bold */}
          <div className="text-center mb-3">
            <h2 className="text-4xl md:text-5xl font-black uppercase leading-[0.9] tracking-tighter">{state.result.headline}</h2>
            <p className="text-lg italic font-serif mt-1 text-gray-700">{state.result.subheadline}</p>
          </div>

          {/* Content Grid - Dense */}
          <div className="grid grid-cols-12 gap-4 flex-1 h-full">

            {/* Left Col: Main Image & Caption */}
            <div className="col-span-12 md:col-span-7 flex flex-col">
              <div className="border-2 border-black p-1 bg-white shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] mb-2 aspect-[4/3]">
                <img src={`data:image/jpeg;base64,${mainImage}`} className="w-full h-full object-cover grayscale contrast-125 sepia-[.15]" />
              </div>
              <p className="text-[10px] font-bold uppercase border-b border-black pb-1 mb-1">{state.result.mainCaption}</p>

              {/* Start of article text if space allows, or keep it clean */}
              <div className="text-xs text-justify leading-snug font-medium column-count-2 gap-4 flex-1 border-t border-black pt-2">
                <span className="float-left text-4xl font-black mr-2 -mt-2">{state.result.article.charAt(0)}</span>
                {state.result.article.substring(1)}
              </div>
            </div>

            {/* Right Col: Second Image & More Text */}
            <div className="col-span-12 md:col-span-5 flex flex-col h-full border-l border-black pl-4">
              <div className="flex flex-col gap-2 mb-4">
                <div className="border border-black p-1 bg-white transform rotate-1 shadow-md">
                  <img src={`data:image/jpeg;base64,${secondImage}`} className="w-full h-32 object-cover grayscale" />
                </div>
                <p className="text-[9px] italic text-center leading-tight">{state.result.secondCaption}</p>
              </div>

              <div className="flex-1 bg-gray-100 p-3 border border-gray-300 text-[10px] text-justify leading-tight">
                <h4 className="font-bold text-xs uppercase mb-2 border-b border-gray-400 pb-1 text-center">Late Breaking News</h4>
                <p>
                  {state.result.article.split(' ').slice(20).join(' ')}... continue reading on page 2.
                  Reported strictly for the {currentTemplate.headerTitle}.
                </p>
              </div>

              <div className="mt-auto pt-4 flex justify-center opacity-70">
                <img src="/assets/gedung-sate.png" className="h-16 object-contain grayscale" />
              </div>
            </div>

          </div>
        </div>
      );
    }

    // CELEBES LAYOUT (Simplified, Cleaner)
    // MAKASSAR LAYOUT (Optimized)
    // MAKASSAR LAYOUT (Optimized)
    if (selectedTemplate === 'celebes') {
      return (
        <div className="flex flex-col h-full font-serif text-black bg-[#fffefc]">
          {/* Header */}
          <div className="flex flex-col items-center mb-4 border-b-4 border-black pb-2">
            <div className="w-full flex justify-between items-end border-b border-black mb-1 pb-1">
              <span className="text-[9px] font-bold uppercase">The Voice of the East</span>
              <span className="text-[9px] font-bold uppercase">{state.result.date}</span>
            </div>

            <h1 className="text-6xl md:text-8xl font-bold uppercase tracking-tighter leading-none mb-2">{currentTemplate.headerTitle}</h1>
            <div className="w-full flex justify-between text-[10px] font-bold uppercase mt-1 tracking-widest bg-black text-white px-2 py-1">
              <span>Ujung Pandang</span>
              <span>{state.result.volume}</span>
              <span>Daily Edition</span>
            </div>
          </div>

          {/* Headline */}
          <div className="text-center mb-4 px-4">
            <h2 className="text-3xl md:text-4xl font-black leading-none uppercase italic break-words hyphens-auto">{state.result.headline}</h2>
            <div className="w-full h-0.5 bg-black mx-auto my-2"></div>
            <p className="text-sm font-bold uppercase tracking-wide">{state.result.subheadline}</p>
          </div>

          {/* Content Grid - 3 Columns (New Layout) */}
          <div className="grid grid-cols-12 gap-4 flex-1 h-full overflow-hidden">

            {/* Left Col: Main Image (Spans 8 cols) */}
            <div className="col-span-8 flex flex-col">
              <div className="border-4 border-black bg-gray-100 p-0.5 mb-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
                <img src={`data:image/jpeg;base64,${mainImage}`} className="w-full h-64 object-cover grayscale contrast-110" />
              </div>
              <p className="text-[10px] font-bold uppercase mb-2 border-b border-black pb-1">{state.result.mainCaption}</p>

              {/* Main Text */}
              <div className="text-[11px] text-justify leading-tight column-count-2 gap-4">
                <span className="float-left text-5xl font-black mr-2 -mt-2">{state.result.article.charAt(0)}</span>
                {state.result.article}
              </div>
            </div>

            {/* Right Col: Secondary Image & Info (Spans 4 cols) */}
            <div className="col-span-4 flex flex-col border-l-2 border-black pl-3 gap-3">
              <div className="bg-black text-white text-center p-1 text-xs font-bold uppercase">Local News</div>

              <div className="flex flex-col gap-1">
                <img src={`data:image/jpeg;base64,${secondImage}`} className="w-full aspect-square object-cover grayscale border-2 border-black" />
                <p className="text-[9px] italic text-center leading-tight">{state.result.secondCaption}</p>
              </div>

              <div className="flex-1 bg-yellow-50 p-2 border border-black text-[10px] text-justify leading-tight">
                <h4 className="font-bold text-xs uppercase mb-1 text-center border-b border-gray-400 pb-1">Port Updates</h4>
                <p>
                  Market prices for spices have stabilized this week in Ujung Pandang.
                  {state.result.article.substring(20, 150)}...
                </p>
              </div>

              <div className="mt-auto flex justify-center opacity-50">
                <img src="/assets/pinisi.png" className="w-20 grayscale" />
              </div>
            </div>

          </div>
        </div >
      );
    }

    // BRITISH LAYOUT (Standardized)
    // LONDON LAYOUT (Optimized - Classic)
    if (selectedTemplate === 'british') {
      return (
        <div className="flex flex-col h-full font-serif text-black bg-white">
          {/* Header */}
          <div className="flex flex-col items-center mb-2">
            <div className="flex items-center gap-4 mb-2">
              <img src="/assets/british-coat.png" className="h-16 w-auto" />
            </div>
            <h1 className="text-6xl font-black font-newspaper-title tracking-tight mb-1">{currentTemplate.headerTitle}</h1>
            <div className="w-full border-y-[1px] border-black py-1 flex justify-between text-[9px] font-bold uppercase tracking-widest">
              <span>No. 12,405</span>
              <span>{state.result.date}</span>
              <span>Price One Penny</span>
            </div>
          </div>

          {/* Headline */}
          <div className="text-center mb-4">
            <h2 className="text-4xl font-bold uppercase leading-none border-b border-black pb-2 mb-1">{state.result.headline}</h2>
            <p className="text-sm italic text-gray-600">{state.result.subheadline}</p>
          </div>

          {/* 4-Column Dense Grid */}
          <div className="grid grid-cols-4 gap-3 flex-1 text-justify">

            {/* Col 1 */}
            <div className="col-span-1 text-[10px] leading-tight border-r border-gray-300 pr-2">
              <p><span className="font-bold uppercase">London, {state.result.date} — </span> {state.result.article.substring(0, 150)}</p>
            </div>

            {/* Col 2 & 3 (Image Span) */}
            <div className="col-span-2 flex flex-col gap-2">
              <div className="border border-black p-0.5">
                <img src={`data:image/jpeg;base64,${mainImage}`} className="w-full h-48 object-cover grayscale brightness-110" />
              </div>
              <p className="text-[9px] text-center font-bold uppercase caption-bottom">{state.result.mainCaption}</p>
              <div className="text-[10px] leading-tight column-count-2 gap-2 mt-2">
                {state.result.article.substring(150)}
              </div>
            </div>

            {/* Col 4 */}
            <div className="col-span-1 border-l border-gray-300 pl-2 flex flex-col">
              <div className="mb-4">
                <h5 className="font-bold text-[9px] uppercase border-b border-black mb-1">Photographic Evidence</h5>
                <img src={`data:image/jpeg;base64,${secondImage}`} className="w-full h-24 object-cover grayscale border border-black mb-1" />
                <p className="text-[8px] italic leading-tight">{state.result.secondCaption}</p>
              </div>
              <div className="flex-1 bg-[#f4f4f4] p-2">
                <h5 className="font-bold text-[9px] uppercase text-center mb-2">Notice</h5>
                <p className="text-[8px] leading-tight">
                  All citizens are advised to observe the new regulations regarding public gatherings.
                  God Save The King.
                </p>
              </div>
            </div>

          </div>
        </div>
      );
    }

  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {/* Header Controls */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 border-b border-black pb-4 gap-4">
        <div className="flex items-center gap-2">
          <div className="bg-black text-white px-3 py-1 font-bold text-xs uppercase tracking-widest">
            Photo Booth
          </div>
          <span className="font-mono text-xs text-gray-500 hidden sm:inline">DUAL-LENS EDITION</span>
        </div>

        <div className="flex gap-2">
          {canSelectKey && (
            <button
              onClick={handleChangeKey}
              className="text-[10px] font-bold uppercase bg-gray-100 px-3 py-1.5 rounded flex items-center gap-1 hover:bg-black hover:text-white transition-colors"
            >
              <Settings className="w-3 h-3" />
              Key: {keySnippet}
            </button>
          )}
          {state.result && (
            <button
              onClick={handleDownload}
              className="text-[10px] font-bold uppercase bg-[#00e5ff] px-3 py-1.5 rounded flex items-center gap-1 border border-black hover:bg-white transition-colors"
            >
              <Download className="w-3 h-3" />
              Save Image
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* LEFT: Controls & Input */}
        <div className="lg:col-span-4 space-y-6">

          {/* Template Selector */}
          <div className="bg-white border-2 border-black p-4 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)]">
            <h3 className="font-bold text-sm uppercase mb-3 flex items-center gap-2">
              <Printer className="w-4 h-4" /> Select Newspaper
            </h3>
            <div className="space-y-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedTemplate(t.id)}
                  className={`w-full text-left p-3 border-2 transition-all flex items-center justify-between ${selectedTemplate === t.id ? 'border-black bg-black text-white' : 'border-gray-200 hover:border-gray-400'}`}
                >
                  <div>
                    <div className="font-bold text-sm leading-none">{t.name}</div>
                    <div className={`text-[10px] mt-1 ${selectedTemplate === t.id ? 'text-gray-400' : 'text-gray-500'}`}>{t.description}</div>
                  </div>
                  {selectedTemplate === t.id && <Check className="w-4 h-4 text-[#00e5ff]" />}
                </button>
              ))}
            </div>
          </div>

          {/* Input Area */}
          <div className="bg-white">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-sm uppercase px-1">
                {hasBothImages ? 'Ready to Print' : `Capture Photo ${captureStep}/2`}
              </h3>
              {hasBothImages && !state.result && (
                <button onClick={reset} className="text-xs text-red-500 hover:underline flex items-center gap-1">
                  <Trash2 className="w-3 h-3" /> Retake
                </button>
              )}
            </div>

            {!hasBothImages ? (
              <div className="bg-gray-100 border-2 border-black h-[400px] relative flex flex-col items-center justify-center overflow-hidden rounded-lg">
                {isCameraOpen ? (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="absolute inset-0 w-full h-full object-cover transform scale-x-[-1]"
                    />
                    <div className="absolute top-4 left-4 bg-black text-white px-2 py-1 text-xs font-bold rounded">
                      {captureStep === 1 ? 'STEP 1: MAIN PHOTO' : 'STEP 2: SECOND PHOTO'}
                    </div>
                    <div className="absolute bottom-6 z-10 flex gap-4 items-center">
                      <button
                        onClick={() => setIsFullscreen(true)}
                        className="w-10 h-10 bg-white/20 backdrop-blur-sm border border-white/50 rounded-full text-white flex items-center justify-center hover:bg-white/40 transition-colors mr-2"
                      >
                        <Maximize2 className="w-5 h-5" />
                      </button>

                      <button
                        onClick={capturePhoto}
                        className="w-16 h-16 bg-white border-4 border-black rounded-full hover:scale-105 transition-transform flex items-center justify-center shadow-lg"
                      >
                        <div className="w-12 h-12 bg-black rounded-full"></div>
                      </button>
                      <button
                        onClick={() => setIsCameraOpen(false)}
                        className="w-12 h-12 bg-red-500 border-2 border-black rounded-full text-white flex items-center justify-center shadow-lg"
                      >
                        <CameraOff className="w-6 h-6" />
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="space-y-4 text-center p-6 w-full">
                    <p className="font-newspaper-serif italic text-gray-500">
                      {captureStep === 1 ? 'Take the cover photo.' : 'Now take a detail/secondary shot.'}
                    </p>
                    <div className="flex flex-col gap-3 w-full">
                      <Button onClick={() => setIsCameraOpen(true)} icon={<Camera className="w-4 h-4" />}>
                        Open Camera
                      </Button>
                      <div className="relative w-full">
                        <Button variant="outline" className="w-full bg-white" icon={<Upload className="w-4 h-4" />}>
                          Upload File
                        </Button>
                        <input
                          type="file"
                          ref={fileInputRef}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          accept="image/*"
                          onChange={handleFileUpload}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  <div className="relative border border-black aspect-square bg-gray-100">
                    <img src={`data:image/jpeg;base64,${mainImage}`} className="w-full h-full object-cover grayscale" />
                    <div className="absolute bottom-0 left-0 bg-black text-white text-[10px] px-1">MAIN</div>
                  </div>
                  <div className="relative border border-black aspect-square bg-gray-100">
                    <img src={`data:image/jpeg;base64,${secondImage}`} className="w-full h-full object-cover grayscale" />
                    <div className="absolute bottom-0 left-0 bg-black text-white text-[10px] px-1">SECOND</div>
                  </div>
                </div>

                {!state.result && (
                  <Button
                    onClick={handleGenerate}
                    disabled={state.isLoading}
                    className="w-full text-lg py-6"
                  >
                    {state.isLoading ? (
                      <>
                        <Loader2 className="w-6 h-6 animate-spin" />
                        {state.progress}
                      </>
                    ) : (
                      <>
                        <Printer className="w-6 h-6" />
                        Print Newspaper
                      </>
                    )}
                  </Button>
                )}
              </div>
            )}

            {state.error && (
              <div className="mt-4 p-3 bg-red-50 text-red-600 text-sm border border-red-200">
                {state.error}
              </div>
            )}
          </div>

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* RIGHT: Newspaper Result */}
        <div className="lg:col-span-8 flex justify-center">
          <div
            ref={printRef}
            className={`
                bg-[#fdfbf7] text-black shadow-2xl relative transition-all duration-500 print-texture
                w-full max-w-[600px] min-h-[850px]
                ${selectedTemplate === 'british' ? 'font-serif' : ''}
                ${selectedTemplate === 'bandung' ? 'font-newspaper-serif' : ''}
                ${selectedTemplate === 'celebes' ? 'font-mono' : ''}
              `}
          >
            <div className="p-6 md:p-8 h-full flex flex-col relative z-10">

              {!state.result && !state.isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center opacity-20 pointer-events-none select-none">
                  <h1 className="text-4xl font-newspaper-title mb-4">{currentTemplate.headerTitle}</h1>
                  <p className="text-sm font-newspaper-serif">Awaiting Content...</p>
                </div>
              )}

              {state.isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-white/90 z-20 backdrop-blur-sm">
                  <div className="text-center">
                    <div className="w-16 h-16 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="font-newspaper-serif italic text-xl animate-pulse">Hot off the press...</p>
                  </div>
                </div>
              )}

              {renderContent()}

            </div>
          </div>

          {/* Reprint Button (Floating) */}
          {state.result && (
            <div className="absolute top-4 right-4 flex gap-2 lg:hidden">
              <button onClick={reset} className="bg-white p-2 border border-black shadow-lg">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Fullscreen Camera Overlay (Apple-style Slide Down) */}


      {/* Fullscreen Camera Overlay (Apple-style Slide Down) - Rendered via Portal */}
      {
        mounted && createPortal(
          <div
            className={`fixed inset-0 z-[99999] bg-black/95 backdrop-blur-xl transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] ${isFullscreen ? 'translate-y-0' : '-translate-y-full'}`}
          >


            {/* File/Folder Destination Icon (Bottom Left) */}
            <div className="absolute bottom-8 left-8 z-20">
              <div className={`w-16 h-16 bg-white/10 backdrop-blur-md rounded-2xl border border-white/20 flex items-center justify-center transition-transform duration-300 ${showCaptureAnimation ? 'scale-110 bg-white/30' : ''}`}>
                <Folder className="w-8 h-8 text-white" />
              </div>
              <div className="text-white text-[10px] text-center mt-2 font-bold uppercase tracking-widest opacity-70">Gallery</div>
            </div>


            {/* Top Bar (Fixed Position) */}
            <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-[100]">
              <button
                onClick={() => setIsFullscreen(false)}
                className="px-6 py-3 rounded-full bg-white text-black hover:scale-105 font-bold text-sm transition-all shadow-xl flex items-center gap-2"
              >
                <CameraOff className="w-4 h-4" /> Cancel
              </button>

              <div className="bg-white/20 backdrop-blur-md text-white px-8 py-3 rounded-full font-black text-lg border border-white/20 tracking-widest uppercase shadow-2xl">
                Photo {captureStep} <span className="text-white/70 text-base font-medium">/ 2</span>
              </div>

              {/* Spacer to balance the layout since Minimize is removed/hidden or we can keep it empty */}
              <div className="w-[100px]"></div>
            </div>

            {/* Flying Capture Animation */}
            {showCaptureAnimation && lastCapturedImage && (
              <div className="absolute inset-0 z-50 pointer-events-none flex items-center justify-center">
                <img
                  src={`data:image/jpeg;base64,${lastCapturedImage}`}
                  className="w-[80%] h-auto object-cover rounded-xl shadow-2xl animate-capture-fly border-4 border-white"
                />
              </div>
            )}

            {/* Styles for the animation */}
            <style dangerouslySetInnerHTML={{
              __html: `
            @keyframes capture-fly {
                0% { transform: scale(1) translate(0, 0); opacity: 1; }
                20% { transform: scale(1.1); } /* Slight zoom in first */
                100% { 
                    transform: scale(0.05) translate(-45vw, 40vh); /* Move to bottom left */
                    opacity: 0;
                }
            }
            .animate-capture-fly {
                animation: capture-fly 0.8s cubic-bezier(0.25, 1, 0.5, 1) forwards;
            }
        `}} />

            {/* Video Feed */}
            <div className="w-full h-full flex items-center justify-center p-4 md:p-10">
              <div className="relative w-full h-full max-w-5xl max-h-[85vh] rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10">
                <video
                  ref={videoRefFullscreen}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]"
                />

                {/* Controls */}
                <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-8 pb-4">
                  <button
                    onClick={capturePhoto}
                    className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
                  >
                    <div className="w-20 h-20 border-4 border-black rounded-full"></div>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      }
    </div>
  );
};