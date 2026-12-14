import { ShapeType } from '../types';

/**
 * Downloads one or more SVGs present inside a DOM container as a high-quality JPG image.
 * Uses Retina-scaling (2x) to ensure pixel-perfect, high-definition graphics.
 * 
 * @param containerId The DOM element containing the SVG(s)
 * @param filename Output filename (typically with .jpg extension)
 */
export const downloadModelAsJpg = (containerId: string, filename: string = 'fraction-model.jpg') => {
  const container = document.getElementById(containerId);
  if (!container) {
    console.error(`Container with ID "${containerId}" not found for JPG download.`);
    return;
  }

  // Extract all <svg> elements inside this container
  const svgs = Array.from(container.getElementsByTagName('svg'));
  if (svgs.length === 0) {
    console.error(`No <svg> elements found inside container "${containerId}".`);
    return;
  }

  // We will clone then build a combined high-res canvas represention of these models
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const padding = 32;
  const gap = 20;
  const retinaScale = 2; // Output 2x high-resolution photos!

  // Retrieve sizing configuration of each SVG block
  const svgSpecs = svgs.map((svg) => {
    const rect = svg.getBoundingClientRect();
    const width = rect.width || parseFloat(svg.getAttribute('width') || '200');
    const height = rect.height || parseFloat(svg.getAttribute('height') || '200');
    
    // Clone the node so we can safely inject styling for canvas drawing
    const clone = svg.cloneNode(true) as SVGElement;
    
    // Explicitly set necessary attributes on the cloned SVG DOM element to ensure standard XML parsing
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', width.toString());
    clone.setAttribute('height', height.toString());
    
    // Inject standard styles to guarantee font rendering & colors are identical to the screen
    const styleEl = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleEl.textContent = `
      text {
        font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
        font-weight: 900 !important;
      }
      .font-mono {
        font-family: ui-monospace, SFMono-Regular, "SF Mono", JetBrains Mono, Fira Code, monospace !important;
        font-weight: 900 !important;
      }
      /* Tailwind helper classes overrides inside the SVG */
      .fill-slate-700 { fill: #334155 !important; }
      .fill-slate-600 { fill: #475569 !important; }
      .fill-slate-500 { fill: #64748b !important; }
      .fill-slate-400 { fill: #94a3b8 !important; }
      .text-slate-550 { fill: #52525b !important; }
      .text-slate-600 { fill: #475569 !important; }
      .text-slate-700 { fill: #334155 !important; }
      .text-slate-800 { fill: #1e293b !important; }
      .text-slate-900 { fill: #0f172a !important; }
      .text-orange-600 { fill: #ea580c !important; }
      .text-indigo-600 { fill: #4f46e5 !important; }
    `;
    clone.insertBefore(styleEl, clone.firstChild);

    // Serialize SVG element to XML string
    const serializer = new XMLSerializer();
    const svgString = serializer.serializeToString(clone);

    return {
      width,
      height,
      svgString
    };
  });

  // Decide layout alignment (if multiple SVGs, lay out horizontally in a neat row)
  const totalWidth = svgSpecs.reduce((sum, s) => sum + s.width, 0) + (svgSpecs.length - 1) * gap + padding * 2;
  const maxHeight = Math.max(...svgSpecs.map(s => s.height)) + padding * 2;

  // Configure high-dpi canvas width and height
  canvas.width = totalWidth * retinaScale;
  canvas.height = maxHeight * retinaScale;
  
  // Apply visual scaling
  ctx.scale(retinaScale, retinaScale);

  // Background must be solid white for JPG (otherwise transparency becomes pitch black)
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, totalWidth, maxHeight);

  let loadedImagesCount = 0;
  let offsetX = padding;

  svgSpecs.forEach((spec) => {
    const img = new Image();
    const svgBlob = new Blob([spec.svgString], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(svgBlob);

    img.onload = () => {
      // Draw onto canvas centered vertically
      const offsetY = (maxHeight - spec.height) / 2;
      ctx.drawImage(img, offsetX, offsetY, spec.width, spec.height);
      offsetX += spec.width + gap;
      loadedImagesCount++;

      // Trigger actual JPEG download when all components are drawn
      if (loadedImagesCount === svgSpecs.length) {
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
          const downloadLink = document.createElement('a');
          downloadLink.download = filename;
          downloadLink.href = dataUrl;
          document.body.appendChild(downloadLink);
          downloadLink.click();
          document.body.removeChild(downloadLink);
        } catch (error) {
          console.error('Error creating image file output:', error);
        } finally {
          URL.revokeObjectURL(blobUrl);
        }
      }
    };

    img.onerror = (e) => {
      console.error('Error loading shape image representation:', e);
      loadedImagesCount++;
      URL.revokeObjectURL(blobUrl);
    };

    img.src = blobUrl;
  });
};
