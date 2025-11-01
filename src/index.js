import dotenv from 'dotenv';
import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';

import connectDB from './config/db.js';
import typeDefs from './graphql/typeDefs.js';
import resolvers from './graphql/resolvers.js';
import { getUserFromToken } from './utils/auth.js';

dotenv.config();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "qwertyuiop123457@#";

(async () => {
  await connectDB(process.env.MONGO_URI);

  const server = new ApolloServer({ typeDefs, resolvers });

  const { url } = await startStandaloneServer(server, {
    listen: { port: PORT },
    context: async ({ req }) => {
        // console.log(req.headers.authorization)
      const token = req.headers.authorization || '';
      const user = await getUserFromToken(token, process.env.JWT_SECRET);
    //   console.log(user)
      return { user };
    },
  });

  console.log(`Server ready at ${url}`);
})();
