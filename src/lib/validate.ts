import BaseJoi from "joi";
import sanitizeHtml from "sanitize-html";

const extension = (joi: typeof BaseJoi) => ({
  type: "string",
  base: joi.string(),
  messages: {
    "string.escapeHTML": "{{#label}} must not include HTML!",
  },
  rules: {
    escapeHTML: {
      validate(value: string, helpers: any) {
        const clean = sanitizeHtml(value, {
          allowedTags: [],
          allowedAttributes: {},
        });
        if (clean !== value)
          return helpers.error("string.escapeHTML", { value });
        return clean;
      },
    },
  },
});

const Joi = BaseJoi.extend(extension);

export const campgroundSchema = Joi.object({
  title: (Joi.string() as any).required().escapeHTML(),
  price: Joi.number().required().min(0),
  location: (Joi.string() as any).required().escapeHTML(),
  description: (Joi.string() as any).required().escapeHTML(),
});

export const reviewSchema = Joi.object({
  rating: Joi.number().required().min(1).max(5),
  body: (Joi.string() as any).required().escapeHTML(),
});
