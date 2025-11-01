const typeDefs = `
  scalar DateTime

  type User {
    id: ID!
    username: String!
    email: String!
    role: String!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type Book {
    id: ID!
    title: String!
    author: String!
    description: String
    addedBy: User!
    createdAt: DateTime
    updatedAt: DateTime
    reviews: [Review!]
  }

  type Review {
    id: ID!
    rating: Int!
    comment: String
    book: Book!
    user: User!
    createdAt: DateTime
    updatedAt: DateTime
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    getBooks: [Book!]!
    getBook(id: ID!): Book
    me: User
  }

  type Mutation {
    register(username: String!, email: String!, password: String!): AuthPayload!
    login(email: String!, password: String!): AuthPayload!
    addBook(title: String!, author: String!, description: String): Book!
    addReview(bookId: ID!, rating: Int!, comment: String): Review!
    deleteReview(id: ID!): Boolean! # admins can delete any review (or owner can delete their own)
  }
`;

export default typeDefs;
