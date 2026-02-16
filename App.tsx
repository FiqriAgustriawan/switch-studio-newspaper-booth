import React from 'react';
import { Layout } from './components/Layout';
import { NewspaperBooth } from './components/VeoStudio';
import { Camera, ArrowRight, Printer } from 'lucide-react';

const App: React.FC = () => {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative pt-20 pb-20 border-b border-black">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 border border-black bg-white px-4 py-1 mb-8">
            <span className="w-2 h-2 bg-black rounded-full animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-widest">Powered by SwitchStudio</span>
          </div>

          <h1 className="text-6xl md:text-9xl font-black tracking-tighter mb-8 font-newspaper-title">
            The Daily<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-black via-gray-600 to-black animate-gradient bg-300%">CHRONICLE</span>
          </h1>

          <p className="text-xl md:text-2xl font-newspaper-serif italic text-gray-600 max-w-2xl mx-auto mb-12 leading-relaxed">
            Turn your modern moments into timeless headlines. Our digital press engine writes the story of your life.
          </p>

          <div className="absolute left-6 top-1/2 -translate-y-1/2 hidden lg:block">
            <Camera className="w-4 h-4 text-gray-400" />
          </div>
          <div className="absolute right-6 top-1/2 -translate-y-1/2 hidden lg:block">
            <Printer className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </section>

      {/* Main Tool Section */}
      <section className="bg-white" id="studio">
        <div className="max-w-7xl mx-auto px-6 py-12 border-b border-black">
          <div className="flex items-end justify-between mb-12">
            <div>
              <div className="bg-black text-white inline-block px-2 py-1 text-xs font-bold uppercase mb-2">
                Live Feed
              </div>
              <h2 className="text-4xl font-black uppercase font-newspaper-header">Press Room</h2>
            </div>
            <div className="hidden md:block text-right">
              <p className="text-sm font-mono text-gray-500">
                MODE: VINTAGE_PRESS<br />
                INK: DIGITAL_BLACK<br />
                PAPER: OFF_WHITE
              </p>
            </div>
          </div>

          <NewspaperBooth />
        </div>
      </section>

      {/* Info Section */}
      <section className="bg-[#f8f8f8] py-24 border-b border-black">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-start gap-4 mb-16">
            <div className="bg-black text-white px-3 py-1 font-bold text-sm uppercase">Features</div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: 'Smart Journalist', desc: 'Our engine analyzes your photo to write unique, context-aware articles.' },
              { title: 'Instant Vintage', desc: 'Automatic grayscale processing and period-correct typography.' },
              { title: 'Camera Booth', desc: 'Capture photos directly from your device like a classic photo booth.' },
              { title: 'Print Ready', desc: 'High resolution layout inspired by 19th-century broadsheets.' }
            ].map((item, i) => (
              <div key={i} className="bg-white p-8 border border-gray-200 hover:border-black transition-all group cursor-default">
                <div className="flex justify-between items-start mb-6">
                  <span className="text-4xl font-black text-gray-100 group-hover:text-black transition-colors font-newspaper-title">0{i + 1}</span>
                  <ArrowRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0" />
                </div>
                <h3 className="text-xl font-bold mb-3 font-newspaper-header">{item.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-newspaper-serif">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

    </Layout>
  );
};

export default App;