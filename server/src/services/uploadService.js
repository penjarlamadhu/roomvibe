
import cloudinary from "../config/cloudinary.js";
import env from "../config/env.js";
const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const uploadImageBuffer = async (
  file,
  folder = "roomvibe"
) => {
  if (!file?.buffer) {
    throw new Error("Image file is required.");
  }

  if (!allowedMimeTypes.includes(file.mimetype)) {
    throw new Error("Only JPG, PNG and WEBP images are allowed.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image size cannot exceed 5 MB.");
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME) {
    throw new Error("Cloudinary is not configured.");
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      }
    );

    stream.end(file.buffer);
  });
};

export const deleteImage = async (publicId) => {
  if (!publicId) {
    throw new Error("Cloudinary public ID is required.");
  }

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image",
  });
};
