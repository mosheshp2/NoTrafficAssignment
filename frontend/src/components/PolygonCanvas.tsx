import { useState, useEffect, useRef } from "react";
import { Polygon, Point } from "../types";
import { Dialog, DialogTitle, DialogContent, DialogActions, TextField, Button, IconButton } from "@mui/material";
import SaveIcon from "@mui/icons-material/Save";

import { drawCurrentPolygon, drawDynamicLine, drawPolygon, getFloatingButtonPosition } from "../services/canvas-draw.service";
import { SaveDialog } from "./SaveDialog";

interface PolygonCanvasProps {
  polygons: Polygon[];
  onPolygonComplete: (name: string, points: number[][]) => void;
}

export const PolygonCanvas = ({ polygons, onPolygonComplete }: PolygonCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentPoints, setCurrentPoints] = useState<Point[]>([]);
  const [mousePosition, setMousePosition] = useState<Point | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement | undefined>();
  const [isSaveDialogVisible, setIsSaveDialogVisible] = useState(false);

  const IMAGE_URL = "https://picsum.photos/1920/1080";
  const CANVAS_WIDTH = 1920;
  const CANVAS_HEIGHT = 1080;
  const MIN_POLY_POINTS = 2;

  useEffect(() => {
    loadBackgroundImage();
  }, []);

  useEffect(() => {
    if (imageLoaded) {
      drawCanvas();
    }
  }, [polygons, currentPoints, mousePosition, imageLoaded]);

  const loadBackgroundImage = () => {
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

    if (currentPoints.length > 1) {
      drawCurrentPolygon(ctx, currentPoints);
    }

    if (currentPoints.length > 0 && mousePosition) {
      drawDynamicLine(ctx, currentPoints[currentPoints.length - 1], mousePosition);
    }
  };

  const drawExistingPolygons = (ctx: CanvasRenderingContext2D) => {
    polygons.forEach((polygon) => {
      if (polygon.points.length >= MIN_POLY_POINTS) {
        drawPolygon(
          ctx,
          polygon.points.map(([x, y]) => ({ x, y }))
        );
      }
    });
  };

  const getXYScaledToCanvas = (canvas: HTMLCanvasElement, clientX: number, clientY: number) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;

    // round  the x,y to 1 digit after decimal
    const xRounded = Math.round((clientX - rect.left) * scaleX * 10) / 10;
    const yRounded = Math.round((clientY - rect.top) * scaleY * 10) / 10;

    return { xRounded, yRounded };
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { xRounded, yRounded } = getXYScaledToCanvas(canvas, e.clientX, e.clientY);

    setCurrentPoints([...currentPoints, { x: xRounded, y: yRounded }]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (currentPoints.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const { xRounded, yRounded } = getXYScaledToCanvas(canvas, e.clientX, e.clientY);

    setMousePosition({ x: xRounded, y: yRounded });
  };

  const handleMouseLeave = () => {
    setMousePosition(null);
  };

  const completePolygon = () => {
    if (currentPoints.length >= MIN_POLY_POINTS) {
      setIsSaveDialogVisible(true);
    }
  };

  const handleSavePolygon = (polygonName: string) => {
    const points = currentPoints.map((p) => [p.x, p.y]);
    onPolygonComplete(polygonName, points);
    setCurrentPoints([]);
    setMousePosition(null);
    setIsSaveDialogVisible(false);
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
      {currentPoints.length >= MIN_POLY_POINTS && (
        <IconButton
          onClick={completePolygon}
          sx={{
            position: "absolute",
            backgroundColor: "primary.main",
            color: "white",
            "&:hover": {
              backgroundColor: "primary.dark",
            },
            boxShadow: 3,
            ...getFloatingButtonPosition(canvasRef.current!, currentPoints, CANVAS_WIDTH, CANVAS_HEIGHT),
          }}
        >
          <SaveIcon />
        </IconButton>
      )}

      {isSaveDialogVisible && <SaveDialog close={() => setIsSaveDialogVisible(false)} savePolygon={handleSavePolygon} />}
    </div>
  );
};
