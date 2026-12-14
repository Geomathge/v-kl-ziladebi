import React, { useId } from 'react';
import { motion } from 'motion/react';
import { ShapeType, NumberlinePoint } from '../types';

interface FractionShapeProps {
  type: ShapeType;
  partsCount: number;
  selectedParts: boolean[];
  color: string;
  partColors?: (string | null | undefined)[];
  size?: number;
  onSliceClick?: (index: number) => void;
  interactive?: boolean;
  spreadSelected?: boolean; // if true, offset selected parts to show cuts
  orientation?: 'horizontal' | 'vertical'; // direction for rectangular subdivision
  showPartsLabels?: boolean; // toggle to show fraction values inside slices
  gridDivision?: boolean;
  gridCols?: number;
  gridRows?: number;
  segmentArcStart?: number;
  segmentArcEnd?: number;
  segmentShowArc?: boolean;
  segmentWidthMultiplier?: number;
  segmentShowPartLabels?: boolean;
  segmentShowTickLabels?: boolean;
  segmentShowArcLabel?: boolean;
  onArcChange?: (start: number, end: number) => void;
  rulerLength?: number;
  wholesCount?: number;
  numberlinePoints?: NumberlinePoint[];
  numberlineShowLabelsBelow?: boolean;
  numberlineShowLabelsAbove?: boolean;
  numberlineShowOne?: boolean;
}

export const FractionShape: React.FC<FractionShapeProps> = ({
  type,
  partsCount,
  selectedParts,
  color,
  partColors,
  size = 200,
  onSliceClick,
  interactive = true,
  spreadSelected = false,
  orientation = 'vertical',
  showPartsLabels = false,
  gridDivision = false,
  gridCols = 3,
  gridRows = 2,
  segmentArcStart,
  segmentArcEnd,
  segmentShowArc = true,
  segmentWidthMultiplier = 1.0,
  segmentShowPartLabels = true,
  segmentShowTickLabels = false,
  segmentShowArcLabel = true,
  onArcChange,
  rulerLength = 1,
  wholesCount = 1,
  numberlinePoints = [],
  numberlineShowLabelsBelow = true,
  numberlineShowLabelsAbove = false,
  numberlineShowOne = true,
}) => {
  const radius = size / 2;
  const center = size / 2;
  const innerRadius = radius - 8; // Border margins
  const uniqueId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const clipId = `hex-clip-${uniqueId}`;
  const arrowMarkId = `arrow-${uniqueId}`;
  const dragRef = React.useRef<{
    type: 'start' | 'end' | 'all';
    initialX: number;
    initialArcStart: number;
    initialArcEnd: number;
  } | null>(null);

  // Color helper fallback
  const fillColor = color || '#3B82F6';

  // Toggle index action
  const handleSliceClick = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    if (interactive && onSliceClick) {
      onSliceClick(index);
    }
  };

  const renderStackedFraction = (
    x: number,
    y: number,
    num: number | string,
    den: number | string,
    textColor: string,
    fontSize: number = 10,
    clipPathAttr?: string
  ) => {
    const lineHalfWidth = fontSize * 0.6;
    const numY = y - fontSize * 0.55;
    const denY = y + fontSize * 0.95;
    const strokeWidth = fontSize > 10 ? '1.5' : '1';

    return (
      <g className="select-none pointer-events-none animate-fadeIn" clipPath={clipPathAttr}>
        {/* Numerator */}
        <text
          x={x}
          y={numY}
          textAnchor="middle"
          className="font-mono font-black select-none pointer-events-none transition-colors duration-200"
          style={{
            fontSize: `${fontSize}px`,
            fill: textColor,
          }}
        >
          {num}
        </text>
        {/* Fraction bar line */}
        <line
          x1={x - lineHalfWidth}
          y1={y + 0.5}
          x2={x + lineHalfWidth}
          y2={y + 0.5}
          stroke={textColor}
          strokeWidth={strokeWidth}
          className="pointer-events-none transition-colors duration-200"
        />
        {/* Denominator */}
        <text
          x={x}
          y={denY}
          textAnchor="middle"
          className="font-mono font-black select-none pointer-events-none transition-colors duration-200"
          style={{
            fontSize: `${fontSize}px`,
            fill: textColor,
          }}
        >
          {den}
        </text>
      </g>
    );
  };

  // 1. Rendering Circular structures (Circle, Pizza, Apple, Cake, Khachapuri)
  const renderCircleFamily = () => {
    const segments = [];
    const angleStep = (2 * Math.PI) / partsCount;

    for (let i = 0; i < partsCount; i++) {
      const startAngle = i * angleStep - Math.PI / 2; // Offset start by -90deg so 1st slice is top center
      const endAngle = (i + 1) * angleStep - Math.PI / 2;

      const x1 = center + innerRadius * Math.cos(startAngle);
      const y1 = center + innerRadius * Math.sin(startAngle);
      const x2 = center + innerRadius * Math.cos(endAngle);
      const y2 = center + innerRadius * Math.sin(endAngle);

      const largeArcFlag = angleStep > Math.PI ? 1 : 0;

      // Slice center direction for translation offset
      const midAngle = startAngle + angleStep / 2;
      const offsetAmount = spreadSelected && selectedParts[i] ? 12 : 0;
      const tx = Math.cos(midAngle) * offsetAmount;
      const ty = Math.sin(midAngle) * offsetAmount;

      // Draw SVG Slice Path
      const pathData = partsCount === 1 
        ? `M ${center} ${center} m -${innerRadius}, 0 a ${innerRadius},${innerRadius} 0 1,0 ${innerRadius * 2},0 a ${innerRadius},${innerRadius} 0 1,0 -${innerRadius * 2},0`
        : `M ${center} ${center} L ${x1} ${y1} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

      // Render Pizza toppings if Pizza
      const renderPizzaDecorations = () => {
        if (type !== 'pizza') return null;
        const topRadius = innerRadius * 0.55;
        const tx1 = center + topRadius * 0.8 * Math.cos(startAngle + angleStep * 0.3);
        const ty1 = center + topRadius * 0.8 * Math.sin(startAngle + angleStep * 0.3);
        const tx2 = center + topRadius * 0.5 * Math.cos(startAngle + angleStep * 0.7);
        const ty2 = center + topRadius * 0.5 * Math.sin(startAngle + angleStep * 0.7);

        return (
          <g className="pointer-events-none opacity-90">
            {/* Pepperoni */}
            <circle cx={tx1} cy={ty1} r={size * 0.05} fill="#EF4444" stroke="#B91C1C" strokeWidth="1.5" />
            <circle cx={tx1 - 2} cy={ty1 - 2} r={size * 0.012} fill="#FCA5A5" />
            
            {/* Basil */}
            <path 
              d={`M ${tx2 - 4} ${ty2} Q ${tx2} ${ty2 - 6} ${tx2 + 4} ${ty2} Q ${tx2} ${ty2 + 6} ${tx2 - 4} ${ty2}`} 
              fill="#22C55E" 
              stroke="#15803D"
              strokeWidth="1"
            />
          </g>
        );
      };

      // Render Apple Wedge seeds if Apple
      const renderAppleDecorations = () => {
        if (type !== 'apple') return null;
        const seedContainerRadius = innerRadius * 0.4;
        const cx1 = center + seedContainerRadius * Math.cos(startAngle + angleStep * 0.5);
        const cy1 = center + seedContainerRadius * Math.sin(startAngle + angleStep * 0.5);

        return (
          <g className="pointer-events-none opacity-80" style={{ transformOrigin: `${center}px ${center}px` }}>
            <circle cx={cx1} cy={cy1} r={3} fill="#451A03" />
            <path d={`M ${cx1} ${cy1} q 2 -3 4 -1 q 0 3 -4 1`} fill="#451A03" />
          </g>
        );
      };

      // Render Cake sweet cream star and strawberry
      const renderCakeDecorations = () => {
        if (type !== 'cake') return null;
        const topRadius = innerRadius * 0.55;
        const tx1 = center + topRadius * Math.cos(startAngle + angleStep * 0.5);
        const ty1 = center + topRadius * Math.sin(startAngle + angleStep * 0.5);

        return (
          <g className="pointer-events-none opacity-95">
            {/* Sweet white frosting swirl */}
            <circle cx={tx1} cy={ty1} r={size * 0.045} fill="#FFFFFF" stroke="#F472B6" strokeWidth="1" />
            {/* Glossy ripe Strawberry */}
            <text x={tx1} y={ty1 + 4} textAnchor="middle" fontSize={size * 0.065} className="select-none filter drop-shadow">
              🍓
            </text>
          </g>
        );
      };

      // Render Khachapuri baked spot textures and butter
      const renderKhachapuriDecorations = () => {
        if (type !== 'khachapuri') return null;
        const topRadius = innerRadius * 0.45;
        const tx1 = center + topRadius * Math.cos(startAngle + angleStep * 0.5);
        const ty1 = center + topRadius * Math.sin(startAngle + angleStep * 0.5);

        return (
          <g className="pointer-events-none">
            {/* Toasted cheesy spots */}
            {selectedParts[i] && (
              <g className="opacity-90">
                <circle cx={center + innerRadius * 0.55 * Math.cos(startAngle + angleStep * 0.25)} cy={center + innerRadius * 0.55 * Math.sin(startAngle + angleStep * 0.25)} r="3.5" fill="#92400E" className="opacity-50" />
                <circle cx={center + innerRadius * 0.6 * Math.cos(startAngle + angleStep * 0.75)} cy={center + innerRadius * 0.6 * Math.sin(startAngle + angleStep * 0.75)} r="2.5" fill="#92400E" className="opacity-45" />
                {/* Yellow golden butter spot on slice */}
                <circle cx={tx1} cy={ty1} r={size * 0.04} fill="#FCD34D" stroke="#D97706" strokeWidth="0.5" className="opacity-90" />
              </g>
            )}

            {/* Render a melting egg yolk well in the absolute center of khachapuri if undivided */}
            {partsCount === 1 && (
              <g className="opacity-95 filter drop-shadow">
                <circle cx={center} cy={center} r={size * 0.16} fill="#FCD34D" stroke="#D97706" strokeWidth="1.5" />
                <circle cx={center - 3} cy={center - 2} r={size * 0.08} fill="#FBBF24" />
                <circle cx={center + 2} cy={center + 2} r={size * 0.06} fill="#F59E0B" />
              </g>
            )}
          </g>
        );
      };

      segments.push(
        <g
          key={i}
          className="cursor-pointer transition-transform duration-300 select-none group"
          style={{
            transform: `translate(${tx}px, ${ty}px)`,
          }}
          onClick={(e) => handleSliceClick(e, i)}
        >
          {/* Main Slice Wedge */}
          {(() => {
            const sliceColor = (partColors && partColors[i]) || fillColor;
            return (
              <path
                d={pathData}
                fill={
                  selectedParts[i]
                    ? type === 'cake'
                      ? '#EC4899' // Hot pink strawberry cream
                      : type === 'khachapuri'
                      ? '#FBBF24' // Baked melted cheese yellow
                      : sliceColor
                    : type === 'khachapuri'
                    ? '#FEF08A'
                    : '#F8FAFC'
                }
                fillOpacity={!selectedParts[i] && type === 'khachapuri' ? 0.22 : 1}
                stroke={
                  type === 'circle'
                    ? '#334155'
                    : type === 'pizza'
                    ? '#78350F'
                    : type === 'apple'
                    ? '#EF4444'
                    : type === 'cake'
                    ? '#DB2777'
                    : type === 'khachapuri'
                    ? '#D97706'
                    : '#475569'
                }
                strokeWidth={type === 'circle' ? 2 : (selectedParts[i] ? 3.5 : 2)}
                className={`transition-colors duration-300 group-hover:brightness-95 ${type === 'circle' ? '' : 'drop-shadow-sm group-hover:filter'}`}
                style={{
                  strokeLinejoin: 'round',
                }}
              />
            );
          })()}

          {/* Pizza crust wrapper */}
          {type === 'pizza' && (
            <path
              d={partsCount === 1 
                ? `M ${center} ${center} m -${innerRadius}, 0 a ${innerRadius},${innerRadius} 0 1,0 ${innerRadius * 2},0`
                : `M ${x1} ${y1} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`}
              fill="none"
              stroke="#D97706"
              strokeWidth={size * 0.08}
              strokeLinecap="round"
              className="pointer-events-none opacity-90"
            />
          )}

          {/* Apple Skin red rim */}
          {type === 'apple' && (
            <path
              d={partsCount === 1
                ? `M ${center} ${center} m -${innerRadius}, 0 a ${innerRadius},${innerRadius} 0 1,0 ${innerRadius * 2},0`
                : `M ${x1} ${y1} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`}
              fill="none"
              stroke="#EA580C"
              strokeWidth={size * 0.05}
              strokeLinecap="round"
              className="pointer-events-none opacity-90"
            />
          )}

          {/* Cake strawberry pink crust overlay */}
          {type === 'cake' && (
            <path
              d={partsCount === 1 
                ? `M ${center} ${center} m -${innerRadius}, 0 a ${innerRadius},${innerRadius} 0 1,0 ${innerRadius * 2},0`
                : `M ${x1} ${y1} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`}
              fill="none"
              stroke="#BE185D"
              strokeWidth={size * 0.065}
              strokeLinecap="round"
              className="pointer-events-none opacity-90"
            />
          )}

          {/* Khachapuri thick baked crust edge */}
          {type === 'khachapuri' && (
            <path
              d={partsCount === 1 
                ? `M ${center} ${center} m -${innerRadius}, 0 a ${innerRadius},${innerRadius} 0 1,0 ${innerRadius * 2},0`
                : `M ${x1} ${y1} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2}`}
              fill="none"
              stroke="#B45309"
              strokeWidth={size * 0.075}
              strokeLinecap="round"
              className="pointer-events-none opacity-90"
            />
          )}

          {/* Cheese bubbles for Pizza */}
          {type === 'pizza' && selectedParts[i] && (
            <g className="opacity-45 pointer-events-none">
              <circle cx={center + innerRadius * 0.4 * Math.cos(startAngle + angleStep * 0.45)} cy={center + innerRadius * 0.4 * Math.sin(startAngle + angleStep * 0.45)} r="3" fill="#FFFBEB" />
              <circle cx={center + innerRadius * 0.65 * Math.cos(startAngle + angleStep * 0.2)} cy={center + innerRadius * 0.65 * Math.sin(startAngle + angleStep * 0.2)} r="2.5" fill="#FFFBEB" />
              <circle cx={center + innerRadius * 0.65 * Math.cos(startAngle + angleStep * 0.8)} cy={center + innerRadius * 0.65 * Math.sin(startAngle + angleStep * 0.8)} r="3.5" fill="#FFFBEB" />
            </g>
          )}

          {/* Apple juicy core background if slice not selected */}
          {type === 'apple' && !selectedParts[i] && (
            <path
              d={pathData}
              fill="#FEF08A"
              className="pointer-events-none opacity-45 mix-blend-multiply"
            />
          )}

          {renderPizzaDecorations()}
          {renderAppleDecorations()}
          {renderCakeDecorations()}
          {renderKhachapuriDecorations()}

          {/* Show parts labels inside circle slices if showPartsLabels is active */}
          {(() => {
            const sc = (partColors && partColors[i]) || fillColor;
            const isLight = sc && (sc.toLowerCase().includes('facc15') || sc.toLowerCase().includes('fbbf24') || sc.toLowerCase().includes('eab308') || sc.toLowerCase().includes('fef08a') || sc.toLowerCase().includes('fde047') || sc === '#ffff00');
            return showPartsLabels && renderStackedFraction(
              center + innerRadius * 0.58 * Math.cos(midAngle),
              center + innerRadius * 0.58 * Math.sin(midAngle),
              1,
              partsCount,
              selectedParts[i] ? (isLight ? '#1E293B' : '#FFFFFF') : '#334155',
              partsCount > 10 ? 8 : partsCount > 6 ? 9.5 : 11.5
            );
          })()}
        </g>
      );
    }

    const renderStemAndLeaf = () => {
      if (type !== 'apple') return null;
      return (
        <g className="pointer-events-none" style={{ transform: 'translate(0px, -4px)' }}>
          <path d={`M ${center - 2} ${center - innerRadius + 4} Q ${center - 8} ${center - innerRadius - 10} ${center - 12} ${center - innerRadius - 14}`} fill="none" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
          <path d={`M ${center - 10} ${center - innerRadius - 11} C ${center - 18} ${center - innerRadius - 18} ${center - 24} ${center - innerRadius - 10} ${center - 10} ${center - innerRadius - 11}`} fill="#22C55E" stroke="#15803D" strokeWidth="1" />
        </g>
      );
    };

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible select-none">
        {renderStemAndLeaf()}
        <circle cx={center} cy={center} r={innerRadius} fill={type === 'circle' ? "none" : "rgba(0,0,0,0.03)"} className={`pointer-events-none ${type === 'circle' ? '' : 'drop-shadow-md'}`} />
        {segments}
        <circle cx={center} cy={center} r={innerRadius} fill="none" stroke={type === 'pizza' ? '#78350F' : type === 'apple' ? '#EF4444' : type === 'cake' ? '#BE185D' : type === 'khachapuri' ? '#B45309' : type === 'circle' ? '#334155' : '#94A3B8'} strokeWidth={type === 'circle' ? '2' : '1.5'} className={`pointer-events-none ${type === 'circle' ? 'opacity-80' : 'opacity-20'}`} />
      </svg>
    );
  };

  // 2. Rendering Rectangles/Chocolates
  const renderRectangleFamily = () => {
    const segments = [];
    const itemWidth = type === 'square' ? size * 0.85 : size * 1.25;
    const itemHeight = type === 'square' ? size * 0.85 : size * 0.6;
    const isVertical = orientation === 'vertical';
    const cornerRadius = type === 'chocolate' ? 4 : 0;
    const outerRadius = type === 'chocolate' ? 6 : 0;

    if (gridDivision) {
      const cols = gridCols || 3;
      const rows = gridRows || 2;
      const totalCells = cols * rows;
      const cellWidth = itemWidth / cols;
      const cellHeight = itemHeight / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const index = r * cols + c;
          const isSelected = selectedParts[index] || false;
          const cellColor = (partColors && partColors[index]) || fillColor;
          const blockX = c * cellWidth;
          const blockY = r * cellHeight;

          const blockFill = isSelected ? cellColor : '#F8FAFC';
          const blockStroke = '#475569';
          const isYellowOrLight = cellColor && (cellColor.toLowerCase().includes('facc15') || cellColor.toLowerCase().includes('fbbf24') || cellColor.toLowerCase().includes('eab308') || cellColor.toLowerCase().includes('fef08a') || cellColor.toLowerCase().includes('fde047') || cellColor === '#ffff00');

          segments.push(
            <g
              key={index}
              className="cursor-pointer transition-transform duration-300 select-none group"
              onClick={(e) => handleSliceClick(e, index)}
            >
              <rect
                x={blockX}
                y={blockY}
                width={cellWidth}
                height={cellHeight}
                rx={cornerRadius}
                fill={blockFill}
                stroke={blockStroke}
                strokeWidth={2}
                strokeLinejoin="miter"
                className="transition-colors duration-300 group-hover:brightness-95"
              />
              {showPartsLabels && renderStackedFraction(
                blockX + cellWidth / 2,
                blockY + cellHeight / 2,
                1,
                totalCells,
                isSelected ? (isYellowOrLight ? '#1E293B' : '#FFFFFF') : '#475569',
                totalCells > 12 ? 8 : totalCells > 8 ? 9.5 : 11
              )}
            </g>
          );
        }
      }

      return (
        <svg
          width={itemWidth + 10}
          height={itemHeight + 20}
          viewBox={`-5 -10 ${itemWidth + 15} ${itemHeight + 20}`}
          className="overflow-visible select-none"
        >
          {segments}
          <rect
            x={0}
            y={0}
            width={itemWidth}
            height={itemHeight}
            rx={outerRadius}
            fill="none"
            stroke="#475569"
            strokeWidth={2}
            strokeLinejoin="miter"
            className="pointer-events-none"
          />
        </svg>
      );
    }

    if (isVertical) {
      const sliceWidth = itemWidth / partsCount;

      for (let i = 0; i < partsCount; i++) {
        const isSelected = selectedParts[i];
        const cellColor = (partColors && partColors[i]) || fillColor;
        const blockX = i * sliceWidth;
        const blockY = 0;

        const blockFill = isSelected ? cellColor : '#F8FAFC';
        const blockStroke = type === 'chocolate' ? '#78350F' : '#475569';
        const isYellowOrLight = cellColor && (cellColor.toLowerCase().includes('facc15') || cellColor.toLowerCase().includes('fbbf24') || cellColor.toLowerCase().includes('eab308') || cellColor.toLowerCase().includes('fef08a') || cellColor.toLowerCase().includes('fde047') || cellColor === '#ffff00');

        segments.push(
          <g
            key={i}
            className="cursor-pointer transition-transform duration-300 select-none group"
            onClick={(e) => handleSliceClick(e, i)}
          >
            <rect
              x={blockX}
              y={blockY}
              width={sliceWidth}
              height={itemHeight}
              rx={cornerRadius}
              fill={blockFill}
              stroke={blockStroke}
              strokeWidth={2}
              strokeLinejoin="miter"
              className="transition-colors duration-300 group-hover:brightness-95"
            />

            {type === 'chocolate' && (
              <rect
                x={blockX + 4}
                y={blockY + 4}
                width={Math.max(2, sliceWidth - 8)}
                height={itemHeight - 8}
                rx={3}
                fill="none"
                stroke={isSelected ? '#FCD34D' : '#92400E'}
                strokeWidth="2.5"
                className="pointer-events-none opacity-80"
              />
            )}

            {showPartsLabels && renderStackedFraction(
              blockX + sliceWidth / 2,
              itemHeight / 2,
              1,
              partsCount,
              isSelected ? (isYellowOrLight ? '#1E293B' : '#FFFFFF') : '#475569',
              partsCount > 8 ? 9.5 : 12.5
            )}
          </g>
        );
      }
    } else {
      const sliceHeight = itemHeight / partsCount;

      for (let i = 0; i < partsCount; i++) {
        const isSelected = selectedParts[i];
        const cellColor = (partColors && partColors[i]) || fillColor;
        const blockX = 0;
        const blockY = i * sliceHeight;

        const blockFill = isSelected ? cellColor : '#F8FAFC';
        const blockStroke = type === 'chocolate' ? '#78350F' : '#475569';
        const isYellowOrLight = cellColor && (cellColor.toLowerCase().includes('facc15') || cellColor.toLowerCase().includes('fbbf24') || cellColor.toLowerCase().includes('eab308') || cellColor.toLowerCase().includes('fef08a') || cellColor.toLowerCase().includes('fde047') || cellColor === '#ffff00');

        segments.push(
          <g
            key={i}
            className="cursor-pointer transition-transform duration-300 select-none group"
            onClick={(e) => handleSliceClick(e, i)}
          >
            <rect
              x={blockX}
              y={blockY}
              width={itemWidth}
              height={sliceHeight}
              rx={cornerRadius}
              fill={blockFill}
              stroke={blockStroke}
              strokeWidth={2}
              strokeLinejoin="miter"
              className="transition-colors duration-300 group-hover:brightness-95"
            />

            {type === 'chocolate' && (
              <rect
                x={blockX + 4}
                y={blockY + 4}
                width={itemWidth - 8}
                height={Math.max(2, sliceHeight - 8)}
                rx={3}
                fill="none"
                stroke={isSelected ? '#FCD34D' : '#92400E'}
                strokeWidth="2"
                className="pointer-events-none opacity-80"
              />
            )}

            {showPartsLabels && renderStackedFraction(
              itemWidth / 2,
              blockY + sliceHeight / 2,
              1,
              partsCount,
              isSelected ? (isYellowOrLight ? '#1E293B' : '#FFFFFF') : '#475569',
              partsCount > 8 ? 9.5 : 12.5
            )}
          </g>
        );
      }
    }

    const renderWrapper = () => {
      if (type !== 'chocolate') return null;
      return (
        <path
          d={`M ${itemWidth * 0.7} ${itemHeight} L ${itemWidth + 6} ${itemHeight} L ${itemWidth + 6} ${itemHeight * 0.4} Q ${itemWidth * 0.8} ${itemHeight * 0.3} ${itemWidth * 0.7} ${itemHeight} Z`}
          fill="url(#wrapperGradient)"
          stroke="#1E40AF"
          strokeWidth="1"
          className="pointer-events-none drop-shadow-md opacity-90"
        />
      );
    };

    return (
      <svg
        width={itemWidth + 10}
        height={itemHeight + 20}
        viewBox={`-5 -10 ${itemWidth + 15} ${itemHeight + 20}`}
        className="overflow-visible select-none"
      >
        <defs>
          <linearGradient id="wrapperGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        {segments}
        <rect
          x={0}
          y={0}
          width={itemWidth}
          height={itemHeight}
          rx={outerRadius}
          fill="none"
          stroke={type === 'chocolate' ? '#78350F' : '#475569'}
          strokeWidth={2}
          strokeLinejoin="miter"
          className="pointer-events-none"
        />
        {renderWrapper()}
      </svg>
    );
  };

  // 2.5 Rendering Chocolate Bar with exact 3D grid chunk bevel look
  const renderChocolateFamily = () => {
    const segments = [];
    const itemWidth = size * 1.35;
    const itemHeight = size * 0.65;
    const isVertical = orientation === 'vertical';

    // If partsCount is 1, it is 1 complete undivided beautiful solid chocolate bar
    if (partsCount === 1) {
      const isSelected = selectedParts[0];
      // Appetizing real milk chocolate brown colors!
      const blockFill = isSelected ? '#52210C' : '#E6D7CE';
      const innerFill = isSelected ? '#7A3915' : '#FEFAF6';
      const bevelHighlight = isSelected ? '#9A5832' : '#FFFFFF';
      const bevelShadow = isSelected ? '#3A1404' : '#D1C4BC';

      return (
        <svg
          width={itemWidth}
          height={itemHeight}
          viewBox={`0 0 ${itemWidth} ${itemHeight}`}
          className="overflow-visible select-none cursor-pointer filter drop-shadow-md transition-transform active:scale-98"
          onClick={(e) => handleSliceClick(e, 0)}
        >
          {/* Main Chocolate block wrapping casing */}
          <rect
            x={0}
            y={0}
            width={itemWidth}
            height={itemHeight}
            rx={10}
            fill="#3A1404" // Rich cocoa casing border
            stroke="#210800"
            strokeWidth="3.5"
          />
          {/* Beveled outer chocolate cushion */}
          <rect
            x={4}
            y={4}
            width={itemWidth - 8}
            height={itemHeight - 8}
            rx={8}
            fill={blockFill}
            stroke={bevelShadow}
            strokeWidth="0.5"
            className="transition-colors duration-300"
          />
          {/* Glossy inner indented section */}
          <rect
            x={11}
            y={11}
            width={itemWidth - 22}
            height={itemHeight - 22}
            rx={6}
            fill={innerFill}
            stroke={bevelShadow}
            strokeWidth="1.5"
            className="transition-colors duration-300"
          />
          {/* Highlight shine reflection */}
          <path
            d={`M 14 ${itemHeight - 15} L 14 14 L ${itemWidth - 15} 14`}
            fill="none"
            stroke={bevelHighlight}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Bottom bevel dark shadow */}
          <path
            d={`M 15 ${itemHeight - 12} L ${itemWidth - 12} ${itemHeight - 12} L ${itemWidth - 12} 15`}
            fill="none"
            stroke={bevelShadow}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {/* Label indicating undivided 1/1 if showPartsLabels is active */}
          {showPartsLabels && renderStackedFraction(
            itemWidth / 2,
            itemHeight / 2,
            1,
            1,
            isSelected ? '#FEF3C7' : '#64748B',
            12
          )}
        </svg>
      );
    }

    if (gridDivision) {
      const cols = gridCols || 3;
      const rows = gridRows || 2;
      const totalCells = cols * rows;
      const cellWidth = itemWidth / cols;
      const cellHeight = itemHeight / rows;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const index = r * cols + c;
          const isSelected = selectedParts[index] || false;
          const blockX = c * cellWidth;
          const blockY = r * cellHeight;

          const blockFill = isSelected ? '#52210C' : '#E6D7CE';
          const innerFill = isSelected ? '#7A3915' : '#FEFAF6';
          const bevelHighlight = isSelected ? '#9A5832' : '#FFFFFF';
          const bevelShadow = isSelected ? '#3A1404' : '#D1C4BC';

          segments.push(
            <g
              key={index}
              className="cursor-pointer transition-transform duration-300 select-none group"
              onClick={(e) => handleSliceClick(e, index)}
            >
              <rect
                x={blockX}
                y={blockY}
                width={cellWidth}
                height={cellHeight}
                rx={4}
                fill="#3A1404"
                stroke="#210800"
                strokeWidth="1.5"
              />
              <rect
                x={blockX + 1.5}
                y={blockY + 1.5}
                width={Math.max(2, cellWidth - 3)}
                height={Math.max(2, cellHeight - 3)}
                rx={3}
                fill={blockFill}
                stroke={bevelHighlight}
                strokeWidth="0.5"
                className="transition-colors duration-300 group-hover:brightness-95"
              />
              <rect
                x={blockX + 4}
                y={blockY + 4}
                width={Math.max(2, cellWidth - 8)}
                height={Math.max(2, cellHeight - 8)}
                rx={2}
                fill={innerFill}
                stroke={bevelShadow}
                strokeWidth="0.8"
                className="transition-colors duration-300"
              />
              <path
                d={`M ${blockX + 5} ${blockY + cellHeight - 5} L ${blockX + 5} ${blockY + 5} L ${blockX + cellWidth - 5} ${blockY + 5}`}
                fill="none"
                stroke={bevelHighlight}
                strokeWidth="0.8"
                strokeLinecap="round"
              />
              <path
                d={`M ${blockX + 6} ${blockY + cellHeight - 4} L ${blockX + cellWidth - 4} ${blockY + cellHeight - 4} L ${blockX + cellWidth - 4} ${blockY + 6}`}
                fill="none"
                stroke={bevelShadow}
                strokeWidth="1"
                strokeLinecap="round"
              />
              {showPartsLabels && renderStackedFraction(
                blockX + cellWidth / 2,
                blockY + cellHeight / 2,
                1,
                totalCells,
                isSelected ? '#FEF3C7' : '#64748B',
                totalCells > 12 ? 8 : totalCells > 8 ? 9 : 10
              )}
            </g>
          );
        }
      }

      return (
        <svg
          width={itemWidth + 10}
          height={itemHeight + 20}
          viewBox={`-5 -10 ${itemWidth + 15} ${itemHeight + 20}`}
          className="overflow-visible select-none filter drop-shadow-md"
        >
          <rect
            x={0}
            y={0}
            width={itemWidth}
            height={itemHeight}
            rx={8}
            fill="rgba(0,0,0,0.02)"
            className="pointer-events-none"
          />
          {segments}
        </svg>
      );
    }

    // If partsCount > 1, we slice it along isVertical orientation
    if (isVertical) {
      const sliceWidth = itemWidth / partsCount;

      for (let i = 0; i < partsCount; i++) {
        const isSelected = selectedParts[i];
        const blockX = i * sliceWidth;
        const blockY = 0;

        const blockFill = isSelected ? '#52210C' : '#E6D7CE';
        const innerFill = isSelected ? '#7A3915' : '#FEFAF6';
        const bevelHighlight = isSelected ? '#9A5832' : '#FFFFFF';
        const bevelShadow = isSelected ? '#3A1404' : '#D1C4BC';

        segments.push(
          <g
            key={i}
            className="cursor-pointer transition-transform duration-300 select-none group"
            onClick={(e) => handleSliceClick(e, i)}
          >
            {/* Outer division casing cell */}
            <rect
              x={blockX}
              y={blockY}
              width={sliceWidth}
              height={itemHeight}
              rx={6}
              fill="#3A1404"
              stroke="#210800"
              strokeWidth="2"
            />
            {/* Beveled Chocolate Cushion */}
            <rect
              x={blockX + 2}
              y={blockY + 2}
              width={Math.max(2, sliceWidth - 4)}
              height={itemHeight - 4}
              rx={4}
              fill={blockFill}
              stroke={bevelHighlight}
              strokeWidth="0.5"
              className="transition-colors duration-300 group-hover:brightness-95"
            />
            {/* Glossy inner bevel */}
            <rect
              x={blockX + 5}
              y={blockY + 5}
              width={Math.max(2, sliceWidth - 10)}
              height={itemHeight - 10}
              rx={3}
              fill={innerFill}
              stroke={bevelShadow}
              strokeWidth="1"
              className="transition-colors duration-300"
            />
            {/* Highlight line */}
            <path
              d={`M ${blockX + 7} ${itemHeight - 8} L ${blockX + 7} ${blockY + 7} L ${blockX + sliceWidth - 8} ${blockY + 7}`}
              fill="none"
              stroke={bevelHighlight}
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Shadow line */}
            <path
              d={`M ${blockX + 8} ${itemHeight - 6} L ${blockX + sliceWidth - 6} ${itemHeight - 6} L ${blockX + sliceWidth - 6} ${blockY + 8}`}
              fill="none"
              stroke={bevelShadow}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Text labeling inside the slice */}
            {showPartsLabels && renderStackedFraction(
              blockX + sliceWidth / 2,
              itemHeight / 2,
              1,
              partsCount,
              isSelected ? '#FEF3C7' : '#64748B',
              partsCount > 8 ? 9 : 11
            )}
          </g>
        );
      }
    } else {
      // Horizontal division
      const sliceHeight = itemHeight / partsCount;

      for (let i = 0; i < partsCount; i++) {
        const isSelected = selectedParts[i];
        const blockX = 0;
        const blockY = i * sliceHeight;

        const blockFill = isSelected ? '#52210C' : '#E6D7CE';
        const innerFill = isSelected ? '#7A3915' : '#FEFAF6';
        const bevelHighlight = isSelected ? '#9A5832' : '#FFFFFF';
        const bevelShadow = isSelected ? '#3A1404' : '#D1C4BC';

        segments.push(
          <g
            key={i}
            className="cursor-pointer transition-transform duration-300 select-none group"
            onClick={(e) => handleSliceClick(e, i)}
          >
            {/* Outer division cell casing */}
            <rect
              x={blockX}
              y={blockY}
              width={itemWidth}
              height={sliceHeight}
              rx={6}
              fill="#3A1404"
              stroke="#210800"
              strokeWidth="2"
            />
            {/* Beveled Chocolate Cushion */}
            <rect
              x={blockX + 2}
              y={blockY + 2}
              width={itemWidth - 4}
              height={Math.max(2, sliceHeight - 4)}
              rx={4}
              fill={blockFill}
              stroke={bevelHighlight}
              strokeWidth="0.5"
              className="transition-colors duration-300 group-hover:brightness-95"
            />
            {/* Glossy inner bevel */}
            <rect
              x={blockX + 5}
              y={blockY + 5}
              width={itemWidth - 10}
              height={Math.max(2, sliceHeight - 10)}
              rx={3}
              fill={innerFill}
              stroke={bevelShadow}
              strokeWidth="1"
              className="transition-colors duration-300"
            />
            {/* Highlight line */}
            <path
              d={`M ${blockX + 7} ${blockY + sliceHeight - 8} L ${blockX + 7} ${blockY + 7} L ${itemWidth - 8} ${blockY + 7}`}
              fill="none"
              stroke={bevelHighlight}
              strokeWidth="1"
              strokeLinecap="round"
            />
            {/* Shadow line */}
            <path
              d={`M ${blockX + 8} ${blockY + sliceHeight - 6} L ${itemWidth - 6} ${blockY + sliceHeight - 6} L ${itemWidth - 6} ${blockY + 8}`}
              fill="none"
              stroke={bevelShadow}
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Text labeling inside the slice */}
            {showPartsLabels && renderStackedFraction(
              itemWidth / 2,
              blockY + sliceHeight / 2,
              1,
              partsCount,
              isSelected ? '#FEF3C7' : '#64748B',
              partsCount > 8 ? 9 : 11
            )}
          </g>
        );
      }
    }

    return (
      <svg
        width={itemWidth + 10}
        height={itemHeight + 20}
        viewBox={`-5 -10 ${itemWidth + 15} ${itemHeight + 20}`}
        className="overflow-visible select-none filter drop-shadow-md"
      >
        <rect
          x={0}
          y={0}
          width={itemWidth}
          height={itemHeight}
          rx={8}
          fill="rgba(0,0,0,0.02)"
          className="pointer-events-none"
        />
        {segments}
      </svg>
    );
  };

  // 3. Rendering Hexagon (pointy-topped, beautifully clipped wedges)
  const renderHexagon = () => {
    const segments = [];
    const angleStep = (2 * Math.PI) / partsCount;

    // Corner vertices of pointy-topped regular Hexagon
    const hexPoints = [];
    for (let k = 0; k < 6; k++) {
      const angle = (k * Math.PI) / 3 - Math.PI / 2;
      const hx = center + innerRadius * Math.cos(angle);
      const hy = center + innerRadius * Math.sin(angle);
      hexPoints.push(`${hx},${hy}`);
    }
    const pointsStr = hexPoints.join(' ');

    for (let i = 0; i < partsCount; i++) {
      const startAngle = i * angleStep - Math.PI / 2;
      const endAngle = (i + 1) * angleStep - Math.PI / 2;

      // Make clipped segment wedges extend way past boundary for clean intersection
      const outerRadius = innerRadius * 1.5;
      const x1 = center + outerRadius * Math.cos(startAngle);
      const y1 = center + outerRadius * Math.sin(startAngle);
      const x2 = center + outerRadius * Math.cos(endAngle);
      const y2 = center + outerRadius * Math.sin(endAngle);

      const largeArcFlag = angleStep > Math.PI ? 1 : 0;

      const midAngle = startAngle + angleStep / 2;
      const offsetAmount = spreadSelected && selectedParts[i] ? 12 : 0;
      const tx = Math.cos(midAngle) * offsetAmount;
      const ty = Math.sin(midAngle) * offsetAmount;

      const pathData = partsCount === 1
        ? `M ${center} ${center} m -${outerRadius}, 0 a ${outerRadius},${outerRadius} 0 1,0 ${outerRadius * 2},0 a ${outerRadius},${outerRadius} 0 1,0 -${outerRadius * 2},0`
        : `M ${center} ${center} L ${x1} ${y1} A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

      segments.push(
        <g
          key={i}
          className="cursor-pointer transition-transform duration-300 select-none group"
          style={{
            transform: `translate(${tx}px, ${ty}px)`,
          }}
          onClick={(e) => handleSliceClick(e, i)}
        >
          <path
            d={pathData}
            fill={selectedParts[i] ? fillColor : '#F8FAFC'}
            stroke="#475569"
            strokeWidth={selectedParts[i] ? 3.5 : 2}
            className="transition-colors duration-300 drop-shadow-sm group-hover:brightness-95"
            clipPath={`url(#${clipId})`}
          />

          {/* Show parts labels inside Hexagon wedges if showPartsLabels is active */}
          {showPartsLabels && renderStackedFraction(
            center + innerRadius * 0.55 * Math.cos(midAngle),
            center + innerRadius * 0.55 * Math.sin(midAngle),
            1,
            partsCount,
            selectedParts[i] ? '#FFFFFF' : '#475569',
            partsCount > 8 ? 8 : 11,
            `url(#${clipId})`
          )}
        </g>
      );
    }

    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible select-none">
        <defs>
          <clipPath id={clipId}>
            <polygon points={pointsStr} />
          </clipPath>
        </defs>
        {/* Shadow */}
        <polygon points={pointsStr} fill="rgba(0,0,0,0.03)" className="pointer-events-none filter drop-shadow" />
        {segments}
        {/* Outlines */}
        <polygon
          points={pointsStr}
          fill="none"
          stroke={fillColor}
          strokeWidth="3"
          className="pointer-events-none opacity-40"
        />
        {/* Symmetric radial lines */}
        {partsCount > 1 && (
          <g clipPath={`url(#${clipId})`}>
            {Array.from({ length: partsCount }).map((_, idx) => {
              const angle = idx * angleStep - Math.PI / 2;
              const rx = center + innerRadius * Math.cos(angle);
              const ry = center + innerRadius * Math.sin(angle);
              return (
                <line
                  key={idx}
                  x1={center}
                  y1={center}
                  x2={rx}
                  y2={ry}
                  stroke="#475569"
                  strokeWidth="1.8"
                  className="pointer-events-none opacity-70"
                />
              );
            })}
          </g>
        )}
      </svg>
    );
  };

  // 4. Rendering Interactive Number Line (რიცხვითი სხივი)
  const renderNumberLine = () => {
    const w = size * 1.5;
    const paddingX = 40;
    const lineY = 60;
    const activeWidth = w - paddingX * 2;
    const stepWidth = activeWidth / partsCount;

    const numerator = selectedParts.filter(Boolean).length;

    const ticks = [];
    for (let i = 0; i <= partsCount; i++) {
      ticks.push({
        index: i,
        x: paddingX + i * stepWidth,
        label: i === 0 ? '0' : i === partsCount ? '1' : `${i}/${partsCount}`,
      });
    }

    const hops = [];
    for (let i = 0; i < numerator; i++) {
      const startX = paddingX + i * stepWidth;
      const endX = paddingX + (i + 1) * stepWidth;
      const midX = (startX + endX) / 2;
      const controlY = lineY - 20;
      hops.push(
        <path
          key={i}
          d={`M ${startX} ${lineY} Q ${midX} ${controlY} ${endX} ${lineY}`}
          fill="none"
          stroke={fillColor || '#3B82F6'}
          strokeWidth="3.5"
          strokeLinecap="round"
          className="opacity-80"
        />
      );
    }

    return (
      <div className="flex flex-col items-center w-full p-2">
        <svg width={w} height={115} className="overflow-visible select-none">
          {/* Base Axis */}
          <line
            x1={paddingX}
            y1={lineY}
            x2={w - paddingX}
            y2={lineY}
            stroke="#475569"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          {/* Arrow */}
          <polygon
            points={`${w - paddingX + 10},${lineY} ${w - paddingX},${lineY - 5} ${w - paddingX},${lineY + 5}`}
            fill="#475569"
          />

          {hops}

          {ticks.map((t) => {
            const isActive = t.index === numerator;
            return (
              <g
                key={t.index}
                className="cursor-pointer group"
                onClick={(e) => {
                  e.stopPropagation();
                  if (interactive && onSliceClick) {
                    onSliceClick(t.index - 1); // direct toggle of slices up to clicked tick
                  }
                }}
              >
                {/* Thick select target zone */}
                <rect
                  x={t.x - 12}
                  y={lineY - 20}
                  width={24}
                  height={40}
                  fill="transparent"
                />

                <line
                  x1={t.x}
                  y1={lineY - 8}
                  x2={t.x}
                  y2={lineY + 8}
                  stroke={isActive ? (fillColor || '#3B82F6') : '#64748B'}
                  strokeWidth={isActive ? '4' : '2'}
                />

                {/* Labels Below the Axis */}
                {numberlineShowLabelsBelow && (
                  t.index === 0 ? (
                    <text
                      x={t.x}
                      y={lineY + 22}
                      textAnchor="middle"
                      className={`font-mono transition-all font-black ${
                        isActive ? 'text-[12px]' : 'text-[10px] text-slate-500 group-hover:text-slate-900'
                      }`}
                      style={{ fill: isActive ? (fillColor || '#3B82F6') : 'currentColor' }}
                    >
                      0
                    </text>
                  ) : t.index === partsCount ? (
                    numberlineShowOne ? (
                      <text
                        x={t.x}
                        y={lineY + 22}
                        textAnchor="middle"
                        className={`font-mono transition-all font-black ${
                          isActive ? 'text-[12px]' : 'text-[10px] text-slate-500 group-hover:text-slate-900'
                        }`}
                        style={{ fill: isActive ? (fillColor || '#3B82F6') : 'currentColor' }}
                      >
                        1
                      </text>
                    ) : (
                      renderStackedFraction(
                        t.x,
                        lineY + 25,
                        t.index,
                        partsCount,
                        isActive ? (fillColor || '#3B82F6') : '#475569',
                        isActive ? 11 : 9.5
                      )
                    )
                  ) : (
                    renderStackedFraction(
                      t.x,
                      lineY + 25,
                      t.index,
                      partsCount,
                      isActive ? (fillColor || '#3B82F6') : '#475569',
                      isActive ? 11 : 9.5
                    )
                  )
                )}

                {/* Labels Above the Axis */}
                {numberlineShowLabelsAbove && (
                  t.index === 0 ? (
                    <text
                      x={t.x}
                      y={lineY - 22}
                      textAnchor="middle"
                      className={`font-mono transition-all font-black ${
                        isActive ? 'text-[12px]' : 'text-[10px] text-slate-500 group-hover:text-slate-900'
                      }`}
                      style={{ fill: isActive ? (fillColor || '#3B82F6') : 'currentColor' }}
                    >
                      0
                    </text>
                  ) : t.index === partsCount ? (
                    numberlineShowOne ? (
                      <text
                        x={t.x}
                        y={lineY - 22}
                        textAnchor="middle"
                        className={`font-mono transition-all font-black ${
                          isActive ? 'text-[12px]' : 'text-[10px] text-slate-500 group-hover:text-slate-900'
                        }`}
                        style={{ fill: isActive ? (fillColor || '#3B82F6') : 'currentColor' }}
                      >
                        1
                      </text>
                    ) : (
                      renderStackedFraction(
                        t.x,
                        lineY - 25,
                        t.index,
                        partsCount,
                        isActive ? (fillColor || '#3B82F6') : '#475569',
                        isActive ? 11 : 9.5
                      )
                    )
                  ) : (
                    renderStackedFraction(
                      t.x,
                      lineY - 25,
                      t.index,
                      partsCount,
                      isActive ? (fillColor || '#3B82F6') : '#475569',
                      isActive ? 11 : 9.5
                    )
                  )
                )}
              </g>
            );
          })}

          {/* Render Active Letter Coordinate Points with Pin/Bubble stylings */}
          {numberlinePoints?.filter(p => p.active).map((p) => {
            const clampedCoord = Math.min(p.coordinate, partsCount);
            const pointX = paddingX + clampedCoord * stepWidth;
            return (
              <g key={p.letter} className="pointer-events-none animate-fadeIn">
                {/* Outer colored dot on the number axis */}
                <circle
                  cx={pointX}
                  cy={lineY}
                  r="6.5"
                  fill={p.color}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  className="filter drop-shadow-sm"
                />

                {/* Dash guide line up to the custom letter bubble */}
                <line
                  x1={pointX}
                  y1={lineY - 4}
                  x2={pointX}
                  y2={lineY - 14}
                  stroke={p.color}
                  strokeWidth="1.5"
                  strokeDasharray="2,2"
                />

                {/* Bubble Container for the Letter Label */}
                <rect
                  x={pointX - 10}
                  y={lineY - 32}
                  width="20"
                  height="18"
                  rx="6"
                  fill="#FFFFFF"
                  stroke={p.color}
                  strokeWidth="1.8"
                  className="filter drop-shadow-xs"
                />

                {/* Bold letter text */}
                <text
                  x={pointX}
                  y={lineY - 19}
                  textAnchor="middle"
                  className="font-sans font-black text-[11px]"
                  style={{ fill: p.color }}
                >
                  {p.letter}
                </text>
              </g>
            );
          })}

          {/* Smooth sliding dark circle indicator as requested, no white outlines or blue rings */}
          <motion.circle
            cx={paddingX}
            cy={lineY}
            r="5"
            fill="#1E293B" // Solid dark color
            animate={{ cx: paddingX + numerator * stepWidth }}
            transition={{ type: 'spring', stiffness: 120, damping: 18 }}
            className="pointer-events-none filter drop-shadow-sm"
          />
        </svg>
      </div>
    );
  };

  // 5. Rendering Interactive Segment (მონაკვეთი) - Single thick line with dividers, no double lines/boxes, unit fractions on top
  const renderSegment = () => {
    const isRuler = type === 'ruler';
    const L = isRuler ? (rulerLength ?? 1) : 1;
    const multiplier = segmentWidthMultiplier ?? 1.0;
    const paddingX = 40;
    const lineY = isRuler ? 65 : 80; // Lowered to give plenty of height for the arch/curve
    const activeWidth = isRuler ? L * 150 : (Math.max(200, size * 1.5 * multiplier) - paddingX * 2);
    const w = activeWidth + paddingX * 2;

    // Separation spacing
    const gap = spreadSelected ? 16 : 0;
    const wholesCountVal = wholesCount ?? 1;
    const totalParts = partsCount * wholesCountVal;
    const totalGaps = (totalParts - 1) * gap;
    const fitActiveWidth = activeWidth - totalGaps;
    const stepWidth = fitActiveWidth / totalParts;

    // Resolve arc start and end ticks
    let arcStart = segmentArcStart;
    let arcEnd = segmentArcEnd;

    if (arcStart === undefined || arcEnd === undefined) {
      // Find range of selected parts dynamically
      const selectedIndices = [];
      for (let i = 0; i < totalParts; i++) {
        if (selectedParts[i]) {
          selectedIndices.push(i);
        }
      }
      if (selectedIndices.length > 0) {
        arcStart = Math.min(...selectedIndices);
        arcEnd = Math.max(...selectedIndices) + 1;
      } else {
        arcStart = 0;
        arcEnd = 0;
      }
    }

    const segments = [];

    for (let i = 0; i < totalParts; i++) {
      const isSelected = selectedParts[i] || false;
      const segStartX = paddingX + i * stepWidth + i * gap;
      const segEndX = segStartX + stepWidth;
      const midX = (segStartX + segEndX) / 2;

      // Color and stroke settings: unselected has standard Slate line, selected has beautiful thick color
      const strokeColor = isSelected ? (fillColor || '#3B82F6') : '#CBD5E1';
      const strokeWidth = isSelected ? '7' : '4';

      // Check if this tick start or tick end lies on a whole number boundary
      const isStartWholeBoundary = i % partsCount === 0;
      const isEndWholeBoundary = (i + 1) % partsCount === 0;

      // Make whole boundary vertical dividers larger and thicker!
      const startTickY1 = isRuler ? lineY - 35 : (isStartWholeBoundary ? lineY - 14 : lineY - 8);
      const startTickY2 = isRuler ? lineY + 35 : (isStartWholeBoundary ? lineY + 14 : lineY + 8);
      const startTickWidth = isRuler ? '1.5' : (isStartWholeBoundary ? '3.5' : '1.8');
      const startTickColor = isRuler ? '#64748B' : (isStartWholeBoundary ? '#1E293B' : '#64748B');

      const endTickY1 = isRuler ? lineY - 35 : (isEndWholeBoundary ? lineY - 14 : lineY - 8);
      const endTickY2 = isRuler ? lineY + 35 : (isEndWholeBoundary ? lineY + 14 : lineY + 8);
      const endTickWidth = isRuler ? '1.5' : (isEndWholeBoundary ? '3.5' : '1.8');
      const endTickColor = isRuler ? '#64748B' : (isEndWholeBoundary ? '#1E293B' : '#64748B');

      segments.push(
        <g
          key={i}
          className="cursor-pointer group select-none"
          onClick={(e) => {
            e.stopPropagation();
            if (interactive && onSliceClick) {
              onSliceClick(i);
            }
          }}
        >
          {/* If ruler, draw beautiful soft background highlight inside the ruler for selected pieces */}
          {isRuler && isSelected && (
            <rect
              x={segStartX}
              y={lineY - 35}
              width={stepWidth}
              height={70}
              fill={strokeColor}
              fillOpacity={0.18}
              className="pointer-events-none transition-all duration-300"
            />
          )}

          {/* Wide interactive hitbox overlay for perfect clickability */}
          <line
            x1={segStartX}
            y1={lineY}
            x2={segEndX}
            y2={lineY}
            stroke="transparent"
            strokeWidth="32"
          />

          {/* Clean segment line - thicker if selected as requested */}
          <line
            x1={segStartX}
            y1={lineY}
            x2={segEndX}
            y2={lineY}
            stroke={strokeColor}
            strokeWidth={isRuler ? (isSelected ? '5' : '2.5') : strokeWidth}
            className="transition-all duration-300 drop-shadow-xs group-hover:brightness-95"
          />

          {/* Clean tidy vertical tick dividers/bounds at segment start and end */}
          <line
            x1={segStartX}
            y1={startTickY1}
            x2={segStartX}
            y2={startTickY2}
            stroke={startTickColor}
            strokeWidth={startTickWidth}
            strokeDasharray={isRuler ? '3,3' : undefined}
          />
          <line
            x1={segEndX}
            y1={endTickY1}
            x2={segEndX}
            y2={endTickY2}
            stroke={endTickColor}
            strokeWidth={endTickWidth}
            strokeDasharray={isRuler ? '3,3' : undefined}
          />

          {/* Fractional label 1/partsCount above the segment by default (e.g. 1/4 1/4 stacked vertically) */}
          {(segmentShowPartLabels !== false) && renderStackedFraction(
            midX,
            isRuler ? lineY - 48 : lineY - 22,
            1,
            partsCount,
            isSelected ? (fillColor || '#1D4ED8') : '#475569',
            partsCount > 10 ? 9.5 : 11
          )}

          {/* Cumulative coordinate tick label below the start point */}
          {segmentShowTickLabels && (
            <g key={`tick-start-${i}`} className="pointer-events-none">
              {i === 0 ? (
                <text
                  x={segStartX}
                  y={isRuler ? lineY + 52 : lineY + 22}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-black text-slate-800"
                >
                  0
                </text>
              ) : i % partsCount === 0 ? (
                <text
                  x={segStartX}
                  y={isRuler ? lineY + 52 : lineY + 22}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-black text-slate-800"
                >
                  {i / partsCount}
                </text>
              ) : (
                renderStackedFraction(
                  segStartX,
                  isRuler ? lineY + 48 : lineY + 18,
                  i,
                  partsCount,
                  '#475569',
                  9.5
                )
              )}
            </g>
          )}

          {/* Final cumulative coordinate tick "wholeValue" label below the last point */}
          {segmentShowTickLabels && i === totalParts - 1 && (
            <g className="pointer-events-none">
              {(i + 1) % partsCount === 0 ? (
                <text
                  x={segEndX}
                  y={isRuler ? lineY + 52 : lineY + 22}
                  textAnchor="middle"
                  className="text-[10px] font-mono font-black text-slate-800"
                >
                  {(i + 1) / partsCount}
                </text>
              ) : (
                renderStackedFraction(
                  segEndX,
                  isRuler ? lineY + 48 : lineY + 18,
                  i + 1,
                  partsCount,
                  '#475569',
                  9.5
                )
              )}
            </g>
          )}
        </g>
      );
    }

    // Geometry of the orange arch curve that outlines the selected parts range
    const startX = paddingX + arcStart * stepWidth + arcStart * gap;
    const endX = paddingX + arcEnd * stepWidth + arcEnd * gap;
    const arcY = isRuler ? lineY - 38 : lineY - 6; // sit slightly on top of the actual thick line segment
    const dx = endX - startX;
    const midX = (startX + endX) / 2;
    // Cap height between 15px and 55px adaptively
    const arcHeight = Math.min(55, dx * 0.35 + 15);
    const controlY = arcY - arcHeight;
    const peakY = (arcY + controlY) / 2;

    const handlePointerDown = (
      e: React.MouseEvent | React.TouchEvent,
      dragType: 'start' | 'end' | 'all'
    ) => {
      e.preventDefault();
      e.stopPropagation();

      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;

      dragRef.current = {
        type: dragType,
        initialX: clientX,
        initialArcStart: arcStart,
        initialArcEnd: arcEnd,
      };

      const handlePointerMove = (moveEvent: MouseEvent | TouchEvent) => {
        if (!dragRef.current || !onArcChange) return;

        if (moveEvent.type === 'touchmove') {
          moveEvent.preventDefault();
        }

        const currentX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
        const deltaX = currentX - dragRef.current.initialX;
        const stepDistance = stepWidth + gap;
        const deltaTicks = Math.round(deltaX / stepDistance);

        let nextStart = arcStart;
        let nextEnd = arcEnd;

        if (dragRef.current.type === 'start') {
          nextStart = dragRef.current.initialArcStart + deltaTicks;
          nextStart = Math.min(dragRef.current.initialArcEnd - 1, Math.max(0, nextStart));
          nextEnd = dragRef.current.initialArcEnd;
        } else if (dragRef.current.type === 'end') {
          nextStart = dragRef.current.initialArcStart;
          nextEnd = dragRef.current.initialArcEnd + deltaTicks;
          nextEnd = Math.max(dragRef.current.initialArcStart + 1, Math.min(totalParts, nextEnd));
        } else if (dragRef.current.type === 'all') {
          const length = dragRef.current.initialArcEnd - dragRef.current.initialArcStart;
          nextStart = dragRef.current.initialArcStart + deltaTicks;
          nextEnd = dragRef.current.initialArcEnd + deltaTicks;
          if (nextStart < 0) {
            nextStart = 0;
            nextEnd = length;
          } else if (nextEnd > totalParts) {
            nextEnd = totalParts;
            nextStart = totalParts - length;
          }
        }

        if (nextStart !== arcStart || nextEnd !== arcEnd) {
          onArcChange(nextStart, nextEnd);
        }
      };

      const handlePointerUp = () => {
        dragRef.current = null;
        window.removeEventListener('mousemove', handlePointerMove);
        window.removeEventListener('mouseup', handlePointerUp);
        window.removeEventListener('touchmove', handlePointerMove);
        window.removeEventListener('touchend', handlePointerUp);
      };

      window.addEventListener('mousemove', handlePointerMove);
      window.addEventListener('mouseup', handlePointerUp);
      window.addEventListener('touchmove', handlePointerMove, { passive: false });
      window.addEventListener('touchend', handlePointerUp);
    };

    return (
      <div className="flex flex-col items-center w-full p-2">
        <svg width={w} height={isRuler ? 145 : 120} className="overflow-visible select-none">
          <defs>
            <marker
              id={arrowMarkId}
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#F97316" />
            </marker>
          </defs>

          {/* Premium styled Ruler container with millimeter and centimeter calibrations */}
          {isRuler && (() => {
            const ticks = [];
            const numTicks = L * 10;
            for (let m = 0; m <= numTicks; m++) {
              const xCoord = paddingX + m * 15;
              const isCentimeter = m % 10 === 0;
              const isHalf = m % 5 === 0;

              if (isCentimeter) {
                const cVal = m / 10;
                ticks.push(
                  <g key={`cm-${m}`}>
                    <line
                      x1={xCoord}
                      y1={lineY - 35}
                      x2={xCoord}
                      y2={lineY - 11}
                      stroke="#334155"
                      strokeWidth="1.8"
                    />
                    <text
                      x={xCoord}
                      y={lineY + 16}
                      textAnchor="middle"
                      className="text-[12px] font-black fill-slate-700 pointer-events-none select-none font-sans"
                    >
                      {cVal}
                    </text>
                  </g>
                );
              } else if (isHalf) {
                ticks.push(
                  <line
                    key={`half-${m}`}
                    x1={xCoord}
                    y1={lineY - 35}
                    x2={xCoord}
                    y2={lineY - 20}
                    stroke="#475569"
                    strokeWidth="1.2"
                  />
                );
              } else {
                ticks.push(
                  <line
                    key={`mm-${m}`}
                    x1={xCoord}
                    y1={lineY - 35}
                    x2={xCoord}
                    y2={lineY - 26}
                    stroke="#64748B"
                    strokeWidth="0.8"
                  />
                );
              }
            }
            return (
              <g className="pointer-events-none select-none">
                {/* Main card body of the ruler */}
                <rect
                  x={paddingX}
                  y={lineY - 35}
                  width={activeWidth}
                  height={70}
                  rx={10}
                  fill="#EDF1F8"
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                  className="filter drop-shadow-sm"
                />
                {ticks}
              </g>
            );
          })()}

          {/* Underlying line divisions */}
          {segments}

          {/* Highlight Arc with dot at start and marker arrow at the end */}
          {segmentShowArc && arcEnd > arcStart && (
            <g className="pointer-events-auto">
              {/* Thick transparent touch trigger for dragging/moving the whole arc */}
              <path
                d={`M ${startX} ${arcY} Q ${midX} ${controlY} ${endX} ${arcY}`}
                fill="none"
                stroke="transparent"
                strokeWidth="24"
                className="cursor-grab active:cursor-grabbing pointer-events-auto"
                onMouseDown={(e) => handlePointerDown(e, 'all')}
                onTouchStart={(e) => handlePointerDown(e, 'all')}
              />

              <path
                d={`M ${startX} ${arcY} Q ${midX} ${controlY} ${endX} ${arcY}`}
                fill="none"
                stroke="#F97316" // Vibrant orange matching the sketch
                strokeWidth="2.8"
                strokeLinecap="round"
                markerEnd={`url(#${arrowMarkId})`}
                className="pointer-events-none"
              />

              {/* Start Handle dot and tap/drag hitbox - Only if interactive */}
              {interactive && (
                <g
                  className="cursor-ew-resize group/handle pointer-events-auto"
                  onMouseDown={(e) => handlePointerDown(e, 'start')}
                  onTouchStart={(e) => handlePointerDown(e, 'start')}
                >
                  <circle
                    cx={startX}
                    cy={arcY}
                    r="16"
                    fill="transparent"
                  />
                  <circle
                    cx={startX}
                    cy={arcY}
                    r="5"
                    fill="#F97316"
                    stroke="#FFEDD5"
                    strokeWidth="1.5"
                    className="transition-transform group-hover/handle:scale-130 filter drop-shadow-xs"
                  />
                </g>
              )}

              {/* End Arrow tip Handle dot and tap/drag hitbox - Only if interactive */}
              {interactive && (
                <g
                  className="cursor-ew-resize group/handle pointer-events-auto"
                  onMouseDown={(e) => handlePointerDown(e, 'end')}
                  onTouchStart={(e) => handlePointerDown(e, 'end')}
                >
                  <circle
                    cx={endX}
                    cy={arcY}
                    r="18"
                    fill="transparent"
                  />
                </g>
              )}

              {/* Arc visual fractional label centered on top of the arc peak */}
              {segmentShowArcLabel && (
                <g className="pointer-events-none">
                  <rect
                    x={midX - 16}
                    y={peakY - 26}
                    width={32}
                    height={20}
                    rx="5"
                    fill="#FFFFFF"
                    stroke="#FFEDD5"
                    strokeWidth="1.5"
                    className="filter drop-shadow-xs"
                  />
                  {renderStackedFraction(
                    midX,
                    peakY - 16,
                    arcEnd - arcStart,
                    partsCount,
                    '#EA580C', // Deep warm orange
                    9.5
                  )}
                </g>
              )}
            </g>
          )}
        </svg>
      </div>
    );
  };

  // Route to renderer
  if (type === 'segment' || type === 'ruler') {
    return renderSegment();
  }
  if (type === 'numberline') {
    return renderNumberLine();
  }
  if (type === 'hexagon') {
    return renderHexagon();
  }
  if (type === 'chocolate') {
    return renderChocolateFamily();
  }
  if (
    type === 'circle' ||
    type === 'pizza' ||
    type === 'apple' ||
    type === 'cake' ||
    type === 'khachapuri'
  ) {
    return renderCircleFamily();
  }
  return renderRectangleFamily();
};
