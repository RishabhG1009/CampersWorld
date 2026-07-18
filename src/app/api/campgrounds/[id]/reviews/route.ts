import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/db";
import Campground from "@/models/Campground";
import Review from "@/models/Review";
import { reviewSchema } from "@/lib/validate";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  await dbConnect();
  const { id } = await params;
  const { rating, body } = await req.json();

  const { error } = reviewSchema.validate({ rating, body });
  if (error) {
    return NextResponse.json(
      { error: error.details.map((e: any) => e.message).join(", ") },
      { status: 400 }
    );
  }

  const campground = await Campground.findById(id);
  if (!campground) {
    return NextResponse.json(
      { error: "Campground not found" },
      { status: 404 }
    );
  }

  const review = new Review({
    body,
    rating,
    author: (session.user as any).id,
  });
  campground.reviews.push(review._id);
  await review.save();
  await campground.save();

  const populated = await Review.findById(review._id).populate("author");
  return NextResponse.json(populated, { status: 201 });
}
