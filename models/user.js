const { Schema, model } = require("mongoose");
const { createHmac, randomBytes } = require("crypto"); // used to hash the password before saving to database.
const { createTokenForUser } = require("../services/authentication");

const userSchema = new Schema({
    fullName: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    salt: {
        type: String,
    },
    password: {
        type: String,
        required: true,
    },
    profileImage: {
        type: String,
        default: '/images/default.png',
    },
    role: {
        type: String,
        enun: ["USER", "ADMIN"],
        default: "USER",
    },
}, { timestamps: true });


// this is used to hash the password of the user.
userSchema.pre("save", function () {
    const user = this;

    if (!user.isModified("password")) return;

    // salt is the secret key used to hash password. we are generating this randomely.
    // sha256 is the algorithm used in hashing.
    // sha256 is the algorithm used in hashing.
    const salt = randomBytes(16).toString();
    const hashedPassword = createHmac("sha256", salt)
        .update(user.password)
        .digest("hex");

    this.salt = salt;
    this.password = hashedPassword;

});

// this is used to verify the hased password with entered password at the time of signin by the user (as we can't read hashed password);
userSchema.static("matchPasswordAndGenerateToken", async function (email, password) {
    const user = await this.findOne({ email });
    if (!user) throw new Error("User not found!");
    const salt = user.salt;
    const hashedPassword = user.password;

    const userProvidedHash = createHmac("sha256", salt)
        .update(password)
        .digest("hex");

    if (hashedPassword !== userProvidedHash) throw new Errr("Incorrect Password");

    const token = createTokenForUser(user);
    return token;
});

const User = model("user", userSchema);

module.exports = User;
