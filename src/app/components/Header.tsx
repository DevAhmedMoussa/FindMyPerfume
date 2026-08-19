import { Menu, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const atHome = location.pathname === "/";
  const atBrands = location.pathname.startsWith("/brands");

  const openAssistant = () => {
    window.dispatchEvent(new CustomEvent("open-chat-widget"));
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-[55] flex items-center justify-between gap-6 sm:gap-10 px-5 sm:px-[52px] py-5 bg-cream/95 backdrop-blur-md border-b border-ink/10">
      <Link
        to="/"
        className="flex items-baseline gap-3 min-w-0"
        onClick={() => setMenuOpen(false)}
      >
        <span className="font-arabic text-[22px] sm:text-[25px] leading-none whitespace-nowrap">
          عطور مصرية
        </span>
        <span className="hidden sm:inline-block w-[5px] h-[5px] rounded-full bg-red flex-shrink-0" />
        <span className="hidden sm:inline font-serif font-light text-xl leading-none opacity-50 whitespace-nowrap">
          Egyptian Perfumes
        </span>
      </Link>

      <nav className="hidden sm:flex gap-8 items-center text-[14.5px]">
        <div className="relative">
          <Link to="/" className="opacity-75 hover:opacity-100 transition-opacity py-0.5 block">
            Home
          </Link>
          {atHome && (
            <div className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-red" />
          )}
        </div>
        <div className="relative">
          <Link to="/brands" className="opacity-75 hover:opacity-100 transition-opacity py-0.5 block">
            Brands
          </Link>
          {atBrands && (
            <div className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-red" />
          )}
        </div>
        <button className="opacity-75 hover:opacity-100 transition-opacity bg-transparent border-0 cursor-pointer p-0">
          About
        </button>
      </nav>

      <div className="flex items-center gap-4 sm:gap-[18px]">
        <button
          onClick={openAssistant}
          className="cursor-pointer border-0 bg-red text-white px-5 py-[11px] text-[13.5px] transition-colors hover:bg-ink hover:text-[#ff5f6d]"
        >
          Perfume Assistant
        </button>
        <button
          className="sm:hidden p-2 -mr-2"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="sm:hidden absolute top-full left-0 right-0 bg-cream border-b border-ink/10 flex flex-col gap-1 px-5 py-4 text-[15px]">
          <Link to="/" className="py-2 opacity-80" onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link to="/brands" className="py-2 opacity-80" onClick={() => setMenuOpen(false)}>
            Brands
          </Link>
          <button className="py-2 opacity-80 text-left bg-transparent border-0 cursor-pointer">
            About
          </button>
        </nav>
      )}
    </header>
  );
}
