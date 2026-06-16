// UMT Library Room Booking System - QR Code Generator & Scanner Simulation
(function() {
  window.UMT_QR = {
    /**
     * Renders a realistic QR code for a booking ID onto a canvas.
     * @param {HTMLCanvasElement} canvas - The canvas to draw on
     * @param {string} text - The text/booking ID to encode
     */
    drawQR: function(canvas, text) {
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      const size = canvas.width || 200;
      canvas.height = size;

      // Clear canvas
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, size, size);

      // Grid size (21x21 modules for Version 1 QR code)
      const modulesCount = 21;
      const moduleSize = size / modulesCount;

      // Deterministic pseudo-random number generator based on text hash
      let seed = 0;
      for (let i = 0; i < text.length; i++) {
        seed = (seed << 5) - seed + text.charCodeAt(i);
        seed |= 0;
      }
      function random() {
        let x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
      }

      // Draw the three finder patterns (corners)
      // Top-Left, Top-Right, Bottom-Left
      drawFinderPattern(ctx, 0, 0, moduleSize);
      drawFinderPattern(ctx, (modulesCount - 7) * moduleSize, 0, moduleSize);
      drawFinderPattern(ctx, 0, (modulesCount - 7) * moduleSize, moduleSize);

      // Draw timing patterns (alternating black/white dots between finders)
      ctx.fillStyle = "#0A2540"; // Deep UMT Navy for the dots
      for (let i = 8; i < modulesCount - 8; i++) {
        if (i % 2 === 0) {
          // Horizontal timing line
          ctx.fillRect(i * moduleSize, 6 * moduleSize, moduleSize, moduleSize);
          // Vertical timing line
          ctx.fillRect(6 * moduleSize, i * moduleSize, moduleSize, moduleSize);
        }
      }

      // Fill remaining space with pseudo-random QR modules based on the text hash
      for (let row = 0; row < modulesCount; row++) {
        for (let col = 0; col < modulesCount; col++) {
          // Avoid the three corner finder patterns (7x7 areas)
          const isTopLeft = row < 8 && col < 8;
          const isTopRight = row < 8 && col >= modulesCount - 8;
          const isBottomLeft = row >= modulesCount - 8 && col < 8;
          const isTiming = row === 6 || col === 6;

          if (!isTopLeft && !isTopRight && !isBottomLeft && !isTiming) {
            // Draw a module with 45% black density
            if (random() < 0.45) {
              ctx.fillStyle = "#0A2540";
              ctx.fillRect(col * moduleSize, row * moduleSize, moduleSize, moduleSize);
            }
          }
        }
      }

      // Draw a small custom logo or UMT anchor in the center of the QR code
      const centerStart = 9 * moduleSize;
      const centerWidth = 3 * moduleSize;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(centerStart - 1, centerStart - 1, centerWidth + 2, centerWidth + 2);
      
      // Draw a small gold anchor/square in the center
      ctx.fillStyle = "#D4AF37"; // UMT Gold
      ctx.fillRect(centerStart + 2, centerStart + 2, centerWidth - 4, centerWidth - 4);
    }
  };

  // Helper to draw the standard 7x7 QR finder pattern
  function drawFinderPattern(ctx, x, y, moduleSize) {
    ctx.fillStyle = "#0A2540"; // Outer 7x7 black square
    ctx.fillRect(x, y, 7 * moduleSize, 7 * moduleSize);

    ctx.fillStyle = "#FFFFFF"; // Inner 5x5 white square
    ctx.fillRect(x + moduleSize, y + moduleSize, 5 * moduleSize, 5 * moduleSize);

    ctx.fillStyle = "#0A2540"; // Core 3x3 black square
    ctx.fillRect(x + 2 * moduleSize, y + 2 * moduleSize, 3 * moduleSize, 3 * moduleSize);
  }
})();
