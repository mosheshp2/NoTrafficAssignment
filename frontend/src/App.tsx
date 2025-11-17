import { useState, useEffect } from "react";
import { PolygonCanvas } from "./components/PolygonCanvas";
import { PolygonList } from "./components/PolygonList";
import { Polygon, SnackbarState } from "./types";
import { fetchPolygons, createPolygon, deletePolygon } from "./api";
import { Snackbar, Alert } from "@mui/material";

function App() {
  const [polygons, setPolygons] = useState<Polygon[]>([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarState | undefined>();
  useEffect(() => {
    loadPolygons();
  }, []);

  const loadPolygons = async () => {
    setLoading(true);
    try {
      const data = await fetchPolygons();
      setPolygons(data);
    } catch (error) {
      console.error("Error loading polygons:", error);
      setSnackbar({
        message: "Failed to load polygons",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePolygonComplete = async (name: string, points: number[][]) => {
    setLoading(true);
    try {
      const newPolygon = await createPolygon(name, points);
      setPolygons([...polygons, newPolygon]);
      setSnackbar({
        message: "Polygon created successfully",
        severity: "success",
      });
    } catch (error) {
      console.error("Error creating polygon:", error);
      setSnackbar({
        message: "Failed to create polygon",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setLoading(true);
    try {
      await deletePolygon(id);
      setPolygons(polygons.filter((p) => p.id !== id));
      setSnackbar({
        message: "Polygon deleted successfully",
        severity: "success",
      });
    } catch (error) {
      console.error("Error deleting polygon:", error);
      setSnackbar({
        message: "Failed to delete polygon",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-sans h-screen overflow-hidden flex flex-col relative">
      <h1 className="absolute top-2 left-1/2 transform -translate-x-1/2 z-10  text-gray-800 bg-white/30 backdrop-blur-sm p-2 rounded ">
        Polygon Manager NoTraffic - assignment solution by Moshe Shpitz
      </h1>
      <div className="flex flex-row gap-2 h-full">
        <div className="w-[250px] flex-shrink-0">
          <PolygonList
            polygons={polygons}
            onDelete={handleDelete}
            loading={loading}
          />
        </div>
        <div className="flex-1 min-w-0">
          <PolygonCanvas
            polygons={polygons}
            onPolygonComplete={handlePolygonComplete}
          />
        </div>
      </div>
      {snackbar && (
        <Snackbar
          autoHideDuration={4000}
          onClose={() => setSnackbar(undefined)}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            onClose={() => setSnackbar(undefined)}
            severity={snackbar.severity}
            variant="outlined"
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      )}
    </div>
  );
}

export default App;
