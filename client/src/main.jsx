import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import ErrorBoundary from "./components/ErrorBoundary";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { ToastProvider } from "./context/ToastContext";
import { api } from "./lib/api";
import "./index.css";

// GitHub Pages serves a static build with no API server, so the production
// bundle installs a localStorage-backed adapter. Normal dev/Netlify builds
// never load this module.
async function start() {
  if (import.meta.env.VITE_STATIC_DATA === "true") {
    const { installStaticBackend } = await import("./lib/staticBackend");
    installStaticBackend(api);
  }

  const basename = import.meta.env.BASE_URL.replace(/\/$/, "");

  ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
      <ErrorBoundary>
        <BrowserRouter basename={basename}>
          <ToastProvider>
            <AuthProvider>
              <CartProvider>
                <App />
              </CartProvider>
            </AuthProvider>
          </ToastProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </React.StrictMode>
  );
}

start();
