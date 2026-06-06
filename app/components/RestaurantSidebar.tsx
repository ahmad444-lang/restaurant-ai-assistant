"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

type NavItem = {
  label: string;
  href: string;
  icon: string;
  description: string;
  type?: "link" | "hash";
};

const customerLinks: NavItem[] = [
  {
    label: "Home",
    href: "/demo/pizza",
    icon: "🏠",
    description: "Main restaurant page",
  },
  {
    label: "Full Menu",
    href: "/demo/pizza/menu",
    icon: "🍕",
    description: "View all menu items",
  },
  {
    label: "Deals & Combos",
    href: "/demo/pizza/deals",
    icon: "🔥",
    description: "Browse restaurant deals",
  },
  {
    label: "Order Now",
    href: "#order",
    icon: "🛒",
    description: "Jump to checkout form",
    type: "hash",
  },
];

const infoLinks: NavItem[] = [
  {
    label: "Delivery Areas",
    href: "#delivery",
    icon: "🛵",
    description: "Gulberg, DHA, Johar Town, Model Town",
    type: "hash",
  },
  {
    label: "Contact / Branch",
    href: "#contact",
    icon: "📞",
    description: "Branch and support info",
    type: "hash",
  },
];

const ownerLinks: NavItem[] = [
  {
    label: "Orders Dashboard",
    href: "/demo/pizza/admin/orders",
    icon: "📋",
    description: "View customer order requests",
  },
];

function isActivePath(pathname: string, href: string) {
  if (href.includes("#")) return false;
  if (href === "/demo/pizza") return pathname === "/demo/pizza";

  return pathname.startsWith(href);
}

export default function RestaurantSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", closeOnEscape);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function closeSidebar() {
    setOpen(false);
  }

  function handleHashClick(href: string) {
    closeSidebar();

    const hash = href.replace("#", "");

    if (pathname !== "/demo/pizza") {
      router.push(`/demo/pizza#${hash}`);
      return;
    }

    setTimeout(() => {
      const element = document.getElementById(hash);

      if (element) {
        element.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } else {
        window.location.hash = hash;
      }
    }, 120);
  }

  function renderNavItem(item: NavItem) {
    const active = isActivePath(pathname, item.href);

    const baseClass = `flex w-full items-center gap-4 rounded-2xl border px-4 py-4 text-left transition ${
      active
        ? "border-orange-500 bg-orange-500 text-white shadow-lg shadow-orange-500/25"
        : "border-zinc-200 bg-white text-zinc-950 hover:border-orange-200 hover:bg-orange-50"
    }`;

    const iconClass = `flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${
      active ? "bg-white/20" : "bg-orange-100"
    }`;

    const content = (
      <>
        <span className={iconClass}>{item.icon}</span>

        <span className="min-w-0">
          <span className="block font-black">{item.label}</span>
          <span
            className={`mt-0.5 block text-xs leading-5 ${
              active ? "text-white/80" : "text-zinc-500"
            }`}
          >
            {item.description}
          </span>
        </span>
      </>
    );

    if (item.type === "hash") {
      return (
        <button
          key={item.label}
          type="button"
          onClick={() => handleHashClick(item.href)}
          className={baseClass}
        >
          {content}
        </button>
      );
    }

    return (
      <Link
        key={item.label}
        href={item.href}
        onClick={closeSidebar}
        className={baseClass}
      >
        {content}
      </Link>
    );
  }

  const sidebarOverlay =
    mounted && open
      ? createPortal(
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 999999,
            }}
          >
            <button
              type="button"
              aria-label="Close sidebar overlay"
              onClick={closeSidebar}
              style={{
                position: "fixed",
                inset: 0,
                width: "100vw",
                height: "100vh",
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(4px)",
              }}
            />

            <aside
              style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "380px",
                maxWidth: "92vw",
                height: "100vh",
                zIndex: 1000000,
              }}
              className="flex flex-col overflow-hidden bg-[#fafafa] shadow-2xl"
            >
              <div className="border-b bg-white p-5">
                <div className="flex items-center justify-between gap-4">
                  <Link
                    href="/demo/pizza"
                    onClick={closeSidebar}
                    className="flex min-w-0 items-center gap-3"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-xl font-black text-white shadow-lg shadow-orange-500/25">
                      R
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xl font-black leading-tight">
                        RestoAI Pizza
                      </p>
                      <p className="truncate text-xs font-medium text-zinc-500">
                        Smart restaurant demo
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={closeSidebar}
                    aria-label="Close sidebar"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg font-black text-zinc-700 transition hover:bg-zinc-200"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-5 rounded-2xl bg-zinc-950 p-4 text-white">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-300">
                    AI restaurant system
                  </p>
                  <p className="mt-2 text-sm leading-6 text-zinc-300">
                    Menu, deals, ordering, delivery, payments and owner dashboard
                    in one demo flow.
                  </p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div>
                  <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-zinc-400">
                    Customer pages
                  </p>

                  <nav className="space-y-3">
                    {customerLinks.map(renderNavItem)}
                  </nav>
                </div>

                <div className="mt-7">
                  <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-zinc-400">
                    Restaurant info
                  </p>

                  <nav className="space-y-3">
                    {infoLinks.map(renderNavItem)}
                  </nav>
                </div>

                <div className="mt-7">
                  <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-zinc-400">
                    Owner tools
                  </p>

                  <nav className="space-y-3">
                    {ownerLinks.map(renderNavItem)}
                  </nav>
                </div>

                <div className="mt-7 rounded-[1.5rem] border border-orange-100 bg-orange-50 p-5">
                  <p className="font-black text-orange-600">
                    Assistant features
                  </p>

                  <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-700">
                    <li>• Answers menu and deal questions</li>
                    <li>• Helps customers choose items</li>
                    <li>• Sends details to order form</li>
                    <li>• Blocks irrelevant or unsafe requests</li>
                  </ul>
                </div>
              </div>

              <div className="border-t bg-white p-5">
                <a
                  href="https://wa.me/923000000000"
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-full bg-zinc-950 px-5 py-4 text-center font-black text-white transition hover:bg-black"
                >
                  Order on WhatsApp
                </a>

                <p className="mt-3 text-center text-xs text-zinc-400">
                  Demo restaurant assistant · RestoAI
                </p>
              </div>
            </aside>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open restaurant sidebar"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-2xl font-black leading-none text-zinc-950 shadow-sm transition hover:border-orange-300 hover:bg-orange-50"
      >
        ☰
      </button>

      {sidebarOverlay}
    </>
  );
}