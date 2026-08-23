import { Menu, X, Search as SearchIcon, Globe } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { useLanguage } from "../context/LanguageContext";
import { LoginModal } from "./auth/LoginModal";
import { SearchModal } from "./search/SearchModal";
import { fetchPerfumes } from "../data/perfumes";
import type { Perfume } from "../data/perfumes";
import type { User } from "firebase/auth";

function getInitial(user: User): string {
  const source = user.displayName || user.email || "";
  return source.trim().charAt(0).toUpperCase() || "?";
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchPerfumes, setSearchPerfumes] = useState<Perfume[]>([]);
  const [searchPerfumesLoading, setSearchPerfumesLoading] = useState(false);
  const searchPerfumesLoadedRef = useRef(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const atHome = location.pathname === "/";
  const atBrands = location.pathname.startsWith("/brands");
  const atCompare = location.pathname === "/compare";
  const atGuide = location.pathname === "/new-to-perfumes";
  const { user, signOutUser } = useAuth();
  const { wishlistIds } = useWishlist();
  const { t, language, toggleLanguage } = useLanguage();

  const openAssistant = () => {
    window.dispatchEvent(new CustomEvent("open-chat-widget"));
    setMenuOpen(false);
  };

  // Perfume data is only needed once search is actually used, so fetch it
  // lazily on first open rather than on every page load.
  const openSearch = () => {
    setMenuOpen(false);
    setSearchOpen(true);
    if (searchPerfumesLoadedRef.current) return;
    searchPerfumesLoadedRef.current = true;
    setSearchPerfumesLoading(true);
    fetchPerfumes()
      .then(setSearchPerfumes)
      .catch((err) => {
        console.error("Failed to load perfumes for search:", err);
        searchPerfumesLoadedRef.current = false;
      })
      .finally(() => setSearchPerfumesLoading(false));
  };

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onClickOutside = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [accountMenuOpen]);

  const handleSignOut = async () => {
    setAccountMenuOpen(false);
    setMenuOpen(false);
    try {
      await signOutUser();
    } catch (err) {
      console.error("Sign out failed:", err);
    }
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
          {t("logo_tagline")}
        </span>
      </Link>

      <nav className="hidden sm:flex gap-8 items-center text-[14.5px]">
        <div className="relative">
          <Link to="/" className="opacity-75 hover:opacity-100 transition-opacity py-0.5 block">
            {t("nav_home")}
          </Link>
          {atHome && (
            <div className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-red" />
          )}
        </div>
        <div className="relative">
          <Link to="/brands" className="opacity-75 hover:opacity-100 transition-opacity py-0.5 block">
            {t("nav_brands")}
          </Link>
          {atBrands && (
            <div className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-red" />
          )}
        </div>
        <div className="relative">
          <Link to="/compare" className="opacity-75 hover:opacity-100 transition-opacity py-0.5 block">
            {t("nav_compare")}
          </Link>
          {atCompare && (
            <div className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-red" />
          )}
        </div>
        <div className="relative">
          <Link
            to="/new-to-perfumes"
            className="opacity-75 hover:opacity-100 transition-opacity py-0.5 block"
          >
            {t("nav_guide")}
          </Link>
          {atGuide && <div className="absolute inset-x-0 -bottom-[5px] h-[2px] bg-red" />}
        </div>
      </nav>

      <div className="flex items-center gap-4 sm:gap-[18px]">
        <button
          onClick={openAssistant}
          className="hidden sm:inline-flex cursor-pointer border-0 bg-red text-white px-5 py-[11px] text-[13.5px] transition-colors hover:bg-ink hover:text-[#ff5f6d]"
        >
          {t("nav_assistant")}
        </button>

        <button
          onClick={toggleLanguage}
          aria-label={t("lang_toggle_label")}
          title={t("lang_toggle_label")}
          className="flex items-center gap-1.5 cursor-pointer bg-transparent border-0 p-1.5 opacity-70 hover:opacity-100 hover:text-red transition-colors flex-shrink-0 text-[12.5px] font-medium"
        >
          <Globe className="w-[18px] h-[18px]" />
          <span className="hidden sm:inline">{language === "en" ? "AR" : "EN"}</span>
        </button>

        <button
          onClick={openSearch}
          aria-label={t("nav_search_label")}
          className="cursor-pointer bg-transparent border-0 p-1.5 opacity-70 hover:opacity-100 hover:text-red transition-colors flex-shrink-0"
        >
          <SearchIcon className="w-5 h-5" />
        </button>

        {/* Account control — desktop/tablet only; mobile equivalent lives in the hamburger menu below */}
        <div className="hidden sm:block relative" ref={accountMenuRef}>
          {user ? (
            <>
              <button
                onClick={() => setAccountMenuOpen((v) => !v)}
                aria-label={t("nav_account_label")}
                className="cursor-pointer border-0 w-9 h-9 rounded-full bg-ink text-cream font-serif text-[15px] flex items-center justify-center overflow-hidden flex-shrink-0"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="" className="w-full h-full object-cover" />
                ) : (
                  getInitial(user)
                )}
              </button>
              {accountMenuOpen && (
                <div
                  className="absolute end-0 top-[calc(100%+12px)] w-56 bg-cream border border-ink/10 shadow-[0_20px_50px_-20px_rgba(14,14,14,.4)] py-1.5"
                  style={{ animation: "panelIn .22s cubic-bezier(.2,.7,.2,1) both" }}
                >
                  <div className="px-4 py-2.5 border-b border-ink/10">
                    <div className="text-[13.5px] truncate">{user.displayName || t("nav_signed_in")}</div>
                    <div className="text-[11.5px] opacity-45 truncate">{user.email}</div>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setAccountMenuOpen(false)}
                    className="block px-4 py-2.5 text-[13px] hover:bg-ink hover:text-cream transition-colors"
                  >
                    {t("nav_profile")}
                  </Link>
                  <Link
                    to="/wishlist"
                    onClick={() => setAccountMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 text-[13px] hover:bg-ink hover:text-cream transition-colors"
                  >
                    {t("nav_wishlist")}
                    <span className="opacity-50">{wishlistIds.size}</span>
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="cursor-pointer bg-transparent border-0 w-full text-start px-4 py-2.5 text-[13px] text-red hover:bg-ink hover:text-cream transition-colors"
                  >
                    {t("nav_sign_out")}
                  </button>
                </div>
              )}
            </>
          ) : (
            <button
              onClick={() => setLoginOpen(true)}
              className="cursor-pointer border border-ink/20 bg-transparent px-5 py-[10px] text-[13.5px] transition-colors hover:border-red hover:text-red"
            >
              {t("nav_sign_in")}
            </button>
          )}
        </div>

        <button
          className="sm:hidden p-2 -ms-2"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={t("nav_toggle_menu")}
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {menuOpen && (
        <nav className="sm:hidden absolute top-full left-0 right-0 bg-cream border-b border-ink/10 flex flex-col gap-1 px-5 py-4 text-[15px]">
          <Link to="/" className="py-2 opacity-80" onClick={() => setMenuOpen(false)}>
            {t("nav_home")}
          </Link>
          <Link to="/brands" className="py-2 opacity-80" onClick={() => setMenuOpen(false)}>
            {t("nav_brands")}
          </Link>
          <Link to="/compare" className="py-2 opacity-80" onClick={() => setMenuOpen(false)}>
            {t("nav_compare")}
          </Link>
          <Link
            to="/new-to-perfumes"
            className="py-2 opacity-80"
            onClick={() => setMenuOpen(false)}
          >
            {t("nav_guide_full")}
          </Link>
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-2 py-2 opacity-80 bg-transparent border-0 cursor-pointer text-start"
          >
            <Globe className="w-4 h-4" />
            {t("lang_toggle_label")}
          </button>

          <div className="mt-2 pt-3 border-t border-ink/10">
            {user ? (
              <>
                <div className="pb-2">
                  <div className="text-[14px]">{user.displayName || t("nav_signed_in")}</div>
                  <div className="text-[12px] opacity-45 truncate">{user.email}</div>
                </div>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="block py-2 text-[14px] opacity-80"
                >
                  {t("nav_profile")}
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMenuOpen(false)}
                  className="py-2 text-[14px] opacity-80 flex items-center justify-between"
                >
                  {t("nav_wishlist")}
                  <span className="opacity-50">{wishlistIds.size}</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="cursor-pointer bg-transparent border-0 p-0 py-2 text-[14px] text-red text-start w-full"
                >
                  {t("nav_sign_out")}
                </button>
              </>
            ) : (
              <button
                onClick={() => {
                  setMenuOpen(false);
                  setLoginOpen(true);
                }}
                className="cursor-pointer bg-transparent border-0 p-0 py-2 text-[14px] text-red text-start w-full"
              >
                {t("nav_sign_in")}
              </button>
            )}
          </div>
        </nav>
      )}

      <LoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        perfumes={searchPerfumes}
        loading={searchPerfumesLoading}
      />
    </header>
  );
}
