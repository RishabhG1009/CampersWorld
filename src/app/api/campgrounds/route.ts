import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/db";
import Campground from "@/models/Campground";
import "@/models/Review";
import cloudinary from "@/lib/cloudinary";
import { campgroundSchema } from "@/lib/validate";
import mbxGeocoding from "@mapbox/mapbox-sdk/services/geocoding";

function getGeocoder() {
  return mbxGeocoding({ accessToken: process.env.MAPBOX_TOKEN! });
}

export async function GET() {
  try {
    await dbConnect();
    const campgrounds = await Campground.find({});
    return NextResponse.json(campgrounds);
  } catch (err: any) {
    console.error("GET /api/campgrounds error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to fetch campgrounds" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  await dbConnect();
  const formData = await req.formData();

  const title = formData.get("title") as string;
  const location = formData.get("location") as string;
  const price = parseFloat(formData.get("price") as string);
  const description = formData.get("description") as string;

  const { error } = campgroundSchema.validate({
    title,
    price,
    location,
    description,
  });
  if (error) {
    return NextResponse.json(
      { error: error.details.map((e: any) => e.message).join(", ") },
      { status: 400 }
    );
  }

  const geoData = await getGeocoder()
    .forwardGeocode({ query: location, limit: 1 })
    .send();

  const images: { url: string; filename: string }[] = [];
  const files = formData.getAll("images") as File[];

  for (const file of files) {
    if (!file.size) continue;
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const result: any = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder: "YelpCamp" }, (err, res) => {
          if (err) reject(err);
          else resolve(res);
        })
        .end(buffer);
    });
    images.push({ url: result.secure_url, filename: result.public_id });
  }

  const campground = new Campground({
    title,
    location,
    price,
    description,
    images,
    geometry: geoData.body.features[0].geometry,
    author: (session.user as any).id,
  });

  await campground.save();
  return NextResponse.json(campground, { status: 201 });
}
