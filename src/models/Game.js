import mongoose from 'mongoose';

const gameSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  genre:       { type: String, required: true },
  releaseYear: { type: Number },
  globalSales: { type: Number },
  platform:    { type: String },
  studioId:    { type: mongoose.Schema.Types.ObjectId, ref: 'Studio' },
});

export default mongoose.model('Game', gameSchema);