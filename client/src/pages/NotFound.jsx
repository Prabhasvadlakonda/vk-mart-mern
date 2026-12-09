import { Link } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <div className="container-px flex min-h-[65vh] items-center justify-center py-12">
      <div className="max-w-lg text-center">
        <div className="relative mx-auto grid h-28 w-28 place-items-center rounded-full bg-brand-50 text-6xl">
          🥕
          <span className="absolute -right-2 -top-2 grid h-10 w-10 place-items-center rounded-full bg-white text-lg shadow-soft">
            🔍
          </span>
        </div>
        <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-600">
          404 · Lost in the produce aisle
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
          This page isn't on our shelf
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink-500">
          The page you're looking for may have been moved, or the link might be a
          little wilted. Let's get you back to the fresh stuff.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button as={Link} to="/">
            <ArrowLeft className="h-4 w-4" /> Back home
          </Button>
          <Button as={Link} to="/products" variant="outline">
            <Search className="h-4 w-4" /> Browse vegetables
          </Button>
        </div>
      </div>
    </div>
  );
}
