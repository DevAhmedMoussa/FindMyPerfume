// src/app/components/auth/authErrors.ts
import { FirebaseError } from "firebase/app";
import { fetchSignInMethodsForEmail } from "firebase/auth";
import { auth } from "../../../firebase/config";
import type { Lang } from "./authCopy";

// Codes where the "error" is really just the user backing out (closing an
// OAuth popup, double-clicking) — never surfaced to the UI as an error.
const SILENT_CODES = new Set(["auth/popup-closed-by-user", "auth/cancelled-popup-request"]);

export function isSilentAuthError(error: unknown): boolean {
  return error instanceof FirebaseError && SILENT_CODES.has(error.code);
}

const PROVIDER_LABELS: Record<string, Record<Lang, string>> = {
  password: { en: "email and password", ar: "البريد الإلكتروني وكلمة المرور" },
  "google.com": { en: "Google", ar: "جوجل" },
  "facebook.com": { en: "Facebook", ar: "فيسبوك" },
  "apple.com": { en: "Apple", ar: "أبل" },
};

const MESSAGES: Record<string, Record<Lang, string>> = {
  "auth/invalid-email": {
    en: "That email address doesn't look right.",
    ar: "هذا البريد الإلكتروني غير صحيح.",
  },
  "auth/user-not-found": {
    en: "No account found with that email.",
    ar: "لا يوجد حساب بهذا البريد الإلكتروني.",
  },
  "auth/wrong-password": {
    en: "Incorrect password. Try again or reset it.",
    ar: "كلمة المرور غير صحيحة. حاول مرة أخرى أو أعد تعيينها.",
  },
  "auth/invalid-credential": {
    en: "Incorrect email or password.",
    ar: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  },
  "auth/email-already-in-use": {
    en: "An account already exists with this email. Try signing in instead.",
    ar: "يوجد حساب بالفعل بهذا البريد الإلكتروني. حاول تسجيل الدخول بدلاً من ذلك.",
  },
  "auth/weak-password": {
    en: "Choose a password with at least 6 characters.",
    ar: "اختر كلمة مرور مكونة من ٦ أحرف على الأقل.",
  },
  "auth/user-disabled": {
    en: "This account has been disabled. Contact support if you think this is a mistake.",
    ar: "تم تعطيل هذا الحساب. تواصل مع الدعم إذا كنت تعتقد أن هذا خطأ.",
  },
  "auth/too-many-requests": {
    en: "Too many attempts. Please wait a moment and try again.",
    ar: "محاولات كثيرة جدًا. الرجاء الانتظار قليلاً ثم المحاولة مرة أخرى.",
  },
  "auth/popup-blocked": {
    en: "Your browser blocked the sign-in pop-up. Allow pop-ups for this site and try again.",
    ar: "منع المتصفح نافذة تسجيل الدخول. اسمح بالنوافذ المنبثقة لهذا الموقع وحاول مرة أخرى.",
  },
  "auth/network-request-failed": {
    en: "Network error — check your connection and try again.",
    ar: "خطأ في الشبكة — تحقق من اتصالك وحاول مرة أخرى.",
  },
  "auth/requires-recent-login": {
    en: "Please sign in again to complete this action.",
    ar: "الرجاء تسجيل الدخول مرة أخرى لإتمام هذا الإجراء.",
  },
  "auth/operation-not-allowed": {
    en: "Sign-in with this method isn't enabled yet. Please try another option.",
    ar: "تسجيل الدخول بهذه الطريقة غير مفعّل بعد. جرّب خيارًا آخر.",
  },
  "auth/configuration-not-found": {
    en: "Sign-in isn't set up for this app yet. Please try again later.",
    ar: "تسجيل الدخول غير مُعد بعد لهذا التطبيق. حاول مرة أخرى لاحقًا.",
  },
};

const DEFAULT_MESSAGE: Record<Lang, string> = {
  en: "Something went wrong. Please try again.",
  ar: "حدث خطأ ما. حاول مرة أخرى.",
};

const ACCOUNT_EXISTS_GENERIC: Record<Lang, string> = {
  en: "This email is already registered with a different sign-in method.",
  ar: "هذا البريد الإلكتروني مسجل بالفعل بطريقة تسجيل دخول مختلفة.",
};

// Maps a caught Firebase Auth error to a human-readable message. Special-cases
// auth/account-exists-with-different-credential by looking up which
// provider(s) the email is already registered with, so we can tell the user
// exactly which method to use instead of failing silently.
//
// Note: projects with Email Enumeration Protection enabled (Firebase's
// default for new projects) may return an empty provider list here and use
// generic auth/invalid-credential instead of user-not-found/wrong-password —
// both cases fall back to a safe generic message rather than guessing.
export async function resolveAuthErrorMessage(error: unknown, lang: Lang): Promise<string> {
  if (!(error instanceof FirebaseError)) {
    return DEFAULT_MESSAGE[lang];
  }

  if (error.code === "auth/account-exists-with-different-credential") {
    const email = typeof error.customData?.email === "string" ? error.customData.email : "";
    if (email) {
      try {
        const methods = await fetchSignInMethodsForEmail(auth, email);
        if (methods.length > 0) {
          const labels = methods
            .map((method) => PROVIDER_LABELS[method]?.[lang] ?? method)
            .join(lang === "ar" ? " أو " : " or ");
          return lang === "ar"
            ? `لديك حساب بالفعل باستخدام ${labels}. الرجاء تسجيل الدخول بهذه الطريقة.`
            : `You already have an account using ${labels}. Please sign in with that method instead.`;
        }
      } catch {
        // Fall through to the generic message below.
      }
    }
    return ACCOUNT_EXISTS_GENERIC[lang];
  }

  return MESSAGES[error.code]?.[lang] ?? DEFAULT_MESSAGE[lang];
}
