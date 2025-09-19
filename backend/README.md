
# Blog Website Backend API

This is the backend API for the Blog Website. It provides endpoints for blogs, ebooks, users, comments, categories, and more.

## Technologies Used

- Node.js with Express
- MongoDB with Mongoose
- JWT Authentication
- Multer for file uploads

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local instance or MongoDB Atlas)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Copy the `.env` file and update the variables with your own values.

3. Run the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgotpassword` - Request password reset
- `PUT /api/auth/resetpassword/:resettoken` - Reset password
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password

### Users (Admin only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `GET /api/users/:id/blogs` - Get user blogs
- `GET /api/users/:id/ebooks` - Get user ebooks
- `GET /api/users/:id/comments` - Get user comments
- `POST /api/users/:id/grant-coins` - Grant coins to user
- `GET /api/users/:id/transactions` - Get user transactions

### Blogs
- `GET /api/blogs` - Get all blogs
- `GET /api/blogs/:id` - Get single blog
- `POST /api/blogs` - Create new blog (auth required)
- `PUT /api/blogs/:id` - Update blog (auth required)
- `DELETE /api/blogs/:id` - Delete blog (auth required)
- `PUT /api/blogs/:id/like` - Like blog (auth required)
- `GET /api/blogs/:id/comments` - Get blog comments
- `POST /api/blogs/:blogId/comments` - Add comment to blog (auth required)

### Categories
- `GET /api/categories` - Get all categories
- `GET /api/categories/:id` - Get single category
- `POST /api/categories` - Create category (admin only)
- `PUT /api/categories/:id` - Update category (admin only)
- `DELETE /api/categories/:id` - Delete category (admin only)

### Ebooks
- `GET /api/ebooks` - Get all ebooks
- `GET /api/ebooks/:id` - Get single ebook
- `POST /api/ebooks` - Create new ebook (auth required)
- `PUT /api/ebooks/:id` - Update ebook (auth required)
- `DELETE /api/ebooks/:id` - Delete ebook (auth required)
- `PUT /api/ebooks/:id/status` - Approve/reject ebook (admin only)
- `POST /api/ebooks/:id/buy-requests` - Submit buy request (auth required)
- `GET /api/ebooks/:id/buy-requests` - Get buy requests (auth required)
- `PUT /api/ebooks/buy-requests/:id` - Mark buy request as contacted (auth required)

### Comments
- `GET /api/comments` - Get all comments (admin only)
- `GET /api/comments/:id` - Get single comment (auth required)
- `PUT /api/comments/:id` - Update comment (auth required)
- `DELETE /api/comments/:id` - Delete comment (auth required)

### Ads
- `GET /api/ads` - Get all active ads
- `GET /api/ads/:id` - Get single ad (admin only)
- `POST /api/ads` - Create new ad (admin only)
- `PUT /api/ads/:id` - Update ad (admin only)
- `DELETE /api/ads/:id` - Delete ad (admin only)

### Coins
- `GET /api/coins/my-transactions` - Get user's transactions (auth required)
- `POST /api/coins/withdraw` - Request withdrawal (auth required)
- `POST /api/coins/blog-share` - Log blog share transaction (auth required)
- `GET /api/coins/transactions` - Get all transactions (admin only)
- `PUT /api/coins/transactions/:id` - Process transaction (admin only)
- `PUT /api/coins/settings` - Update reward settings (admin only)

## File Storage

Files like eBook PDFs and images are stored in the `/uploads` directory. In a production environment, you should consider using a cloud storage service like AWS S3.
