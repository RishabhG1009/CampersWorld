import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 pt-12 pb-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4">
        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div>
            <h3 className="text-white font-bold text-lg mb-3 flex items-center gap-2">
              🏕️ Camper&apos;s World
            </h3>
            <p className="text-sm leading-relaxed">
              Discover and share the best camping spots around the world.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Explore</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/campgrounds" className="hover:text-white transition">All Campgrounds</Link></li>
              <li><Link href="/campgrounds/new" className="hover:text-white transition">Add a Campground</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Community</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-white transition cursor-default">Blog</span></li>
              <li><span className="hover:text-white transition cursor-default">Guidelines</span></li>
              <li><span className="hover:text-white transition cursor-default">Help Center</span></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Connect</h4>
            <ul className="space-y-2 text-sm">
              <li><span className="hover:text-white transition cursor-default">Twitter</span></li>
              <li><span className="hover:text-white transition cursor-default">Instagram</span></li>
              <li><span className="hover:text-white transition cursor-default">GitHub</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-6 text-center text-sm">
          &copy; {new Date().getFullYear()} Camper&apos;s World. Made by Rishabh.
        </div>
      </div>
    </footer>
  );
}
