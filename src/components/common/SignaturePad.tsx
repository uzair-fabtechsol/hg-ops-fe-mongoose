// IMPORTS
import { useRef, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";

// TYPES
type SignaturePadProps = {
  // Called with true after the first stroke and with false when the pad is cleared
  onSignedChange: (isSigned: boolean) => void;
  disabled?: boolean;
};

// CONSTANTS
const PAD_WIDTH = 600;
const PAD_HEIGHT = 150;

// Box to draw a signature in with a finger or a pen, with a button to clear it
// CMP CMP CMP
const SignaturePad = ({
  onSignedChange,
  disabled = false,
}: SignaturePadProps) => {
  // VARS
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const hasInk = useRef(false);

  // FUNCTIONS
  // The canvas is drawn in 600 x 150 units, so the pointer is scaled from the size on screen
  const getPoint = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget;
    const box = canvas.getBoundingClientRect();

    return {
      x: ((event.clientX - box.left) * PAD_WIDTH) / box.width,
      y: ((event.clientY - box.top) * PAD_HEIGHT) / box.height,
    };
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");

    if (!context || disabled) return;

    const { x, y } = getPoint(event);

    event.currentTarget.setPointerCapture(event.pointerId);
    isDrawing.current = true;
    context.lineWidth = 2.5;
    context.lineCap = "round";
    context.strokeStyle = "#2c2c2f";
    context.beginPath();
    context.moveTo(x, y);
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");

    if (!context || !isDrawing.current) return;

    const { x, y } = getPoint(event);

    context.lineTo(x, y);
    context.stroke();

    if (!hasInk.current) {
      hasInk.current = true;
      onSignedChange(true);
    }
  };

  const handlePointerUp = () => {
    isDrawing.current = false;
  };

  const handleClear = () => {
    canvasRef.current?.getContext("2d")?.clearRect(0, 0, PAD_WIDTH, PAD_HEIGHT);
    hasInk.current = false;
    onSignedChange(false);
  };

  // JSX JSX JSX
  return (
    <div className="flex flex-col gap-2">
      <canvas
        ref={canvasRef}
        width={PAD_WIDTH}
        height={PAD_HEIGHT}
        aria-label="Signature"
        className="w-full touch-none rounded-md border bg-card"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />
      <Button
        variant="outline"
        className="w-fit"
        disabled={disabled}
        onClick={handleClear}
      >
        Clear signature
      </Button>
    </div>
  );
};

export default SignaturePad;
