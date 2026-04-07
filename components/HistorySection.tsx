
import React from 'react';
import type { HistoryItem } from '../types';

interface HistorySectionProps {
  history: HistoryItem[];
  onDownload: (item: HistoryItem) => void;
  onClear: () => void;
  onSelect: (item: HistoryItem) => void;
}

const HistorySection: React.FC<HistorySectionProps> = ({ history, onDownload, onClear, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <section className="mt-16 border-t border-slate-800 pt-12 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-200">Recent Creations</h2>
          <p className="text-slate-500 mt-1">Your local history of generated masterpieces.</p>
        </div>
        <button
          onClick={onClear}
          className="text-sm text-slate-400 hover:text-red-400 transition-colors flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-red-400/10"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Clear History
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {history.map((item) => (
          <div
            key={item.id}
            className="group relative bg-slate-800 rounded-xl overflow-hidden border border-slate-700 hover:border-cyan-500/50 transition-all duration-300 shadow-lg hover:shadow-cyan-500/10"
          >
            <div className="aspect-square relative overflow-hidden bg-slate-900 cursor-pointer" onClick={() => onSelect(item)}>
              <img
                src={`data:image/png;base64,${item.imageData}`}
                alt={item.prompt}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-60" />
            </div>

            <div className="p-4">
              <p className="text-sm text-slate-300 line-clamp-2 italic mb-3 min-h-[2.5rem]">
                "{item.prompt}"
              </p>
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase tracking-wider text-slate-500 font-medium">
                  {new Date(item.timestamp).toLocaleDateString()}
                </span>
                <button
                  onClick={() => onDownload(item)}
                  className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-cyan-400/10 rounded-full transition-all"
                  aria-label="Download"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 9.293a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default HistorySection;
