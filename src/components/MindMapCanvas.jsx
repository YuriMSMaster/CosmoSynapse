
import React, { useRef, useEffect, useState } from 'react';

const MindMapCanvas = ({ nodes, setNodes, zoom, searchTerm = '' }) => {
  const canvasRef = useRef(null);
  const [dragging, setDragging] = useState(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pan, setPan] = useState({ x: 0, y: 0 }); 
  const [stars, setStars] = useState([]);

  // Initialize stars
  useEffect(() => {
    const starCount = 200;
    const newStars = [];
    for (let i = 0; i < starCount; i++) {
      newStars.push({
        x: Math.random() * 2000,
        y: Math.random() * 2000,
        size: Math.random() * 2,
        alpha: Math.random(),
        speed: Math.random() * 0.02
      });
    }
    setStars(newStars);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    // Helper to convert color string to hsla for transparency
    const getTransparentColor = (colorStr, alpha = 0.3) => {
        // Expecting format "hsl(H, S%, L%)"
        if (colorStr && colorStr.startsWith('hsl')) {
            return colorStr.replace('hsl', 'hsla').replace(')', `, ${alpha})`);
        }
        // Fallback for other formats if necessary, though we mostly use HSL here
        return colorStr; 
    };

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;

      // Background
      ctx.fillStyle = '#050b14';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Stars
      ctx.save();
      stars.forEach(star => {
        star.alpha += star.speed;
        if (star.alpha > 1 || star.alpha < 0) star.speed = -star.speed;
        ctx.globalAlpha = Math.abs(star.alpha);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(star.x % canvas.width, star.y % canvas.height, star.size, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();

      // Transform
      ctx.save();
      ctx.translate(pan.x, pan.y);
      ctx.scale(zoom, zoom);

      // Connections
      ctx.lineWidth = 2;
      nodes.forEach((node, i) => {
        nodes.slice(i + 1).forEach((other) => {
          if (node.category === other.category && Math.random() > 0.5) {
            const grad = ctx.createLinearGradient(node.x, node.y, other.x, other.y);
            
            // FIX: Use proper HSLA strings instead of appending hex alpha to HSL
            grad.addColorStop(0, getTransparentColor(node.color, 0.2));
            grad.addColorStop(1, getTransparentColor(other.color, 0.2));
            
            ctx.strokeStyle = grad;
            ctx.beginPath();
            ctx.moveTo(node.x, node.y);
            ctx.lineTo(other.x, other.y);
            ctx.stroke();
          }
        });
      });

      // Nodes
      nodes.forEach((node) => {
        // Search Highlighting
        const isMatch = searchTerm && node.label.toLowerCase().includes(searchTerm.toLowerCase());
        const opacity = searchTerm && !isMatch ? 0.2 : 1;

        ctx.globalAlpha = opacity;
        ctx.fillStyle = node.color;
        ctx.strokeStyle = isMatch ? '#fff' : '#e5e7eb';
        ctx.lineWidth = isMatch ? 4 : 2;
        
        ctx.beginPath();
        const s = 20; 
        const x = node.x;
        const y = node.y;

        // Shapes
        if (node.shape === 'square') ctx.rect(x-s, y-s, s*2, s*2);
        else if (node.shape === 'triangle') { ctx.moveTo(x, y-s); ctx.lineTo(x+s, y+s); ctx.lineTo(x-s, y+s); }
        else ctx.arc(x, y, s, 0, Math.PI*2);

        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Label
        ctx.shadowColor = node.color;
        ctx.shadowBlur = isMatch ? 20 : 10;
        ctx.fillStyle = '#fff';
        ctx.font = isMatch ? 'bold 14px Inter' : '12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText(node.label.substring(0,12), x, y + s + 15);
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      });

      ctx.restore();
      animationFrameId = requestAnimationFrame(render);
    };
    
    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [nodes, zoom, pan, stars, searchTerm]);

  // Input Handlers
  const getCoords = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left - pan.x) / zoom,
      y: (clientY - rect.top - pan.y) / zoom,
      rawX: clientX,
      rawY: clientY
    };
  };

  const handleStart = (e) => {
    // e.preventDefault(); // Prevents scroll on mobile but might be aggressive
    const { x, y, rawX, rawY } = getCoords(e);
    const clickedNode = nodes.find(n => Math.hypot(n.x - x, n.y - y) < 30);

    if (clickedNode) {
      setDragging({ type: 'node', id: clickedNode.id });
      setOffset({ x: x - clickedNode.x, y: y - clickedNode.y });
    } else {
      setDragging({ type: 'pan', startX: rawX, startY: rawY, initialPan: { ...pan } });
    }
  };

  const handleMove = (e) => {
    if (!dragging) return;
    const { x, y, rawX, rawY } = getCoords(e);

    if (dragging.type === 'node') {
      setNodes(nodes.map(n => n.id === dragging.id ? { ...n, x: x - offset.x, y: y - offset.y } : n));
    } else if (dragging.type === 'pan') {
      const dx = rawX - dragging.startX;
      const dy = rawY - dragging.startY;
      setPan({ x: dragging.initialPan.x + dx, y: dragging.initialPan.y + dy });
    }
  };

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      onMouseDown={handleStart}
      onMouseMove={handleMove}
      onMouseUp={() => setDragging(null)}
      onMouseLeave={() => setDragging(null)}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={() => setDragging(null)}
    />
  );
};

export default MindMapCanvas;
