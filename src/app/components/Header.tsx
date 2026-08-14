import { Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import patternImg from "@/imports/design.jpg";

export function Header() {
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
          <Link to="/" className="flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center shadow-md">
                <Sparkles className="w-6 h-6 text-amber-50" />
              </div>
              <div className="absolute -inset-1 border-2 border-amber-400/40 rounded-lg -z-10" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">
                عطور مصرية
              </h1>
              <p className="text-xs text-amber-400/80 tracking-wide">Egyptian Perfumes</p>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden sm:flex items-center gap-6 text-sm">
            <Link to="/" className="text-amber-200 hover:text-amber-100 transition-colors">Home</Link>
            <Link to="/brands" className="text-amber-200 hover:text-amber-100 transition-colors">Brands</Link>
            <a href="#" className="text-amber-200 hover:text-amber-100 transition-colors">About</a>
          </nav>
        </div>
      </div>

      {/* Bottom accent line */}
      <div className="relative z-10 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
    </header>
  );
}