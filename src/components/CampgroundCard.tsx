"use client";

import Link from "next/link";
import Image from "next/image";
import { StarDisplay } from "./StarRating";

const PLACEHOLDER =
  "https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=800&q=80";

type Props = {
  campground: any;
  compact?: boolean;
};

export default function CampgroundCard({ campground: c, compact }: Props) {
  const avgRating =
    c.reviews?.length > 0
      ? c.reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) /
        c.reviews.length
      : 0;

  return (
    <Link
      href={`/campgrounds/${c._id}`}
      className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100"
    >
      <div className={`relative ${compact ? "h-36" : "h-52"} w-full overflow-hidden`}>
        <Image
          src={c.images?.[0]?.url || PLACEHOLDER}
          alt={c.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold text-emerald-700 shadow-sm">
          ${c.price}
          <span className="text-gray-400 font-normal">/night</span>
        </div>
      </div>
      <div className={compact ? "p-3" : "p-4"}>
        <div className="flex items-start justify-between gap-2">
          <h3
            className={`font-semibold text-gray-900 group-hover:text-emerald-600 transition line-clamp-1 ${
              compact ? "text-sm" : "text-base"
            }`}
          >
            {c.title}
          </h3>
          {avgRating > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              <span className="text-yellow-400 text-sm">★</span>
              <span className="text-sm font-medium text-gray-700">
                {avgRating.toFixed(1)}
              </span>
            </div>
          )}
        </div>
        <p className="text-gray-400 text-sm mt-1 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          </svg>
          {c.location}
        </p>
        {!compact && (
          <p className="text-gray-500 text-sm mt-2 line-clamp-2">{c.description}</p>
        )}
      </div>
    </Link>
  );
}
