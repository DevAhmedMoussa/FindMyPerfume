import { Sparkles, Menu, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";
import patternImg from "@/imports/design.jpg";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="relative overflow-hidden border-b border-amber-800/40">
      {/* Tiled pattern background */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${patternImg})`,
          backgroundRepeat: "repeat",
          backgroundSize: "220px auto",
        }}
      />
      {/* Amber tint overlay to blend with our colour palette */}
      <div className="absolute inset-0 bg-amber-950/60" />

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 min-w-0" onClick={() => setMenuOpen(false)}>
            <div className="relative flex-shrink-0">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center shadow-md">
                <Sparkles className="w-6 h-6 text-amber-50" />
              </div>
              <div className="absolute -inset-1 border-2 border-amber-400/40 rounded-lg -z-10" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent truncate">
                عطور مصرية
              </h1>
              <p className="text-xs text-amber-400/80 tracking-wide truncate">Egyptian Perfumes</p>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden sm:flex items-center gap-6 text-sm flex-shrink-0">
            <Link to="/" className="text-amber-200 hover:text-amber-100 transition-colors">Home</Link>
            <Link to="/brands" className="text-amber-200 hover:text-amber-100 transition-colors">Brands</Link>
            <a href="#" className="text-amber-200 hover:text-amber-100 transition-colors">About</a>
          </nav>

          {/* Mobile menu toggle */}
          <button
            className="sm:hidden text-amber-200 hover:text-amber-100 p-2 -mr-2 flex-shrink-0"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile dropdown menu */}
        {menuOpen && (
          <nav className="sm:hidden mt-4 pb-2 flex flex-col gap-4 text-sm border-t border-amber-700/40 pt-4">
            <Link to="/" className="text-amber-200 hover:text-amber-100 transition-colors" onClick={() => setMenuOpen(false)}>
              Home
            </Link>
            <Link to="/brands" className="text-amber-200 hover:text-amber-100 transition-colors" onClick={() => setMenuOpen(false)}>
              Brands
            </Link>
            <a href="#" className="text-amber-200 hover:text-amber-100 transition-colors" onClick={() => setMenuOpen(false)}>
              About
            </a>
          </nav>
        )}
      </div>

      {/* Bottom accent line */}
      <div className="relative z-10 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
    </header>
  );
}