"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FileText, Menu, X, ArrowUpRight } from "lucide-react";
import { contactChannels, navItems, site } from "@/content/site";
import OrbitMark from "@/components/visual/OrbitMark";
import { cn } from "@/lib/cn";

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

// Secondary control: hairline, raised surface, control radius. Shared by the
// Resume action and the menu button so the header has one button style.
const control =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-control border border-line-2 bg-surface-2 text-sm font-medium text-ink transition-colors duration-150 ease-[var(--ease)] hover:border-line-bright hover:bg-surface-3";

/**
 * The site's one Resume action. It lives in the header at every breakpoint —
 * labelled on desktop, icon-only beside the menu button on phones — and opens
 * the PDF in a new tab, said so to screen readers.
 */
function ResumeAction({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href={site.resumeFile}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={compact ? "Resume (PDF, opens in a new tab)" : undefined}
      className={cn(control, compact ? "w-11" : "px-4")}
    >
      <FileText aria-hidden="true" className="size-4 text-ink-2" strokeWidth={1.5} />
      {!compact && (
        <>
          Resume
          <span className="sr-only"> (PDF, opens in a new tab)</span>
        </>
      )}
    </a>
  );
}

export default function Nav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the drawer on navigation — adjusted during render, so the drawer
  // never paints open for a frame on the new route.
  const [drawerRoute, setDrawerRoute] = useState(pathname);
  if (drawerRoute !== pathname) {
    setDrawerRoute(pathname);
    if (open) setOpen(false);
  }

  // While open: lock the page, move focus in, keep Tab cycling between the
  // trigger and the drawer's links, close on Escape, restore focus on close.
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    const focusables = () => {
      const nodes = panel?.querySelectorAll<HTMLElement>("a[href], button:not([disabled])") ?? [];
      return [trigger, ...Array.from(nodes)].filter(Boolean) as HTMLElement[];
    };
    focusables()[1]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }
      if (e.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? items[(i <= 0 ? items.length : i) - 1] : items[(i + 1) % items.length];
      e.preventDefault();
      next.focus();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // The page behind the drawer is out of reach for keyboard and screen
    // readers too, not just visually covered. The header (with the trigger) stays live.
    const behind = Array.from(document.querySelectorAll<HTMLElement>("main, footer"));
    behind.forEach((el) => el.setAttribute("inert", ""));

    // Widening past the desktop breakpoint hides the drawer; release the lock
    // so the page can't be left frozen with no visible way out.
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = (ev: MediaQueryListEvent) => ev.matches && setOpen(false);
    mq.addEventListener("change", onMq);

    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      document.body.style.overflow = prev;
      behind.forEach((el) => el.removeAttribute("inert"));
      if (panel?.contains(document.activeElement)) trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <a
        href="#main"
        className="sr-only-focusable fixed top-3 left-3 z-[70] rounded-control bg-ink px-4 py-2 text-sm font-medium text-void"
      >
        Skip to content
      </a>

      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b py-3 transition-colors duration-200 ease-[var(--ease)]",
          scrolled || open ? "border-line bg-void/85" : "border-transparent bg-transparent",
        )}
      >
        <nav aria-label="Primary" className="shell-wide flex items-center justify-between gap-3">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className="flex min-h-11 min-w-0 items-center gap-3 rounded-control pr-2"
            aria-label={`${site.name} — home`}
          >
            <OrbitMark />
            <span className="truncate text-base font-medium text-ink sm:text-lg">
              Selvakumar
              <span className="hidden text-ink-3 sm:inline lg:hidden xl:inline"> Manoharan</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-9 items-center whitespace-nowrap rounded-control px-3 text-sm transition-colors duration-150 ease-[var(--ease)]",
                    active ? "bg-surface-2 font-medium text-ink" : "text-ink-2 hover:text-ink",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden lg:block">
              <ResumeAction />
            </span>
            <span className="lg:hidden">
              <ResumeAction compact />
            </span>

            <button
              ref={triggerRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls={open ? "mobile-nav" : undefined}
              className={cn(control, "px-4 lg:hidden")}
            >
              {open ? (
                <X aria-hidden="true" className="size-4 text-ink-2" strokeWidth={1.5} />
              ) : (
                <Menu aria-hidden="true" className="size-4 text-ink-2" strokeWidth={1.5} />
              )}
              {open ? "Close" : "Menu"}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 bg-void lg:hidden"
            role="dialog"
            aria-label="Site menu"
          >
            <div
              ref={panelRef}
              className="flex h-full flex-col overflow-y-auto overscroll-contain px-[var(--shell-pad)] pt-24 pb-10"
            >
              <div className="m-auto w-full">
                <ul>
                  {navItems.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-baseline gap-4 border-b border-line py-3 text-[1.25rem] font-medium transition-colors duration-150 ease-[var(--ease)]",
                            active ? "text-ink" : "text-ink-2 hover:text-ink",
                          )}
                        >
                          <span className="mono-label w-6 shrink-0">{item.index}</span>
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <ul className="mt-8 flex flex-col gap-2">
                  {contactChannels.map((c) => (
                    <li key={c.id}>
                      <a
                        href={c.href}
                        onClick={() => setOpen(false)}
                        {...(c.external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                        className="mono-meta inline-flex min-h-9 items-center gap-2 text-ink-2 transition-colors duration-150 ease-[var(--ease)] hover:text-ink"
                      >
                        {c.id === "email" ? c.value : c.label}
                        {c.external && <ArrowUpRight aria-hidden="true" className="size-4" strokeWidth={1.5} />}
                        {c.external && <span className="sr-only"> (opens in a new tab)</span>}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
