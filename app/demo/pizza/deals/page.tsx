import Link from "next/link";

import ChatWidget from "@/app/components/ChatWidget";
import RestaurantSidebar from "@/app/components/RestaurantSidebar";

const deals = [
  {
    name: "Duo Feast",
    price: "Rs. 2,450",
    description:
      "1 large pizza, loaded fries and 2 drinks. Perfect deal for 2 people.",
    image:
      "https://images.pexels.com/photos/2147491/pexels-photo-2147491.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Family Table",
    price: "Rs. 4,950",
    description:
      "2 large pizzas, wings, garlic bread, fries and 1.5L drink for a family meal.",
    image:
      "https://images.pexels.com/photos/4109122/pexels-photo-4109122.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Burger Combo",
    price: "Rs. 1,650",
    description:
      "2 crispy burgers, fries and 2 drinks. Best for quick lunch or dinner.",
    image:
      "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Party Box",
    price: "Rs. 7,950",
    description:
      "3 large pizzas, wings, loaded fries, garlic bread and 2 large drinks.",
    image:
      "https://images.pexels.com/photos/5903273/pexels-photo-5903273.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
];

export default function DealsPage() {
  return (
    <main className="min-h-screen bg-white text-zinc-950">
      <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <RestaurantSidebar />

            <Link href="/demo/pizza" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 text-xl font-black text-white">
                R
              </div>
              <div>
                <p className="text-xl font-black">Restaurant Deals</p>
                <p className="text-xs text-zinc-500">RestoAI Pizza Demo</p>
              </div>
            </Link>
          </div>

          <div className="flex gap-3">
            <Link
              href="/demo/pizza/menu"
              className="rounded-full border px-5 py-3 text-sm font-black hover:bg-zinc-100"
            >
              Full Menu
            </Link>

            <Link
              href="/demo/pizza"
              className="rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white hover:bg-orange-600"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </header>

      <section className="bg-zinc-950 px-6 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-400">
            Restaurant offers
          </p>
          <h1 className="mt-3 text-5xl font-black">Deals & Combos</h1>
          <p className="mt-5 max-w-2xl text-zinc-300">
            A dedicated deals page helps customers quickly choose the right
            offer. The AI assistant can recommend these based on people count.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-6 md:grid-cols-2">
          {deals.map((deal) => (
            <article
              key={deal.name}
              className="overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <img
                src={deal.image}
                alt={deal.name}
                className="h-72 w-full object-cover"
              />

              <div className="p-8">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                  Special offer
                </p>
                <h2 className="mt-3 text-3xl font-black">{deal.name}</h2>
                <p className="mt-4 leading-7 text-zinc-600">
                  {deal.description}
                </p>
                <p className="mt-6 text-3xl font-black text-orange-500">
                  {deal.price}
                </p>

                <button className="mt-6 rounded-full bg-orange-500 px-6 py-3 text-sm font-black text-white hover:bg-orange-600">
                  Order This Deal
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="delivery" className="mx-auto max-w-7xl px-6 pb-10">
        <div className="rounded-[2rem] bg-orange-50 p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
            Delivery Areas
          </p>
          <h2 className="mt-3 text-3xl font-black">
            Gulberg, DHA, Johar Town, Model Town
          </h2>
          <p className="mt-3 text-zinc-600">
            Delivery availability may vary by branch and order time.
          </p>
        </div>
      </section>

      <section id="contact" className="mx-auto max-w-7xl px-6 pb-16">
        <div className="rounded-[2rem] border p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
            Contact Us
          </p>
          <h2 className="mt-3 text-3xl font-black">0300-0000000</h2>
          <p className="mt-3 text-zinc-600">
            For orders, complaints and delivery confirmation, contact the branch.
          </p>
        </div>
      </section>

      <ChatWidget />
    </main>
  );
}