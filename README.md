# Stream Theme Master

This project is separated into a Client (Frontend) and Server (Backend).

## Project Structure
- `client/`: React + Vite frontend application.
- `server/`: Node.js + Express backend API.

## Environment Setup
Copy the example files and configure your secrets:
- **Server**: `cp server/.env.example server/.env`
- **Client**: `cp client/.env.example client/.env`

## Local Development (How to Run)

### 1. Backend (Server)
```bash
cd server
npm install 
npm run dev
```
Server runs on: `http://localhost:5000`

### 2. Frontend (Client)
```bash
cd client
npm install
npm run dev
```
Client runs on: `http://localhost:5173`

## Deployment Guide (Production)

### 1. Database Setup
1. Create a MongoDB Atlas cluster (Free tier works fine).
2. Get your connection string and add it to `MONGO_URI` in your `.env` file.
3. The database schema and seed data are created automatically on first server start.

### 2. Backend Deployment
1. Set environment variables on your server (VPS/Heroku/Render):
   - `NODE_ENV=production`
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET`
   - `CLIENT_URL` (URL of your frontend)
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
2. Install dependencies & Start:
   ```bash
   npm install --production
   npm start
   ```

### 3. Frontend Deployment
1. Set build environment variables:
   - `VITE_API_URL` (URL of your backend API, e.g., `https://api.yourdomain.com/api`)
2. Build the static site:
   ```bash
   npm install
   npm run build
   ```
3. Serve the `client/dist` folder using Nginx, Apache, or a static host (Vercel/Netlify).

## API Documentation
- **API Base**: `/api`
- **Auth**: Bearer Token (JWT)
