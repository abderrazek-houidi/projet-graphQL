import mongoose from 'mongoose';

const studioSchema = new mongoose.Schema({
  name:        { type: String, required: true },
  country:     { type: String, required: true },
  foundedYear: { type: Number },
});

export default mongoose.model('Studio', studioSchema);