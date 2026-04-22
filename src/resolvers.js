import { PubSub } from 'graphql-subscriptions';
import Game   from './models/Game.js';
import Studio from './models/Studio.js';
import Review from './models/Review.js';
import { createToken, requireAuth, requireAdmin } from './auth.js';
import User from './models/User.js';

const pubsub = new PubSub();

export const resolvers = {

  // ── Query resolvers ──────────────────────────────────────
  Query: {
    games: async (_, { genre, platform, limit = 10, offset = 0, sortBy = 'title', sortOrder = 'asc' }) => {
      const filter = {};
      if (genre)    filter.genre    = genre;
      if (platform) filter.platform = platform;
      const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };
      return Game.find(filter).sort(sort).skip(offset).limit(limit).lean();
    },

    game:    async (_, { id })       => Game.findById(id).lean(),
    studios: async ()                => Studio.find().lean(),
    studio:  async (_, { id })       => Studio.findById(id).lean(),
    reviews: async (_, { gameId })   => Review.find({ gameId }).lean(),
  },

  // ── Mutation resolvers ───────────────────────────────────
  Mutation: {

    // ── Auth (no protection needed) ──────────────────────
    register: async (_, { username, password, role }) => {
      const existing = await User.findOne({ username });
      if (existing) throw new Error('Username already taken');
      const user  = await User.create({ username, password, role });
      const token = createToken(user);
      return { token, user };
    },

    login: async (_, { username, password }) => {
      const user = await User.findOne({ username });
      if (!user) throw new Error('User not found');
      const valid = await user.comparePassword(password);
      if (!valid) throw new Error('Wrong password');
      const token = createToken(user);
      return { token, user };
    },

    // ── Protected mutations ──────────────────────────────

    addGame: async (_, args, context) => {
      requireAuth(context);
      const game = new Game(args);
      await game.save();
      pubsub.publish('GAME_ADDED', { gameAdded: game });
      return game;
    },

    updateGame: async (_, { id, ...args }, context) => {
      requireAuth(context);
      const game = await Game.findByIdAndUpdate(id, args, { new: true });
      pubsub.publish('GAME_UPDATED', { gameUpdated: game });
      return game;
    },

    deleteGame: async (_, { id }, context) => {
      requireAdmin(context);
      await Game.findByIdAndDelete(id);
      pubsub.publish('GAME_DELETED', { gameDeleted: id });
      return `Game ${id} deleted`;
    },

    addStudio: async (_, args, context) => {
      requireAuth(context);
      const studio = new Studio(args);
      return studio.save();
    },

    addReview: async (_, args, context) => {
      requireAuth(context);
      const review = new Review(args);
      return review.save();
    },

    deleteReview: async (_, { id }, context) => {
      requireAdmin(context);
      await Review.findByIdAndDelete(id);
      return `Review ${id} deleted`;
    },
  },

  // ── Subscription resolvers ───────────────────────────────
  Subscription: {
    gameAdded:   { subscribe: () => pubsub.asyncIterableIterator('GAME_ADDED') },
    gameUpdated: { subscribe: () => pubsub.asyncIterableIterator('GAME_UPDATED') },
    gameDeleted: { subscribe: () => pubsub.asyncIterableIterator('GAME_DELETED') },
  },

  // ── Relation resolvers ───────────────────────────────────
  Game: {
    studio: (game, _, { loaders }) => {
      if (!game.studioId) return null;
      return loaders.studioLoader.load(game.studioId.toString());
    },
    reviews: (game, _, { loaders }) => {
      return loaders.reviewsByGameLoader.load(game._id.toString());
    },
  },
  Studio: {
    games: (studio, _, { loaders }) => {
      return loaders.gamesByStudioLoader.load(studio._id.toString());
    },
  },
  Review: {
    game: (review, _, { loaders }) => {
      if (!review.gameId) return null;
      return loaders.gameLoader.load(review.gameId.toString());
    },
  },
};