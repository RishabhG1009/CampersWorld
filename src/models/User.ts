import mongoose, { Schema, models } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  hash: { type: String },
  salt: { type: String },
});

// Support both passport-local-mongoose (pbkdf2) and bcrypt passwords
userSchema.methods.validPassword = async function (password: string) {
  if (this.hash && this.salt) {
    // passport-local-mongoose format (pbkdf2)
    const crypto = await import("crypto");
    return new Promise<boolean>((resolve, reject) => {
      crypto.pbkdf2(
        password,
        this.salt,
        25000,
        512,
        "sha256",
        (err, derivedKey) => {
          if (err) return reject(err);
          resolve(derivedKey.toString("hex") === this.hash);
        }
      );
    });
  }
  return false;
};

userSchema.statics.registerUser = async function (
  username: string,
  email: string,
  password: string
) {
  const salt = bcrypt.genSaltSync(12);
  const hash = bcrypt.hashSync(password, salt);
  const user = new this({ username, email, hash: hash, salt });
  return user.save();
};

userSchema.statics.authenticate = async function (
  username: string,
  password: string
) {
  const user = await this.findOne({ username });
  if (!user) return null;

  // Try passport-local-mongoose pbkdf2 first
  if (user.hash && user.salt && user.hash.length > 100) {
    const valid = await user.validPassword(password);
    if (valid) return user;
  }

  // Try bcrypt
  if (user.hash) {
    const valid = bcrypt.compareSync(password, user.hash);
    if (valid) return user;
  }

  return null;
};

export default models.User || mongoose.model("User", userSchema);
