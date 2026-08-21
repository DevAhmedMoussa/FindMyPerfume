// src/app/components/auth/authCopy.ts
export type Lang = "en" | "ar";

export interface AuthCopy {
  close: string;
  signInTitle: string;
  signInSubtitle: string;
  signUpTitle: string;
  signUpSubtitle: string;
  resetTitle: string;
  resetSubtitle: string;
  resetSentMessage: string;
  backToSignIn: string;
  nameLabel: string;
  namePlaceholder: string;
  nameRequired: string;
  emailLabel: string;
  emailPlaceholder: string;
  invalidEmail: string;
  passwordLabel: string;
  passwordPlaceholder: string;
  weakPassword: string;
  forgotPassword: string;
  signInButton: string;
  signUpButton: string;
  resetButton: string;
  pleaseWait: string;
  orDivider: string;
  googleButton: string;
  facebookButton: string;
  switchToSignUpPrompt: string;
  switchToSignUpAction: string;
  switchToSignInPrompt: string;
  switchToSignInAction: string;
}

export const AUTH_COPY: Record<Lang, AuthCopy> = {
  en: {
    close: "close",
    signInTitle: "Welcome back.",
    signInSubtitle: "Sign in to save fragrances and pick up your chat where you left off.",
    signUpTitle: "Create an account.",
    signUpSubtitle: "Save your favourite notes and perfumes, synced across devices.",
    resetTitle: "Reset your password.",
    resetSubtitle: "Enter your email and we'll send you a reset link.",
    resetSentMessage:
      "If an account exists for that email, a reset link is on its way — check your inbox.",
    backToSignIn: "Back to sign in",
    nameLabel: "Name",
    namePlaceholder: "Your name",
    nameRequired: "Please enter your name.",
    emailLabel: "Email",
    emailPlaceholder: "you@example.com",
    invalidEmail: "Enter a valid email address.",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 6 characters",
    weakPassword: "Use at least 6 characters.",
    forgotPassword: "Forgot password?",
    signInButton: "Sign in",
    signUpButton: "Create account",
    resetButton: "Send reset link",
    pleaseWait: "Please wait…",
    orDivider: "or",
    googleButton: "Sign in with Google",
    facebookButton: "Continue with Facebook",
    switchToSignUpPrompt: "New here?",
    switchToSignUpAction: "Create an account",
    switchToSignInPrompt: "Already have an account?",
    switchToSignInAction: "Sign in",
  },
  ar: {
    close: "إغلاق",
    signInTitle: "أهلاً بعودتك.",
    signInSubtitle: "سجّل الدخول لحفظ عطورك المفضلة ومتابعة محادثتك من حيث توقفت.",
    signUpTitle: "إنشاء حساب.",
    signUpSubtitle: "احفظ نوتاتك وعطورك المفضلة، وتابعها على كل أجهزتك.",
    resetTitle: "إعادة تعيين كلمة المرور.",
    resetSubtitle: "أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين.",
    resetSentMessage: "إذا كان هناك حساب بهذا البريد، فرابط إعادة التعيين في طريقه — تحقق من بريدك الوارد.",
    backToSignIn: "الرجوع لتسجيل الدخول",
    nameLabel: "الاسم",
    namePlaceholder: "اسمك",
    nameRequired: "الرجاء إدخال اسمك.",
    emailLabel: "البريد الإلكتروني",
    emailPlaceholder: "you@example.com",
    invalidEmail: "أدخل بريدًا إلكترونيًا صحيحًا.",
    passwordLabel: "كلمة المرور",
    passwordPlaceholder: "٦ أحرف على الأقل",
    weakPassword: "استخدم ٦ أحرف على الأقل.",
    forgotPassword: "نسيت كلمة المرور؟",
    signInButton: "تسجيل الدخول",
    signUpButton: "إنشاء حساب",
    resetButton: "إرسال رابط إعادة التعيين",
    pleaseWait: "لحظة من فضلك…",
    orDivider: "أو",
    googleButton: "تسجيل الدخول عبر جوجل",
    facebookButton: "المتابعة عبر فيسبوك",
    switchToSignUpPrompt: "جديد هنا؟",
    switchToSignUpAction: "إنشاء حساب",
    switchToSignInPrompt: "لديك حساب بالفعل؟",
    switchToSignInAction: "تسجيل الدخول",
  },
};
