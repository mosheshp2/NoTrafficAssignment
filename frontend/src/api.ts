import { Polygon } from "./types";

const API_BASE_URL = "http://localhost:3000";

export const fetchPolygons = async (): Promise<Polygon[]> => {
  const response = await fetch(`${API_BASE_URL}/polygons`);
  if (!response.ok) throw new Error("Failed to fetch polygons");
  return response.json();
};

export const createPolygon = async (
  name: string,
  points: number[][]
): Promise<Polygon> => {
  const response = await fetch(`${API_BASE_URL}/polygons`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, points }),
  });
  if (!response.ok) throw new Error("Failed to create polygon");
  return response.json();
};

export const deletePolygon = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/polygons/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Failed to delete polygon");
};
