import DataLoader from 'dataloader';
import Studio from './models/Studio.js';
import Game   from './models/Game.js';
import Review from './models/Review.js';

// Batch function — receives an array of ALL studioIds at once
// instead of looking them up one by one
const batchStudios = async (studioIds) => {
  const studios = await Studio.find({
    _id: { $in: studioIds }
  }).lean();

  // Map results back to the same order as the input ids
  const studioMap = {};
  studios.forEach(s => { studioMap[s._id.toString()] = s; });
  return studioIds.map(id => studioMap[id.toString()] || null);
};

const batchGames = async (gameIds) => {
  const games = await Game.find({
    _id: { $in: gameIds }
  }).lean();

  const gameMap = {};
  games.forEach(g => { gameMap[g._id.toString()] = g; });
  return gameIds.map(id => gameMap[id.toString()] || null);
};

const batchReviewsByGame = async (gameIds) => {
  const reviews = await Review.find({
    gameId: { $in: gameIds }
  }).lean();

  // Group reviews by gameId
  const reviewMap = {};
  gameIds.forEach(id => { reviewMap[id.toString()] = []; });
  reviews.forEach(r => {
    const key = r.gameId.toString();
    if (reviewMap[key]) reviewMap[key].push(r);
  });
  return gameIds.map(id => reviewMap[id.toString()] || []);
};

const batchGamesByStudio = async (studioIds) => {
  const games = await Game.find({
    studioId: { $in: studioIds }
  }).lean();

  const gamesMap = {};
  studioIds.forEach(id => { gamesMap[id.toString()] = []; });
  games.forEach(g => {
    const key = g.studioId.toString();
    if (gamesMap[key]) gamesMap[key].push(g);
  });
  return studioIds.map(id => gamesMap[id.toString()] || []);
};

// Factory function — creates fresh loaders for each request
export const createLoaders = () => ({
  studioLoader:       new DataLoader(batchStudios),
  gameLoader:         new DataLoader(batchGames),
  reviewsByGameLoader: new DataLoader(batchReviewsByGame),
  gamesByStudioLoader: new DataLoader(batchGamesByStudio),
});