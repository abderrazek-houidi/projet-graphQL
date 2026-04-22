import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  score:   { type: Number, required: true, min: 0, max: 10 },
  comment: { type: String },
  author:  { type: String, required: true },
  date:    { type: String },
  gameId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Game' },
});

export default mongoose.model('Review', reviewSchema);