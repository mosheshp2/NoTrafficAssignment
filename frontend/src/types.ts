export interface Polygon {
  id: number;
  name: string;
  points: number[][];
}

export interface Point {
  x: number;
  y: number;
}

export interface SnackbarState {
  message: string;
  severity: "success" | "error" | "info" | "warning";
}
