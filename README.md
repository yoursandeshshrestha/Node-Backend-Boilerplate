# Node Backend Boilerplate

Production-grade Node.js backend boilerplate with TypeScript, Express, and modern tooling.

## Prerequisites

- Node.js >= 18.0.0
- Yarn >= 1.22.0

## Quick Start

```bash
# Install dependencies
yarn install

# Setup environment variables
cp env.example .env

# Run development server
yarn dev

# Build for production
yarn build

# Start production server
yarn start
```

## Environment Variables

Copy `env.example` to `.env` and configure:

- **Application**: `NODE_ENV`, `PORT`, `HOST`
- **Security**: `JWT_SECRET`, `JWT_EXPIRES_IN`
- **Database**: Choose `mongodb`, `postgres`, or `none` and configure accordingly
- **Cloudinary**: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- **CORS**: `CORS_ORIGIN` (comma-separated origins)

## Available Scripts

| Script | Description |
|--------|-------------|
| `yarn dev` | Start development server with hot reload |
| `yarn build` | Compile TypeScript to JavaScript |
| `yarn start` | Run production build |
| `yarn test` | Run tests |
| `yarn lint` | Check code quality |
| `yarn lint:fix` | Fix linting issues |
| `yarn format` | Format code with Prettier |

## Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express
- **Databases**: MongoDB (Mongoose) / PostgreSQL
- **File Storage**: Cloudinary
- **Validation**: Zod
- **Authentication**: JWT
- **Logging**: Winston + Morgan
- **Testing**: Jest
- **Code Quality**: ESLint + Prettier + Husky

## Project Structure

```
src/
├── config/          # Configuration files
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── routes/          # API routes
├── services/        # Business logic
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── validators/      # Zod schemas
```

