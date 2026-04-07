import React, { useRef, useState, useEffect } from 'react';
import type { UploadedImage } from '../types';

interface ImageUploaderProps {
  image: UploadedImage | null;
  onImageChange: (image: UploadedImage) => void;
  onClearImage: () => void;
  title: string;
}

type FilterType = 'none' | 'grayscale' | 'sepia' | 'invert';

const fileToDataUrl = (file: File): Promise<UploadedImage> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64Data = result.split(',')[1];
      resolve({ data: base64Data, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};

const ImageUploader: React.FC<ImageUploaderProps> = ({ image, onImageChange, onClearImage, title }) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [filter, setFilter] = useState<FilterType>('none');
  const [showCamera, setShowCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  useEffect(() => {
    let mediaStream: MediaStream | null = null;

    const enableCamera = async () => {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode } });
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
            setCameraError(null); // Clear previous errors on success
          }
        } catch (err) {
            console.error("Error accessing camera: ", err);
            if (err instanceof Error && (err.name === 'NotFoundError' || err.name === 'OverconstrainedError')) {
                if (facingMode === 'environment') {
                    setCameraError("Rear camera not available. Switching to front camera.");
                    setFacingMode('user'); // Fallback to the front camera
                } else {
                    setCameraError("No available cameras found. Please check your device and browser settings.");
                    setShowCamera(false);
                }
            } else if (err instanceof Error && err.name === 'NotAllowedError') {
                setCameraError("Camera access denied. Please allow camera permissions in your browser settings.");
                setShowCamera(false);
            } else {
                setCameraError("Could not access camera. An unexpected error occurred.");
                setShowCamera(false);
            }
        }
      } else {
        setCameraError("Camera functionality is not supported on this browser.");
        setShowCamera(false);
      }
    };

    if (showCamera) {
      enableCamera();
    }

    return () => {
      if (mediaStream) {
        mediaStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [showCamera, facingMode]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      try {
        const imageData = await fileToDataUrl(file);
        onImageChange(imageData);
      } catch (error) {
        console.error("Error reading file:", error);
      }
    }
  };

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const imageData = await fileToDataUrl(file);
        onImageChange(imageData);
      } catch (error) {
        console.error("Error reading dropped file:", error);
      }
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        // Flip the image horizontally for a mirror effect, only for front camera.
        if (facingMode === 'user') {
          context.translate(canvas.width, 0);
          context.scale(-1, 1);
        }
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        const base64Data = dataUrl.split(',')[1];
        onImageChange({ data: base64Data, mimeType: 'image/jpeg' });
      }
      setShowCamera(false);
    }
  };

  const handleToggleCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  };

  const handleClearImage = () => {
    setFilter('none');
    onClearImage();
  };

  const filters: { name: FilterType, label: string }[] = [
    { name: 'none', label: 'None' },
    { name: 'grayscale', label: 'Grayscale' },
    { name: 'sepia', label: 'Sepia' },
    { name: 'invert', label: 'Invert' },
  ];

  const filterClasses: Record<FilterType, string> = {
    none: '',
    grayscale: 'grayscale',
    sepia: 'sepia',
    invert: 'invert',
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-slate-300">{title}</h2>
      <div className="w-full h-80 bg-slate-800 rounded-lg border-2 border-dashed border-slate-600 flex flex-col items-center justify-center overflow-hidden relative group">
        <input
          type="file"
          accept="image/*"
          ref={inputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <canvas ref={canvasRef} className="hidden" />

        {image ? (
          <>
            <img
              src={`data:${image.mimeType};base64,${image.data}`}
              alt={title}
              className={`w-full h-full object-contain transition-all duration-300 ${filterClasses[filter]}`}
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                onClick={handleClearImage}
                className="p-2 bg-slate-900 bg-opacity-70 rounded-full hover:bg-opacity-90 transition-all opacity-0 group-hover:opacity-100"
                aria-label="Clear image"
              >
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
              </button>
            </div>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-full px-4 flex justify-center gap-2 bg-slate-900 bg-opacity-70 py-2 transition-all opacity-0 group-hover:opacity-100">
              {filters.map(f => (
                <button
                  key={f.name}
                  onClick={() => setFilter(f.name)}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${filter === f.name ? 'bg-cyan-500 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </>
        ) : showCamera ? (
          <div className="w-full h-full flex flex-col items-center justify-center bg-black">
            <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-cover ${facingMode === 'user' ? 'transform -scale-x-100' : ''}`}></video>
            {cameraError && showCamera && (
              <div className="absolute top-4 bg-red-900/80 text-white text-sm px-3 py-1 rounded-lg animate-pulse">
                {cameraError}
              </div>
            )}
            <div className="absolute bottom-4 w-full px-8 flex justify-between items-center">
              <button onClick={() => setShowCamera(false)} className="px-5 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-white font-bold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75">Cancel</button>
              <button onClick={handleCapture} className="w-16 h-16 rounded-full bg-cyan-500 hover:bg-cyan-600 border-4 border-slate-900 shadow-lg transition-transform active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-cyan-400" aria-label="Capture image"></button>
              <button onClick={handleToggleCamera} className="p-3 bg-slate-800/80 hover:bg-slate-700/80 text-white font-bold rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-opacity-75" aria-label="Switch camera">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        ) : (
          <div
            className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
          >
            <div className="flex items-center gap-4">
              <button onClick={() => inputRef.current?.click()} className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M5.5 13a3.5 3.5 0 01-.369-6.98 4 4 0 117.753-1.977A4.5 4.5 0 1113.5 13H11V9.414l-1.293 1.293a1 1 0 01-1.414-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L13 9.414V13H5.5z" />
                  <path d="M9 13h2v5a1 1 0 11-2 0v-5z" />
                </svg>
                Upload File
              </button>
              <span className="text-slate-500">or</span>
              <button onClick={() => setShowCamera(true)} className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors cursor-pointer">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M2 6a2 2 0 012-2h1.586a1 1 0 01.707.293l1.414 1.414a1 1 0 00.707.293h3.172a1 1 0 00.707-.293l1.414-1.414A1 1 0 0114.414 4H16a2 2 0 012 2v1.5a.5.5 0 001 0V6a3 3 0 00-3-3h-1.586a2 2 0 00-1.414.586L10.293 5H9.707L8.293 3.586A2 2 0 006.879 3H4a3 3 0 00-3 3v1.5a.5.5 0 001 0V6z" />
                  <path d="M2 7v7a2 2 0 002 2h12a2 2 0 002-2V7H2zm14-1a1 1 0 00-1-1H5a1 1 0 00-1 1v7a1 1 0 001 1h10a1 1 0 001-1V6zM8 10a2 2 0 114 0 2 2 0 01-4 0z" />
                </svg>
                Use Camera
              </button>
            </div>
            <p className="mt-4 text-sm text-slate-500">You can also drag and drop an image here</p>
            {cameraError && (
              <p className="mt-2 text-sm text-red-400">{cameraError}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;