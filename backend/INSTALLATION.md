# Backend Installation & Setup

## Quick Start

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

### Step 2: Set up MongoDB
**Option A: Local MongoDB**
- Download from: https://www.mongodb.com/try/download/community
- Install and start the service
- MongoDB will run on `mongodb://localhost:27017`

**Option B: MongoDB Atlas (Cloud)**
- Go to https://www.mongodb.com/cloud/atlas
- Create a free account and cluster
- Update `MONGODB_URI` in `.env` file with your connection string

### Step 3: Configure Environment
The `.env` file is already created with defaults:
```
MONGODB_URI=mongodb://localhost:27017/ritu-health
JWT_SECRET=your_jwt_secret_key_change_this
PORT=5000
NODE_ENV=development
```

You can modify `JWT_SECRET` if desired.

### Step 4: Start Backend Server
```bash
npm run dev
```

You should see:
```
MongoDB connected successfully
Server running on port 5000
```

## Verify Backend is Working

Open in browser or use curl:
```bash
curl http://localhost:5000/api/health
```

Response should be:
```json
{"message":"Backend server is running"}
```

## Database Collections

Once the backend is running and you create user accounts, these collections will be created:
- **users** - Stores user account information
- **patients** - Stores patient health records

## Troubleshooting

**Error: connect ECONNREFUSED 127.0.0.1:27017**
- MongoDB is not running. Start it first.

**Error: Invalid token**
- Your JWT_SECRET might have changed. Use consistent value.

**CORS Error from Frontend**
- Make sure backend is running on http://localhost:5000
- The frontend has CORS enabled in `server.js`

## Production Deployment

For production, change in `.env`:
```
NODE_ENV=production
JWT_SECRET=use_a_strong_secret_here
MONGODB_URI=your_production_mongodb_uri
```

Then start with:
```bash
npm start
```
