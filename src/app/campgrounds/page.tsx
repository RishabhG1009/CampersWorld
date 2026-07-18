"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import CampgroundCard from "@/components/CampgroundCard";
import ClusterMap from "@/components/ClusterMap";
import Link from "next/link";

export default function CampgroundsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
                <div className="h-52 bg-gray-200" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <CampgroundsList />
    </Suspense>
  );
}

function CampgroundsList() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const [campgrounds, setCampgrounds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(initialQuery);
  const [sortBy, setSortBy] = useState("newest");
  const [showMap, setShowMap] = useState(true);
  const [mapFilterIds, setMapFilterIds] = useState<string[] | null>(null);
  const mapToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

  useEffect(() => {
    fetch("/api/campgrounds")
      .then((res) => res.json())
      .then((data) => {
        setCampgrounds(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = campgrounds
    .filter((c) => {
      // Map bounds filter
      if (showMap && mapFilterIds !== null && !mapFilterIds.includes(c._id)) return false;
      // Text search filter
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        c.title?.toLowerCase().includes(q) ||
        c.location?.toLowerCase().includes(q) ||
        c.description?.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (sortBy === "price-low") return (a.price || 0) - (b.price || 0);
      if (sortBy === "price-high") return (b.price || 0) - (a.price || 0);
      if (sortBy === "rating") {
        const avgA =
          a.reviews?.length > 0
            ? a.reviews.reduce((s: number, r: any) => s + (r.rating || 0), 0) / a.reviews.length
            : 0;
        const avgB =
          b.reviews?.length > 0
            ? b.reviews.reduce((s: number, r: any) => s + (r.rating || 0), 0) / b.reviews.length
            : 0;
        return avgB - avgA;
      }
      return 0;
    });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 animate-pulse">
              <div className="h-52 bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
                <div className="h-3 bg-gray-100 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Search & Controls */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, location, or description..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:bg-white transition"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low → High</option>
            <option value="price-high">Price: High → Low</option>
            <option value="rating">Top Rated</option>
          </select>

          {mapToken && (
            <button
              onClick={() => {
                const next = !showMap;
                setShowMap(next);
                if (!next) setMapFilterIds(null);
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-medium transition border ${
                showMap
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-gray-50 text-gray-600 border-gray-200"
              }`}
            >
              {showMap ? "🗺️ Hide Map" : "🗺️ Show Map"}
            </button>
          )}

          <Link
            href="/campgrounds/new"
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-medium transition text-center"
          >
            + Add New
          </Link>
        </div>
      </div>

      {/* Map */}
      {showMap && mapToken && campgrounds.length > 0 && (
        <div className="mb-6 rounded-2xl overflow-hidden relative">
          <ClusterMap
            campgrounds={campgrounds}
            token={mapToken}
            onBoundsChange={setMapFilterIds}
          />
          {mapFilterIds !== null && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-sm shadow-md rounded-full px-4 py-2 flex items-center gap-2 z-10 text-sm">
              <span className="text-gray-600">
                Showing <strong className="text-emerald-600">{filtered.length}</strong> in this area
              </span>
              <button
                onClick={() => setMapFilterIds(null)}
                className="text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      )}

      {/* Results count */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-500">
          {filtered.length} campground{filtered.length !== 1 ? "s" : ""} found
          {search && <span className="font-medium text-gray-700"> for &quot;{search}&quot;</span>}
          {mapFilterIds !== null && !search && <span className="text-gray-400"> in map area</span>}
        </p>
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((c) => (
            <CampgroundCard key={c._id} campground={c} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <span className="text-5xl mb-4 block">🏕️</span>
          <h3 className="text-xl font-semibold text-gray-700">No campgrounds found</h3>
          <p className="text-gray-400 mt-2">
            {search ? "Try a different search term" : "Be the first to add one!"}
          </p>
          {search && (
            <button
              onClick={() => setSearch("")}
              className="mt-4 text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Clear search
            </button>
          )}
        </div>
      )}
    </div>
  );
}
