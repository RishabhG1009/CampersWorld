import Link from "next/link";
import Image from "next/image";
import dbConnect from "@/lib/db";
import Campground from "@/models/Campground";
import "@/models/Review";
import HomeClient from "@/components/HomeClient";

const CATEGORIES = [
  {
    title: "Family Friendly",
    emoji: "👨‍👩‍👧‍👦",
    desc: "Safe spaces with activities for kids of all ages",
    img: "https://images.unsplash.com/photo-1523987355523-c7b5b0dd90a7?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Teen Adventure",
    emoji: "🧗",
    desc: "Thrilling spots for hiking, climbing & exploration",
    img: "https://images.unsplash.com/photo-1510312305653-8ed496efae75?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Romantic Getaways",
    emoji: "💑",
    desc: "Secluded sites perfect for couples seeking peace",
    img: "https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=600&q=80",
  },
  {
    title: "Pet Friendly",
    emoji: "🐕",
    desc: "Bring your furry friends along for the adventure",
    img: "https://images.unsplash.com/photo-1596492784531-6e6eb5ea9993?auto=format&fit=crop&w=600&q=80",
  },
];

const FEATURES = [
  { icon: "🌲", title: "500+ Campgrounds", desc: "Across mountains, lakes & forests" },
  { icon: "⭐", title: "Verified Reviews", desc: "Real ratings from real campers" },
  { icon: "🗺️", title: "Interactive Maps", desc: "Find the perfect spot visually" },
  { icon: "📸", title: "Photo Galleries", desc: "See before you go" },
];

async function getFeaturedCampgrounds() {
  await dbConnect();
  const campgrounds = await Campground.find({})
    .populate("reviews")
    .sort({ _id: -1 })
    .limit(6)
    .lean();
  return JSON.parse(JSON.stringify(campgrounds));
}

export default async function Home() {
  const featured = await getFeaturedCampgrounds();

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1487730116645-74489c95b41b?auto=format&fit=crop&w=1920&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/70" />
        <div className="relative z-10 text-center text-white px-4 max-w-3xl mx-auto">
          <p className="text-emerald-400 font-medium tracking-widest uppercase text-sm mb-4">
            Discover the outdoors
          </p>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Find Your Perfect
            <br />
            <span className="text-emerald-400">Campground</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-8 max-w-xl mx-auto leading-relaxed">
            Explore hand-picked camping destinations. From serene lakesides to
            mountain peaks — your next adventure starts here.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/campgrounds"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-8 py-3.5 rounded-full transition-all shadow-lg hover:shadow-emerald-500/30 hover:scale-105"
            >
              Explore Campgrounds
            </Link>
            <Link
              href="/campgrounds/new"
              className="border-2 border-white/30 hover:border-white/60 text-white font-medium px-8 py-3.5 rounded-full transition-all hover:bg-white/10"
            >
              Share Your Spot
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg className="w-6 h-6 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </div>
      </section>

      {/* Features bar */}
      <section className="bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {FEATURES.map((f) => (
            <div key={f.title} className="text-center">
              <span className="text-3xl">{f.icon}</span>
              <h3 className="text-white font-semibold mt-2">{f.title}</h3>
              <p className="text-gray-400 text-sm mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
            Camp Your Way
          </h2>
          <p className="text-gray-500 mt-3 max-w-lg mx-auto">
            Whether you&apos;re traveling with family, seeking solo adventure, or planning
            a romantic escape — we&apos;ve got you covered.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              href="/campgrounds"
              className="group relative h-72 rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300"
            >
              <Image
                src={cat.img}
                alt={cat.title}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-0 p-5 text-white">
                <span className="text-2xl">{cat.emoji}</span>
                <h3 className="text-lg font-bold mt-1">{cat.title}</h3>
                <p className="text-gray-300 text-sm mt-1">{cat.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured campgrounds */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">
                Popular Campgrounds
              </h2>
              <p className="text-gray-500 mt-2">
                Recently added and loved by our community
              </p>
            </div>
            <Link
              href="/campgrounds"
              className="hidden sm:block text-emerald-600 hover:text-emerald-700 font-medium transition"
            >
              View all →
            </Link>
          </div>
          <HomeClient campgrounds={featured} />
          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/campgrounds"
              className="text-emerald-600 hover:text-emerald-700 font-medium"
            >
              View all campgrounds →
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Know a Great Campground?
          </h2>
          <p className="text-gray-500 text-lg mb-8 max-w-xl mx-auto">
            Share your favorite camping spot with the community. Help fellow campers
            discover hidden gems.
          </p>
          <Link
            href="/campgrounds/new"
            className="inline-block bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-10 py-4 rounded-full transition-all shadow-lg hover:shadow-emerald-500/30 hover:scale-105"
          >
            Add a Campground
          </Link>
        </div>
      </section>
    </div>
  );
}
