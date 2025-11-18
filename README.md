# Polygon Manager

A fullstack web application for managing polygons on an image canvas.
solution by Moshe Shpitz

## Features

- Draw polygons by clicking on an image canvas
- Save polygons with names
- List all saved polygons
- Delete existing polygons
- Persistent storage (as json file)

## App screenshot

![App Screenshot](/screenshots/app.png)

## Getting Started

### Backend Setup

```bash
cd backend
npm install
npm run start:dev
```

The backend will run on `http://localhost:3000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Create Polygon
```
POST /polygons
Body: { "name": "Polygon Name", "points": [[x1, y1], [x2, y2], ...] }
```

### Fetch All Polygons
```
GET /polygons
```

### Delete Polygon
```
DELETE /polygons/:id
```

**Note:** All API operations include a 5-second delay as per requirements.

## Testing

### Backend Tests
```bash
cd backend
npm run test:e2e
```

## test run success

![tests screenshot](/screenshots/tests.png)

## Docker

### Build and Run Backend
```bash
cd backend
docker build -t polygon-backend .
docker run -p 3000:3000 -v $(pwd)/polygons.json:/app/polygons.json polygon-backend
```

## Usage

1. Open the frontend in your browser
2. Click on the canvas to add points for your polygon
3. After adding at least 3 points, click "Complete Polygon"
4. Enter a name for your polygon
5. The polygon will be saved and displayed in the list
6. Use the "Delete" button to remove polygons

## Data Persistence

Polygons are saved in `backend/polygons.json` for simple use