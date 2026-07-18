import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import dbConnect from "@/lib/db";
import Campground from "@/models/Campground";
import Review from "@/models/Review";
import cloudinary from "@/lib/cloudinary";
import { campgroundSchema } from "@/lib/validate";
import mbxGeocoding from "@mapbox/mapbox-sdk/services/geocoding";

function getGeocoder() {
  return mbxGeocoding({ accessToken: process.env.MAPBOX_TOKEN! });
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await dbConnect();
  const { id } = await params;
  const campground = await Campground.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("author");

  if (!campground) {
    return NextResponse.json(
      { error: "Campground not found" },
      { status: 404 }
    );
  }
  return NextResponse.json(campground);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  await dbConnect();
  const { id } = await params;
  const campground = await Campground.findById(id);
  if (!campground) {
    return NextResponse.json(
      { error: "Campground not found" },
      { status: 404 }
    );
  }
  if (campground.author.toString() !== (session.user as any).id) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const formData = await req.formData();
  const title = formData.get("title") as string;
  const location = formData.get("location") as string;
  const price = parseFloat(formData.get("price") as string);
  const description = formData.get("description") as string;
  const deleteImages = formData.getAll("deleteImages") as string[];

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

  campground.title = title;
  campground.location = location;
  campground.price = price;
  campground.description = description;

  const geoData = await getGeocoder()
    .forwardGeocode({ query: location, limit: 1 })
    .send();
  campground.geometry = geoData.body.features[0].geometry;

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
    campground.images.push({
      url: result.secure_url,
      filename: result.public_id,
    });
  }

  if (deleteImages.length) {
    for (const filename of deleteImages) {
      await cloudinary.uploader.destroy(filename);
    }
    campground.images = campground.images.filter(
      (img: any) => !deleteImages.includes(img.filename)
    );
  }

  await campground.save();
  return NextResponse.json(campground);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  await dbConnect();
  const { id } = await params;
  const campground = await Campground.findById(id);
  if (!campground) {
    return NextResponse.json(
      { error: "Campground not found" },
      { status: 404 }
    );
  }
  if (campground.author.toString() !== (session.user as any).id) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  await Campground.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}
