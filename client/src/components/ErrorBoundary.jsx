import { Component } from "react";
import { RotateCcw } from "lucide-react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("VK MART crashed:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f9f5] px-4">
        <div className="w-full max-w-md rounded-4xl border border-ink-100 bg-white p-7 text-center shadow-card">
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-rose-50 text-4xl">
            🥕
          </div>
          <h1 className="mt-5 text-xl font-extrabold text-ink-900">
            Something wilted
          </h1>
          <p className="mt-2 text-sm leading-6 text-ink-500">
            The page hit an unexpected error. Reloading usually fixes it — your cart is
            saved safely.
          </p>
          {this.state.error?.message ? (
            <p className="mt-3 rounded-xl bg-ink-50 px-3 py-2 text-[10px] font-mono text-ink-400">
              {this.state.error.message}
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-brand-700 px-5 text-sm font-bold text-white transition hover:bg-brand-800"
          >
            <RotateCcw className="h-4 w-4" /> Reload the page
          </button>
        </div>
      </div>
    );
  }
}
