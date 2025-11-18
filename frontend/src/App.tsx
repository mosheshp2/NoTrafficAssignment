import { useState, useEffect } from "react";
import { PolygonCanvas, PolygonList, NotifySnack } from "./components";
import { Polygon, SnackbarState } from "./types";
import { fetchPolygons, createPolygon, deletePolygon } from "./services/api";

export const App = () => {
  const [polygons, setPolygons] = useState<Polygon[]>([]);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState<SnackbarState | undefined>();

  useEffect(() => {
    loadPolygons();
  }, []);

  const notifyMessage = (message: string, severity: "success" | "error", error?: any) => {
    setSnackbar({ message, severity });
    console.log("Notification:", message, error);
  };
  const loadPolygons = async () => {
    setLoading(true);
    try {
      const data = await fetchPolygons();

      setPolygons(data);
    } catch (error) {
      notifyMessage("Failed to load polygons", "error", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePolygonComplete = async (name: string, points: number[][]) => {
    setLoading(true);
    try {
      const newPolygon = await createPolygon(name, points);
      setPolygons([...polygons, newPolygon]);

      notifyMessage("Polygon created successfully", "success");
    } catch (error) {
      notifyMessage("Failed to create polygon", "error", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    setLoading(true);
    try {
      await deletePolygon(id);
      setPolygons(polygons.filter((p) => p.id !== id));

      notifyMessage("Polygon deleted successfully", "success");
    } catch (error) {
      notifyMessage("Failed to delete polygon", "error", error);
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
          <PolygonList polygons={polygons} onDelete={handleDelete} loading={loading} />
        </div>
        <div className="flex-1 min-w-0">
          <PolygonCanvas polygons={polygons} onPolygonComplete={handlePolygonComplete} />
        </div>
      </div>
      {loading && (
        <div className="loading-overlay">
          <div className="spinner" />
        </div>
      )}
      {snackbar && <NotifySnack snackbar={snackbar} close={() => setSnackbar(undefined)} />}
    </div>
  );
};
