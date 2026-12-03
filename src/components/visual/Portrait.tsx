"use client";

import Image from "next/image";
import { useState } from "react";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

/**
 * Portrait with a monogram fallback, so the layout is never broken by a
 * missing or slow image. A plain raised surface with a hairline — the photo
 * is the content, so nothing is laid over it.
 */
export default function Portrait({
  src = "/selva-headshot.jpg",
  priority = false,
  sizes = "(max-width: 768px) 60vw, 320px",
  className,
  rounded = "full",
}: {
  src?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
  rounded?: "full" | "arch";
}) {
  const [failed, setFailed] = useState(false);
  const radius = rounded === "full" ? "rounded-full" : "rounded-card";

  return (
    <div className={cn("relative overflow-hidden bg-surface-2", radius, className)}>
      {/* Monogram fallback sits underneath and shows through if the file is absent */}
      <div aria-hidden={!failed} className="absolute inset-0 grid place-items-center bg-surface-2">
        <span className="font-mono text-3xl text-ink-3">{site.initials}</span>
      </div>

      {!failed && (
        <Image
          src={src}
          alt={site.portraitAlt}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
          className="object-cover object-[center_22%]"
        />
      )}

      <div aria-hidden="true" className={cn("absolute inset-0 border border-line-2", radius)} />
    </div>
  );
}
