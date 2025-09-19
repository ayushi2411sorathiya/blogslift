
# Blog Platform - Full Stack Application

This is a full-stack blog platform with features like user authentication, blog creation and management, eBooks marketplace, and an admin dashboard.

## Frontend (React + TypeScript)

The frontend is built with React, TypeScript, and uses various libraries:

- React Router for navigation
- Tailwind CSS for styling
- shadcn/ui components
- Axios for API requests
- React Query for data fetching
- Sonner for toast notifications

## Backend (Node.js + Express + MongoDB)

The backend is built with:

- Node.js and Express
- MongoDB for database
- Mongoose for ODM
- JWT for authentication
- MVC architecture

## Getting Started

### Prerequisites

- Node.js (v14 or later)
- MongoDB (local or Atlas connection)

### Setting up the Backend

1. Clone the backend repository
2. Install dependencies:
   ```bash
   cd blog-backend
   npm install
   ```
3. Create a `.env` file with the following variables:
   ```
   NODE_ENV=development
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRE=30d
   ```
4. Start the backend:
   ```bash
   npm run dev
   ```

### Setting up the Frontend

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file with:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```
3. Start the frontend:
   ```bash
   npm run dev
   ```

## Features

- User authentication (register, login, forgot password)
- Create, read, update, delete blog posts
- Like and comment on blog posts
- Create and purchase eBooks
- Earn and withdraw coins
- Admin dashboard for content management

## API Documentation

The API is structured in RESTful patterns with the following main endpoints:

### Auth API

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgotpassword` - Request password reset
- `PUT /api/auth/resetpassword/:resettoken` - Reset password
- `PUT /api/auth/updatedetails` - Update user details

### Blog API

- `GET /api/blogs` - Get all blogs
- `GET /api/blogs/:id` - Get single blog
- `POST /api/blogs` - Create new blog
- `PUT /api/blogs/:id` - Update blog
- `DELETE /api/blogs/:id` - Delete blog
- `PUT /api/blogs/:id/like` - Like a blog
- `GET /api/blogs/:id/comments` - Get blog comments
- `POST /api/blogs/:blogId/comments` - Add comment to blog

### Category API

- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category
- `POST /api/categories` - Create category (admin)
- `PUT /api/categories/:id` - Update category (admin)
- `DELETE /api/categories/:id` - Delete category (admin)

### Ebook API

- `GET /api/ebooks` - Get all ebooks
- `GET /api/ebooks/:id` - Get single ebook
- `POST /api/ebooks` - Create new ebook
- `PUT /api/ebooks/:id` - Update ebook
- `DELETE /api/ebooks/:id` - Delete ebook
- `PUT /api/ebooks/:id/status` - Update ebook status (admin)
- `POST /api/ebooks/:id/buy-requests` - Submit buy request
- `GET /api/ebooks/:id/buy-requests` - Get ebook buy requests

### Ad API

- `GET /api/ads` - Get all ads
- `GET /api/ads/:id` - Get single ad (admin)
- `POST /api/ads` - Create new ad (admin)
- `PUT /api/ads/:id` - Update ad (admin)
- `DELETE /api/ads/:id` - Delete ad (admin)

### Coin API

- `GET /api/coins/my-transactions` - Get user's transactions
- `POST /api/coins/withdraw` - Request withdrawal
- `POST /api/coins/blog-share` - Log blog share for coins
- `GET /api/coins/transactions` - Get all transactions (admin)
- `PUT /api/coins/transactions/:id` - Process transaction (admin)
- `PUT /api/coins/settings` - Update coin settings (admin)

## License

This project is licensed under the MIT License.

```
MIT License

Copyright (c) 2023 Blog Platform

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions...
```
