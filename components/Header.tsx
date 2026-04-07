
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center py-8">
      <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
        Image Fusion Studio
      </h1>
      <p className="text-slate-400 mt-2 text-lg">
        Blend two images with your imagination. Powered by Gemini.
      </p>
    </header>
  );
};

export default Header;
