import React, { useState } from 'react';
import { Menu, X, ArrowUpRight, ChevronRight } from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen grid-bg relative">
      {/* Decorative Grid Lines */}
      <div className="fixed inset-0 pointer-events-none z-0 opacity-20">
        <div className="absolute top-0 left-12 w-px h-full bg-black"></div>
        <div className="absolute top-0 right-12 w-px h-full bg-black"></div>
      </div>

      {/* Floating Burger Button */}
      <button
        onClick={() => setSidebarOpen(true)}
        className="fixed top-6 right-6 z-50 bg-black text-white p-3 rounded-full hover:bg-[#00e5ff] hover:text-black transition-colors shadow-lg"
      >
        <Menu className="w-6 h-6" />
      </button>

      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Right Sidebar */}
      <div className={`fixed top-0 right-0 h-full w-80 bg-white z-[70] shadow-2xl transform transition-transform duration-300 ease-in-out border-l border-black ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-2xl font-black tracking-tighter">Menu</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="flex-1 space-y-6">
            <a href="#" className="flex items-center justify-between text-xl font-bold uppercase tracking-tight hover:text-[#00e5ff] transition-colors group">
              Home <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <a href="#studio" onClick={() => setSidebarOpen(false)} className="flex items-center justify-between text-xl font-bold uppercase tracking-tight hover:text-[#00e5ff] transition-colors group">
              Create Newspaper <ChevronRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <a href="https://www.switchstudio.tech/" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between text-xl font-bold uppercase tracking-tight hover:text-[#00e5ff] transition-colors group">
              Company Profile <ArrowUpRight className="w-5 h-5 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          </nav>

          <div className="mt-auto border-t border-gray-200 pt-6">
            <p className="text-xs text-gray-400 uppercase tracking-widest mb-2">Developed By</p>
            <a href="https://www.switchstudio.tech/" className="text-sm font-bold flex items-center gap-2 hover:text-[#00e5ff] transition-colors">
              Switch Studio <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      <main className="relative z-10">
        {children}
      </main>

      {/* Footer */}
      <footer className="border-t border-black bg-white mt-20 py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-6">
            <h2 className="text-2xl font-black tracking-tight">Switch</h2>
            <p className="text-sm text-gray-500 max-w-xs">
              Transforming static designs into cinematic experiences.
            </p>
          </div>

          <div>
            <h3 className="font-bold uppercase mb-4 text-xs tracking-wider text-gray-400">Services</h3>
            <ul className="space-y-3 text-sm font-medium">
              <li><a href="https://www.switchstudio.tech/" className="hover:underline">Web Development</a></li>
              <li><a href="https://www.switchstudio.tech/" className="hover:underline">App Development</a></li>
              <li><a href="https://www.switchstudio.tech/" className="hover:underline">Creative Design</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold uppercase mb-4 text-xs tracking-wider text-gray-400">Company</h3>
            <ul className="space-y-3 text-sm font-medium">
              <li><a href="https://www.switchstudio.tech/" className="hover:underline">About Us</a></li>
              <li><a href="https://www.switchstudio.tech/" className="hover:underline">Our Team</a></li>
              <li><a href="https://www.switchstudio.tech/" className="hover:underline">Contact</a></li>
            </ul>
          </div>

          <div className="flex flex-col justify-end">
            <a href="https://www.switchstudio.tech/" target="_blank" className="w-10 h-10 border border-black flex items-center justify-center hover:bg-black hover:text-white transition-colors">
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <p className="text-xs text-gray-400 mt-4">© 2024 Switch Studio. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
