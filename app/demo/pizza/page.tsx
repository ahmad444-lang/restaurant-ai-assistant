import Link from "next/link";

import ChatWidget from "@/app/components/ChatWidget";
import OrderForm from "@/app/components/OrderForm";
import RestaurantSidebar from "@/app/components/RestaurantSidebar";

const popularItems = [
  {
    name: "Malai Tikka Pizza",
    category: "Pizza",
    price: "Rs. 1,850",
    image:
      "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Crispy Zinger Burger",
    category: "Burger",
    price: "Rs. 790",
    image:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Loaded Fries",
    category: "Starter",
    price: "Rs. 650",
    image:
      "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=1200&q=80",
  },
];

const dealPreview = [
  {
    name: "Duo Feast",
    price: "Rs. 2,450",
    description: "1 large pizza, loaded fries and 2 drinks. Best for 2 people.",
    image:
      "https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=1200&q=80",
  },
  {
    name: "Family Table",
    price: "Rs. 4,950",
    description: "2 large pizzas, wings, garlic bread, fries and 1.5L drink.",
    image:
      "https://images.unsplash.com/photo-1541745537411-b8046dc6d66c?auto=format&fit=crop&w=1200&q=80",
  },
];

export default function PizzaDemoPage() {
  return (
    <main className="min-h-screen bg-white text-zinc-950">
      <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <RestaurantSidebar />

            <Link href="/demo/pizza" className="flex min-w-0 items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xl font-black text-white">
                R
              </div>

              <div className="min-w-0">
                <p className="truncate text-lg font-black sm:text-xl">
                  RestoAI Pizza
                </p>
                <p className="truncate text-xs text-zinc-500">
                  Premium demo restaurant
                </p>
              </div>
            </Link>
          </div>

          <div className="hidden flex-1 justify-center px-8 lg:flex">
            <div className="w-full max-w-xl rounded-2xl border bg-zinc-50 px-5 py-3 text-zinc-400">
              🔍 Search pizza, burgers, deals...
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <Link
              href="/demo/pizza/menu"
              className="hidden rounded-full border px-5 py-3 text-sm font-black hover:bg-zinc-100 md:inline-flex"
            >
              Full Menu
            </Link>

            <Link
              href="/demo/pizza/deals"
              className="hidden rounded-full border px-5 py-3 text-sm font-black hover:bg-zinc-100 md:inline-flex"
            >
              Deals
            </Link>

            <Link
              href="/demo/pizza/admin/orders"
              className="hidden rounded-full border px-5 py-3 text-sm font-black hover:bg-zinc-100 xl:inline-flex"
            >
              Dashboard
            </Link>

            <a
              href="#order"
              className="rounded-full bg-orange-500 px-4 py-3 text-sm font-black text-white hover:bg-orange-600 sm:px-5"
            >
              Order Now
            </a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#111111]">
        <img
          src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1800&q=80"
          alt="Pizza hero"
          className="h-[620px] w-full object-cover opacity-75"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-black/10" />

        <div className="absolute inset-0 mx-auto flex max-w-7xl items-center px-6">
          <div className="max-w-2xl text-white">
            <p className="mb-4 inline-flex rounded-full bg-orange-500 px-4 py-2 text-sm font-black">
              AI-powered restaurant demo
            </p>

            <h1 className="text-5xl font-black leading-tight md:text-7xl">
              Fresh food, smart ordering, instant AI help.
            </h1>

            <p className="mt-5 text-lg leading-8 text-zinc-200">
              Customers can explore popular items, view full menu, browse deals
              and chat with the restaurant assistant before ordering.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/demo/pizza/menu"
                className="rounded-full bg-orange-500 px-7 py-4 font-black text-white hover:bg-orange-600"
              >
                Explore Full Menu
              </Link>

              <Link
                href="/demo/pizza/deals"
                className="rounded-full bg-white px-7 py-4 font-black text-zinc-950 hover:bg-orange-100"
              >
                View Deals
              </Link>

              <a
                href="#order"
                className="rounded-full border border-white/30 px-7 py-4 font-black text-white hover:bg-white/10"
              >
                Start Order
              </a>

              <Link
                href="/demo/pizza/admin/orders"
                className="rounded-full border border-white/30 px-7 py-4 font-black text-white hover:bg-white/10"
              >
                Owner Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="menu" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
              Explore menu
            </p>
            <h2 className="mt-2 text-4xl font-black">Popular Items</h2>
          </div>

          <Link
            href="/demo/pizza/menu"
            className="w-fit rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white hover:bg-orange-600"
          >
            View Full Menu →
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {popularItems.map((item) => (
            <div
              key={item.name}
              className="group overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="h-60 bg-orange-50">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              </div>

              <div className="p-6 text-center">
                <p className="text-xs font-black uppercase tracking-widest text-orange-500">
                  {item.category}
                </p>

                <h3 className="mt-2 text-2xl font-black">{item.name}</h3>

                <p className="mt-3 text-xl font-black text-zinc-700">
                  {item.price}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-zinc-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-400">
                Deals preview
              </p>

              <h2 className="mt-2 text-4xl font-black">Featured Deals</h2>
            </div>

            <Link
              href="/demo/pizza/deals"
              className="w-fit rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white hover:bg-orange-600"
            >
              View All Deals →
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {dealPreview.map((deal) => (
              <div
                key={deal.name}
                className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.05]"
              >
                <img
                  src={deal.image}
                  alt={deal.name}
                  className="h-64 w-full object-cover"
                />

                <div className="p-8">
                  <h3 className="text-3xl font-black">{deal.name}</h3>

                  <p className="mt-4 leading-7 text-zinc-300">
                    {deal.description}
                  </p>

                  <p className="mt-6 text-3xl font-black text-orange-300">
                    {deal.price}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="delivery"
        className="mx-auto grid max-w-7xl gap-6 px-6 py-16 md:grid-cols-3"
      >
        <div className="rounded-[2rem] border bg-orange-50 p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
            Branch
          </p>

          <h3 className="mt-3 text-3xl font-black">Gulberg Lahore</h3>

          <p className="mt-4 text-zinc-600">Open daily from 12 PM - 1 AM</p>
        </div>

        <div className="rounded-[2rem] border bg-orange-50 p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
            Delivery
          </p>

          <h3 className="mt-3 text-3xl font-black">4 service zones</h3>

          <p className="mt-4 text-zinc-600">
            Gulberg, DHA, Johar Town and Model Town.
          </p>
        </div>

        <div className="rounded-[2rem] border bg-orange-50 p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
            Payment
          </p>

          <h3 className="mt-3 text-3xl font-black">Cash, Card, Transfer</h3>

          <p className="mt-4 text-zinc-600">
            AI assistant can answer payment and order questions.
          </p>
        </div>
      </section>

      <OrderForm />

      <footer
        id="contact"
        className="border-t px-6 py-8 text-center text-sm text-zinc-500"
      >
        RestoAI Pizza Demo — built to impress restaurant clients.
      </footer>

      <ChatWidget />
    </main>
  );
}