import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./app/App.tsx";
import { LanguageProvider } from "./app/context/LanguageContext";
import { AuthProvider } from "./app/context/AuthContext";
import { WishlistProvider } from "./app/context/WishlistContext";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <LanguageProvider>
    <AuthProvider>
      <WishlistProvider>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </WishlistProvider>
    </AuthProvider>
  </LanguageProvider>
);