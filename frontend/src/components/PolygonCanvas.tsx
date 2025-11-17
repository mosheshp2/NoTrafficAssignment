import { useState, useEffect, useRef } from "react";
import { Polygon, Point } from "../types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  IconButton,
} from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";
import CloseIcon from "@mui/icons-material/Close";

interface PolygonCanvasProps {
  polygons: Polygon[];
  onPolygonComplete: (name: string, points: number[][]) => void;
}

export const PolygonCanvas = ({
  polygons,
  onPolygonComplete,
}: PolygonCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [mousePosition, setMousePosition] = useState<Point | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [polygonName, setPolygonName] = useState("");

  const IMAGE_URL = "https://picsum.photos/1920/1080";
  const CANVAS_WIDTH = 1920;
  const CANVAS_HEIGHT = 1080;

  useEffect(() => {
    loadImage();
  }, []);

  useEffect(() => {
    if (imageLoaded) {
      drawCanvas();
    }
  }, [polygons, currentPoints, mousePosition, imageLoaded]);

  const loadImage = () => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      imageRef.current = img;
      setImageLoaded(true);
    };
    img.src = IMAGE_URL;
  };

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx || !imageRef.current) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.drawImage(imageRef.current, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    drawExistingPolygons(ctx);
    drawCurrentPolygon(ctx);
    drawDynamicLine(ctx);
  };

  const drawExistingPolygons = (ctx: CanvasRenderingContext2D) => {
    polygons.forEach((polygon) => {
      if (polygon.points.length < 2) return;

      ctx.beginPath();
      ctx.moveTo(polygon.points[0][0], polygon.points[0][1]);

      for (let i = 1; i < polygon.points.length; i++) {
        ctx.lineTo(polygon.points[i][0], polygon.points[i][1]);
      }

      ctx.closePath();
      ctx.strokeStyle = "#00ff00";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "rgba(0, 255, 0, 0.2)";
      ctx.fill();
    });
  };

  const drawCurrentPolygon = (ctx: CanvasRenderingContext2D) => {
    if (currentPoints.length === 0) return;

    ctx.beginPath();
    ctx.moveTo(currentPoints[0].x, currentPoints[0].y);

    for (let i = 1; i < currentPoints.length; i++) {
      ctx.lineTo(currentPoints[i].x, currentPoints[i].y);
    }

    ctx.strokeStyle = "#ff0000";
    ctx.lineWidth = 2;
    ctx.stroke();

    currentPoints.forEach((point) => {
      ctx.beginPath();
      ctx.arc(point.x, point.y, 5, 0, 2 * Math.PI);
      ctx.fillStyle = "#ff0000";
      ctx.fill();
    });
  };

  const drawDynamicLine = (ctx: CanvasRenderingContext2D) => {
    if (currentPoints.length === 0 || !mousePosition) return;

    const lastPoint = currentPoints[currentPoints.length - 1];
    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(mousePosition.x, mousePosition.y);
    ctx.strokeStyle = "#ffff00";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;

    const x = Math.round((e.clientX - rect.left) * scaleX * 10) / 10;
    const y = Math.round((e.clientY - rect.top) * scaleY * 10) / 10;

    setCurrentPoints([...currentPoints, { x, y }]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (currentPoints.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;

    const x = Math.round((e.clientX - rect.left) * scaleX * 10) / 10;
    const y = Math.round((e.clientY - rect.top) * scaleY * 10) / 10;

    setMousePosition({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePosition(null);
  };

  const completePolygon = () => {
    if (currentPoints.length > 1) {
      setDialogOpen(true);
    }
  };

  const handleSavePolygon = () => {
    if (!polygonName.trim()) return;

    const points = currentPoints.map((p) => [p.x, p.y]);
    onPolygonComplete(polygonName, points);
    setCurrentPoints([]);
    setMousePosition(null);
    setDialogOpen(false);
    setPolygonName("");
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setPolygonName("");
  };

  const getFloatingButtonPosition = () => {
    if (currentPoints.length === 0) return null;
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / CANVAS_WIDTH;
    const scaleY = rect.height / CANVAS_HEIGHT;

    const x = currentPoints[0].x * scaleX;
    const y = currentPoints[0].y * scaleY;

    return { x, y };
  };

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onClick={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="w-full max-w-[1920px] h-auto border-2 border-gray-800 cursor-crosshair"
      />
      {currentPoints.length >= 2 &&
        (() => {
          const position = getFloatingButtonPosition();
          return position ? (
            <IconButton
              onClick={completePolygon}
              sx={{
                position: "absolute",
                left: `${position.x}px`,
                top: `${position.y - 50}px`,
                backgroundColor: "primary.main",
                color: "white",
                "&:hover": {
                  backgroundColor: "primary.dark",
                },
                boxShadow: 3,
              }}
            >
              <SaveIcon />
            </IconButton>
          ) : null;
        })()}

      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          Save Polygon
          <IconButton
            onClick={handleCloseDialog}
            sx={{
              position: "absolute",
              right: 8,
              top: 8,
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Polygon Name"
            type="text"
            fullWidth
            variant="outlined"
            value={polygonName}
            onChange={(e) => setPolygonName(e.target.value)}
            onKeyUp={(e) => {
              if (e.key === "Enter" && polygonName.trim()) {
                handleSavePolygon();
              }
            }}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={handleCloseDialog} variant="outlined">
            Cancel
          </Button>
          <Button
            onClick={handleSavePolygon}
            variant="contained"
            disabled={!polygonName.trim()}
          >
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};
