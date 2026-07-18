"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";

export default function EditCampgroundPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session, status } = useSession();
  const [campground, setCampground] = useState<any>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deleteImages, setDeleteImages] = useState<string[]>([]);

  useEffect(() => {
    fetch(`/api/campgrounds/${id}`)
      .then((res) => res.json())
      .then(setCampground);
  }, [id]);

  if (status === "loading" || !campground) return null;
  if (!session) {
    router.push("/login");
    return null;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    const form = new FormData(e.currentTarget);
    deleteImages.forEach((img) => form.append("deleteImages", img));

    const res = await fetch(`/api/campgrounds/${id}`, {
      method: "PUT",
      body: form,
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Something went wrong");
      setSubmitting(false);
      return;
    }
    router.push(`/campgrounds/${id}`);
  }

  function toggleDeleteImage(filename: string) {
    setDeleteImages((prev) =>
      prev.includes(filename)
        ? prev.filter((f) => f !== filename)
        : [...prev, filename]
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">
          Edit Campground
        </h1>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title
            </label>
            <input
              id="title"
              name="title"
              type="text"
              required
              defaultValue={campground.title}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
              Location
            </label>
            <input
              id="location"
              name="location"
              type="text"
              required
              defaultValue={campground.location}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-1">
              Price ($/night)
            </label>
            <input
              id="price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              required
              defaultValue={campground.price}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              rows={4}
              required
              defaultValue={campground.description}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none resize-none"
            />
          </div>

          {campground.images?.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Current Images</p>
              <div className="flex flex-wrap gap-3">
                {campground.images.map((img: any, i: number) => (
                  <div key={i} className="relative">
                    <div className="relative w-24 h-24 rounded-lg overflow-hidden">
                      <Image
                        src={img.thumbnail || img.url}
                        alt=""
                        fill
                        className={`object-cover transition ${
                          deleteImages.includes(img.filename) ? "opacity-30" : ""
                        }`}
                        sizes="96px"
                      />
                    </div>
                    <label className="flex items-center gap-1 mt-1 text-xs text-gray-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={deleteImages.includes(img.filename)}
                        onChange={() => toggleDeleteImage(img.filename)}
                        className="rounded"
                      />
                      Delete
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="images" className="block text-sm font-medium text-gray-700 mb-1">
              Add More Images
            </label>
            <input
              id="images"
              name="images"
              type="file"
              multiple
              accept="image/*"
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-sky-500 hover:bg-sky-600 text-white py-2.5 rounded-lg font-medium transition disabled:opacity-50"
            >
              {submitting ? "Saving..." : "Save Changes"}
            </button>
            <button
              type="button"
              onClick={() => router.push(`/campgrounds/${id}`)}
              className="px-6 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2.5 rounded-lg font-medium transition"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
