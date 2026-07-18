"use client";

import CampgroundCard from "./CampgroundCard";

export default function HomeClient({ campgrounds }: { campgrounds: any[] }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {campgrounds.map((c) => (
        <CampgroundCard key={c._id} campground={c} />
      ))}
    </div>
  );
}
