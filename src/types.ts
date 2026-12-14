export type ShapeType = 'circle' | 'rectangle' | 'square' | 'hexagon' | 'numberline' | 'pizza' | 'chocolate' | 'cake' | 'khachapuri' | 'apple' | 'segment' | 'ruler';

export interface NumberlinePoint {
  letter: string;
  coordinate: number;
  active: boolean;
  color: string;
}

export interface CanvasItem {
  id: string;
  type: ShapeType;
  partsCount: number; // N pieces (1 if undivided, or 2, 3, 4, 5, 6, 8, 10, 12, etc.)
  selectedParts: boolean[]; // Array representing colored/active slices of length partsCount
  color: string; // Hex color or preset name for soft pastel
  x: number; // Position on grid workspace
  y: number;
  scale: number; // Visual scale factor
  name: string; // Kid-friendly Georgian name
  orientation?: 'horizontal' | 'vertical'; // subdivision direction for rectangles
  showEquivalents?: boolean; // toggle to show equivalent fractions
  showNumberLine?: boolean; // toggle to show mathematical number line representation under it
  showPartsLabels?: boolean; // toggle to show label numbers wrote directly on the parts
  showNumbers?: boolean; // toggle to show/hide equations and numerical equivalents
  spreadSelected?: boolean; // toggle to separate/divide parts
  collapsed?: boolean; // toggle to collapse helper panels and widgets
  gridDivision?: boolean; // toggle to divide chocolate as a 2D grid/orthogonal division
  gridCols?: number;
  gridRows?: number;
  partColors?: (string | null | undefined)[];
  activeDrawColor?: string;
  segmentArcStart?: number; // Custom start tick (0..N) for arc in segment mode
  segmentArcEnd?: number; // Custom end tick (1..N) for arc in segment mode
  segmentShowArc?: boolean; // toggle to show/hide the arrow arc
  segmentWidthMultiplier?: number; // controls physical stretch / length of segment (e.g. 0.5 to 2.0)
  segmentShowPartLabels?: boolean; // show unit fraction inside/above each segment ("1/8")
  segmentShowTickLabels?: boolean; // show cumulative tick labels underneath ("0", "1/8", "2/8", ...)
  segmentShowArcLabel?: boolean; // show total marked fraction directly above the arc ("5/8")
  showSegmentPanel?: boolean; // toggle to show/hide segment tools panel in canvas controls
  rulerLength?: number; // centimeter length of ruler (e.g., 1 to 10 cm or 12 cm)
  numberlinePoints?: NumberlinePoint[];
  numberlineShowLabelsBelow?: boolean;
  numberlineShowLabelsAbove?: boolean;
  numberlineShowOne?: boolean;
}

export type ActiveTool = 'cut' | 'combine' | 'puzzle' | 'scale' | 'equivalence';

export interface PresetColor {
  hex: string;
  nameKa: string;
}
