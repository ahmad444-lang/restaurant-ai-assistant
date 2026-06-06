import Link from "next/link";
import ChatWidget from "@/app/components/ChatWidget";
import RestaurantSidebar from "@/app/components/RestaurantSidebar";

const menuItems = [
  {
    name: "Malai Tikka Pizza",
    category: "Pizza",
    price: "Rs. 1,850",
    image:
      "https://images.pexels.com/photos/2147491/pexels-photo-2147491.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Pepperoni Pizza",
    category: "Pizza",
    price: "Rs. 2,150",
    image:
      "https://images.pexels.com/photos/825661/pexels-photo-825661.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Creamy Tikka Pizza",
    category: "Pizza",
    price: "Rs. 1,950",
    image:
      "https://images.pexels.com/photos/2619967/pexels-photo-2619967.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Crispy Zinger Burger",
    category: "Burgers",
    price: "Rs. 790",
    image:
      "https://images.pexels.com/photos/1639557/pexels-photo-1639557.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Double Cheese Burger",
    category: "Burgers",
    price: "Rs. 990",
    image:
      "https://images.pexels.com/photos/156114/pexels-photo-156114.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Loaded Fries",
    category: "Starters",
    price: "Rs. 650",
    image:
      "https://images.pexels.com/photos/1583884/pexels-photo-1583884.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Garlic Bread",
    category: "Starters",
    price: "Rs. 550",
    image:
      "https://images.pexels.com/photos/4109084/pexels-photo-4109084.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Chicken Wings",
    category: "Starters",
    price: "Rs. 890",
    image:
      "https://images.pexels.com/photos/2338407/pexels-photo-2338407.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Alfredo Pasta",
    category: "Pasta",
    price: "Rs. 1,250",
    image:
      "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Chocolate Lava Cake",
    category: "Desserts",
    price: "Rs. 690",
    image:
      "https://images.pexels.com/photos/3026804/pexels-photo-3026804.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Chocolate Shake",
    category: "Drinks",
    price: "Rs. 520",
    image:
      "https://images.pexels.com/photos/3727250/pexels-photo-3727250.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  {
    name: "Mint Margarita",
    category: "Drinks",
    price: "Rs. 450",
    image:
      "https://images.pexels.com/photos/96974/pexels-photo-96974.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
];

const categories = [
  "All",
  "Pizza",
  "Burgers",
  "Starters",
  "Pasta",
  "Desserts",
  "Drinks",
];

export default function FullMenuPage() {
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
                <p className="text-xl font-black">Full Menu</p>
                <p className="text-xs text-zinc-500">RestoAI Pizza Demo</p>
              </div>
            </Link>
          </div>

          <div className="flex gap-3">
            <Link
              href="/demo/pizza/deals"
              className="rounded-full border px-5 py-3 text-sm font-black hover:bg-zinc-100"
            >
              Deals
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
            Full restaurant menu
          </p>
          <h1 className="mt-3 text-5xl font-black">Explore everything</h1>
          <p className="mt-5 max-w-2xl text-zinc-300">
            Pizza, burgers, starters, pasta, desserts and drinks — all in one
            professional menu page.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex flex-wrap gap-3">
          {categories.map((category) => (
            <button
              key={category}
              className={`rounded-full px-5 py-3 text-sm font-black ${
                category === "All"
                  ? "bg-orange-500 text-white"
                  : "border bg-white text-zinc-700 hover:bg-orange-50"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
          {menuItems.map((item) => (
            <article
              key={item.name}
              className="overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="h-52 bg-orange-50">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-5">
                <p className="text-xs font-black uppercase tracking-widest text-orange-500">
                  {item.category}
                </p>
                <h3 className="mt-2 text-xl font-black">{item.name}</h3>
                <p className="mt-3 text-lg font-black text-zinc-700">
                  {item.price}
                </p>

                <button className="mt-5 w-full rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white hover:bg-orange-600">
                  Add / Order
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="delivery" className="mx-auto max-w-7xl px-6 pb-16">
        <div className="rounded-[2rem] bg-orange-50 p-8">
          <p className="text-sm font-black uppercase tracking-[0.2em] text-orange-500">
            Delivery Areas
          </p>
          <h2 className="mt-3 text-3xl font-black">
            Gulberg, DHA, Johar Town, Model Town
          </h2>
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