import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Clock3,
  HeartHandshake,
  Leaf,
  PackageCheck,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { api, getErrorMessage } from "../lib/api";
import { POPULAR_SEARCHES } from "../lib/constants";
import { formatNumber } from "../lib/format";
import { cn } from "../lib/cn";
import ProductCard from "../components/ProductCard";
import ProductImage from "../components/ProductImage";
import SectionHeading from "../components/SectionHeading";
import { ProductCardSkeleton, ProductGridSkeleton } from "../components/ui/Skeleton";
import Button from "../components/ui/Button";

const FEATURES = [
  {
    icon: Clock3,
    title: "10-minute delivery",
    description: "From our farm store to your kitchen",
  },
  {
    icon: Leaf,
    title: "Farm fresh",
    description: "Harvested and packed the same day",
  },
  {
    icon: Wallet,
    title: "Honest prices",
    description: "Everyday low prices, real discounts",
  },
  {
    icon: PackageCheck,
    title: "Easy returns",
    description: "Not happy? We'll make it right",
  },
];

const TESTIMONIALS = [
  {
    name: "Ananya Mehta",
    role: "Home chef · New Delhi",
    initials: "AM",
    quote:
      "The spinach and coriander are genuinely fresh — not wilted like the local market. My weekly sabzi run is sorted.",
    color: "bg-brand-100 text-brand-800",
  },
  {
    name: "Rahul Verma",
    role: "Dad of two · Noida",
    initials: "RV",
    quote:
      "Ordered at 7:40 pm and dinner was on the table by 8. The tomatoes actually taste like tomatoes. Impressive.",
    color: "bg-amber-100 text-amber-800",
  },
  {
    name: "Sneha Iyer",
    role: "Fitness coach · Gurugram",
    initials: "SI",
    quote:
      "The exotic section is my favourite — broccoli, mushrooms and cherry tomatoes always look restaurant quality.",
    color: "bg-sky-100 text-sky-800",
  },
];

function CategoryCard({ category }) {
  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="group relative overflow-hidden rounded-3xl border border-white/80 p-4 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-card"
      style={{ backgroundColor: category.color }}
    >
      <div className="flex items-start justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white/75 text-lg shadow-sm">
          {category.icon}
        </span>
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/70 text-ink-600 transition group-hover:bg-ink-900 group-hover:text-white">
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-extrabold leading-5 text-ink-900">
            {category.name}
          </h3>
          <p className="mt-0.5 text-[11px] font-semibold text-ink-500">
            {category.productCount} {category.productCount === 1 ? "item" : "items"}
          </p>
        </div>
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-white bg-white shadow-soft">
          <ProductImage
            product={{ image: category.image, name: category.name, category: category.slug }}
            className="h-full w-full rounded-full"
          />
        </div>
      </div>
    </Link>
  );
}

function PromoCard({ eyebrow, title, description, image, href, tone }) {
  return (
    <Link
      to={href}
      className={cn(
        "group relative flex min-h-[210px] items-center overflow-hidden rounded-4xl border border-white/70 p-6 shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-card sm:p-8",
        tone
      )}
    >
      <div className="relative z-10 max-w-[62%]">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-brand-800/70">
          {eyebrow}
        </p>
        <h3 className="mt-2 text-2xl font-extrabold leading-tight text-ink-900 sm:text-3xl">
          {title}
        </h3>
        <p className="mt-2 text-xs leading-5 text-ink-600 sm:text-sm">{description}</p>
        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3.5 py-2 text-xs font-extrabold text-brand-800 shadow-sm transition group-hover:bg-ink-900 group-hover:text-white">
          Shop the edit <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
      <div className="pointer-events-none absolute -bottom-8 -right-8 h-44 w-44 rotate-6 overflow-hidden rounded-full border-4 border-white/80 shadow-lift sm:-right-4 sm:h-52 sm:w-52">
        <ProductImage
          product={{ image, name: title, category: "fresh-vegetables" }}
          className="h-full w-full rounded-full"
        />
      </div>
      <span className="absolute -right-10 -top-10 h-28 w-28 rounded-full border border-white/70" />
    </Link>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [heroQuery, setHeroQuery] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [categoryRes, productRes] = await Promise.all([
        api.get("/categories"),
        api.get("/products", { params: { limit: 48, sort: "popular" } }),
      ]);
      setCategories(categoryRes.data.categories || []);
      setProducts(productRes.data.products || []);
    } catch (err) {
      setError(getErrorMessage(err, "We couldn't load the fresh produce. Please try again."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const heroProduct =
    products.find((product) => product.slug === "tomato-hybrid") || products[0];
  const broccoli =
    products.find((product) => product.category === "exotic-vegetables") || products[2];
  const carrot = products.find((product) => product.category === "roots-tubers");
  const leafy = products.find((product) => product.category === "leafy-greens");

  const deals = useMemo(
    () => [...products].sort((a, b) => b.discount - a.discount).slice(0, 5),
    [products]
  );

  const bestsellers = useMemo(() => {
    const featured = products.filter((product) => product.featured);
    const rest = products.filter((product) => !product.featured);
    return [...featured, ...rest].slice(0, 10);
  }, [products]);

  const submitHeroSearch = (event) => {
    event.preventDefault();
    const value = heroQuery.trim();
    navigate(value ? `/products?search=${encodeURIComponent(value)}` : "/products");
  };

  return (
    <div>
      {/* ---------------------------------------------------------- Hero */}
      <section className="container-px pt-5 sm:pt-7">
        <div className="relative overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br from-brand-100 via-[#f8fbf1] to-cream-100 shadow-soft sm:rounded-[2.75rem]">
          <div className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-brand-200/50 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 right-1/3 h-72 w-72 rounded-full bg-sun-300/30 blur-3xl" />
          <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />

          <div className="relative grid gap-8 px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:px-14 lg:py-14">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-200/80 bg-white/80 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-800 shadow-sm backdrop-blur">
                <Sparkles className="h-3.5 w-3.5 text-sun-500" />
                Farm to door in 10 minutes
              </span>

              <h1 className="mt-4 text-balance text-[2.15rem] font-extrabold leading-[1.06] tracking-[-0.045em] text-ink-900 sm:text-5xl lg:text-[3.4rem]">
                Fresh vegetables,
                <br />
                <span className="font-display font-semibold italic text-brand-700">
                  delivered in minutes.
                </span>
              </h1>

              <p className="mt-4 max-w-lg text-sm leading-6 text-ink-600 sm:text-base sm:leading-7">
                Hand-picked greens, crunchy staples and chef-favourite exotics —
                straight from trusted farms to your kitchen. No queues, no wilted
                leaves, no compromises.
              </p>

              <form
                onSubmit={submitHeroSearch}
                className="mt-6 flex max-w-lg items-center gap-2 rounded-2xl border border-white bg-white p-1.5 shadow-soft"
              >
                <Search className="ml-2 h-4 w-4 shrink-0 text-ink-400" />
                <input
                  value={heroQuery}
                  onChange={(event) => setHeroQuery(event.target.value)}
                  placeholder="What's on your shopping list?"
                  aria-label="Search fresh vegetables"
                  className="h-10 min-w-0 flex-1 bg-transparent text-sm font-medium text-ink-900 outline-none placeholder:text-ink-400"
                />
                <button
                  type="submit"
                  className="h-10 shrink-0 rounded-xl bg-brand-700 px-4 text-xs font-extrabold uppercase tracking-wide text-white transition hover:bg-brand-800 sm:px-5"
                >
                  Search
                </button>
              </form>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-ink-500">Popular:</span>
                {POPULAR_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    to={`/products?search=${encodeURIComponent(term)}`}
                    className="rounded-full border border-ink-200/70 bg-white/60 px-2.5 py-1 text-[10px] font-bold text-ink-600 transition hover:border-brand-300 hover:bg-white hover:text-brand-800"
                  >
                    {term}
                  </Link>
                ))}
              </div>

              <div className="mt-7 flex items-center gap-5 sm:gap-7">
                <div>
                  <p className="text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
                    {loading ? "30+" : `${products.length}+`}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-500">
                    Fresh picks
                  </p>
                </div>
                <span className="h-8 w-px bg-ink-200" />
                <div>
                  <p className="text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
                    10 min
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-500">
                    Avg. delivery
                  </p>
                </div>
                <span className="h-8 w-px bg-ink-200" />
                <div>
                  <p className="flex items-center gap-1 text-xl font-extrabold tracking-tight text-ink-900 sm:text-2xl">
                    4.8 <Star className="h-4 w-4 fill-sun-400 text-sun-400" />
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-500">
                    12k+ happy homes
                  </p>
                </div>
              </div>

              {/* Mobile visual strip */}
              <div className="mt-6 flex items-center gap-3 lg:hidden">
                {[heroProduct, broccoli, carrot].filter(Boolean).map((product, index) => (
                  <div
                    key={product._id || index}
                    className="h-16 w-16 overflow-hidden rounded-full border-2 border-white bg-white shadow-soft"
                  >
                    <ProductImage product={product} className="h-full w-full rounded-full" />
                  </div>
                ))}
                <p className="max-w-[150px] text-[11px] font-semibold leading-5 text-ink-500">
                  Picked today. At your door in 10 minutes.
                </p>
              </div>
            </div>

            {/* Hero visual */}
            <div className="relative hidden min-h-[420px] lg:block">
              <div className="absolute inset-8 rounded-full bg-brand-300/30 blur-3xl" />
              <div className="absolute inset-0 rounded-full border border-white/70" />
              <div className="absolute inset-7 rounded-full border border-dashed border-brand-300/70" />
              <div className="absolute inset-[13%] overflow-hidden rounded-full border-[10px] border-white bg-cream-50 shadow-lift">
                <ProductImage
                  product={heroProduct || { name: "Fresh tomato", category: "fresh-vegetables" }}
                  eager
                  className="h-full w-full"
                />
              </div>

              <div className="absolute -left-2 top-8 flex animate-float items-center gap-2.5 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lift backdrop-blur">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-brand-700">
                  <Clock3 className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                    At your door
                  </p>
                  <p className="text-sm font-extrabold text-ink-900">in 10 minutes</p>
                </div>
              </div>

              <div className="absolute -right-2 bottom-16 flex animate-float-slow items-center gap-2.5 rounded-2xl border border-white/80 bg-white/95 p-3 shadow-lift backdrop-blur">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-sun-100 text-sun-600">
                  <Truck className="h-4 w-4 text-amber-600" />
                </span>
                <div className="leading-tight">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">
                    On orders above ₹199
                  </p>
                  <p className="text-sm font-extrabold text-ink-900">Free delivery</p>
                </div>
              </div>

              <div className="absolute -left-4 bottom-4 flex items-center gap-2 rounded-2xl border border-white/80 bg-ink-900 px-3.5 py-2.5 text-white shadow-lift">
                <Star className="h-4 w-4 fill-sun-400 text-sun-400" />
                <div className="leading-tight">
                  <p className="text-sm font-extrabold">4.8 / 5</p>
                  <p className="text-[9px] font-bold uppercase tracking-wide text-ink-300">
                    12,000+ reviews
                  </p>
                </div>
              </div>

              {broccoli ? (
                <div className="absolute -bottom-2 right-6 h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-white shadow-lift">
                  <ProductImage product={broccoli} className="h-full w-full rounded-full" />
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Feature strip */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-5 sm:grid-cols-4 sm:gap-3">
          {FEATURES.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="flex items-center gap-2.5 rounded-2xl border border-ink-100 bg-white p-3 shadow-sm sm:p-3.5"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-extrabold text-ink-900 sm:text-xs">
                  {title}
                </p>
                <p className="truncate text-[9px] font-medium text-ink-400 sm:text-[10px]">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {error ? (
        <div className="container-px mt-10">
          <div className="flex flex-col items-center gap-3 rounded-3xl border border-rose-200 bg-rose-50 px-6 py-8 text-center">
            <p className="text-sm font-semibold text-rose-700">{error}</p>
            <Button variant="outline" size="sm" onClick={load}>
              Try again
            </Button>
          </div>
        </div>
      ) : null}

      {/* ------------------------------------------------------ Categories */}
      <section className="container-px pt-10 sm:pt-14">
        <SectionHeading
          eyebrow="Shop by category"
          title="What's fresh today?"
          description="Everything you need for the week, sorted into easy little baskets."
          action={
            <Link
              to="/products"
              className="group inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700"
            >
              View all
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-5">
          {loading
            ? Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="skeleton h-[142px] rounded-3xl" />
              ))
            : categories.map((category) => (
                <CategoryCard key={category.slug} category={category} />
              ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- Deals */}
      <section className="container-px pt-10 sm:pt-14">
        <SectionHeading
          eyebrow="Save while it's fresh"
          title="Today's fresh deals"
          description="Biggest markdowns on this morning's harvest. Once they're gone, they're gone."
          action={
            <Link
              to="/products?sort=discount"
              className="group inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700"
            >
              All offers
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          }
        />
        {loading ? (
          <ProductGridSkeleton count={5} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {deals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ----------------------------------------------------- Promo cards */}
      <section className="container-px pt-10 sm:pt-14">
        <div className="grid gap-3 md:grid-cols-2">
          <PromoCard
            eyebrow="Green & good"
            title="Leafy greens for your glow"
            description="Washed, trimmed and ready to toss into salads, smoothies and sabzis."
            image={leafy?.image}
            href="/products?category=leafy-greens"
            tone="bg-gradient-to-br from-[#e8f8e9] via-[#f4fbf0] to-[#fef7dd]"
          />
          <PromoCard
            eyebrow="Chef's favourites"
            title="A little exotic, a lot delicious"
            description="Broccoli, mushrooms, cherry tomatoes and more for your weekend menu."
            image={broccoli?.image}
            href="/products?category=exotic-vegetables"
            tone="bg-gradient-to-br from-[#fff3e5] via-[#fdf8ef] to-[#edf7e8]"
          />
        </div>
      </section>

      {/* ------------------------------------------------------ Bestsellers */}
      <section className="container-px pt-10 sm:pt-14">
        <SectionHeading
          eyebrow="Loved by your neighbours"
          title="Bestselling veggies"
          description="The staples that keep finding their way into 12,000+ kitchens every week."
          action={
            <Link
              to="/products"
              className="group inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-700"
            >
              Shop all
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          }
        />
        {loading ? (
          <ProductGridSkeleton count={10} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {bestsellers.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* ------------------------------------------------------------ Why us */}
      <section id="why-us" className="container-px pt-12 sm:pt-16">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-ink-900 px-5 py-10 text-white sm:rounded-[2.75rem] sm:px-10 sm:py-14 lg:px-14">
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-sun-400/10 blur-3xl" />
          <div className="relative grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-brand-300">
                The VK MART difference
              </p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                Better produce.
                <br />
                <span className="font-display font-semibold italic text-brand-300">
                  Less fuss.
                </span>
              </h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-ink-300">
                We work directly with growers, check every crate, and keep the
                journey short. That means crisp vegetables, honest prices and a
                delivery you can set your watch to.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button as={Link} to="/products" variant="primary" className="bg-brand-700 hover:bg-brand-800">
                  Start shopping <ArrowRight className="h-4 w-4" />
                </Button>
                <Link
                  to="/track"
                  className="inline-flex h-11 items-center gap-2 rounded-2xl border border-white/15 px-5 text-sm font-bold text-white transition hover:bg-white/10"
                >
                  Track an order
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  icon: BadgeCheck,
                  title: "Quality checked",
                  text: "Every batch inspected for freshness and size.",
                },
                {
                  icon: Leaf,
                  title: "Direct from farms",
                  text: "Fewer hands, shorter journeys, better produce.",
                },
                {
                  icon: Clock3,
                  title: "10-minute promise",
                  text: "Chilled, packed and dispatched in minutes.",
                },
                {
                  icon: HeartHandshake,
                  title: "No-questions returns",
                  text: "Anything less than fresh? We'll refund it.",
                },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500/20 text-brand-300">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 text-sm font-extrabold">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-ink-300">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------- Testimonials */}
      <section className="container-px pt-12 sm:pt-16">
        <SectionHeading
          eyebrow="Happy kitchens"
          title="Loved by real cooks"
          description="A few notes from the people who shop with us every week."
          action={
            <div className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 shadow-sm ring-1 ring-ink-100">
              <div className="flex -space-x-2">
                {["AM", "RV", "SI", "KP"].map((initials, index) => (
                  <span
                    key={initials}
                    className={cn(
                      "grid h-7 w-7 place-items-center rounded-full border-2 border-white text-[9px] font-extrabold",
                      index % 2 === 0
                        ? "bg-brand-100 text-brand-800"
                        : "bg-cream-200 text-ink-700"
                    )}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <span className="text-xs font-extrabold text-ink-700">
                {formatNumber(12400)}+ happy homes
              </span>
            </div>
          }
        />
        <div className="grid gap-3 md:grid-cols-3">
          {TESTIMONIALS.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex h-full flex-col rounded-3xl border border-ink-100 bg-white p-5 shadow-sm transition hover:shadow-card"
            >
              <div className="flex items-center gap-1 text-sun-400">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-sm leading-6 text-ink-600">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-5 flex items-center gap-2.5">
                <span
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-full text-[10px] font-extrabold",
                    testimonial.color
                  )}
                >
                  {testimonial.initials}
                </span>
                <div>
                  <p className="text-xs font-extrabold text-ink-900">{testimonial.name}</p>
                  <p className="text-[10px] font-medium text-ink-400">{testimonial.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* --------------------------------------------------------- CTA banner */}
      <section className="container-px pt-12 sm:pt-16">
        <div className="relative overflow-hidden rounded-[2.25rem] border border-brand-200 bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-6 py-9 text-white shadow-card sm:rounded-[2.75rem] sm:px-10 sm:py-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-400/20 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 right-1/3 h-52 w-52 rounded-full bg-sun-400/15 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-100 ring-1 ring-inset ring-white/15">
                <Sparkles className="h-3 w-3 text-sun-300" /> New customer offer
              </span>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight sm:text-3xl">
                Get 10% off your first basket
              </h2>
              <p className="mt-2 text-sm leading-6 text-brand-100">
                Use code <span className="rounded-md bg-white/15 px-1.5 py-0.5 font-extrabold text-white">FRESH10</span>{" "}
                at checkout. Valid on orders above ₹199.
              </p>
            </div>
            <Button
              as={Link}
              to="/products"
              className="shrink-0 bg-sun-400 text-brand-950 hover:bg-sun-300"
            >
              Shop fresh picks <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
