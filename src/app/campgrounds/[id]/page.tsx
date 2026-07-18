"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import ShowMap from "@/components/ShowMap";
import StarRating, { StarDisplay } from "@/components/StarRating";
import CampgroundCard from "@/components/CampgroundCard";

const AMENITIES = [
  { icon: "🏕️", label: "Tent Sites" },
  { icon: "🔥", label: "Campfire Allowed" },
  { icon: "🚿", label: "Restrooms" },
  { icon: "🅿️", label: "Parking" },
  { icon: "📶", label: "Limited WiFi" },
  { icon: "🐕", label: "Pet Friendly" },
  { icon: "🥾", label: "Hiking Trails" },
  { icon: "🎣", label: "Fishing Nearby" },
];

export default function CampgroundShowPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const [campground, setCampground] = useState<any>(null);
  const [nearby, setNearby] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewBody, setReviewBody] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [currentImg, setCurrentImg] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const mapToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN || "";

  useEffect(() => {
    Promise.all([
      fetch(`/api/campgrounds/${id}`).then((r) => r.json()),
      fetch("/api/campgrounds").then((r) => r.json()),
    ]).then(([camp, all]) => {
      setCampground(camp);
      const others = (all as any[])
        .filter((c) => c._id !== id)
        .slice(0, 3);
      setNearby(others);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-6 bg-gray-200 rounded w-32" />
          <div className="h-80 bg-gray-200 rounded-2xl" />
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-2/3" />
              <div className="h-4 bg-gray-100 rounded w-full" />
              <div className="h-4 bg-gray-100 rounded w-3/4" />
            </div>
            <div className="h-64 bg-gray-200 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!campground || campground.error) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <span className="text-6xl block mb-4">🏕️</span>
        <h2 className="text-2xl font-bold text-gray-700">Campground not found</h2>
        <p className="text-gray-400 mt-2">This campground may have been removed or doesn&apos;t exist.</p>
        <button
          onClick={() => router.push("/campgrounds")}
          className="mt-6 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full font-medium transition"
        >
          Browse Campgrounds
        </button>
      </div>
    );
  }

  const isOwner = session?.user && (session.user as any).id === campground.author?._id;
  const images = campground.images || [];
  const avgRating =
    campground.reviews?.length > 0
      ? (
          campground.reviews.reduce((s: number, r: any) => s + (r.rating || 0), 0) /
          campground.reviews.length
        ).toFixed(1)
      : null;

  const prevImg = () => setCurrentImg((i: number) => (i === 0 ? images.length - 1 : i - 1));
  const nextImg = () => setCurrentImg((i: number) => (i === images.length - 1 ? 0 : i + 1));

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this campground?")) return;
    await fetch(`/api/campgrounds/${id}`, { method: "DELETE" });
    router.push("/campgrounds");
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const res = await fetch(`/api/campgrounds/${id}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating: reviewRating, body: reviewBody }),
    });
    if (res.ok) {
      const review = await res.json();
      setCampground({ ...campground, reviews: [...campground.reviews, review] });
      setReviewBody("");
      setReviewRating(5);
    }
    setSubmitting(false);
  }

  async function handleDeleteReview(reviewId: string) {
    await fetch(`/api/campgrounds/${id}/reviews/${reviewId}`, { method: "DELETE" });
    setCampground({
      ...campground,
      reviews: campground.reviews.filter((r: any) => r._id !== reviewId),
    });
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Back nav */}
      <div className="max-w-6xl mx-auto px-4 pt-4 pb-2">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition group"
        >
          <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
      </div>

      {/* Image gallery */}
      {images.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 mb-6">
          <div
            className="relative rounded-2xl overflow-hidden shadow-lg cursor-pointer"
            onClick={() => setLightbox(true)}
          >
            <div className="relative h-[400px] md:h-[480px] w-full">
              <Image
                src={images[currentImg]?.url}
                alt={campground.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 1152px"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            </div>

            {images.length > 1 && (
              <>
                <button
                  onClick={(e) => { e.stopPropagation(); prevImg(); }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition"
                >
                  ‹
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); nextImg(); }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white text-gray-800 w-10 h-10 rounded-full flex items-center justify-center shadow-md transition"
                >
                  ›
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_: any, i: number) => (
                    <button
                      key={i}
                      onClick={(e) => { e.stopPropagation(); setCurrentImg(i); }}
                      className={`w-2 h-2 rounded-full transition ${
                        i === currentImg ? "bg-white scale-125" : "bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}

            <div className="absolute bottom-4 right-4 bg-black/60 text-white text-xs px-3 py-1.5 rounded-full backdrop-blur-sm">
              {currentImg + 1} / {images.length} photos
            </div>
          </div>

          {/* Thumbnail strip */}
          {images.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
              {images.map((img: any, i: number) => (
                <button
                  key={i}
                  onClick={() => setCurrentImg(i)}
                  className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                    i === currentImg ? "border-emerald-500" : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image src={img.url} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && images.length > 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightbox(false)}
        >
          <button
            className="absolute top-4 right-4 text-white/80 hover:text-white text-3xl z-10"
            onClick={() => setLightbox(false)}
          >
            ✕
          </button>
          <div className="relative w-full max-w-5xl h-[80vh]" onClick={(e) => e.stopPropagation()}>
            <Image
              src={images[currentImg]?.url}
              alt={campground.title}
              fill
              className="object-contain"
              sizes="100vw"
            />
            {images.length > 1 && (
              <>
                <button onClick={prevImg} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl">‹</button>
                <button onClick={nextImg} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 text-white w-12 h-12 rounded-full flex items-center justify-center text-xl">›</button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 pb-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title section */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{campground.title}</h1>
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {campground.location}
                    </span>
                    {avgRating && (
                      <span className="flex items-center gap-1">
                        <span className="text-yellow-400">★</span> {avgRating}
                        <span className="text-gray-400">({campground.reviews.length} review{campground.reviews.length !== 1 ? "s" : ""})</span>
                      </span>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-2xl font-bold text-emerald-600">${campground.price}</p>
                  <p className="text-xs text-gray-400">per night</p>
                </div>
              </div>

              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold">
                  {campground.author?.username?.[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Hosted by {campground.author?.username}
                  </p>
                  <p className="text-xs text-gray-400">Campground host</p>
                </div>
              </div>

              {isOwner && (
                <div className="flex gap-3 mt-4 pt-4 border-t border-gray-100">
                  <Link
                    href={`/campgrounds/${id}/edit`}
                    className="bg-sky-500 hover:bg-sky-600 text-white px-5 py-2 rounded-lg transition font-medium text-sm"
                  >
                    ✏️ Edit
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg transition font-medium text-sm"
                  >
                    🗑️ Delete
                  </button>
                </div>
              )}
            </div>

            {/* Description */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-3">About this campground</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">{campground.description}</p>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">What this place offers</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {AMENITIES.map((a) => (
                  <div
                    key={a.label}
                    className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5 text-sm"
                  >
                    <span className="text-lg">{a.icon}</span>
                    <span className="text-gray-700">{a.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Things to know */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Things to know</h2>
              <div className="grid sm:grid-cols-3 gap-6">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Check-in</h3>
                  <ul className="text-sm text-gray-500 space-y-1">
                    <li>Check-in after 2:00 PM</li>
                    <li>Checkout before 11:00 AM</li>
                    <li>Self check-in</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Ground rules</h3>
                  <ul className="text-sm text-gray-500 space-y-1">
                    <li>No loud music after 10 PM</li>
                    <li>No littering</li>
                    <li>Respect wildlife</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-2">Safety</h3>
                  <ul className="text-sm text-gray-500 space-y-1">
                    <li>First aid available on site</li>
                    <li>Fire extinguisher provided</li>
                    <li>Emergency contacts posted</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Reviews */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold text-gray-900">
                  Reviews
                  {campground.reviews?.length > 0 && (
                    <span className="text-gray-400 font-normal ml-2">
                      ({campground.reviews.length})
                    </span>
                  )}
                </h2>
                {avgRating && (
                  <div className="flex items-center gap-2">
                    <StarDisplay rating={parseFloat(avgRating)} />
                    <span className="text-sm font-medium text-gray-600">{avgRating}</span>
                  </div>
                )}
              </div>

              {session && (
                <form onSubmit={handleReviewSubmit} className="bg-gray-50 rounded-xl p-4 mb-6">
                  <p className="text-sm font-medium text-gray-700 mb-3">Write a review</p>
                  <StarRating value={reviewRating} onChange={setReviewRating} />
                  <textarea
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                    placeholder="Share your experience at this campground..."
                    required
                    rows={3}
                    className="w-full mt-3 border border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none text-sm"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="mt-3 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-lg transition font-medium text-sm disabled:opacity-50"
                  >
                    {submitting ? "Posting..." : "Post Review"}
                  </button>
                </form>
              )}

              {campground.reviews?.length > 0 ? (
                <div className="space-y-4">
                  {campground.reviews.map((review: any) => (
                    <div key={review._id} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 font-bold text-xs">
                            {review.author?.username?.[0]?.toUpperCase()}
                          </div>
                          <span className="text-sm font-medium text-gray-800">
                            {review.author?.username}
                          </span>
                        </div>
                        <StarDisplay rating={review.rating} />
                      </div>
                      <p className="text-gray-600 text-sm ml-10">{review.body}</p>
                      {session && (session.user as any).id === review.author?._id && (
                        <button
                          onClick={() => handleDeleteReview(review._id)}
                          className="ml-10 mt-2 text-xs text-red-400 hover:text-red-600 transition"
                        >
                          Delete review
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-400 text-sm text-center py-4">
                  No reviews yet. {session ? "Be the first!" : "Login to leave a review."}
                </p>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Map */}
            {mapToken && campground.geometry && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">📍 Location</h3>
                <ShowMap
                  coordinates={campground.geometry.coordinates}
                  title={campground.title}
                  location={campground.location}
                  token={mapToken}
                />
                <p className="text-xs text-gray-400 mt-2">{campground.location}</p>
              </div>
            )}

            {/* Booking card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-20">
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-2xl font-bold text-gray-900">${campground.price}</span>
                <span className="text-gray-400">/night</span>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <div className="border border-gray-200 rounded-lg p-3">
                    <p className="text-[10px] uppercase font-semibold text-gray-500">Check-in</p>
                    <p className="text-sm font-medium">2:00 PM</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-3">
                    <p className="text-[10px] uppercase font-semibold text-gray-500">Checkout</p>
                    <p className="text-sm font-medium">11:00 AM</p>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-3">
                  <p className="text-[10px] uppercase font-semibold text-gray-500">Guests</p>
                  <p className="text-sm font-medium">Up to 6 guests</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>${campground.price} × 3 nights</span>
                  <span>${campground.price * 3}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Service fee</span>
                  <span>${Math.round(campground.price * 0.12)}</span>
                </div>
                <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-100">
                  <span>Total</span>
                  <span>${campground.price * 3 + Math.round(campground.price * 0.12)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Nearby campgrounds */}
        {nearby.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              More campgrounds to explore
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {nearby.map((c) => (
                <CampgroundCard key={c._id} campground={c} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
