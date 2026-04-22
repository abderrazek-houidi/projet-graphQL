export const typeDefs = `#graphql
  type User {
    id:       ID!
    username: String!
    role:     String!
  }

  type AuthPayload {
    token:   String!
    user:    User!
  }

  type Studio {
    id:          ID!
    name:        String!
    country:     String!
    foundedYear: Int
    games:       [Game]
  }

  type Game {
    id:          ID!
    title:       String!
    genre:       String!
    releaseYear: Int
    globalSales: Float
    platform:    String
    studio:      Studio
    reviews:     [Review]
  }

  type Review {
    id:      ID!
    score:   Float!
    comment: String
    author:  String!
    date:    String
    game:    Game
  }


  type Query {
    games(
      genre:     String
      platform:  String
      limit:     Int
      offset:    Int
      sortBy:    String
      sortOrder: String
    ): [Game]
    game(id: ID!):                          Game
    studios:                                [Studio]
    studio(id: ID!):                        Studio
    reviews(gameId: ID!):                   [Review]
  }


  type Mutation {
    register(username: String!, password: String!, role: String): AuthPayload
    login(username: String!, password: String!):    AuthPayload
    addGame(
      title:       String!
      genre:       String!
      releaseYear: Int
      globalSales:      Float
      platform:    String
      studioId:    ID
    ): Game

    updateGame(
      id:          ID!
      title:       String
      genre:       String
      releaseYear: Int
      globalSales:      Float
      platform:    String
    ): Game

    deleteGame(id: ID!): String

    addStudio(
      name:        String!
      country:     String!
      foundedYear: Int
    ): Studio

    addReview(
      gameId:  ID!
      score:   Float!
      comment: String
      author:  String!
      date:    String
    ): Review

    deleteReview(id: ID!): String
  }


  type Subscription {
    gameAdded:   Game
    gameUpdated: Game
    gameDeleted: String
  }
`;