import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Check,
  ChevronDown,
  Home as HomeIcon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { api, getErrorMessage } from "../lib/api";
import { SORT_OPTIONS } from "../lib/constants";
import { formatINR } from "../lib/format";
import { cn } from "../lib/cn";
import ProductCard from "../components/ProductCard";
import { ProductGridSkeleton } from "../components/ui/Skeleton";
import Button from "../components/ui/Button";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";

const PRICE_OPTIONS = [
  { label: "Any price", value: "" },
  { label: "Under ₹30", value: "30" },
  { label: "Under ₹50", value: "50" },
  { label: "Under ₹80", value: "80" },
  { label: "₹80 & above", value: "80-plus" },
];

const RATING_OPTIONS = [
  { label: "Any rating", value: "" },
  { label: "4.5★ & above", value: "4.5" },
  { label: "4★ & above", value: "4" },
  { label: "3.5★ & above", value: "3.5" },
];

function FilterGroup({ title, children }) {
  return (
    <div>
      <h3 className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-400">
        {title}
      </h3>
      {children}
    </div>
  );
}

function FilterOption({ active, onClick, children, count }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition",
        active
          ? "bg-brand-50 text-brand-800"
          : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
      )}
    >
      <span className="flex items-center gap-2">
        <span
          className={cn(
            "grid h-4 w-4 shrink-0 place-items-center rounded-full border transition",
            active
              ? "border-brand-600 bg-brand-600 text-white"
              : "border-ink-300 bg-white"
          )}
        >
          {active ? <Check className="h-2.5 w-2.5" strokeWidth={3.5} /> : null}
        </span>
        {children}
      </span>
      {count !== undefined ? (
        <span className="text-[10px] font-bold text-ink-400">{count}</span>
      ) : null}
    </button>
  );
}

function FilterPanel({
  categories,
  category,
  maxPrice,
  minRating,
  inStock,
  onChange,
  onClear,
  onClose,
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-extrabold text-ink-900">Filters</h2>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:text-brand-900"
        >
          <RotateCcw className="h-3 w-3" /> Clear all
        </button>
      </div>

      <FilterGroup title="Category">
        <div className="space-y-0.5">
          <FilterOption
            active={category === "all"}
            onClick={() => onChange({ category: "" })}
          >
            All vegetables
          </FilterOption>
          {categories.map((item) => (
            <FilterOption
              key={item.slug}
              active={category === item.slug}
              onClick={() => onChange({ category: item.slug })}
              count={item.productCount}
            >
              {item.name}
            </FilterOption>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price">
        <div className="space-y-0.5">
          {PRICE_OPTIONS.map((option) => (
            <FilterOption
              key={option.value || "any"}
              active={maxPrice === option.value}
              onClick={() => onChange({ maxPrice: option.value })}
            >
              {option.label}
            </FilterOption>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Customer rating">
        <div className="space-y-0.5">
          {RATING_OPTIONS.map((option) => (
            <FilterOption
              key={option.value || "any"}
              active={minRating === option.value}
              onClick={() => onChange({ minRating: option.value })}
            >
              {option.label}
            </FilterOption>
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Availability">
        <button
          type="button"
          onClick={() => onChange({ inStock: inStock ? "" : "true" })}
          className="flex w-full items-center justify-between rounded-xl border border-ink-100 px-3 py-2.5 text-xs font-semibold text-ink-700"
        >
          <span>In stock only</span>
          <span
            className={cn(
              "relative h-5 w-9 rounded-full transition",
              inStock ? "bg-brand-600" : "bg-ink-200"
            )}
          >
            <span
              className={cn(
                "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition",
                inStock ? "left-[18px]" : "left-0.5"
              )}
            />
          </span>
        </button>
      </FilterGroup>

      {onClose ? (
        <Button type="button" onClick={onClose} className="w-full">
          Show results
        </Button>
      ) : null}
    </div>
  );
}

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = params.get("search") || "";
  const category = params.get("category") || "all";
  const sort = params.get("sort") || "popular";
  const maxPrice = params.get("maxPrice") || "";
  const minRating = params.get("minRating") || "";
  const inStock = params.get("inStock") === "true";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParams = useCallback(
    (updates, { resetPage = true } = {}) => {
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(updates).forEach(([key, value]) => {
            if (value === undefined || value === null || value === "" || value === "all") {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          });
          if (resetPage) next.delete("page");
          return next;
        },
        { replace: true }
      );
    },
    [setParams]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== search) updateParams({ search: searchInput });
    }, 380);
    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  useEffect(() => {
    let active = true;
    api
      .get("/categories")
      .then(({ data: response }) => {
        if (active) setCategories(response.categories || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const query = {
      search,
      category: category === "all" ? "" : category,
      sort,
      page,
      limit: 24,
    };
    if (maxPrice === "80-plus") query.minPrice = 80;
    else if (maxPrice) query.maxPrice = Number(maxPrice);
    if (minRating) query.minRating = Number(minRating);
    if (inStock) query.inStock = "true";

    api
      .get("/products", { params: query })
      .then(({ data: response }) => {
        if (!active) return;
        setData({
          products: response.products || [],
          total: response.total || 0,
          pages: response.pages || 1,
        });
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, "Could not load vegetables."));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, sort, maxPrice, minRating, inStock, page, retry]);

  const categoryName = useMemo(
    () =>
      category === "all"
        ? "All vegetables"
        : categories.find((item) => item.slug === category)?.name || "Vegetables",
    [categories, category]
  );

  const hasFilters = Boolean(
    search || category !== "all" || maxPrice || minRating || inStock
  );

  const activeChips = [
    search && {
      key: "search",
      label: `“${search}”`,
      onRemove: () => updateParams({ search: "" }),
    },
    category !== "all" && {
      key: "category",
      label: categoryName,
      onRemove: () => updateParams({ category: "" }),
    },
    maxPrice && {
      key: "price",
      label:
        maxPrice === "80-plus"
          ? "₹80 & above"
          : `Under ₹${maxPrice}`,
      onRemove: () => updateParams({ maxPrice: "" }),
    },
    minRating && {
      key: "rating",
      label: `${minRating}★ & above`,
      onRemove: () => updateParams({ minRating: "" }),
    },
    inStock && {
      key: "stock",
      label: "In stock",
      onRemove: () => updateParams({ inStock: "" }),
    },
  ].filter(Boolean);

  const clearAll = () => {
    setParams({}, { replace: true });
    setSearchInput("");
  };

  const changeFilters = (updates) => updateParams(updates);

  const pageNumbers = useMemo(() => {
    const start = Math.max(1, Math.min(page - 2, data.pages - 4));
    const end = Math.min(data.pages, start + 4);
    const list = [];
    for (let number = start; number <= end; number += 1) list.push(number);
    return list;
  }, [page, data.pages]);

  const filterProps = {
    categories,
    category,
    maxPrice,
    minRating,
    inStock,
    onChange: changeFilters,
    onClear: clearAll,
  };

  return (
    <div className="container-px py-5 sm:py-8">
      <nav className="flex items-center gap-1.5 text-[11px] font-semibold text-ink-400">
        <Link to="/" className="inline-flex items-center gap-1 hover:text-brand-700">
          <HomeIcon className="h-3 w-3" /> Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-brand-700">
          Shop
        </Link>
        {category !== "all" ? (
          <>
            <span>/</span>
            <span className="text-ink-700">{categoryName}</span>
          </>
        ) : null}
      </nav>

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-600">
            Fresh picks
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            {search ? `Results for “${search}”` : categoryName}
          </h1>
          <p className="mt-1 text-xs font-medium text-ink-500 sm:text-sm">
            {loading ? "Finding the freshest picks…" : `${data.total} fresh ${data.total === 1 ? "pick" : "picks"} available`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-2xl border border-ink-200 bg-white px-4 text-xs font-extrabold text-ink-700 shadow-sm lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeChips.length ? (
              <span className="grid h-5 min-w-5 place-items-center rounded-full bg-brand-700 px-1 text-[10px] text-white">
                {activeChips.length}
              </span>
            ) : null}
          </button>

          <label className="relative inline-flex h-11 items-center gap-2 rounded-2xl border border-ink-200 bg-white pl-3 pr-2 text-xs font-bold text-ink-500 shadow-sm">
            <span className="hidden sm:inline">Sort</span>
            <select
              value={sort}
              onChange={(event) => updateParams({ sort: event.target.value })}
              aria-label="Sort products"
              className="h-full appearance-none bg-transparent pr-6 text-xs font-extrabold text-ink-900 outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-4 w-4 text-ink-400" />
          </label>
        </div>
      </div>

      <div className="relative mt-5 max-w-xl">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search in vegetables — try ‘palak’ or ‘tomato’"
          aria-label="Search vegetables"
          className="h-12 w-full rounded-2xl border border-ink-200 bg-white pl-11 pr-11 text-sm font-medium text-ink-900 shadow-sm outline-none transition placeholder:text-ink-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
        />
        {searchInput ? (
          <button
            type="button"
            onClick={() => {
              setSearchInput("");
              updateParams({ search: "" });
            }}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-ink-100 text-ink-500 hover:bg-ink-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {activeChips.length ? (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.onRemove}
              className="inline-flex items-center gap-1 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-800 transition hover:bg-brand-100"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={clearAll}
            className="ml-1 text-[10px] font-extrabold text-ink-500 underline underline-offset-2 hover:text-brand-700"
          >
            Clear all
          </button>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[248px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-[164px] rounded-3xl border border-ink-100 bg-white p-4 shadow-sm">
            <FilterPanel {...filterProps} />
          </div>
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">Available vegetables</h2>
          {loading ? (
            <ProductGridSkeleton count={10} />
          ) : error ? (
            <div className="rounded-3xl border border-rose-200 bg-rose-50 px-6 py-10 text-center">
              <p className="text-sm font-semibold text-rose-700">{error}</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setRetry((value) => value + 1)}
              >
                Try again
              </Button>
            </div>
          ) : data.products.length === 0 ? (
            <EmptyState
              emoji="🥬"
              title="No vegetables found"
              description="Try a different search, widen your price range, or clear a filter or two."
              action={
                <Button variant="outline" onClick={clearAll}>
                  Clear all filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
                {data.products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              {data.pages > 1 ? (
                <div className="mt-8 flex items-center justify-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateParams({ page: page - 1 }, { resetPage: false })}
                  >
                    Prev
                  </Button>
                  {pageNumbers[0] > 1 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateParams({ page: 1 }, { resetPage: false })}
                        className="grid h-9 w-9 place-items-center rounded-xl text-xs font-bold text-ink-500 hover:bg-ink-100"
                      >
                        1
                      </button>
                      <span className="px-1 text-ink-300">…</span>
                    </>
                  ) : null}
                  {pageNumbers.map((number) => (
                    <button
                      key={number}
                      type="button"
                      onClick={() => updateParams({ page: number }, { resetPage: false })}
                      className={cn(
                        "grid h-9 w-9 place-items-center rounded-xl text-xs font-extrabold transition",
                        number === page
                          ? "bg-brand-700 text-white shadow-soft"
                          : "text-ink-600 hover:bg-ink-100"
                      )}
                    >
                      {number}
                    </button>
                  ))}
                  {pageNumbers[pageNumbers.length - 1] < data.pages ? (
                    <>
                      <span className="px-1 text-ink-300">…</span>
                      <button
                        type="button"
                        onClick={() =>
                          updateParams({ page: data.pages }, { resetPage: false })
                        }
                        className="grid h-9 w-9 place-items-center rounded-xl text-xs font-bold text-ink-500 hover:bg-ink-100"
                      >
                        {data.pages}
                      </button>
                    </>
                  ) : null}
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= data.pages}
                    onClick={() => updateParams({ page: page + 1 }, { resetPage: false })}
                  >
                    Next
                  </Button>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      <Modal
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filter vegetables"
        description="Narrow down today's fresh picks."
        size="sm"
      >
        <FilterPanel
          {...filterProps}
          onClose={() => setFiltersOpen(false)}
        />
      </Modal>
    </div>
  );
}
