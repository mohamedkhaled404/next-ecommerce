import { v2 as cloudinary } from 'cloudinary';
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});
export const uploadImage = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({ folder: 'ecom' }, (err, result) =>
      err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id })
    ).end(buffer);
  });
