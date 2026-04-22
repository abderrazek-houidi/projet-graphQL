import { ApolloServer }         from '@apollo/server';
import { expressMiddleware }    from '@apollo/server/express4';
import { makeExecutableSchema } from '@graphql-tools/schema';
import { WebSocketServer }      from 'ws';
import { useServer }            from 'graphql-ws/lib/use/ws';
import express                  from 'express';
import http                     from 'http';
import mongoose                 from 'mongoose';
import { typeDefs }             from './schema.js';
import { resolvers }            from './resolvers.js';
import { createLoaders }        from './loaders.js';
import { verifyToken }          from './auth.js';

const MONGODB_URI = 'mongodb://localhost:27017/videogamesdb';
const PORT = 4000;
const API_KEY = 'videogames-secret-key-2024';

// ── Connect to MongoDB ────────────────────────────────────
await mongoose.connect(MONGODB_URI);
console.log('✅ Connected to MongoDB');

// ── Build GraphQL schema ──────────────────────────────────
const schema = makeExecutableSchema({ typeDefs, resolvers });

// ── Create HTTP server ────────────────────────────────────
const app = express();
const httpServer = http.createServer(app);

// ── WebSocket server (for Subscriptions) ─────────────────
const wsServer = new WebSocketServer({
  server: httpServer,
  path: '/graphql',
});
useServer({ schema }, wsServer);

// ── Apollo Server ─────────────────────────────────────────
const server = new ApolloServer({ schema });
await server.start();

// ── Apply JSON parsing first ──────────────────────────────
app.use(express.json());

// ── API Key check middleware ──────────────────────────────
app.use('/graphql', (req, res, next) => {
  // Let WebSocket upgrade requests and GET (Apollo Studio) pass through
  if (req.method === 'GET') return next();

  const key = req.headers['x-api-key'];
  if (key !== API_KEY) {
    return res.status(401).json({ error: 'Unauthorized: invalid or missing API key' });
  }
  next();
});

// ── GraphQL endpoint with JWT context ────────────────────
app.use('/graphql', expressMiddleware(server, {
  context: async ({ req }) => {
    // Read Authorization header and extract token
    const authHeader = req.headers['authorization'] || '';

    const token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : authHeader.trim() || null;


    const user = token ? verifyToken(token) : null;


    return {
      user,
      loaders: createLoaders(),
    };
  },
}));

// ── Start server ──────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`🚀 API ready at http://localhost:${PORT}/graphql`);
});