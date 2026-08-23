import { useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useAuth } from "../../context/AuthContext";
import { AUTH_COPY, type Lang } from "./authCopy";
import { isSilentAuthError, resolveAuthErrorMessage } from "./authErrors";
import { GoogleGlyph, FacebookGlyph } from "./ProviderIcons";

type Mode = "signin" | "signup" | "reset";

interface FieldErrors {
  email?: string;
  password?: string;
  displayName?: string;
}

interface LoginModalProps {
  open: boolean;
  onClose: () => void;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Facebook login temporarily disabled — see AuthContext.tsx:signInWithFacebook
// to re-enable. The auth method itself is untouched; flip this back to true
// to restore the button below.
const FACEBOOK_LOGIN_ENABLED = false;

export function LoginModal({ open, onClose }: LoginModalProps) {
  const { signUpWithEmail, signInWithEmail, signInWithGoogle, signInWithFacebook, resetPassword } =
    useAuth();

  const [lang, setLang] = useState<Lang>("en");
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<"google" | "facebook" | null>(null);
  const [resetSent, setResetSent] = useState(false);

  const nameFieldRef = useRef<HTMLInputElement>(null);
  const emailFieldRef = useRef<HTMLInputElement>(null);

  const t = AUTH_COPY[lang];
  const dir = lang === "ar" ? "rtl" : "ltr";
  const busy = submitting || oauthLoading !== null;

  // Lock page scroll and focus the first field while the modal is open.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const target = mode === "signup" ? nameFieldRef.current : emailFieldRef.current;
    target?.focus();
    return () => {
      document.body.style.overflow = "";
    };
  }, [open, mode]);

  // Escape closes the modal.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Reset transient form state whenever the modal is closed.
  useEffect(() => {
    if (open) return;
    setMode("signin");
    setPassword("");
    setFieldErrors({});
    setFormError(null);
    setResetSent(false);
    setSubmitting(false);
    setOauthLoading(null);
  }, [open]);

  if (!open) return null;

  const switchMode = (next: Mode) => {
    setMode(next);
    setFormError(null);
    setFieldErrors({});
  };

  const validate = (): boolean => {
    const errors: FieldErrors = {};
    if (!EMAIL_RE.test(email.trim())) errors.email = t.invalidEmail;
    if (mode !== "reset" && password.length < 6) errors.password = t.weakPassword;
    if (mode === "signup" && !displayName.trim()) errors.displayName = t.nameRequired;
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      if (mode === "signup") {
        await signUpWithEmail(email.trim(), password, displayName.trim());
        onClose();
      } else if (mode === "signin") {
        await signInWithEmail(email.trim(), password);
        onClose();
      } else {
        await resetPassword(email.trim());
        setResetSent(true);
      }
    } catch (err) {
      setFormError(await resolveAuthErrorMessage(err, lang));
    } finally {
      setSubmitting(false);
    }
  };

  const handleOAuth = async (provider: "google" | "facebook") => {
    setFormError(null);
    setOauthLoading(provider);
    try {
      if (provider === "google") {
        await signInWithGoogle();
      } else {
        await signInWithFacebook();
      }
      onClose();
    } catch (err) {
      // A user backing out of the popup isn't an error — everything else is.
      if (!isSilentAuthError(err)) {
        setFormError(await resolveAuthErrorMessage(err, lang));
      }
    } finally {
      setOauthLoading(null);
    }
  };

  const title = mode === "signup" ? t.signUpTitle : mode === "reset" ? t.resetTitle : t.signInTitle;
  const subtitle =
    mode === "signup" ? t.signUpSubtitle : mode === "reset" ? t.resetSubtitle : t.signInSubtitle;

  // Rendered via a portal straight into document.body rather than in place.
  // Callers (Header, in particular) may mount this component underneath an
  // ancestor with a `backdrop-filter`/`transform`/`filter` — any of those
  // create a new containing block for `position: fixed` descendants, which
  // silently confines this overlay to that ancestor's own box instead of the
  // viewport (that was the actual cause of the modal appearing top-anchored
  // with the email field rendered off-screen). Portaling to body sidesteps
  // that regardless of where the component is invoked from.
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/50 backdrop-blur-sm px-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        dir={dir}
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-[420px] max-h-[92vh] overflow-y-auto bg-cream text-ink"
        style={{
          animation: "panelIn .3s cubic-bezier(.2,.7,.2,1) both",
          boxShadow: "0 30px 70px -30px rgba(14,14,14,.5)",
        }}
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <button
            type="button"
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="cursor-pointer bg-transparent border-0 text-[12px] opacity-45 transition-colors hover:opacity-100 hover:text-red"
          >
            {lang === "en" ? "عربي" : "English"}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="cursor-pointer bg-transparent border-0 text-[12.5px] opacity-45 transition-colors hover:opacity-100 hover:text-red"
          >
            {t.close}
          </button>
        </div>

        <div className="px-6 pb-8 pt-2">
          <h2 className="font-serif font-light text-[30px] leading-[1.08] m-0">{title}</h2>
          <p className="text-[13.5px] opacity-55 mt-2 leading-relaxed">{subtitle}</p>

          {mode === "reset" && resetSent ? (
            <div className="mt-6">
              <p className="text-sm leading-relaxed opacity-80">{t.resetSentMessage}</p>
              <button
                type="button"
                onClick={() => switchMode("signin")}
                className="cursor-pointer bg-transparent border-0 mt-5 text-[13px] text-red transition-colors hover:text-red-dark"
              >
                {t.backToSignIn}
              </button>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="mt-6 grid gap-4" noValidate>
                {mode === "signup" && (
                  <div>
                    <label className="block text-[12.5px] opacity-50 mb-1.5">{t.nameLabel}</label>
                    <input
                      ref={nameFieldRef}
                      type="text"
                      autoComplete="name"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={t.namePlaceholder}
                      disabled={busy}
                      className="w-full border-0 border-b border-ink/20 focus:border-ink bg-transparent outline-none py-2 text-[15px] transition-colors disabled:opacity-50"
                    />
                    {fieldErrors.displayName && (
                      <p className="text-[12px] text-red mt-1">{fieldErrors.displayName}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="block text-[12.5px] opacity-50 mb-1.5">{t.emailLabel}</label>
                  <input
                    ref={emailFieldRef}
                    type="email"
                    dir="ltr"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.emailPlaceholder}
                    disabled={busy}
                    className="w-full border-0 border-b border-ink/20 focus:border-ink bg-transparent outline-none py-2 text-[15px] text-left transition-colors disabled:opacity-50"
                  />
                  {fieldErrors.email && <p className="text-[12px] text-red mt-1">{fieldErrors.email}</p>}
                </div>

                {mode !== "reset" && (
                  <div>
                    <div className="flex items-baseline justify-between">
                      <label className="block text-[12.5px] opacity-50 mb-1.5">{t.passwordLabel}</label>
                      {mode === "signin" && (
                        <button
                          type="button"
                          onClick={() => switchMode("reset")}
                          className="cursor-pointer bg-transparent border-0 text-[12px] text-red transition-colors hover:text-red-dark"
                        >
                          {t.forgotPassword}
                        </button>
                      )}
                    </div>
                    <input
                      type="password"
                      dir="ltr"
                      autoComplete={mode === "signup" ? "new-password" : "current-password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder}
                      disabled={busy}
                      className="w-full border-0 border-b border-ink/20 focus:border-ink bg-transparent outline-none py-2 text-[15px] text-left transition-colors disabled:opacity-50"
                    />
                    {fieldErrors.password && (
                      <p className="text-[12px] text-red mt-1">{fieldErrors.password}</p>
                    )}
                  </div>
                )}

                {formError && (
                  <p className="text-[13px] text-red leading-relaxed" role="alert">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-1 cursor-pointer border-0 bg-red text-white py-3 text-[14px] transition-colors hover:bg-ink disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting
                    ? t.pleaseWait
                    : mode === "signup"
                      ? t.signUpButton
                      : mode === "reset"
                        ? t.resetButton
                        : t.signInButton}
                </button>
              </form>

              {mode !== "reset" && (
                <>
                  <div className="flex items-center gap-3 my-6">
                    <div className="flex-1 h-px bg-ink/10" />
                    <span className="text-[11.5px] opacity-40">{t.orDivider}</span>
                    <div className="flex-1 h-px bg-ink/10" />
                  </div>

                  <div className="grid gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleOAuth("google")}
                      disabled={busy}
                      className="flex items-center justify-center gap-3 border border-ink/15 bg-white py-2.5 text-[14px] font-medium text-[#3c4043] transition-colors hover:bg-black/[.02] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <GoogleGlyph />
                      {oauthLoading === "google" ? t.pleaseWait : t.googleButton}
                    </button>
                    {/* Facebook login temporarily disabled — see
                        AuthContext.tsx:signInWithFacebook to re-enable.
                        Flip FACEBOOK_LOGIN_ENABLED above to restore this button. */}
                    {FACEBOOK_LOGIN_ENABLED && (
                      <button
                        type="button"
                        onClick={() => handleOAuth("facebook")}
                        disabled={busy}
                        className="flex items-center justify-center gap-3 border-0 bg-[#1877F2] py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#166FE5] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <FacebookGlyph />
                        {oauthLoading === "facebook" ? t.pleaseWait : t.facebookButton}
                      </button>
                    )}
                  </div>
                </>
              )}

              <p className="text-center text-[13px] opacity-60 mt-6">
                {mode === "signup" && (
                  <>
                    {t.switchToSignInPrompt}{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signin")}
                      className="cursor-pointer bg-transparent border-0 text-red transition-colors hover:text-red-dark"
                    >
                      {t.switchToSignInAction}
                    </button>
                  </>
                )}
                {mode === "reset" && (
                  <button
                    type="button"
                    onClick={() => switchMode("signin")}
                    className="cursor-pointer bg-transparent border-0 text-red transition-colors hover:text-red-dark"
                  >
                    {t.backToSignIn}
                  </button>
                )}
                {mode === "signin" && (
                  <>
                    {t.switchToSignUpPrompt}{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("signup")}
                      className="cursor-pointer bg-transparent border-0 text-red transition-colors hover:text-red-dark"
                    >
                      {t.switchToSignUpAction}
                    </button>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
