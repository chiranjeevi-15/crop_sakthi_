# AI-Based Crop Recommendation System

This is a full-stack application designed to help farmers make data-driven decisions about which crops to plant. It uses an AI-based weighted scoring algorithm to analyze soil nutrients, climate data, and location to recommend the best crops. It also includes a simulated crop disease detection feature.

## Features

- **Mobile OTP Login**: Simple authentication flow for farmers (simulated for demo purposes, any 6-digit OTP works).
- **Location Auto-detect**: Get climate and soil data context using GPS.
- **Smart Recommendations**: Inputs for Nitrogen, Phosphorus, Potassium, pH, Temperature, Humidity, and Rainfall.
- **Crop Disease Detection**: Upload an image of a diseased leaf to get AI-driven diagnosis and treatment plans.
- **History Tracking**: Saves past recommendations and diagnoses.

## Tech Stack

- **Frontend**: React, Vite, React Router, Recharts (for charts), Lucide React (for icons), Vanilla CSS.
- **Backend**: Node.js, Express, SQLite (via `better-sqlite3`), Multer (for image uploads), JSON Web Tokens (JWT).

## How to Run

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 1. Install Dependencies
Open a terminal in the root directory (`d:\project\AVENGERS`) and run:
```bash
npm run install:all
```
*(This installs dependencies for both the `server` and `client` folders).*

### 2. Seed the Database
Generate the initial database and test users by running:
```bash
npm run seed
```

### 3. Start the Application
You can run both the frontend and backend concurrently from the root directory:
```bash
npm run dev
```

Alternatively, you can run them separately:
- **Backend**: `cd server && npm start` (Runs on `http://localhost:5000`)
- **Frontend**: `cd client && npm run dev` (Runs on `http://localhost:5173`)

### 4. How to Use
1. Open your browser and go to `http://localhost:5173`.
2. Login using the demo credentials:
   - **Mobile Number**: `9876543210` (or enter any 10-digit number to create a new user).
   - **OTP**: Enter any 6-digit number (e.g., `123456`).
3. Explore the Dashboard, get a Crop Recommendation, or test the Disease AI!
