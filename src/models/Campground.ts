import mongoose, { Schema, models } from "mongoose";

const imageSchema = new Schema(
  { url: String, filename: String },
  { toJSON: { virtuals: true } }
);

imageSchema.virtual("thumbnail").get(function () {
  return (this as any).url.replace("/upload", "/upload/w_200");
});

const campgroundSchema = new Schema(
  {
    title: String,
    images: [imageSchema],
    price: { type: Number, min: 0 },
    description: String,
    location: String,
    geometry: {
      type: { type: String, enum: ["Point"], required: true },
      coordinates: { type: [Number], required: true },
    },
    author: { type: Schema.Types.ObjectId, ref: "User" },
    reviews: [{ type: Schema.Types.ObjectId, ref: "Review" }],
  },
  { toJSON: { virtuals: true } }
);

campgroundSchema.virtual("properties.popUpMarkup").get(function () {
  return `<strong><a href='/campgrounds/${this._id}'>${this.title}</a></strong><p>${this.location}</p>`;
});

campgroundSchema.post("findOneAndDelete", async (doc: any) => {
  if (doc) {
    const Review = mongoose.model("Review");
    await Review.deleteMany({ _id: { $in: doc.reviews } });
  }
});

export default models.Campground ||
  mongoose.model("Campground", campgroundSchema);
