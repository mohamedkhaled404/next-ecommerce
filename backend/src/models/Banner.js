import mongoose from 'mongoose';
const bannerSchema = new mongoose.Schema({
  title: String, image: String, link: String,
  position: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
}, { timestamps: true });
export default mongoose.model('Banner', bannerSchema);
