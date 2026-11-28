# Thrift Happens V1

An online thrift store using MongoDB with Express and TypeScript.

## Install dependencies ##
From project root:
```bash
cd backend && npm install
cd ../frontend && npm install
```

## Setting Up MongoDB ##
1. Copy the MONGO_URI from backend/.env.example to backend/.env

2. Edit MONGO_URI in .env so it uses your credentials

3. Copy VITE_API_URL from frontend/.env.example to frontend/.env

## Seeding the database ##
From project root:
```bash
cd backend
npm run seed
```
Ensures the database is populated with data

## Starting ##
Open two terminal windows.

# Terminal 1:
```bash
cd backend
npm run dev
```

# Terminal 2:
```bash
cd frontend
npm run dev
```

Open the URL Vite provides in a browser