import { Polygon } from "../types";

interface PolygonListProps {
  polygons: Polygon[];
  onDelete: (id: number) => void;
  loading: boolean;
}

export const PolygonList = ({
  polygons,
  onDelete,
  loading,
}: PolygonListProps) => {
  return (
    <div className="bg-gray-200 rounded-lg h-full flex flex-col p-1">
      <h2 className="p-2 text-xl text-center text-gray-800">Saved polygons</h2>
      {loading && <p className="text-gray-600 italic px-3">Loading...</p>}
      {polygons.length === 0 && !loading && (
        <p className="text-gray-400 italic px-3">No polygons created yet</p>
      )}
      <div className="overflow-y-auto">
        <div className="p-3 m-0 flex-1">
          {polygons.map((polygon) => (
            <div
              key={polygon.id}
              className="flex justify-between items-center mb-2 bg-white rounded shadow-sm p-2"
            >
              <div className="flex flex-col gap-1">
                <strong>{polygon.name}</strong>
                <span className="text-xs text-gray-600">
                  {polygon.points.length} points
                </span>
              </div>
              <button
                onClick={() => onDelete(polygon.id)}
                className="text-sm cursor-pointer bg-red-600 p-2 text-white rounded disabled:opacity-60 disabled:cursor-not-allowed hover:enabled:bg-red-700"
                disabled={loading}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
