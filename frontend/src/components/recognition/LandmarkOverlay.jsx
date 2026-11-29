import React, { useRef, useEffect } from 'react';

const HAND_CONNECTIONS = [
  // Thumb
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Index finger
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Middle finger
  [9, 10], [10, 11], [11, 12],
  // Ring finger
  [13, 14], [14, 15], [15, 16],
  // Pinky
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Palm connections
  [5, 9], [9, 13], [13, 17]
];

export function LandmarkOverlay({ landmarks, width, height }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!landmarks || landmarks.length === 0) return;

    landmarks.forEach(handData => {
      const pts = handData.landmarks;
      if (!pts || pts.length === 0) return;

      // Draw Connection Lines
      ctx.lineWidth = 3;
      ctx.strokeStyle = handData.hand_index === 0 ? '#3B82F6' : '#8B5CF6';

      HAND_CONNECTIONS.forEach(([i, j]) => {
        if (pts[i] && pts[j]) {
          const x1 = pts[i].pixel_x || (pts[i].x * canvas.width);
          const y1 = pts[i].pixel_y || (pts[i].y * canvas.height);
          const x2 = pts[j].pixel_x || (pts[j].x * canvas.width);
          const y2 = pts[j].pixel_y || (pts[j].y * canvas.height);

          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.stroke();
        }
      });

      // Draw Keypoint Nodes
      pts.forEach((pt, index) => {
        const x = pt.pixel_x || (pt.x * canvas.width);
        const y = pt.pixel_y || (pt.y * canvas.height);

        ctx.beginPath();
        // Fingertip nodes (4, 8, 12, 16, 20) highlighted in cyan
        const isTip = [4, 8, 12, 16, 20].includes(index);
        ctx.arc(x, y, isTip ? 6 : 4, 0, 2 * Math.PI);
        ctx.fillStyle = isTip ? '#06B6D4' : '#F43F5E';
        ctx.fill();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
      });
    });
  }, [landmarks, width, height]);

  return (
    <canvas
      ref={canvasRef}
      width={width || 640}
      height={height || 480}
      className="absolute top-0 left-0 w-full h-full pointer-events-none z-10"
    />
  );
}
