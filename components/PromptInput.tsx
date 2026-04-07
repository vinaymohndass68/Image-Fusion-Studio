
import React from 'react';

interface PromptInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
}

const PromptInput: React.FC<PromptInputProps> = ({ value, onChange, placeholder, disabled = false }) => {
  return (
    <div className="w-full">
      <label htmlFor="prompt" className="block text-lg font-semibold text-slate-300 mb-2">
        Your Instructions
      </label>
      <textarea
        id="prompt"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        rows={4}
        className="w-full p-4 bg-slate-800 border-2 border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors"
      />
    </div>
  );
};

export default PromptInput;
