import { useEffect, useState } from "react";
import { emojiForProduct } from "../lib/constants";
import { cn } from "../lib/cn";

export default function ProductImage({
  product,
  className,
  imgClassName,
  eager = false,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [product?.image]);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-cream-100",
        className
      )}
    >
      <span
        className="pointer-events-none absolute inset-0 grid place-items-center text-6xl opacity-70"
        aria-hidden="true"
      >
        {emojiForProduct(product)}
      </span>
      {!failed && product?.image ? (
        <img
          src={product.image}
          alt={product.name || "Fresh vegetable"}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className={cn(
            "relative h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]",
            imgClassName
          )}
        />
      ) : null}
    </div>
  );
}
