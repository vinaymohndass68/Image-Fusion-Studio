
import React, { useState, useCallback, useEffect } from 'react';
import type { UploadedImage, HistoryItem } from './types';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import PromptInput from './components/PromptInput';
import Button from './components/Button';
import Spinner from './components/Spinner';
import HistorySection from './components/HistorySection';
import { generateImageFromPromptAndImages } from './services/geminiService';

const STORAGE_KEY = 'image_fusion_history_v1';
const MAX_HISTORY = 20;

const App: React.FC = () => {
  const [image1, setImage1] = useState<UploadedImage | null>(null);
  const [image2, setImage2] = useState<UploadedImage | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize history state directly from local storage to avoid mount race conditions
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Failed to parse history from storage:", e);
      return [];
    }
  });

  // Save history to local storage when it changes
  useEffect(() => {
    try {
      if (history.length === 0) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
      }
    } catch (e) {
      console.error("Failed to save history:", e);
      // Handle quota errors by trimming history
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        setHistory(prev => prev.slice(0, Math.max(1, Math.floor(prev.length / 2))));
      }
    }
  }, [history]);

  const handleGenerate = useCallback(async () => {
    const imagesToProcess = [image1, image2].filter((img): img is UploadedImage => img !== null);
    if (imagesToProcess.length === 0 || !prompt) {
      setError("Please upload at least one image and provide a prompt.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const resultBase64 = await generateImageFromPromptAndImages(prompt, imagesToProcess);
      setGeneratedImage(resultBase64);

      // Add to history
      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        prompt: prompt,
        imageData: resultBase64,
      };

      setHistory(prev => {
        const updated = [newItem, ...prev];
        return updated.slice(0, MAX_HISTORY);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  }, [image1, image2, prompt]);

  const downloadImage = (base64: string, filename: string) => {
    const link = document.createElement('a');
    link.href = `data:image/png;base64,${base64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSaveImage = useCallback(() => {
    if (!generatedImage) return;
    downloadImage(generatedImage, 'fused-image.png');
  }, [generatedImage]);

  const handleDownloadHistoryItem = useCallback((item: HistoryItem) => {
    downloadImage(item.imageData, `fusion-${item.id.slice(0, 8)}.png`);
  }, []);

  const handleClearHistory = useCallback(() => {
    if (window.confirm("Are you sure you want to clear your local generation history?")) {
      setHistory([]);
      // Explicitly remove from localStorage immediately for extra reliability
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const handleSelectHistoryItem = useCallback((item: HistoryItem) => {
    setGeneratedImage(item.imageData);
    setPrompt(item.prompt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isGenerateDisabled = !prompt || (!image1 && !image2) || isLoading;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <Header />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10">
          <ImageUploader
            image={image1}
            onImageChange={setImage1}
            onClearImage={() => setImage1(null)}
            title="Image 1"
          />
          <ImageUploader
            image={image2}
            onImageChange={setImage2}
            onClearImage={() => setImage2(null)}
            title="Image 2"
          />
        </div>

        <div className="mt-8">
          <PromptInput
            value={prompt}
            onChange={setPrompt}
            placeholder="e.g., 'Combine these images in a pop-art style'"
            disabled={isLoading}
          />
        </div>

        <div className="mt-6">
          <Button onClick={handleGenerate} disabled={isGenerateDisabled} isLoading={isLoading}>
            {isLoading ? 'Generating...' : 'Generate Image'}
          </Button>
        </div>

        {error && (
          <div className="mt-8 text-center bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg" role="alert">
            <strong className="font-bold">Error: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="mt-12">
          <h2 className="text-3xl font-bold text-center text-slate-300">Result</h2>
          <div className="mt-4 w-full h-[500px] bg-slate-800 rounded-xl border-2 border-dashed border-slate-700 flex items-center justify-center overflow-hidden shadow-inner relative">
            {isLoading ? (
              <div className="text-center text-slate-500">
                <Spinner className="h-16 w-16 mx-auto text-cyan-500" />
                <p className="mt-6 text-xl animate-pulse">Creating your masterpiece...</p>
              </div>
            ) : generatedImage ? (
              <img
                src={`data:image/png;base64,${generatedImage}`}
                alt="Generated result"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center text-slate-600 px-6">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 00-2 2z" />
                </svg>
                <p className="text-xl">Your generated image will appear here</p>
              </div>
            )}
          </div>

          {generatedImage && !isLoading && (
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleSaveImage}
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300 shadow-lg hover:shadow-cyan-500/20 active:scale-95 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-opacity-75"
                aria-label="Save generated image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.293a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" />
                </svg>
                Save Masterpiece
              </button>
            </div>
          )}
        </div>

        <HistorySection
          history={history}
          onDownload={handleDownloadHistoryItem}
          onClear={handleClearHistory}
          onSelect={handleSelectHistoryItem}
        />
      </main>
    </div>
  );
};

export default App;
