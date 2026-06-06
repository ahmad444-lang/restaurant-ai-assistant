import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0b0b0f] text-white">
      <header className="border-b border-white/10 bg-[#0b0b0f]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 text-xl font-black">
              R
            </div>
            <div>
              <p className="text-lg font-black">RestoAI</p>
              <p className="text-xs text-zinc-400">AI for Restaurants</p>
            </div>
          </div>

          <Link
            href="/demo/pizza"
            className="rounded-full bg-white px-5 py-3 text-sm font-black text-zinc-950 hover:bg-orange-100"
          >
            Open Restaurant Demo
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute left-0 top-0 h-[450px] w-[450px] rounded-full bg-orange-500/20 blur-3xl" />
        <div className="absolute right-0 top-20 h-[450px] w-[450px] rounded-full bg-red-500/20 blur-3xl" />

        <div className="relative mx-auto grid min-h-[88vh] max-w-7xl items-center gap-14 px-6 py-16 lg:grid-cols-2">
          <div>
            <p className="mb-5 inline-flex rounded-full border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-sm font-bold text-orange-300">
              Premium AI Restaurant Demo
            </p>

            <h1 className="text-5xl font-black leading-tight tracking-tight md:text-7xl">
              Turn restaurant visitors into customers with an AI assistant.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
              A professional restaurant demo with menu preview, full menu page,
              deals page, delivery information and a floating restaurant AI
              assistant.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/demo/pizza"
                className="rounded-full bg-orange-500 px-7 py-4 font-black text-white shadow-lg shadow-orange-500/25 hover:bg-orange-600"
              >
                View Restaurant Demo
              </Link>

              <Link
                href="/demo/pizza/menu"
                className="rounded-full border border-white/15 px-7 py-4 font-black text-white hover:bg-white/10"
              >
                View Full Menu
              </Link>

              <Link
                href="/demo/pizza/deals"
                className="rounded-full border border-white/15 px-7 py-4 font-black text-white hover:bg-white/10"
              >
                View Deals
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -inset-5 rounded-[2rem] bg-gradient-to-r from-orange-500 to-red-500 opacity-30 blur-2xl" />

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-zinc-900 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1400&q=80"
                alt="Restaurant AI demo"
                className="h-[520px] w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />

              <div className="absolute bottom-0 left-0 right-0 p-8">
                <p className="text-sm font-bold uppercase tracking-widest text-orange-300">
                  Live restaurant demo
                </p>
                <h2 className="mt-3 text-4xl font-black">
                  Pizza Restaurant Experience
                </h2>
                <p className="mt-3 max-w-xl text-zinc-200">
                  Show clients how their website can look with AI-assisted menu
                  guidance and order support.
                </p>

                <Link
                  href="/demo/pizza"
                  className="mt-6 inline-flex rounded-full bg-white px-6 py-3 font-black text-zinc-950 hover:bg-orange-100"
                >
                  Explore Demo
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}