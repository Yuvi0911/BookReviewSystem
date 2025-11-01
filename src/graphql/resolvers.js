import jwt from "jsonwebtoken";
import { GraphQLScalarType, Kind } from "graphql";
import bcrypt from "bcrypt";

import User from "../models/User.js";
import Book from "../models/Book.js";
import Review from "../models/Review.js";
import { requireAuth, requireAdmin } from "../utils/permissions.js";

const JWT_SECRET = process.env.JWT_SECRET || "qwertyuiop123457@#";
const TOKEN_EXPIRY = process.env.TOKEN_EXPIRY || "7d";

const DateTime = new GraphQLScalarType({
  name: "DateTime",
  description: "ISO Date string",
  parseValue(value) {
    return new Date(value);
  },
  serialize(value) {
    return value instanceof Date
      ? value.toISOString()
      : new Date(value).toISOString();
  },
  parseLiteral(ast) {
    return ast.kind === Kind.STRING ? new Date(ast.value) : null;
  },
});

const resolvers = {
  DateTime,

  Query: {
    getBooks: async () => {
      const books = await Book.find().populate("addedBy");
      return books;
    },

    getBook: async (_, { id }) => {
      const book = await Book.findById(id).populate("addedBy");
      return book;
    },

  },

  Book: {
    reviews: async (parent) => {
      const reviews = await Review.find({ book: parent._id }).populate("user");
      return reviews;
    },
  },

  Review: {
    book: async (parent) =>
      await Book.findById(parent.book).populate("addedBy"),
    user: async (parent) =>
      await User.findById(parent.user).select("-password"),
  },

  Mutation: {
    register: async (_, { username, email, password }) => {
      if (!username || !email || !password)
        throw new Error("All fields are required");

      const existing = await User.findOne({ email });
      if (existing) throw new Error("Email already in use");

      const saltRounds = 10;
      const hashed = await bcrypt.hash(password, saltRounds);

      const user = await User.create({
        username,
        email,
        password: hashed,
        role: "user",
      });

      const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
        expiresIn: TOKEN_EXPIRY,
      });

      return {
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      };
    },

    login: async (_, { email, password }) => {
      if (!email || !password) throw new Error("Email and password required");

      const user = await User.findOne({ email });
      if (!user) throw new Error("Invalid credentials");

      const match = await bcrypt.compare(password, user.password);
      if (!match) throw new Error("Invalid credentials");
      // console.log(JWT_SECRET,111)

      const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
        expiresIn: TOKEN_EXPIRY,
      });

      return {
        token,
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role,
        },
      };
    },

    addBook: async (_, { title, author, description }, { user }) => {
      requireAuth(user);
      if (!title || !author) throw new Error("Title and author are required");

      const book = await Book.create({
        title,
        author,
        description: description || "",
        addedBy: user._id,
      });

      return await book.populate("addedBy");
    },

    addReview: async (_, { bookId, rating, comment }, { user }) => {
      requireAuth(user);
      if (!bookId) throw new Error("bookId is required");
      if (!rating || rating < 1 || rating > 5)
        throw new Error("rating must be between 1 and 5");

      const book = await Book.findById(bookId);
      if (!book) throw new Error("Book not found");

      const review = new Review({
        rating,
        comment: comment || "",
        book: book._id,
        user: user._id,
      });

      await review.save(); 
      await review.populate("user");
      await review.populate("book");

      return review;
    },

    deleteReview: async (_, { id }, { user }) => {
      requireAuth(user);
      if (!id) throw new Error("id required");

      const review = await Review.findById(id);
      if (!review) throw new Error("Review not found");


      const isOwner = review.user.equals(user._id);
      if (!isOwner && user.role !== "admin") {
        throw new Error("Not authorized to delete this review");
      }

      await Review.findByIdAndDelete(id);
      return true;
    },
  },
};

export default resolvers;
