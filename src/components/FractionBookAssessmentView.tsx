import {QuarterLine} from './QuarterLine';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getSummativeAlignment, targetConceptChipsHtml, createDefaultMATRubric, assessmentScoringNote as defaultNote, type MATRubric } from '../fractionAssessmentStandards';
import {BookPicker,type Scope} from './BookPicker';
import {chapterSeven} from '../data/chapterSeven';
import {bookMatch} from '../utils/bookAnswers';
import {PREDEFINED_VARIANTS as firstSemester} from '../data/fractionBookTestsData';
import { 
  Sparkles, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Award, 
  Trophy,
  FileText, 
  ArrowRight,
  ArrowLeft,
  PlayCircle,
  ListChecks,
  RefreshCw,
  Clock3,
  Copy,
  Pencil,
  Save,
  Download,
  FileCheck2,
  Lightbulb,
  Check,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  BookOpen,
  Layers,
  Sparkle,
  SlidersHorizontal,
  BookmarkCheck
} from 'lucide-react';

interface SubInput {
  id: string;
  label: string;
  placeholder: string;
  correctValue: string;
}

interface Question {
  options?: {key:string;text:string}[];
  id: number;
  type: string;
  title: string;
  curriculumArea: string;
  difficulty: 'Standard' | 'Advanced';
  points: number;
  questionText: string;
  visualType: 'bar-model' | 'factor-tree' | 'area-model' | 'column-sub' | 'simple-visual' | 'fraction-visual' | 'none';
  visualData: any;
  subInputs: SubInput[];
  explanation: string;
  markScheme: {
    mMarks: string; // Method marks description
    aMarks: string; // Accuracy marks description
    tMarks: string; // Target marks description (formerly bMarks)
    bMarks?: string; // Backwards compatibility
  };
}

const generateAreaModelJPG = (
  rowHeader: [number, number],
  colHeader: [number, number],
  p1: number,
  p2: string | number,
  p3: number,
  p4: number
): string => {
  const dec1 = rowHeader[0];
  const unit1 = rowHeader[1];
  const dec2 = colHeader[0];
  const unit2 = colHeader[1];

  // Draw on a high-resolution canvas so it looks crisp
  const canvas = document.createElement('canvas');
  const dpr = 2;
  const width = 230;
  const height = 160;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(dpr, dpr);

  // Fill white background for JPG compatibility
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const startX = 45;
  const startY = 40;
  const width1 = 100;
  const width2 = 45;
  const height1 = 60;
  const height2 = 35;

  // Helper to draw brackets
  const drawBracketH = (x1: number, x2: number, y: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.moveTo(x1, y);
    ctx.lineTo(x1, y + 4);
    ctx.moveTo(x2, y);
    ctx.lineTo(x2, y + 4);
    ctx.stroke();
  };

  const drawBracketV = (x: number, y1: number, y2: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.moveTo(x, y1);
    ctx.lineTo(x + 4, y1);
    ctx.moveTo(x, y2);
    ctx.lineTo(x + 4, y2);
    ctx.stroke();
  };

  // 1. Overall Top bracket
  drawBracketH(startX, startX + width1 + width2, startY - 24, '#2C7A7B');
  ctx.fillStyle = '#2C7A7B';
  ctx.font = 'bold 10px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(dec1 + unit1), startX + (width1 + width2) / 2, startY - 32);

  // 2. Col 1 bracket
  drawBracketH(startX + 2, startX + width1 - 2, startY - 10, '#4A5568');
  ctx.fillStyle = '#2D3748';
  ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
  ctx.fillText(String(dec1), startX + width1 / 2, startY - 17);

  // 3. Col 2 bracket
  drawBracketH(startX + width1 + 2, startX + width1 + width2 - 2, startY - 10, '#4A5568');
  ctx.fillText('+' + unit1, startX + width1 + width2 / 2, startY - 17);

  // 4. Overall Left bracket
  drawBracketV(startX - 24, startY, startY + height1 + height2, '#2C7A7B');
  ctx.save();
  ctx.translate(startX - 32, startY + (height1 + height2) / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#2C7A7B';
  ctx.font = 'bold 10px "Segoe UI", Arial, sans-serif';
  ctx.fillText(String(dec2 + unit2), 0, 0);
  ctx.restore();

  // 5. Row 1 bracket
  drawBracketV(startX - 10, startY + 2, startY + height1 - 2, '#4A5568');
  ctx.fillStyle = '#2D3748';
  ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'end';
  ctx.fillText(String(dec2), startX - 16, startY + height1 / 2);

  // 6. Row 2 bracket
  drawBracketV(startX - 10, startY + height1 + 2, startY + height1 + height2 - 2, '#4A5568');
  ctx.fillText('+' + unit2, startX - 16, startY + height1 + height2 / 2);

  // Helper to draw filled stroke rect
  const drawBox = (x: number, y: number, w: number, h: number, fill: string, stroke: string) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
  };

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Box 1 (Top Left)
  drawBox(startX, startY, width1, height1, '#EBF8FF', '#90CDF4');
  ctx.fillStyle = '#1A365D';
  ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`${dec1} × ${dec2} = ${p1}`, startX + width1 / 2, startY + height1 / 2);

  // Box 2 (Top Right)
  drawBox(startX + width1, startY, width2, height1, '#FEFCBF', '#F6E05E');
  ctx.fillStyle = '#975A16';
  ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`${unit1} × ${dec2} = ${p3}`, startX + width1 + width2 / 2, startY + height1 / 2);

  // Box 3 (Bottom Left)
  drawBox(startX, startY + height1, width1, height2, '#E6FFFA', '#81E6D9');
  
  // Measure text to render 'X' inside it with appropriate teal color
  const textLeft = `${dec1} × ${unit2} = `;
  ctx.fillStyle = '#1C3D32';
  ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
  const widthLeft = ctx.measureText(textLeft).width;
  const startTextX = startX + width1 / 2 - (widthLeft + 8) / 2;
  ctx.textAlign = 'left';
  ctx.fillText(textLeft, startTextX, startY + height1 + height2 / 2);
  ctx.fillStyle = '#0D9488';
  ctx.font = 'bold 11px "Segoe UI", Arial, sans-serif';
  ctx.fillText('X', startTextX + widthLeft, startY + height1 + height2 / 2);

  // Box 4 (Bottom Right)
  ctx.textAlign = 'center';
  drawBox(startX + width1, startY + height1, width2, height2, '#EBF4FF', '#BEE3F8');
  ctx.fillStyle = '#2B6CB0';
  ctx.font = 'bold 9px "Segoe UI", Arial, sans-serif';
  ctx.fillText(`${unit1} × ${unit2} = ${p4}`, startX + width1 + width2 / 2, startY + height1 + height2 / 2);

  return canvas.toDataURL('image/jpeg', 0.95);
};

const fractionPattern = /(\d+)\s*\/\s*(\d+)/g;

const formatFractionsHtml = (text: string): string => text.replace(
  fractionPattern,
  '<span style="white-space:nowrap;display:inline-block;vertical-align:middle;"><sup>$1</sup>&frasl;<sub>$2</sub></span>',
);

const FractionText = ({ text }: { text: string }) => {
  const parts: Array<string | { numerator: string; denominator: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const regex = new RegExp(fractionPattern.source, 'g');

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    parts.push({ numerator: match[1], denominator: match[2] });
    lastIndex = regex.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));

  return (
    <>
      {parts.map((part, index) => typeof part === 'string' ? (
        <span key={`text-${index}`}>{part}</span>
      ) : (
        <span key={`fraction-${index}`} className="mx-1 inline-flex min-w-[1.2em] -translate-y-[0.04em] flex-col items-center align-middle font-black leading-none">
          <span className="w-full border-b-[1.5px] border-current px-1 pb-0.5 text-center">{part.numerator}</span>
          <span className="px-1 pt-0.5 text-center">{part.denominator}</span>
        </span>
      ))}
    </>
  );
};

const generateFractionVisualPNG = (data: any): string => {
  const canvas = document.createElement('canvas');
  const width = 720;
  const height = data.kind === 'number-lines' || data.kind === 'bars' || data.kind === 'grids' ? 270 : 210;
  const scale = 2;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7c3aed';
  ctx.fillStyle = '#c4b5fd';
  ctx.font = '700 22px Sylfaen, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const drawBar = (x: number, y: number, w: number, h: number, total: number, filled: number, label?: string) => {
    const cell = w / total;
    for (let i = 0; i < total; i += 1) {
      ctx.fillStyle = i < filled ? '#c4b5fd' : '#ffffff';
      ctx.fillRect(x + i * cell, y, cell, h);
      ctx.strokeStyle = '#7c3aed';
      ctx.strokeRect(x + i * cell, y, cell, h);
    }
    if (label) {
      ctx.fillStyle = '#4c1d95';
      ctx.font = '700 19px Sylfaen, Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, x, y - 22);
      ctx.textAlign = 'center';
    }
  };

  const drawGrid = (x: number, y: number, w: number, h: number, rows: number, cols: number, filled: number) => {
    const cellW = w / cols;
    const cellH = h / rows;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const index = r * cols + c;
        ctx.fillStyle = index < filled ? '#ddd6fe' : '#ffffff';
        ctx.fillRect(x + c * cellW, y + r * cellH, cellW, cellH);
        ctx.strokeStyle = '#7c3aed';
        ctx.strokeRect(x + c * cellW, y + r * cellH, cellW, cellH);
      }
    }
  };

  const drawNumberLine = (y: number, denominator: number, point: number, pointLabel?: string, totalLabel?: string, showPoint = true) => {
    const x1 = 80;
    const x2 = width - 80;
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    for (let i = 0; i <= denominator; i += 1) {
      const x = x1 + ((x2 - x1) * i) / denominator;
      ctx.beginPath();
      ctx.moveTo(x, y - 12);
      ctx.lineTo(x, y + 12);
      ctx.stroke();
      if (i === 0 || i === denominator) {
        ctx.fillStyle = '#334155';
        ctx.font = '700 18px Arial, sans-serif';
        ctx.fillText(i === 0 ? '0' : '1', x, y + 34);
      }
    }
    if (showPoint && point > 0) {
      const x = x1 + ((x2 - x1) * point) / denominator;
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#be123c';
      ctx.font = '800 21px Arial, sans-serif';
      ctx.fillText(pointLabel || `${point}/${denominator}`, x, y - 28);
    }
    if (totalLabel) {
      ctx.fillStyle = '#6d28d9';
      ctx.font = '800 20px Sylfaen, Arial, sans-serif';
      ctx.fillText(totalLabel, width / 2, y - 52);
    }
  };

  if(data.kind==='fifths'||data.kind==='quarters'){
    const fifths=data.kind==='fifths', step=fifths?5:4, max=fifths?25:12;
    ctx.fillStyle=ctx.strokeStyle='#23334a';
    ctx.beginPath();ctx.moveTo(48,102);ctx.lineTo(680,102);ctx.stroke();
    ctx.beginPath();ctx.moveTo(694,102);ctx.lineTo(675,95);ctx.lineTo(675,109);ctx.fill();
    for(let i=0;i<=max;i++){
      const x=48+608*i/max, major=i%step===0,h=major?17:8;
      ctx.strokeStyle=ctx.fillStyle='#23334a';ctx.lineWidth=major?3:1.6
      ctx.beginPath();ctx.moveTo(x,102-h);ctx.lineTo(x,102+h);ctx.stroke()
      if(major)ctx.fillText(String(i/step),x,142)
      if(fifths&&(i===7||i===19)){
        ctx.fillStyle='#169153';ctx.beginPath();ctx.arc(x,102,6,0,Math.PI*2);ctx.fill();ctx.fillText(i===7?'A':'B',x,69)
      }
    }
  }else if(data.kind==='travel'){
    ctx.font='700 18px sans-serif';ctx.strokeStyle=ctx.fillStyle='#263853'
    ctx.fillText('ახალციხე',85,127);ctx.fillText('ასპინძა',635,127);ctx.fillText('30 კმ',360,180)
    ctx.beginPath();ctx.moveTo(85,99);ctx.lineTo(635,99);ctx.stroke()
    for(const [x,dir,speed] of [[85,1,10],[635,-1,5]]){
      ctx.fillStyle='#3348a6';ctx.beginPath();ctx.arc(x,99,6,0,Math.PI*2);ctx.fill()
      ctx.fillStyle=ctx.strokeStyle='#d34236';const end=x+dir*155
      ctx.fillText(speed+' კმ/სთ',x+dir*78,30)
      ctx.beginPath();ctx.moveTo(x,60);ctx.lineTo(end,60);ctx.stroke()
      ctx.beginPath();ctx.moveTo(end,60);ctx.lineTo(end-dir*15,53);ctx.lineTo(end-dir*15,67);ctx.fill()
    }
    ctx.strokeStyle='#263853';ctx.beginPath();ctx.moveTo(85,160);ctx.lineTo(635,160);ctx.stroke()
  }else if (data.kind === 'bar') {
    drawBar(95, 70, 530, 80, data.total, data.filled);
  } else if (data.kind === 'bars') {
    data.models.forEach((model: any, index: number) => drawBar(110, 65 + index * 100, 500, 55, model.total, model.filled, model.label));
  } else if (data.kind === 'grids') {
    const count = data.models.length;
    data.models.forEach((model: any, index: number) => {
      const blockW = 250;
      const gap = 60;
      const startX = (width - (count * blockW + (count - 1) * gap)) / 2;
      drawGrid(startX + index * (blockW + gap), 65, blockW, 135, model.rows, model.cols, model.filled);
    });
  } else if (data.kind === 'dots') {
    const count = Number(data.count || 0);
    const groups = Number(data.groups || 1);
    const perGroup = Math.ceil(count / groups);
    const spacing = 28;
    const startX = (width - (count * spacing + (groups - 1) * 22)) / 2;
    for (let i = 0; i < count; i += 1) {
      const groupGap = Math.floor(i / perGroup) * 22;
      ctx.fillStyle = '#ddd6fe';
      ctx.strokeStyle = '#7c3aed';
      ctx.beginPath();
      ctx.arc(startX + i * spacing + groupGap, 105, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (data.kind === 'number-line') {
    drawNumberLine(115, Number(data.denominator), Number(data.point), data.pointLabel, data.totalLabel, data.showPoint !== false);
  } else if (data.kind === 'number-lines') {
    data.models.forEach((model: any, index: number) => drawNumberLine(85 + index * 110, model.denominator, model.point, `${model.point}/${model.denominator}`, '', true));
  } else if (data.kind === 'part-whole') {
    const denominator = Number(data.denominator || 1);
    const knownParts = Number(data.knownParts || 0);
    drawBar(95, 85, 530, 70, denominator, knownParts);
    ctx.fillStyle = '#4c1d95';
    ctx.font = '800 20px Sylfaen, Arial, sans-serif';
    ctx.fillText(data.totalLabel || '', width / 2, 48);
    if (data.knownLabel) ctx.fillText(data.knownLabel, 95 + (530 * knownParts) / denominator / 2, 120);
    if (data.unknownLabel) ctx.fillText(data.unknownLabel, 95 + (530 * (knownParts + denominator)) / denominator / 2, 120);
  } else if (data.kind === 'circles') {
    const denominator = Number(data.denominator || 1);
    const circles = data.filled as number[];
    circles.forEach((filled: number, circleIndex: number) => {
      const cx = 190 + circleIndex * 170;
      const cy = 108;
      const radius = 63;
      for (let part = 0; part < denominator; part += 1) {
        const start = -Math.PI / 2 + (part * Math.PI * 2) / denominator;
        const end = -Math.PI / 2 + ((part + 1) * Math.PI * 2) / denominator;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, radius, start, end);
        ctx.closePath();
        ctx.fillStyle = part < filled ? '#7dd3fc' : '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.stroke();
      }
    });
  }

  return canvas.toDataURL('image/png');
};

export default function FractionBookAssessmentView({scope='book'}:{scope?:Scope;isMobileView?:boolean}){
  const PREDEFINED_VARIANTS=[...firstSemester,...chapterSeven].filter(v=>{
    const summary=v.id==='vii_final'||v.id==='fraction_chapter_4_summative';
    return scope==='book'||(scope==='summative'?summary:!summary)
  })
  const initial=scope==='book'?PREDEFINED_VARIANTS[0]:PREDEFINED_VARIANTS.find(v=>v.id.startsWith('vii_'))!
  const heading=scope==='book'?'წიგნის შეფასების ინსტრუმენტები':scope==='thematic'?'შეაფასე შენი ცოდნა':'შემაჯამებელი ტესტი'

  const [selectedVariantId, setSelectedVariantId] = useState<string>(initial.id);
  const [questions, setQuestions] = useState<Question[]>(() => JSON.parse(JSON.stringify(initial.questions)));
  const assessmentScoringNote=selectedVariantId==='vii_final'?'მაქსიმუმ 20 ქულა. №1–6 — თითო 1 ქულა, №7–10 — თითო 2 ქულა, №11–12 — თითო 3 ქულა. №7-ში ერთი ქულა ენიჭება ორივე კოორდინატს ერთად და ერთი — სიგრძეს. სხვა ღია დავალებებში თითო ველი 1 ქულაა.':questions.every(q=>q.type==='multiple-choice')?'თითოეულ სწორ პასუხზე მიიღებ 1 ქულას.':defaultNote
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [openMarkSchemeId, setOpenMarkSchemeId] = useState<number | null>(null);
  const [earnedMarks, setEarnedMarks] = useState<Record<number, { m: number; a: number; t: number; total: number }>>({});
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizMaxScore, setQuizMaxScore] = useState<number>(0);

  const [testState, setTestState] = useState<'dashboard' | 'playing'>('dashboard');
  const [testMode, setTestMode] = useState<'none' | 'single' | 'full'>('none');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [singleFinished, setSingleFinished] = useState<boolean>(false);
  const [copyStatus, setCopyStatus] = useState<string>('');
  const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
  const [editingQuestionDraft, setEditingQuestionDraft] = useState<{ questionText: string; subInputs: SubInput[] } | null>(null);
  const [quizLength, setQuizLength] = useState<number>(5);
  const [printQuizData, setPrintQuizData] = useState<{ questions: Question[]; withAnswers: boolean } | null>(null);
  const [rubricOverrides, setRubricOverrides] = useState<Record<number, MATRubric>>({});
  const [fullViewRole, setFullViewRole] = useState<'student' | 'teacher'>('student');

  const defaultRubricFor = (q: Question): MATRubric => {
    if(selectedVariantId!=='vii_final')return createDefaultMATRubric()
    if(q.options)return {m:q.curriculumArea,a:q.explanation,t:'სწორი არჩევანი — 1 ქულა.'}
    const criteria:Record<number,string[]> = {
      7:['ადგენს ერთეული დანაყოფის სიგრძეს.','ორივე კოორდინატი სწორია — 1 ქულა.','AB-ის სიგრძე სწორია — 1 ქულა.'],
      8:['ცალ-ცალკე კრებს მთელ და წილადურ ნაწილებს.','წილადური ნაწილების ჯამი — 1 ქულა.','სწორი შერეული რიცხვი — 1 ქულა.'],
      9:['ერთ მთელს შლის მეექვსედებად.','დაშლის შემდეგ წილადური ნაწილი — 1 ქულა.','შერეული რიცხვი შეკვეცილი წილადური ნაწილით — 1 ქულა.'],
      10:['იყენებს თანაბარი მუშაობის პირობას.','შეღებილი ნაწილი — 1 ქულა.','დარჩენილი ნაწილი — 1 ქულა.'],
      11:['წაკითხული წილადი — 1 ქულა.','წაკითხული გვერდები — 1 ქულა.','დარჩენილი გვერდები — 1 ქულა.'],
      12:['შეხვედრის დრო — 1 ქულა.','ველოსიპედისტის მანძილი — 1 ქულა.','ქვეითის მანძილი — 1 ქულა.']
    }
    const [m,a,t]=criteria[q.id];return {m,a,t}
  };
  const rubricFor = (q: Question): MATRubric => rubricOverrides[q.id] || defaultRubricFor(q);
  const updateRubric = (q: Question, field: keyof MATRubric, value: string) => {
    setRubricOverrides(prev => ({ ...prev, [q.id]: { ...rubricFor(q), [field]: value } }));
  };

  // დახურული/არჩევითპასუხიანი კითხვა ფასდება 1 ქულით.
  // მხოლოდ არჩევანის გარეშე ღია დავალება ფასდება MAT სქემით: M + A + T = 3 ქულა.
  const isClosedQuestion = (q: Question): boolean => q.type === 'multiple-choice';
  const getQuestionMaxMarks = (q: Question): number => q.points;

  // Helper: GCD & LCM
  const gcd = (a: number, b: number): number => b === 0 ? a : gcd(b, a % b);
  const lcm = (a: number, b: number): number => (a * b) / gcd(a, b);

  // Helper: check if number is prime
  const isPrime = (n: number): boolean => {
    if (n <= 1) return false;
    for (let i = 2; i <= Math.sqrt(n); i++) {
      if (n % i === 0) return false;
    }
    return true;
  };

  // Helper: find factor trees
  const getSmallestPrimeFactor = (n: number): number => {
    for (let i = 2; i <= Math.sqrt(n); i++) {
      if (n % i === 0) return i;
    }
    return n;
  };

  // Generate random questions out of a pool of different types
  const generateQuiz = (length: number = quizLength) => {
    const questionsList: Question[] = [];
    const actualLength = Math.max(1, length);

    for (let i = 0; i < actualLength; i++) {
      const typeIndex = i % 7;

      if (typeIndex === 0) {
        // TYPE 1: Singapore Bar Model (Word Problem)
        const t1_monday = 30 + Math.floor(Math.random() * 5) * 10; // 30, 40, 50, 60, 70
        const t1_factor = 3 + Math.floor(Math.random() * 3); // 3, 4, 5
        const t1_tuesday = t1_monday * t1_factor;
        const t1_total = t1_monday + t1_tuesday;
        questionsList.push({
          id: i + 1,
          type: 'bar-model-word',
          title: 'საერთაშორისო ამოცანა',
          curriculumArea: 'ჯერადები და ვიზუალური მოდელი',
          difficulty: 'Standard',
          points: 3,
          questionText: `მაღაზიამ ორშაბათს გაყიდა ${t1_monday} წიგნი. სამშაბათს კი ${t1_factor}-ჯერ მეტი წიგნი გაყიდა, ვიდრე ორშაბათს. მოცემული ვიზუალური მოდელის მიხედვით იპოვე, სულ რამდენი წიგნი გაიყიდა ორშაბათს და სამშაბათს ერთად?`,
          visualType: 'bar-model',
          visualData: {
            mondayLabel: 'ორშაბათი',
            mondayValue: t1_monday,
            tuesdayLabel: 'სამშაბათი',
            tuesdayFactor: t1_factor,
          },
          subInputs: [
            {
              id: `q1_p1_${i}`,
              label: 'რამდენი წიგნი გაიყიდა სამშაბათს?',
              placeholder: 'მაგ. 120',
              correctValue: String(t1_tuesday)
            },
            {
              id: `q1_p2_${i}`,
              label: 'სულ რამდენი წიგნი გაიყიდა ორ დღეში?',
              placeholder: 'მაგ. 160',
              correctValue: String(t1_total)
            }
          ],
          explanation: `1. ჯერ ვიპოვოთ სამშაბათს გაყიდული წიგნები: ორშაბათს გაყიდული წიგნები გავამრავლოთ ${t1_factor}-ზე: ${t1_monday} × ${t1_factor} = ${t1_tuesday} წიგნი.
2. შემდეგ ვიპოვოთ ორშაბათისა და სამშაბათის ჯამი: ${t1_monday} + ${t1_tuesday} = ${t1_total} წიგნი.`,
          markScheme: {
            mMarks: '[მ1] სწორი მოქმედების შერჩევა სამშაბათის წიგნების გამოსათვლელად (გამრავლება: ' + t1_monday + ' × ' + t1_factor + ') ან მთლიანი წიგნების გამოსათვლელად (' + t1_monday + ' × ' + (t1_factor + 1) + ').',
            aMarks: '[ა1] სწორად გამოთვლილი სამშაბათის გაყიდვები (' + t1_tuesday + ') ან საბოლოო ჯამი (' + t1_total + ').',
            tMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: ' + t1_total + ' წიგნი.',
            bMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: ' + t1_total + ' წიგნი.'
          }
        });
      }

      else if (typeIndex === 1) {
        // TYPE 2: Oxford Factor Tree & Prime Factors
        const t2_composites = [18, 20, 24, 28, 30, 45, 50];
        const t2_n = t2_composites[Math.floor(Math.random() * t2_composites.length)];
        const t2_f1 = getSmallestPrimeFactor(t2_n);
        const t2_rest = t2_n / t2_f1;
        const t2_f2 = getSmallestPrimeFactor(t2_rest);
        const t2_f3 = t2_rest / t2_f2;

        const isF3Prime = isPrime(t2_f3);
        const t2_factorizationStr = isF3Prime 
          ? `${t2_f1} × ${t2_f2} × ${t2_f3}` 
          : `${t2_f1} × ${t2_f2} × ${getSmallestPrimeFactor(t2_f3)} × ${t2_f3 / getSmallestPrimeFactor(t2_f3)}`;

        const t2_x = t2_f1;
        const t2_y = t2_f2;

        questionsList.push({
          id: i + 1,
          type: 'factor-tree',
          title: 'ლოგიკური მსჯელობა',
          curriculumArea: 'ხისებრი დიაგრამა და მარტივი მამრავლები',
          difficulty: 'Advanced',
          points: 3,
          questionText: `${t2_n} დაშლილია მარტივ მამრავლებად, ხისებრი დიაგრამიდან გამომდინარე იპოვე რისი ტოლია A და B?`,
          visualType: 'factor-tree',
          visualData: {
            root: t2_n,
            left: 'A',
            right: t2_rest,
            rightLeft: 'B',
            rightRight: t2_f3
          },
          subInputs: [
            {
              id: `q2_p1_${i}`,
              label: 'იპოვე გამოტოვებული მარტივი მამრავლი A',
              placeholder: 'A = ?',
              correctValue: String(t2_x)
            },
            {
              id: `q2_p2_${i}`,
              label: 'იპოვე გამოტოვებული მარტივი მამრავლი B',
              placeholder: 'B = ?',
              correctValue: String(t2_y)
            },
            {
              id: `q2_p3_${i}`,
              label: 'დაწერე რიცხვის სრული მარტივი მამრავლებადა დაშლა (ზრდადობით, × ნიშნით)',
              placeholder: 'მაგ. 2 × 2 × 3',
              correctValue: t2_factorizationStr.replace(/\s+/g, '')
            }
          ],
          explanation: `1. რიცხვი ${t2_n} იყოფა მის უმცირეს მარტივ მამრავლზე A = ${t2_f1}. მეორე ტოტია ${t2_rest} (${t2_f1} × ${t2_rest} = ${t2_n}).
2. რიცხვი ${t2_rest} იყოფა მარტივ მამრავლებად B = ${t2_f2} და ${t2_f3} (რადგან ${t2_f2} × ${t2_f3} = ${t2_rest}).
3. შესაბამისად, ${t2_n}-ის მარტივ მამრავლებად დაშლაა: ${t2_factorizationStr}.`,
          markScheme: {
            mMarks: '[მ1] მარტივ მამრავლებად თანმიმდევრული დაშლის მეთოდის გამოყენება (დაყოფა მცირე მარტივ რიცხვებზე: 2, 3, 5...).',
            aMarks: '[ა1] სწორად განსაზღვრული გამოტოვებული მამრავლები A = ' + t2_x + ' და B = ' + t2_y + '.',
            tMarks: '[თ1] საბოლოო პასუხისა და შესაბამისი მათემატიკური ერთეულის ზუსტად მითითება: ' + t2_factorizationStr + '.',
            bMarks: '[თ1] საბოლოო პასუხისა და შესაბამისი მათემატიკური ერთეულის ზუსტად მითითება: ' + t2_factorizationStr + '.'
          }
        });
      }

      else if (typeIndex === 2) {
        // TYPE 3: Area Model
        const t3_dec1 = 20;
        const t3_unit1 = 3 + Math.floor(Math.random() * 5); // 3, 4, 5, 6, 7
        const t3_dec2 = 10;
        const t3_unit2 = 4 + Math.floor(Math.random() * 5); // 4, 5, 6, 7, 8

        const t3_n1 = t3_dec1 + t3_unit1;
        const t3_n2 = t3_dec2 + t3_unit2;

        const t3_p1 = t3_dec1 * t3_dec2;
        const t3_p2 = t3_dec1 * t3_unit2;
        const t3_p3 = t3_unit1 * t3_dec2;
        const t3_p4 = t3_unit1 * t3_unit2;

        const t3_total = t3_n1 * t3_n2;

        questionsList.push({
          id: i + 1,
          type: 'area-model',
          title: 'გამოთვლის ტექნიკა',
          curriculumArea: 'გამრავლება მართკუთხედი-უჯრებიანი მოდელით',
          difficulty: 'Standard',
          points: 3,
          questionText: `მოსწავლე ხსნის ნამრავლს ${t3_n1} × ${t3_n2} მართკუთხედი-უჯრებიანი მოდელის მეშვეობით. იპოვე მოდელში გამოტოვებული ნაწილობრივი ნამრავლი X და საბოლოო სრული ნამრავლი.`,
          visualType: 'area-model',
          visualData: {
            rowHeader: [t3_dec1, t3_unit1],
            colHeader: [t3_dec2, t3_unit2],
            p1: t3_p1,
            p2: 'X',
            p3: t3_p3,
            p4: t3_p4
          },
          subInputs: [
            {
              id: `q3_p1_${i}`,
              label: 'იპოვე გამოტოვებული ნაწილობრივი ნამრავლი X',
              placeholder: 'X = ?',
              correctValue: String(t3_p2)
            },
            {
              id: `q3_p2_${i}`,
              label: 'გამოთვალე სრული ნამრავლი (ოთხივე უჯრის ჯამი)',
              placeholder: 'ჯამი = ?',
              correctValue: String(t3_total)
            }
          ],
          explanation: `1. მოდელის მიხედვით, X უჯრა წარმოადგენს ${t3_dec1}-ისა და ${t3_unit2}-ის გადაკვეთას, ამიტომ: X = ${t3_dec1} × ${t3_unit2} = ${t3_p2}.
2. საბოლოო ნამრავლი მიიღება ოთხივე ნაწილობრივი ნამრავლის შეკრებით: ${t3_p1} + ${t3_p2} + ${t3_p3} + ${t3_p4} = ${t3_total}.`,
          markScheme: {
            mMarks: '[მ1] მართკუთხედი-უჯრებიანი მოდელის პრინციპის გაგება: ნაწილობრივი ნამრავლების სწორად ჩაწერა X = ' + t3_dec1 + ' × ' + t3_unit2 + ' და მათი შეკრების გზა.',
            aMarks: '[ა1] სწორად გამოთვლილი ნაწილობრივი ნამრავლი X = ' + t3_p2 + '.',
            tMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: ' + t3_total + '.',
            bMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: ' + t3_total + '.'
          }
        });
      }

      else if (typeIndex === 3) {
        // TYPE 4: Singapore Math LCM (Word Problem)
        const t4_options = [
          { a: 6, b: 8, lcm: 24 },
          { a: 8, b: 12, lcm: 24 },
          { a: 10, b: 15, lcm: 30 },
          { a: 12, b: 15, lcm: 60 },
          { a: 6, b: 10, lcm: 30 }
        ];
        const t4_pick = t4_options[Math.floor(Math.random() * t4_options.length)];
        const t4_a = t4_pick.a;
        const t4_b = t4_pick.b;
        const t4_lcm = t4_pick.lcm;

        let t4_hour = 8;
        let t4_min = t4_lcm;
        if (t4_min >= 60) {
          t4_hour += Math.floor(t4_min / 60);
          t4_min = t4_min % 60;
        }
        const t4_timeStr = `${String(t4_hour).padStart(2, '0')}:${String(t4_min).padStart(2, '0')}`;

        questionsList.push({
          id: i + 1,
          type: 'lcm-word',
          title: 'პრობლემის გადაჭრა',
          curriculumArea: 'ჯერადები და უმცირესი საერთო ჯერადი',
          difficulty: 'Advanced',
          points: 3,
          questionText: `მატარებელი A სადგურიდან გადის ყოველ ${t4_a} წუთში. მატარებელი B კი გადის ყოველ ${t4_b} წუთში. ორივე მატარებელმა სადგური ერთად დატოვა დილის 08:00 საათზე. სულ მცირე, რამდენი წუთის შემდეგ გავლენ ისინი კვლავ ერთდროულად და რომელ საათზე მოხდება ეს?`,
          visualType: 'none',
          visualData: {},
          subInputs: [
            {
              id: `q4_p1_${i}`,
              label: 'რამდენი წუთის შემდეგ შეხვდებიან კვლავ?',
              placeholder: 'მაგ. 24',
              correctValue: String(t4_lcm)
            },
            {
              id: `q4_p2_${i}`,
              label: 'რომელ საათზე მოხდება ეს? (ჩაწერე HH:MM ფორმატში)',
              placeholder: 'მაგ. 08:24',
              correctValue: t4_timeStr
            }
          ],
          explanation: `1. მატარებლების კვლავ ერთად გასვლის დრო არის ${t4_a}-ისა და ${t4_b}-ის უმცირესი საერთო ჯერადი (უსჯ/LCM).\n- ${t4_a}-ის ჯერადებია: ${Array.from({ length: 6 }, (_, idx) => (idx + 1) * t4_a).join(', ')}...\n- ${t4_b}-ის ჯერადებია: ${Array.from({ length: 6 }, (_, idx) => (idx + 1) * t4_b).join(', ')}...\n- მათი უმცირესი საერთო ჯერადია ${t4_lcm} წუთი.\n2. თუ დილის 08:00 საათს დავუმატებთ ${t4_lcm} წუთს, მივიღებთ ${t4_timeStr} საათს.`,
          markScheme: {
            mMarks: '[მ1] სწორი გზა უსჯ (LCM)-ის საპოვნელად: ჯერადების სიის ჩამოწერა ან მარტივ მამრავლებად დაშლა ორივე რიცხვისთვის.',
            aMarks: '[ა1] სწორად ნაპოვნი უსჯ (LCM) = ' + t4_lcm + ' წუთი.',
            tMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: ' + t4_timeStr + '.',
            bMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: ' + t4_timeStr + '.'
          }
        });
      }

      else if (typeIndex === 4) {
        // TYPE 5: Column Subtraction with Stickers (Oxford Style)
        const t5_top = 500 + Math.floor(Math.random() * 400);
        const t5_top_h = Math.floor(t5_top / 100);
        const t5_top_t = 2 + Math.floor(Math.random() * 3);
        const t5_top_o = 1 + Math.floor(Math.random() * 4);
        const t5_real_top = t5_top_h * 100 + t5_top_t * 10 + t5_top_o;

        const t5_bot_h = 1 + Math.floor(Math.random() * (t5_top_h - 2));
        const t5_bot_t = 6 + Math.floor(Math.random() * 3);
        const t5_bot_o = 5 + Math.floor(Math.random() * 4);
        const t5_real_bot = t5_bot_h * 100 + t5_bot_t * 10 + t5_bot_o;

        const t5_diff = t5_real_top - t5_real_bot;
        const t5_diff_h = Math.floor(t5_diff / 100);
        const t5_diff_t = Math.floor((t5_diff % 100) / 10);
        const t5_diff_o = t5_diff % 10;

        questionsList.push({
          id: i + 1,
          type: 'column-sub',
          title: 'კრიტიკული აზროვნება',
          curriculumArea: 'ქვეშმიწერით გამოკლება (სესხებით)',
          difficulty: 'Standard',
          points: 3,
          questionText: `მოცემულია ქვეშმიწერით გამოკლების მაგალითი, სადაც ორი ციფრი დაფარულია ასოებით A და B. გამოიყენე თანრიგებიდან სესხების წესები და იპოვე A და B ასოების შესაბამისი ციფრები.`,
          visualType: 'column-sub',
          visualData: {
            topDigits: [t5_top_h, 'A', t5_top_o],
            botDigits: [t5_bot_h, t5_bot_t, t5_bot_o],
            diffDigits: [t5_diff_h, t5_diff_t, 'B']
          },
          subInputs: [
            {
              id: `q5_p1_${i}`,
              label: 'იპოვე გამოტოვებული ციფრი A',
              placeholder: 'A = ?',
              correctValue: String(t5_top_t)
            },
            {
              id: `q5_p2_${i}`,
              label: 'იპოვე გამოტოვებული ციფრი B',
              placeholder: 'B = ?',
              correctValue: String(t5_diff_o)
            }
          ],
          explanation: `1. ერთეულების სვეტში გვაქვს: ${t5_top_o} - ${t5_bot_o}. რადგან ${t5_top_o} ნაკლებია ${t5_bot_o}-ზე, უნდა ვისესხოთ 1 ათეული A-სგან.\n- შესაბამისად, გვექნება: (10 + ${t5_top_o}) - ${t5_bot_o} = ${t5_diff_o}. აქედან გამომდინარე, B = ${t5_diff_o}.\n2. ათეულების სვეტში, რადგან ვისესხეთ 1 ათეული, A გახდა (A - 1). ათეულებიდანაც ვისესხეთ 1 ასეული მეზობელი ასეულისგან:\n- (10 + A - 1) - ${t5_bot_t} = ${t5_diff_t}  =>  A + 9 - ${t5_bot_t} = ${t5_diff_t}  =>  A = ${t5_diff_t} + ${t5_bot_t} - 9 + 1 = ${t5_top_t}.`,
          markScheme: {
            mMarks: '[მ1] თანრიგების გამოკლებისა და სესხების გაგება: სვეტების მიხედვით ურთიერთკავშირების დაწერა (მაგ. ერთეულების გამოკლება სესხებით).',
            aMarks: '[ა1] სწორად ნაპოვნი ერთეულების ციფრი B = ' + t5_diff_o + '.',
            tMarks: '[თ1] საბოლოო პასუხისა და შესაბამისი ციფრის ზუსტად მითითება: A = ' + t5_top_t + '.',
            bMarks: '[თ1] საბოლოო პასუხისა და შესაბამისი ციფრის ზუსტად მითითება: A = ' + t5_top_t + '.'
          }
        });
      }

      else if (typeIndex === 5) {
        // TYPE 6: Division with Remainder (Primary)
        const t6_d = 6 + Math.floor(Math.random() * 4); // 6, 7, 8, 9
        const t6_q = 15 + Math.floor(Math.random() * 15); // 15 to 29
        const t6_r = 1 + Math.floor(Math.random() * (t6_d - 2)); // 1 to d-1
        const t6_n = t6_d * t6_q + t6_r;

        questionsList.push({
          id: i + 1,
          type: 'division-remainder',
          title: 'მათემატიკური მსჯელობა',
          curriculumArea: 'ნაშთიანი გაყოფა და ტესტური ამოცანები',
          difficulty: 'Standard',
          points: 3,
          questionText: `მცხობელს აქვს ${t6_n} ცალი უგემრიელესი ფუნთუშა. ის მათ ათავსებს პაკეტებში. თითოეულ პაკეტში ეტევა ზუსტად ${t6_d} ფუნთუშა. სულ მცირე, რამდენი ფუნთუშა დარჩება მცხობელს პაკეტების ბოლომდე შევსების შემდეგ და რამდენი სავსე პაკეტი ექნება მას?`,
          visualType: 'none',
          visualData: {},
          subInputs: [
            {
              id: `q6_p1_${i}`,
              label: 'სავსე პაკეტების რაოდენობა',
              placeholder: 'მაგ. 12',
              correctValue: String(t6_q)
            },
            {
              id: `q6_p2_${i}`,
              label: 'დარჩენილი ფუნთუშების რაოდენობა (ნაშთი)',
              placeholder: 'მაგ. 3',
              correctValue: String(t6_r)
            }
          ],
          explanation: `1. ამ ამოცანის ამოსახსნელად უნდა შევასრულოთ ნაშთიანი გაყოფა: ${t6_n} ÷ ${t6_d}.\n2. ${t6_n}-ში ${t6_d} მოთავსდება ${t6_q}-ჯერ და ნაშთი დარჩება ${t6_r}, რადგან:\n- ${t6_d} × ${t6_q} = ${t6_n - t6_r}\n- ${t6_n} - ${t6_n - t6_r} = ${t6_r}.\n3. მაშასადამე, მცხობელი მიიღებს ${t6_q} სავსე პაკეტს და მას მორჩება ${t6_r} ფუნთუშა.`,
          markScheme: {
            mMarks: '[მ1] გაყოფის მეთოდის შერჩევა: ქვეშმიწერით გაყოფის ალგორითმის ან ნაშთიანი გაყოფის სწორი ჩაწერა.',
            aMarks: '[ა1] სწორად ნაპოვნი სავსე პაკეტების რაოდენობა (განაყოფი) = ' + t6_q + '.',
            tMarks: '[თ1] საბოლოო პასუხისა და შესაბამისი მათემატიკური ერთეულის ზუსტად მითითება: ' + t6_r + ' ფუნთუშა (ნაშთი).',
            bMarks: '[თ1] საბოლოო პასუხისა და შესაბამისი მათემატიკური ერთეულის ზუსტად მითითება: ' + t6_r + ' ფუნთუშა (ნაშთი).'
          }
        });
      }

      else if (typeIndex === 6) {
        // TYPE 7: Operation Properties / Distributive mental math (55*(10-1) or base*(100-1))
        const isByNine = (i === 0 || Math.random() < 0.5);
        const t7_base = isByNine ? 55 : (12 + Math.floor(Math.random() * 8)); // 55 or 12-19
        const t7_mult = isByNine ? 9 : 99;
        const t7_sub = isByNine ? 1 : 1;
        const t7_base_mult = isByNine ? 10 : 100;
        const t7_term1 = t7_base * t7_base_mult;
        const t7_ans = t7_base * t7_mult;

        questionsList.push({
          id: i + 1,
          type: 'operation-properties',
          title: 'გამოთვლის ხერხები',
          curriculumArea: 'გამრავლების განრიგებადობის კანონზომიერებები',
          difficulty: 'Standard',
          points: 3,
          questionText: `მოსწავლემ უნდა გამოთვალოს ${t7_base} × ${t7_mult} ზეპირად. მან გამოიყენა გამრავლების განრიგებადობის თვისება და ჩაწერა შემდეგი სახით:\n\n${t7_base} × ${t7_mult} = ${t7_base} × (${t7_base_mult} - 1) = X - ${t7_base} = Y.\n\nიპოვე X-ის და Y-ის მნიშვნელობები.`,
          visualType: 'none',
          visualData: {},
          subInputs: [
            {
              id: `q7_p1_${i}`,
              label: 'იპოვე X-ის მნიშვნელობა (ნიმუშში)',
              placeholder: 'X = ?',
              correctValue: String(t7_term1)
            },
            {
              id: `q7_p2_${i}`,
              label: 'გამოთვალე საბოლოო პასუხი Y',
              placeholder: 'Y = ?',
              correctValue: String(t7_ans)
            }
          ],
          explanation: `1. განრიგებადობის კანონის მიხედვით:\n- ${t7_base} × (${t7_base_mult} - 1) = (${t7_base} × ${t7_base_mult}) - (${t7_base} × 1) = ${t7_term1} - ${t7_base}.\n- შესაბამისად, X = ${t7_term1}.\n2. გამოვაკლოთ ${t7_base} მიღებულ ნამრავლს: ${t7_term1} - ${t7_base} = ${t7_ans}.\n- მაშასადამე, Y = ${t7_ans}.`,
          markScheme: {
            mMarks: `[მ1] განრიგებადობის თვისების სწორი გამოყენება: ფრჩხილების გახსნა და თითოეული წევრის გამრავლება (${t7_base} × ${t7_base_mult} და ${t7_base} × 1).`,
            aMarks: '[ა1] სწორად დათვლილი გამრავლების პირველი წევრი X = ' + t7_term1 + '.',
            tMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: Y = ' + t7_ans + '.',
            bMarks: '[თ1] საბოლოო პასუხის ზუსტად მითითება შესაბამისი მათემატიკური ერთეულით: Y = ' + t7_ans + '.'
          }
        });
      }
    }

    setQuestions(questionsList);
    setUserAnswers({});
    setIsSubmitted(false);
    setOpenMarkSchemeId(null);
    setEarnedMarks({});
  };

  const handlePrintPDF = (includeAnswers: boolean, customQuestions?: Question[]) => {
    const tempQuestions = customQuestions || questions;
    if (tempQuestions.length === 0) return;
    setPrintQuizData({ questions: tempQuestions, withAnswers: includeAnswers });

    const html = `<!DOCTYPE html>
<html lang="ka">
<head>
  <meta charset="UTF-8">
  <title>${activeVariantName} ${includeAnswers ? '(პასუხებით და რუბრიკით)' : ''}</title>
  <style>
    @page {
      size: A4;
      margin: 15mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      background: #f8fafc;
      margin: 0;
      padding: 0;
      line-height: 1.6;
    }
    .no-print-bar {
      position: sticky;
      top: 0;
      left: 0;
      right: 0;
      background: #0f172a;
      color: #ffffff;
      padding: 12px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 9999;
      font-family: system-ui, sans-serif;
    }
    .no-print-title {
      font-weight: 800;
      font-size: 15px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .no-print-btns {
      display: flex;
      gap: 10px;
    }
    .btn-print {
      background: #0284c7;
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    }
    .btn-print:hover {
      background: #0369a1;
    }
    .btn-close {
      background: #475569;
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 700;
      font-size: 13px;
      cursor: pointer;
    }
    .btn-close:hover {
      background: #334155;
    }
    .paper-container {
      max-width: 850px;
      margin: 30px auto;
      background: #ffffff;
      padding: 40px;
      border-radius: 16px;
      box-shadow: 0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.05);
      border: 1px solid #e2e8f0;
    }
    .header-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
      border-bottom: 2px solid #0f172a;
      padding-bottom: 12px;
    }
    .header-table td {
      font-size: 13px;
      font-weight: 700;
      padding: 6px 0;
    }
    .doc-title {
      text-align: center;
      font-size: 22px;
      font-weight: 900;
      color: #0f172a;
      margin-bottom: 4px;
    }
    .doc-subtitle {
      text-align: center;
      font-size: 13px;
      font-weight: 700;
      color: #64748b;
      margin-bottom: 28px;
    }
    .question-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 18px;
      margin-bottom: 20px;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .q-header {
      font-size: 12px;
      font-weight: 800;
      color: #0284c7;
      border-bottom: 1px dashed #cbd5e1;
      padding-bottom: 8px;
      margin-bottom: 12px;
      display: flex;
      justify-content: space-between;
    }
    .q-text {
      font-size: 14px;
      font-weight: 700;
      color: #020617;
      margin-bottom: 14px;
    }
    .visual-box {
      margin: 12px 0;
      padding: 12px;
      background: #f1f5f9;
      border-left: 4px solid #475569;
      border-radius: 6px;
      font-size: 13px;
    }
    .sub-list {
      margin-top: 14px;
      padding-left: 12px;
      border-left: 2px solid #e2e8f0;
    }
    .sub-item {
      font-size: 13px;
      font-weight: 700;
      margin-bottom: 10px;
    }
    .write-line {
      color: #94a3b8;
      font-weight: normal;
    }
    .rubric-section {
      margin-top: 40px;
      border-top: 3px solid #0f172a;
      padding-top: 24px;
      page-break-before: always;
      break-before: page;
    }
    .rubric-title {
      font-size: 18px;
      font-weight: 900;
      color: #020617;
      margin-bottom: 6px;
    }
    .rubric-desc {
      font-size: 12px;
      color: #64748b;
      margin-bottom: 16px;
      font-weight: 600;
    }
    .rubric-box {
      background: #f1f5f9;
      border-left: 4px solid #0284c7;
      padding: 12px;
      margin-bottom: 20px;
      font-size: 12px;
      color: #1e293b;
      line-height: 1.6;
    }
    .rubric-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
      margin-top: 10px;
    }
    .rubric-table th {
      background: #0284c7;
      color: #ffffff;
      font-weight: 800;
      text-align: left;
      padding: 10px;
      border: 1px solid #cbd5e1;
    }
    .rubric-table td {
      padding: 10px;
      border: 1px solid #cbd5e1;
      vertical-align: top;
      color: #1e293b;
    }
    @media print {
      body {
        background: #ffffff !important;
      }
      .no-print-bar {
        display: none !important;
      }
      .paper-container {
        max-width: 100% !important;
        margin: 0 !important;
        padding: 0 !important;
        box-shadow: none !important;
        border: none !important;
      }
      .page-break-inside-avoid {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
      .page-break-before-always {
        page-break-before: always !important;
        break-before: page !important;
      }
    }
  </style>
</head>
<body>
  <div class="no-print-bar">
    <div class="no-print-title">
      📄 ${activeVariantName} — ვებ-ვერსია და PDF
    </div>
    <div class="no-print-btns">
      <button class="btn-print" onclick="window.print()">🖨️ დაბეჭდვა / PDF-ად შენახვა</button>
      <button class="btn-close" onclick="window.close()">❌ დახურვა</button>
    </div>
  </div>

  <div class="paper-container">
    <table class="header-table">
      <tr>
        <td style="width: 50%;">მოსწავლის სახელი, გვარი: ____________________________________</td>
        <td style="width: 50%; text-align: right;">თარიღი: __________________</td>
      </tr>
      <tr>
        <td style="width: 50%;">სკოლა: ____________________________________</td>
        <td style="width: 50%; text-align: right;">კლასი: _________</td>
      </tr>
    </table>

    <div class="doc-title">${activeVariantName}</div>
    <div class="doc-subtitle">სულ ${tempQuestions.length} კითხვა · ${tempQuestions.reduce((n,q)=>n+q.points,0)} ქულა &nbsp;|&nbsp; სავარაუდო დრო: ${tempQuestions.length * 3} წუთი</div>

    <div class="questions-list">
      ${tempQuestions.map((q, idx) => {
        let visualHtml = '';
        if (q.visualType === 'bar-model') {
          visualHtml = `
            <div class="visual-box">
              <strong>მოკლე ჩანაწერი (ვიზუალური მოდელი):</strong><br/>
              ${q.visualData.mondayLabel}: [ ${q.visualData.mondayValue} ]<br/>
              ${q.visualData.tuesdayLabel}: [ ___ ] [ ___ ] [ ___ ] ... (${q.visualData.tuesdayFactor}-ჯერ მეტი)
            </div>
          `;
        } else if (q.visualType === 'factor-tree') {
          visualHtml = `
            <div class="visual-box" style="font-family: monospace; white-space: pre;">
              <strong>ხისებრი დიაგრამა:</strong><br/>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ ${q.visualData.root} ]<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\\<br/>
              &nbsp;&nbsp;&nbsp;[ A ]&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ ${q.visualData.right} ]<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\\<br/>
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ B ]&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ ${q.visualData.rightRight} ]
            </div>
          `;
        } else if (q.visualType === 'area-model') {
          const jpgDataUrl = generateAreaModelJPG(
            q.visualData.rowHeader,
            q.visualData.colHeader,
            q.visualData.p1,
            q.visualData.p2,
            q.visualData.p3,
            q.visualData.p4
          );
          visualHtml = `
            <div class="visual-box" style="background: #ffffff; border: none; text-align: center;">
              <strong>მართკუთხედი-უჯრებიანი მოდელი:</strong><br/>
              <img src="${jpgDataUrl}" width="240" height="165" style="display: block; margin: 10px auto; border: 1px solid #e2e8f0; padding: 4px; border-radius: 6px;" alt="მართკუთხედი-უჯრებიანი მოდელი" />
            </div>
          `;
        } else if (q.visualType === 'fraction-visual') {
          const fractionVisual = generateFractionVisualPNG(q.visualData);
          visualHtml = `
            <div class="visual-box" style="background:#ffffff;text-align:center;border-left-color:#7c3aed;">
              <strong>წილადის ვიზუალური მოდელი:</strong><br/>
              <img src="${fractionVisual}" width="520" style="display:block;max-width:100%;height:auto;margin:10px auto;border:1px solid #e2e8f0;border-radius:8px;" alt="წილადის ვიზუალური მოდელი" />
            </div>
          `;
        } else if (q.visualType === 'column-sub') {
          visualHtml = `
            <div class="visual-box" style="font-family: monospace; white-space: pre; font-size: 13px;">
              <strong>თანრიგებიანი ქვეშმიწერა:</strong><br/>
              &nbsp;&nbsp;${q.visualData.topDigits[0]} A ${q.visualData.topDigits[2]}<br/>
              -&nbsp;${q.visualData.botDigits[0]} ${q.visualData.botDigits[1]} ${q.visualData.botDigits[2]}<br/>
              ------<br/>
              &nbsp;&nbsp;${q.visualData.diffDigits[0]} ${q.visualData.diffDigits[1]} B
            </div>
          `;
        }

        return `
          <div class="question-card">
            <div class="q-header">
              <span>დავალება ${idx + 1}</span>
              <span>${getQuestionMaxMarks(q)} ქულა</span>
            </div>
            <div class="q-text">${formatFractionsHtml(q.questionText)}</div>
            ${visualHtml}
            ${q.options && q.options.length > 0 ? `
              <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 12px 0;">
                ${q.options.map(opt => `
                  <div style="padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 8px; font-size: 11pt; background: #f8fafc;">
                    <strong>${opt.key})</strong> ${formatFractionsHtml(opt.text)}
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="sub-list">
                ${q.subInputs.map((sub, sIdx) => `
                  <div class="sub-item">
                    ${sIdx + 1}) ${sub.label}<br/>
                    <span class="write-line">პასუხი: ______________________</span>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        `;
      }).join('')}
    </div>

    ${includeAnswers ? `
      <div class="rubric-section">
        <div class="rubric-title">შეფასების სქემა და დეტალური ახსნა</div>
        <div class="rubric-desc">
          ეს განყოფილება განკუთვნილია მასწავლებლისთვის. იგი შეიცავს სწორ პასუხებს, შეფასების კოდებს (M, A, T) და თითოეული ამოცანის ნაბიჯ-ნაბიჯ განმარტებას.
        </div>
        <div class="rubric-box">
          <strong>📌 შეფასების კოდების (M, A, T) განმარტება:</strong><br/>
          • <strong>M — მეთოდი/მოდელი</strong> — შესაბამისი მეთოდის, მოდელის ან სტრატეგიის შერჩევა და გამოყენება;<br/>
          • <strong>A — აკურატულობა/სიზუსტე</strong> — გამოთვლებისა და ჩანაწერების სიზუსტე;<br/>
          • <strong>T — სრული/საბოლოო პასუხი</strong> — დავალების მოთხოვნის სრულად შესრულება და საბოლოო პასუხის სწორად წარმოდგენა.<br/><br/>
          <strong>${assessmentScoringNote}</strong>
        </div>

        <table class="rubric-table">
          <thead>
            <tr>
              <th style="width: 5%; text-align: center;">№</th>
              <th style="width: 25%;">სამიზნე ცნება</th>
              <th style="width: 20%;">სწორი პასუხები</th>
              <th style="width: 25%;">შეფასების სქემა</th>
              <th style="width: 25%;">დეტალური ამოხსნა</th>
            </tr>
          </thead>
          <tbody>
            ${tempQuestions.map((q, idx) => {
              const answersList = q.subInputs.map(sub => `• ${sub.label}: <strong style="color: #0284c7;">${sub.correctValue}</strong>`).join('<br/>');
              const alignment = getSummativeAlignment(q.type);
              const rubric = rubricFor(q);
              return `
                <tr class="page-break-inside-avoid">
                  <td style="text-align: center; font-weight: 800;">${idx + 1}</td>
                  <td>
                    <div>${targetConceptChipsHtml(alignment.targetConcepts)}</div>
                    <div style="font-size:9.5px;color:#64748b;margin-top:6px;line-height:1.35;"><strong>შეფასების ინდიკატორი:</strong> ${alignment.standardNote}</div>
                  </td>
                  <td>${answersList}</td>
                  <td>
                    <div><strong style="color: #1d4ed8;">M — მეთოდი/მოდელი:</strong> ${rubric.m}</div>
                    <div><strong style="color: #059669;">A — აკურატულობა/სიზუსტე:</strong> ${rubric.a}</div>
                    <div><strong style="color: #7e22ce;">T — სრული/საბოლოო პასუხი:</strong> ${rubric.t}</div>
                  </td>
                  <td style="white-space: pre-line;">${q.explanation}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    ` : ''}
  </div>

  <script>
    window.addEventListener('load', function() {
      setTimeout(function() {
        window.print();
      }, 400);
    });
  </script>
</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.click();
    }
  };

  const handleDownloadWord = (includeAnswers: boolean, customQuestions?: Question[]) => {
    const tempQuestions = customQuestions || questions;
    if (tempQuestions.length === 0) return;
    
    let content = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8">
        <meta charset="utf-8">
        <title>${activeVariantName}</title>
        <style>
          @page {
            size: A4;
            margin: 1in;
          }
          body, table, td, th, p, div, span {
            font-family: 'Sylfaen', 'Noto Sans Georgian', 'DejaVu Sans', 'Arial Unicode MS', Arial, sans-serif;
            mso-bidi-font-family: 'Sylfaen';
            line-height: 1.6;
            color: #333333;
          }
          .header-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
            border-bottom: 2px solid #2C7A7B;
            padding-bottom: 10px;
          }
          .header-table td {
            border: none;
            font-size: 10.5pt;
          }
          .title {
            text-align: center;
            font-size: 20pt;
            font-weight: bold;
            color: #1D4044;
            margin-top: 10px;
            margin-bottom: 5px;
          }
          .subtitle {
            text-align: center;
            font-size: 11pt;
            color: #666666;
            margin-bottom: 25px;
          }
          .question-card {
            margin-bottom: 30px;
            padding: 15px;
            border: 1px solid #E2E8F0;
            background-color: #F8FAFC;
            border-radius: 8px;
            page-break-inside: avoid;
          }
          .question-header {
            font-size: 12pt;
            font-weight: bold;
            color: #2C7A7B;
            margin-bottom: 8px;
            border-bottom: 1px dashed #CBD5E1;
            padding-bottom: 4px;
          }
          .question-text {
            font-size: 11.5pt;
            margin-bottom: 12px;
            font-weight: 500;
          }
          .sub-questions-list {
            margin-top: 10px;
            margin-bottom: 10px;
            padding-left: 15px;
          }
          .sub-question-item {
            font-size: 11pt;
            margin-bottom: 8px;
            font-weight: bold;
          }
          .visual-box {
            margin: 15px 0;
            padding: 12px;
            background-color: #F1F5F9;
            border-left: 4px solid #475569;
            border-radius: 4px;
            font-family: inherit;
          }
          .section-title {
            font-size: 16pt;
            font-weight: bold;
            color: #1E3A8A;
            margin-top: 40px;
            margin-bottom: 15px;
            border-bottom: 2px solid #3B82F6;
            padding-bottom: 5px;
            page-break-before: always;
          }
          .rubric-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
          }
          .rubric-table th {
            background-color: #2C7A7B;
            color: white;
            font-weight: bold;
            text-align: left;
            padding: 8px;
            border: 1px solid #CBD5E1;
            font-size: 10pt;
          }
          .rubric-table td {
            padding: 8px;
            border: 1px solid #CBD5E1;
            font-size: 10pt;
            vertical-align: top;
          }
        </style>
      </head>
      <body>
        <!-- Header / School Info Card -->
        <table class="header-table">
          <tr>
            <td style="width: 50%;"><strong>მოსწავლის სახელი, გვარი:</strong> ____________________________________</td>
            <td style="width: 50%; text-align: right;"><strong>თარიღი:</strong> __________________</td>
          </tr>
          <tr>
            <td style="width: 50%; padding-top: 10px;"><strong>სკოლა:</strong> ____________________________________</td>
            <td style="width: 50%; text-align: right; padding-top: 10px;"><strong>კლასი:</strong> _________</td>
          </tr>
        </table>

        <div class="title">${activeVariantName}</div>
        <div class="subtitle">სულ ${tempQuestions.length} კითხვა · ${tempQuestions.reduce((n,q)=>n+q.points,0)} ქულა &nbsp;&nbsp;|&nbsp;&nbsp; სავარაუდო დრო: ${tempQuestions.length * 3} წუთი</div>
    `;

    tempQuestions.forEach((q, idx) => {
      content += `
        <div class="question-card">
          <div class="question-header">დავალება ${idx + 1} &nbsp;|&nbsp; ${getQuestionMaxMarks(q)} ქულა</div>
          <div class="question-text">${formatFractionsHtml(q.questionText)}</div>
      `;

      // Visuals
      if (q.visualType === 'bar-model') {
        content += `
          <div class="visual-box">
            <strong>მოკლე ჩანაწერი (ვიზუალური მოდელი):</strong><br/>
            ${q.visualData.mondayLabel}: [ ${q.visualData.mondayValue} ]<br/>
            ${q.visualData.tuesdayLabel}: [ ___ ] [ ___ ] [ ___ ] ... (${q.visualData.tuesdayFactor}-ჯერ მეტი)
          </div>
        `;
      } else if (q.visualType === 'factor-tree') {
        content += `
          <div class="visual-box" style="font-family: monospace; white-space: pre;">
            <strong>ხისებრი დიაგრამა:</strong><br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ ${q.visualData.root} ]<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\\<br/>
            &nbsp;&nbsp;&nbsp;[ A ]&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ ${q.visualData.right} ]<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;\\<br/>
            &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ B ]&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ ${q.visualData.rightRight} ]
          </div>
        `;
      } else if (q.visualType === 'area-model') {
        const jpgDataUrl = generateAreaModelJPG(
          q.visualData.rowHeader,
          q.visualData.colHeader,
          q.visualData.p1,
          q.visualData.p2,
          q.visualData.p3,
          q.visualData.p4
        );
        content += `
          <div class="visual-box" style="background-color: #ffffff; border: none; text-align: center; padding: 10px 0;">
            <strong style="font-family: 'Sylfaen', 'Noto Sans Georgian', 'DejaVu Sans', Arial, sans-serif; font-size: 11pt;">მართკუთხედი-უჯრებიანი მოდელი:</strong><br/>
            <img src="${jpgDataUrl}" width="260" height="180" style="display: block; margin: 15px auto; max-width: 100%; border: 1px solid #E2E8F0; padding: 5px; border-radius: 6px;" alt="მართკუთხედი-უჯრებიანი მოდელი" />
          </div>
        `;
      } else if (q.visualType === 'fraction-visual') {
        const fractionVisual = generateFractionVisualPNG(q.visualData);
        content += `
          <div class="visual-box" style="background-color:#ffffff;text-align:center;border-left-color:#7C3AED;padding:10px 0;">
            <strong style="font-family:'Sylfaen','Noto Sans Georgian','DejaVu Sans',Arial,sans-serif;font-size:11pt;">წილადის ვიზუალური მოდელი:</strong><br/>
            <img src="${fractionVisual}" width="520" style="display:block;margin:12px auto;max-width:100%;height:auto;border:1px solid #E2E8F0;padding:4px;border-radius:6px;" alt="წილადის ვიზუალური მოდელი" />
          </div>
        `;
      } else if (q.visualType === 'column-sub') {
        content += `
          <div class="visual-box" style="font-family: monospace; white-space: pre; font-size: 12pt;">
            <strong>თანრიგებიანი ქვეშმიწერა:</strong><br/>
            &nbsp;&nbsp;${q.visualData.topDigits[0]} A ${q.visualData.topDigits[2]}<br/>
            -&nbsp;${q.visualData.botDigits[0]} ${q.visualData.botDigits[1]} ${q.visualData.botDigits[2]}<br/>
            ------<br/>
            &nbsp;&nbsp;${q.visualData.diffDigits[0]} ${q.visualData.diffDigits[1]} B
          </div>
        `;
      }

      // Sub questions or Options
      if (q.options && q.options.length > 0) {
        content += `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 10px 0;">`;
        q.options.forEach(opt => {
          content += `<div style="padding: 6px 10px; border: 1px solid #CBD5E1; border-radius: 6px; font-size: 10.5pt; background-color: #F8FAFC;"><strong>${opt.key})</strong> ${formatFractionsHtml(opt.text)}</div>`;
        });
        content += `</div>`;
      } else {
        content += `<div class="sub-questions-list">`;
        q.subInputs.forEach((sub, sIdx) => {
          content += `
            <div class="sub-question-item">
              ${sIdx + 1}) ${sub.label}<br/>
              <span style="font-size: 10pt; color: #94A3B8; font-weight: normal;">პასუხი: ______________________</span>
            </div>
          `;
        });
        content += `</div>`;
      }

      content += `</div>`;
    });

    if (includeAnswers) {
      content += `
        <div class="section-title">შეფასების სქემა და დეტალური ახსნა</div>
        <p style="font-size: 11pt; color: #4A5568; margin-bottom: 10px;">
          ეს განყოფილება განკუთვნილია მასწავლებლისთვის. იგი შეიცავს სწორ პასუხებს, შეფასების კოდებს (M, A, T) და თითოეული ამოცანის ნაბიჯ-ნაბიჯ განმარტებას.
        </p>

        <div style="background-color: #F1F5F9; border-left: 4px solid #2C7A7B; padding: 12px; margin-bottom: 20px; font-size: 10.5pt; color: #1E293B; line-height: 1.5;">
          <strong>📌 შეფასების კოდების (M, A, T) განმარტება:</strong><br/>
          • <strong>M — მეთოდი/მოდელი</strong> — შესაბამისი მეთოდის, მოდელის ან სტრატეგიის შერჩევა და გამოყენება;<br/>
          • <strong>A — აკურატულობა/სიზუსტე</strong> — გამოთვლებისა და ჩანაწერების სიზუსტე;<br/>
          • <strong>T — სრული/საბოლოო პასუხი</strong> — დავალების მოთხოვნის სრულად შესრულება და საბოლოო პასუხის სწორად წარმოდგენა.<br/><br/>
          <strong>${assessmentScoringNote}</strong>
        </div>

        <table class="rubric-table">
          <thead>
            <tr>
              <th style="width: 5%;">№</th>
              <th style="width: 20%;">სამიზნე ცნება</th>
              <th style="width: 20%;">სწორი პასუხები</th>
              <th style="width: 25%;">შეფასების სქემა</th>
              <th style="width: 30%;">დეტალური ამოხსნა</th>
            </tr>
          </thead>
          <tbody>
      `;

      tempQuestions.forEach((q, idx) => {
        const answersList = q.subInputs.map(sub => `• ${sub.label}: <strong>${sub.correctValue}</strong>`).join('<br/>');
        content += `
          <tr>
            <td style="text-align: center; font-weight: bold;">${idx + 1}</td>
            <td>${(() => { const a = getSummativeAlignment(q.type); return `${targetConceptChipsHtml(a.targetConcepts)}<div style="font-size:8.5pt;color:#64748b;margin-top:6px;line-height:1.35;"><strong>შეფასების ინდიკატორი:</strong> ${a.standardNote}</div>`; })()}</td>
            <td>${answersList}</td>
            <td>
              ${(() => { const r = rubricFor(q); return `<div style="margin-bottom:4px;"><span style="color:#1D4ED8;font-weight:bold;">M — მეთოდი/მოდელი:</span> ${r.m}</div><div style="margin-bottom:4px;"><span style="color:#059669;font-weight:bold;">A — აკურატულობა/სიზუსტე:</span> ${r.a}</div><div><span style="color:#7E22CE;font-weight:bold;">T — სრული/საბოლოო პასუხი:</span> ${r.t}</div>`; })()}
            </td>
            <td style="white-space: pre-line;">${q.explanation}</td>
          </tr>
        `;
      });

      content += `
          </tbody>
        </table>

        <div style="margin-top: 20px; border: 1px solid #B7791F; background-color: #FFFDF5; padding: 12px; border-radius: 8px;">
          <span style="font-size: 10pt; color: #B7791F; font-weight: bold;">💡 მითითება შეფასებისთვის:</span>
          <p style="font-size: 9.5pt; color: #744210; margin-top: 4px; margin-bottom: 0; font-weight: bold; line-height: 1.4;">
            ${assessmentScoringNote}
          </p>
        </div>
      `;
    }

    content += `</body></html>`;

    const blob = new Blob(['\ufeff' + content], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const fileBase = activeVariantName.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '');
    a.download = includeAnswers ? `${fileBase}_პასუხებით_და_MAT_რუბრიკით.doc` : `${fileBase}_მოსწავლისთვის.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Predefined variant selection handler
  const handleSelectPredefinedVariant = (variantId: string) => {
    const v = PREDEFINED_VARIANTS.find(x => x.id === variantId);
    if (!v) return;
    setSelectedVariantId(variantId);setRubricOverrides({});
    setQuestions(JSON.parse(JSON.stringify(v.questions)));
    setUserAnswers({});
    setIsSubmitted(false);
    setOpenMarkSchemeId(null);
    setEarnedMarks({});
    setQuizScore(0);
    setQuizMaxScore(0);
    setEditingQuestionId(null);
    setEditingQuestionDraft(null);
    setTestMode('none');
  };

  // Generate new variation based on the 4 tests
  const handleGenerateNewBasedOnVariants = (len: number = quizLength) => {
    setSelectedVariantId('custom_generated');
    generateQuiz(len);
    setTestMode('none');
    setCurrentQuestionIndex(0);
    setSingleFinished(false);
    setQuizScore(0);
    setQuizMaxScore(0);
    setIsSubmitted(false);
    setUserAnswers({});
    setEarnedMarks({});
    setEditingQuestionId(null);
    setEditingQuestionDraft(null);
  };

  const handleInputChange = (subInputId: string, value: string) => {
    setUserAnswers(prev => ({
      ...prev,
      [subInputId]: value
    }));
  };

  const handleGenerateOnly = (len: number = quizLength) => {
    handleGenerateNewBasedOnVariants(len);
  };

  const handleStartTest = (mode: 'single' | 'full', len: number = quizLength) => {
    if (questions.length === 0) {
      if (selectedVariantId !== 'custom_generated') {
        const v = PREDEFINED_VARIANTS.find(x => x.id === selectedVariantId) || PREDEFINED_VARIANTS[0];
        setQuestions(JSON.parse(JSON.stringify(v.questions)));
      } else {
        generateQuiz(len);
      }
    }
    setFullViewRole('student');
    setTestMode(mode);
    setCurrentQuestionIndex(0);
    setSingleFinished(false);
    setIsSubmitted(false);
    setUserAnswers({});
    setEarnedMarks({});
    setQuizScore(0);
    setQuizMaxScore(0);
    setTestState('playing');
    document.querySelector('.screen-shell')?.scrollTo({top:0});window.scrollTo({top:0});
  };

  const handleCopyTest = async () => {
    
    
    const text = `${activeVariantName}\nკითხვები: ${questions.length} | დრო: ${questions.length * 3} წუთი\n\n` + questions.map((q, idx) => {
      const subs = q.options?.map(o=>o.key+") "+o.text).join("   ") || q.subInputs.map((sub, sIdx) => `   ${sIdx + 1}) ${sub.label}`).join('\n');
      return `${idx + 1}. ${q.questionText}${subs ? `\n${subs}` : ''}`;
    }).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus('დაკოპირდა');
    } catch {
      setCopyStatus('ვერ დაკოპირდა');
    }
    window.setTimeout(() => setCopyStatus(''), 1600);
  };

  const beginQuestionEdit = (q: Question) => {
    setEditingQuestionId(q.id);
    setEditingQuestionDraft({
      questionText: q.questionText,
      subInputs: q.subInputs.map(sub => ({ ...sub }))
    });
  };

  const saveQuestionEdit = () => {
    if (editingQuestionId == null || !editingQuestionDraft) return;
    const editedIds = new Set<string>(editingQuestionDraft.subInputs.map(sub => sub.id));
    setQuestions(prev => prev.map(q => q.id === editingQuestionId ? {
      ...q,
      questionText: editingQuestionDraft.questionText.trim() || q.questionText,
      subInputs: editingQuestionDraft.subInputs.map(sub => ({ ...sub }))
    } : q));
    setUserAnswers(prev => {
      const next = { ...prev };
      editedIds.forEach((id: string) => {
        delete next[id];
      });
      return next;
    });
    setEarnedMarks(prev => {
      const next = { ...prev };
      delete next[editingQuestionId];
      return next;
    });
    setEditingQuestionId(null);
    setEditingQuestionDraft(null);
  };

  const normalizeAnswer = (val: string | undefined): string => {
    if (!val) return '';
    return val
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/[*xX]/g, '×')
      .replace(/^0+(?=\d:)/, '');
  };

  const isAnswerMatch = (userVal: string | undefined, expectedVal: string,id=''): boolean => {
    if(/^[აბგდ]$/.test(expectedVal))return userVal?.trim()===expectedVal
    if(selectedVariantId==='vii_final'&&id){
      const match=bookMatch(userVal||'',expectedVal,id)
      if(match!==null)return match
    }
    if (!userVal) return false;

    const uNorm = normalizeAnswer(userVal);
    const eNorm = normalizeAnswer(expectedVal);

    if (uNorm === eNorm) return true;

    // Single letter multiple-choice match (ა, ბ, გ, დ / a, b, c, d)
    const uLetter = uNorm.replace(/[^აბგდa-d]/g, '');
    const eLetter = eNorm.replace(/[^აბგდa-d]/g, '');
    if (uLetter && eLetter && uLetter === eLetter) return true;

    // If expected is a simple number (e.g. "160" or "24")
    if (/^\d+$/.test(eNorm)) {
      const digits = uNorm.match(/\d+/g);
      if (digits && digits.length === 1 && digits[0] === eNorm) {
        return true;
      }
    }

    // If expected is a time string like "08:24" or "8:24"
    if (/^\d{1,2}:\d{2}$/.test(eNorm)) {
      const uTime = uNorm.replace(/^0+/, '');
      const eTime = eNorm.replace(/^0+/, '');
      if (uTime === eTime) return true;
    }

    return false;
  };

  const getQuestionMarks = (q: Question) => {
    const flags = q.subInputs.map(sub => isAnswerMatch(userAnswers[sub.id], sub.correctValue,sub.id));
    const firstCorrect = flags.length > 0 && flags[0];
    const finalCorrect = flags.length > 0 && flags[flags.length - 1];
    const allCorrect = flags.length > 0 && flags.every(Boolean);

    if (isClosedQuestion(q)) {
      const total = allCorrect ? 1 : 0;
      return { m: 0, a: 0, t: total, total };
    }

    if(selectedVariantId==='vii_final'){
      const groups=q.id===7?[flags[0]&&flags[1],flags[2]]:flags
      return {m:Number(groups[0]),a:groups.length===3?Number(groups[1]):0,t:Number(groups.at(-1)),total:groups.filter(Boolean).length}
    }
    // ღია დავალება ფასდება 3 ქულით MAT სქემით: M=1, A=1, T=1.
    const m = firstCorrect ? 1 : 0;
    const a = allCorrect ? 1 : 0;
    const t = finalCorrect ? 1 : 0;
    return { m, a, t, total: m + a + t };
  };

  const handleCheckCurrentQuestion = () => {
    const q = questions[currentQuestionIndex];
    if (!q) return;
    const marks = getQuestionMarks(q);
    setEarnedMarks(prev => ({ ...prev, [q.id]: marks }));
    setQuizScore(prev => prev + marks.total);
    setQuizMaxScore(prev => prev + getQuestionMaxMarks(q));
    setIsSubmitted(true);
  };

  const handleNextSingleQuestion = () => {
    if (currentQuestionIndex >= questions.length - 1) {
      setSingleFinished(true);
      document.querySelector('.screen-shell')?.scrollTo({top:0});window.scrollTo({top:0});
      return;
    }
    setCurrentQuestionIndex(i => i + 1);
    setIsSubmitted(false);
    setOpenMarkSchemeId(null);
    document.querySelector('.screen-shell')?.scrollTo({top:0});window.scrollTo({top:0});
  };

  const handleCheckAnswers = () => {
    let totalQuizScore = 0;
    let totalMaxScore = 0;
    const marksBreakdown: Record<number, { m: number; a: number; t: number; total: number }> = {};

    questions.forEach((q) => {
      const marks = getQuestionMarks(q);
      marksBreakdown[q.id] = marks;
      totalQuizScore += marks.total;
      totalMaxScore += getQuestionMaxMarks(q);
    });

    setEarnedMarks(marksBreakdown);
    setQuizScore(totalQuizScore);
    setQuizMaxScore(totalMaxScore);
    setIsSubmitted(true);
    document.querySelector('.screen-shell')?.scrollTo({top:0});window.scrollTo({top:0});
  };

  const activeVariant = PREDEFINED_VARIANTS.find(v => v.id === selectedVariantId);
  const activeVariantName = selectedVariantId==='book_selection'?'შეაფასე შენი ცოდნა · წიგნის შერჩეული დავალებები':activeVariant ? (activeVariant.id.startsWith('vii_')?'II სემესტრი · ':'I სემესტრი · ')+activeVariant.name : '✨ გენერირებული ახალი ვარიანტი';
  const activeVariantSubtitle = activeVariant ? activeVariant.subtitle : 'ავტომატურად გენერირებული ტესტი';
  const activeVariantDescription = activeVariant ? activeVariant.description : 'გენერირებულია 4 ძირითადი ტესტის მოდელებზე დაყრდნობით (სინგაპურის მოდელი, ხისებრი დიაგრამა, მართკუთხედი-მოდელი, უსჯ, ნაშთიანი გაყოფა).';

  const getScoreMessage = (score: number, max: number) => {
    const ratio = score / (max || 1);
    if (ratio >= 0.95) return { text: 'საოცარია! ბრწყინვალე შედეგი 🌟 100% სწორია!', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' };
    if (ratio >= 0.8) return { text: 'ძალიან კარგია! წილადების ნამდვილი ოსტატი ხარ 🏆', color: 'text-sky-700 bg-sky-50 border-sky-200' };
    if (ratio >= 0.5) return { text: 'კარგი შედეგია! ცოტაც და სრულყოფილებას მიაღწევ 👍', color: 'text-sky-700 bg-sky-50 border-sky-200' };
    return { text: 'ცადე კიდევ ერთხელ! შეცდომებზე ვსწავლობთ 📚', color: 'text-rose-700 bg-rose-50 border-rose-200' };
  };

  const renderSetupPanel = () => {
    return (
      <div className="flex flex-col gap-6 text-left max-w-4xl mx-auto w-full">
        
        {/* Main Card: Tests from Book (Matching the requested design) */}
        <div className="bg-white rounded-3xl border border-slate-200 border-t-4 border-t-emerald-600 p-6 sm:p-8 shadow-sm flex flex-col gap-6 text-left">
          
          {/* Header Row */}
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 shadow-xs shrink-0">
                <Trophy size={26} />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <span>ტესტები წიგნიდან</span>
                </h2>
                <div className="text-xs font-black text-emerald-800 mt-0.5">
                  {heading}
                </div>
              </div>
            </div>
            <div className="shrink-0">
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full inline-block">
                {questions.length} დავალება
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 font-semibold leading-relaxed">
            აირჩიეთ სასურველი ტესტი. ტესტირების გავლისას შეგიძლიათ აირჩიოთ კითხვების სათითაოდ ჩვენება ან მთლიანი ტესტის გახსნა. ხელმისაწვდომია როგორც მოსწავლის, ისე მასწავლებლის სრული ვერსიები.
          </p>

          {/* Dropdown Selection Field */}
          <div className="flex flex-col gap-4 bg-slate-50/80 p-5 rounded-2xl border border-slate-200">
            <BookPicker scope={scope} variants={PREDEFINED_VARIANTS} active={selectedVariantId} select={handleSelectPredefinedVariant} generate={qs=>{
              setSelectedVariantId('book_selection');setQuestions(qs);setRubricOverrides({});setOpenMarkSchemeId(null);setUserAnswers({});setIsSubmitted(false);setEarnedMarks({});setCurrentQuestionIndex(0);setSingleFinished(false);
            }}/>
            <div role="status" className="rounded-xl bg-indigo-50 p-4 text-sm font-bold text-indigo-900">{activeVariantName} · {questions.length} დავალება · {questions.reduce((total,q)=>total+q.points,0)} ქულა
            <p className="mt-1 text-xs">{activeVariant?.description}</p></div>
            {/* Test Modes Action Buttons - Directly Under Dropdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
              <button
                id="btn-start-single-question-mode"
                onClick={() => handleStartTest('single')}
                disabled={questions.length === 0}
                className="p-4 rounded-2xl border-2 bg-gradient-to-r from-purple-50 to-white border-purple-200 hover:border-purple-400 text-left transition-all cursor-pointer shadow-xs hover:shadow-md active:scale-98 group flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-black text-sm text-purple-950">
                    <PlayCircle size={20} className="text-purple-600 group-hover:scale-110 transition-transform" />
                    <span>კითხვები სათითაოდ</span>
                  </div>
                  <span className="text-[10px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded-md">
                    ონლაინ რეჟიმი
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                  პასუხის მყისიერი შემოწმება თითოეულ კითხვაზე, შემდეგ გადასვლა მომდევნო ამოცანაზე.
                </p>
              </button>

              <button
                id="btn-start-full-test-mode"
                onClick={() => handleStartTest('full')}
                disabled={questions.length === 0}
                className="p-4 rounded-2xl border-2 bg-gradient-to-r from-emerald-50 to-white border-emerald-200 hover:border-emerald-400 text-left transition-all cursor-pointer shadow-xs hover:shadow-md active:scale-98 group flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-black text-sm text-emerald-950">
                    <ListChecks size={20} className="text-emerald-700 group-hover:scale-110 transition-transform" />
                    <span>მთლიანი ტესტი</span>
                  </div>
                  <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                    სრული გვერდი
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 font-semibold leading-relaxed">
                  ყველა კითხვა ერთ გვერდზე; წინასწარი გადახედვა, რედაქტირება და ბოლოს ერთიანი შეფასება.
                </p>
              </button>
            </div>
          </div>

          {/* Export & Download Section */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
            <div className="text-xs font-black uppercase tracking-wider text-slate-700 mb-3.5 flex items-center gap-2">
              <Download size={15} className="text-emerald-700" />
              <span>ტესტის ბეჭდვა & ჩამოტვირთვა (PDF / WORD)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              
              {/* Student Version */}
              <div className="p-4 bg-white border border-slate-200 rounded-xl text-left shadow-3xs flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider font-black text-blue-600">
                    მოსწავლის ვერსია
                  </div>
                  <div className="font-black text-slate-800 text-xs mt-0.5">
                    ამობეჭდე მოსწავლისთვის (სუფთა ტესტი)
                  </div>
                  <div className="text-[10px] text-slate-500 font-semibold mt-1">
                    დავალებები პასუხებისა და შეფასების სქემის გარეშე.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                  <button
                    id="btn-download-student-pdf"
                    onClick={() => handlePrintPDF(false)}
                    disabled={questions.length === 0}
                    className="px-3 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg font-black text-[11px] text-blue-800 flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                  >
                    <Download size={13} /> PDF
                  </button>
                  <button
                    id="btn-download-student-word"
                    onClick={() => handleDownloadWord(false)}
                    disabled={questions.length === 0}
                    className="px-3 py-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg font-black text-[11px] text-indigo-800 flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                  >
                    <FileText size={13} /> WORD
                  </button>
                </div>
              </div>

              {/* Teacher Version */}
              <div className="p-4 bg-white border border-slate-200 rounded-xl text-left shadow-3xs flex flex-col justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider font-black text-emerald-700">
                    მასწავლებლის ვერსია
                  </div>
                  <div className="font-black text-slate-800 text-xs mt-0.5">
                    პასუხებით და MAT რუბრიკით
                  </div>
                  <div className="text-[10px] text-slate-500 font-semibold mt-1">
                    სამიზნე ცნებები, ინდიკატორები, პასუხები და დეტალური ახსნა.
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                  <button
                    id="btn-download-teacher-pdf"
                    onClick={() => handlePrintPDF(true)}
                    disabled={questions.length === 0}
                    className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg font-black text-[11px] text-emerald-800 flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                  >
                    <FileCheck2 size={13} /> PDF
                  </button>
                  <button
                    id="btn-download-teacher-word"
                    onClick={() => handleDownloadWord(true)}
                    disabled={questions.length === 0}
                    className="px-3 py-2 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg font-black text-[11px] text-teal-800 flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                  >
                    <FileText size={13} /> WORD
                  </button>
                </div>
              </div>

            </div>
          </div>

        </div>

      </div>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col gap-8 select-none font-sans text-slate-800 pb-16 animate-fade-in break-words">
      
      {/* Upper header section */}
      {testState === 'dashboard' && <div className="text-center p-8 bg-gradient-to-br from-sky-600 to-sky-700 text-white rounded-[32px] border border-sky-700 shadow-md flex flex-col items-center">
        <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white mb-4 shadow-md">
          <BookOpen size={36} />
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
          {heading}
        </h1>
        <p className="text-sky-100 text-xs sm:text-sm font-bold mt-2 max-w-xl">
          {scope==='book'?'თავი IV და თავი VII · ორი სემესტრი, შვიდი ტესტი':scope==='thematic'?'აირჩიე თვითშემოწმება ან შეადგინე ტესტი წიგნის კითხვებიდან.':'IV და VII თავების შემაჯამებელი ტესტები'}
        </p>
      </div>}

      {testState === 'dashboard' ? (
        <div className="flex flex-col gap-8 animate-fade-in">
          {renderSetupPanel()}
        </div>
      ) : (
        <div className="flex flex-col gap-8 animate-fade-in">
          {testMode === 'full' ? (
            <div className="bg-white p-5 sm:p-6 rounded-[28px] border border-slate-200 shadow-sm flex flex-col gap-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <button onClick={() => { setTestState('dashboard'); setIsSubmitted(false); setUserAnswers({}); setEarnedMarks({}); setTestMode('none'); setSingleFinished(false); setCurrentQuestionIndex(0); }} className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl border border-slate-200 cursor-pointer"><ArrowLeft size={18}/></button>
                  <div>
                    <div className="text-[10px] uppercase tracking-widest font-black text-sky-600">მთლიანი ტესტი</div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">{activeVariantName} · მიმოხილვა და რედაქტირება</h2>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button onClick={handleCopyTest} className="px-3 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-black text-xs flex items-center gap-1.5 cursor-pointer"><Copy size={13}/>{copyStatus || 'კოპირება'}</button>
                  <span className="px-3 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl font-black text-xs flex items-center gap-1.5"><Pencil size={13}/> კითხვები რედაქტირებადია</span>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2.5">
                <div className="text-[10px] font-black uppercase tracking-wider text-slate-500">ხედის არჩევა</div>
                <div className="grid grid-cols-2 gap-1.5">
                  <button onClick={() => setFullViewRole('student')} className={`px-3 py-2 rounded-lg border font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer ${fullViewRole === 'student' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'}`}><BookOpen size={13}/> მოსწავლის ვერსია</button>
                  <button onClick={() => setFullViewRole('teacher')} className={`px-3 py-2 rounded-lg border font-black text-[11px] flex items-center justify-center gap-1.5 cursor-pointer ${fullViewRole === 'teacher' ? 'bg-sky-600 text-white border-sky-600' : 'bg-white text-slate-600 border-slate-200'}`}><GraduationCap size={13}/> მასწავლებლის ვერსია</button>
                </div>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl"><div className="text-[10px] text-slate-400 font-black uppercase">კითხვები</div><div className="font-black text-slate-800">{questions.length} დავალება</div></div>
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl"><div className="text-[10px] text-slate-400 font-black uppercase">დრო</div><div className="font-black text-slate-800">{questions.length * 3} წუთი</div></div>
                <div className="bg-blue-50 border border-blue-200 p-3 rounded-xl"><div className="text-[10px] text-blue-500 font-black uppercase">მოსწავლისთვის</div><div className="grid grid-cols-2 gap-1.5 mt-1"><button onClick={() => handlePrintPDF(false)} className="font-black text-blue-900 text-[10px] flex items-center justify-center gap-1 cursor-pointer"><Download size={12}/> PDF</button><button onClick={() => handleDownloadWord(false)} className="font-black text-indigo-900 text-[10px] flex items-center justify-center gap-1 cursor-pointer"><FileText size={12}/> WORD</button></div></div>
                <div className="bg-sky-50 border border-sky-200 p-3 rounded-xl"><div className="text-[10px] text-sky-500 font-black uppercase">მასწავლებლისთვის</div><div className="grid grid-cols-2 gap-1.5 mt-1"><button onClick={() => handlePrintPDF(true)} className="font-black text-sky-900 text-[10px] flex items-center justify-center gap-1 cursor-pointer"><FileCheck2 size={12}/> PDF</button><button onClick={() => handleDownloadWord(true)} className="font-black text-cyan-900 text-[10px] flex items-center justify-center gap-1 cursor-pointer"><FileText size={12}/> WORD</button></div></div>
              </div>
            </div>
          ) : (
            <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-slate-150 shadow-xs">
              <button onClick={() => { setTestState('dashboard'); setIsSubmitted(false); setUserAnswers({}); setEarnedMarks({}); setTestMode('none'); setSingleFinished(false); setCurrentQuestionIndex(0); }} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-lg transition-all flex items-center gap-1 cursor-pointer">
                <span>← პარამეტრებში დაბრუნება</span>
              </button>
              <span className="text-xs font-black text-slate-500 font-mono">კითხვა {Math.min(currentQuestionIndex + 1, questions.length)} / {questions.length}</span>
            </div>
          )}

          {/* Submitted Results Header */}
          {(testMode === 'full' ? isSubmitted : singleFinished) && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-6 rounded-[24px] border shadow-xs flex flex-col sm:flex-row items-center gap-5 justify-between ${getScoreMessage(quizScore, quizMaxScore).color}`}
            >
              <div className="flex items-center gap-4 text-left">
                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center shadow-xs shrink-0">
                  <Sparkles size={24} className="text-amber-500" />
                </div>
                <div>
                  <h2 className="font-extrabold text-lg">საბოლოო შეფასება</h2>
                  <p className="text-xs font-bold opacity-90 mt-0.5">
                    {getScoreMessage(quizScore, quizMaxScore).text}
                  </p>
                </div>
              </div>
              <div className="text-center sm:text-right shrink-0">
                <span className="text-[10px] font-black uppercase tracking-wider block opacity-75">მიღებული ქულა</span>
                <span className="text-3xl font-black block mt-1 font-mono">
                  {quizScore} / {quizMaxScore}
                </span>
              </div>
            </motion.div>
          )}

          {/* Question List */}
          <div className="flex flex-col gap-8">
            {(testMode === 'single' ? questions.slice(currentQuestionIndex, currentQuestionIndex + 1) : questions).map((q, idx) => {
              const displayIndex = testMode === 'single' ? currentQuestionIndex : idx;
              const earned = earnedMarks[q.id];
              const isOpen = openMarkSchemeId === q.id;
              const editing = testMode === 'full' && editingQuestionId === q.id && editingQuestionDraft;

              return (
                <motion.div
                  key={q.id}
                  className={`bg-white rounded-[28px] border p-6 md:p-8 text-left shadow-sm hover:shadow-md transition-all flex flex-col justify-between ${
                    isSubmitted 
                      ? (earned?.total === getQuestionMaxMarks(q) 
                          ? 'border-emerald-200 bg-emerald-50/5' 
                          : earned?.total > 0 
                            ? 'border-amber-200 bg-amber-50/5' 
                            : 'border-rose-100 bg-rose-50/5')
                      : 'border-slate-150'
                  }`}
                >
                  <div>
                    {/* Topic Header Card */}
                    <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black text-white bg-[#2C7A7B] px-3 py-1 rounded-full uppercase tracking-wider">
                          დავალება {displayIndex + 1}
                        </span>
                        
                      </div>
                      <div className="flex items-center gap-2">
                        {testMode === 'full' && !isSubmitted && !editing && (
                          <button onClick={() => beginQuestionEdit(q)} className="px-2.5 py-1.5 bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 font-black text-[10px] rounded-lg transition-all flex items-center gap-1 cursor-pointer">
                            <Pencil size={11}/> რედაქტირება
                          </button>
                        )}
                        <span className="text-xs font-black text-slate-500 font-mono">
                          {getQuestionMaxMarks(q)} ქულა
                        </span>
                      </div>
                    </div>

                    {editing ? (
                      <div className="bg-indigo-50/40 border border-indigo-100 rounded-xl p-3.5 space-y-3 mb-6">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">კითხვის ტექსტი</label>
                          <textarea value={editingQuestionDraft.questionText} onChange={(e) => setEditingQuestionDraft({ ...editingQuestionDraft, questionText: e.target.value })} className="mt-1 w-full min-h-20 rounded-xl border border-slate-200 bg-white p-3 text-sm font-bold text-slate-800 outline-none focus:border-indigo-400" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {editingQuestionDraft.subInputs.map((sub, sIdx) => (
                            <div key={sub.id} className="bg-white border border-slate-200 rounded-xl p-2.5 space-y-1.5">
                              <input value={sub.label} onChange={(e) => { const subs = editingQuestionDraft.subInputs.map((x, i) => i === sIdx ? { ...x, label: e.target.value } : x); setEditingQuestionDraft({ ...editingQuestionDraft, subInputs: subs }); }} className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-bold" />
                              <input value={sub.correctValue} onChange={(e) => { const subs = editingQuestionDraft.subInputs.map((x, i) => i === sIdx ? { ...x, correctValue: e.target.value } : x); setEditingQuestionDraft({ ...editingQuestionDraft, subInputs: subs }); }} className="w-full rounded-lg border border-sky-200 px-2.5 py-2 text-xs font-black text-sky-800" />
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-end gap-2">
                          <button onClick={() => { setEditingQuestionId(null); setEditingQuestionDraft(null); }} className="px-3 py-2 bg-white border border-slate-200 text-slate-600 font-black text-xs rounded-lg cursor-pointer">გაუქმება</button>
                          <button onClick={saveQuestionEdit} className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-lg cursor-pointer flex items-center gap-1.5"><Save size={12}/> შენახვა</button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[14px] sm:text-[15px] font-bold text-slate-800 leading-relaxed mb-6 whitespace-pre-line">
                        <FractionText text={q.questionText} />
                      </p>
                    )}

                    {/* Visual Representations */}
                    {q.visualType === 'bar-model' && (
                      <div className="mb-6 p-5 bg-slate-50/50 rounded-2xl border border-slate-150 max-w-lg mx-auto w-full">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider mb-3 block">მოკლე ჩანაწერი</span>
                        <div className="flex flex-col gap-4">
                          {/* Monday bar */}
                          <div className="flex items-center gap-3">
                            <span className="w-20 text-xs font-extrabold text-slate-500 text-right">{q.visualData.mondayLabel}:</span>
                            <div className="flex-grow flex">
                              <div className="bg-sky-100 border-2 border-sky-400 text-sky-800 text-xs font-black px-3 py-2.5 rounded-lg shadow-3xs flex-grow max-w-[120px] text-center">
                                {q.visualData.mondayValue}
                              </div>
                            </div>
                          </div>
                          {/* Tuesday bar */}
                          <div className="flex items-center gap-3">
                            <span className="w-20 text-xs font-extrabold text-slate-500 text-right">{q.visualData.tuesdayLabel}:</span>
                            <div className="flex-grow flex gap-1.5">
                              {Array.from({ length: q.visualData.tuesdayFactor }).map((_, i) => {
                                const val = userAnswers[`q1_t_box_${i}`] || '';
                                const isCorrect = val.trim() === String(q.visualData.mondayValue);
                                return (
                                  <input 
                                    key={i}
                                    type="text"
                                    pattern="[0-9]*"
                                    inputMode="numeric"
                                    value={val}
                                    onChange={(e) => handleInputChange(`q1_t_box_${i}`, e.target.value)}
                                    disabled={isSubmitted}
                                    className={`border-2 text-xs font-black p-2 rounded-lg shadow-3xs flex-1 text-center focus:outline-none focus:ring-2 w-full transition-all ${
                                      isSubmitted 
                                        ? (isCorrect 
                                            ? 'bg-emerald-100 border-emerald-500 text-emerald-800' 
                                            : 'bg-rose-100 border-rose-400 text-rose-800')
                                        : 'bg-emerald-50 border-emerald-400 text-emerald-800 focus:ring-emerald-500 focus:border-emerald-500 placeholder-emerald-600/50 hover:bg-emerald-100/50'
                                    }`}
                                    placeholder="?"
                                  />
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {q.visualType === 'factor-tree' && (
                      <div className="mb-6 p-4 bg-slate-50/50 rounded-2xl border border-slate-150 max-w-sm mx-auto w-full flex flex-col items-center">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider mb-2 self-start">ხისებრი დიაგრამა</span>
                        <div className="relative w-[320px] h-[180px] bg-white rounded-xl border border-slate-100 p-2 shadow-3xs overflow-hidden">
                          <svg className="absolute inset-0 w-full h-full pointer-events-none">
                            {/* Root to left & right */}
                            <line x1="160" y1="35" x2="100" y2="90" stroke="#CBD5E1" strokeWidth="2" />
                            <line x1="160" y1="35" x2="220" y2="90" stroke="#CBD5E1" strokeWidth="2" />
                            {/* Right child to sub-children */}
                            <line x1="220" y1="90" x2="170" y2="145" stroke="#CBD5E1" strokeWidth="2" />
                            <line x1="220" y1="90" x2="270" y2="145" stroke="#CBD5E1" strokeWidth="2" />
                          </svg>
                          
                          {/* Nodes */}
                          {/* Root node */}
                          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-12 rounded-2xl bg-indigo-500 text-white border-2 border-indigo-600 flex items-center justify-center font-black text-sm shadow-3xs">
                            {q.visualData.root}
                          </div>

                          {/* Left child node - A */}
                          <div className="absolute top-[70px] left-[76px] w-12 h-12 rounded-full bg-sky-400 text-sky-900 border-2 border-sky-500 flex items-center justify-center font-black text-sm shadow-3xs animate-pulse">
                            {q.visualData.left}
                          </div>

                          {/* Right child node */}
                          <div className="absolute top-[70px] right-[76px] w-12 h-12 rounded-2xl bg-slate-200 text-slate-700 border-2 border-slate-350 flex items-center justify-center font-black text-sm shadow-3xs">
                            {q.visualData.right}
                          </div>

                          {/* Right-Left child node - B */}
                          <div className="absolute bottom-[10px] left-[146px] w-12 h-12 rounded-full bg-emerald-400 text-emerald-900 border-2 border-emerald-500 flex items-center justify-center font-black text-sm shadow-3xs animate-pulse">
                            {q.visualData.rightLeft}
                          </div>

                          {/* Right-Right child node */}
                          <div className="absolute bottom-[10px] right-[26px] w-12 h-12 rounded-full bg-slate-200 text-slate-700 border-2 border-slate-350 flex items-center justify-center font-black text-sm shadow-3xs">
                            {q.visualData.rightRight}
                          </div>
                        </div>
                      </div>
                    )}

                    {q.visualType === 'area-model' && (
                      <div className="mb-6 p-5 bg-slate-50/50 rounded-2xl border border-slate-150 max-w-3xl mx-auto w-full">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                          {/* Table Representation */}
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-3 block text-center md:text-left">ცხრილისებური მოდელი</span>
                            <table className="w-full border-collapse bg-white rounded-xl overflow-hidden border border-slate-200 shadow-3xs">
                              <thead>
                                <tr>
                                  <th className="border-b border-r border-slate-200 bg-slate-50 w-16 p-2 text-xs font-black text-slate-400 font-mono">×</th>
                                  <th className="border-b border-r border-slate-200 bg-[#EEF2F6] p-2 text-xs font-black text-slate-700 font-mono">{q.visualData.colHeader[0]}</th>
                                  <th className="border-b border-slate-200 bg-[#EEF2F6] p-2 text-xs font-black text-slate-700 font-mono">+{q.visualData.colHeader[1]}</th>
                                </tr>
                              </thead>
                              <tbody>
                                <tr>
                                  <td className="border-b border-r border-slate-200 bg-[#FEF3C7] p-2 text-xs font-black text-amber-800 text-center font-mono">{q.visualData.rowHeader[0]}</td>
                                  <td className="border-b border-r border-slate-200 p-3 text-xs font-extrabold text-slate-600 text-center font-mono bg-slate-50/50">{q.visualData.p1}</td>
                                  <td className="border-b border-slate-200 p-3 text-xs font-extrabold text-slate-600 text-center font-mono bg-slate-50/50">{q.visualData.p3}</td>
                                </tr>
                                <tr>
                                  <td className="border-r border-slate-200 bg-[#FEF3C7] p-2 text-xs font-black text-amber-800 text-center font-mono">+{q.visualData.rowHeader[1]}</td>
                                  <td className="border-r border-slate-200 p-3 text-sm font-black text-sky-600 text-center font-mono bg-sky-50/30 animate-pulse">{q.visualData.p2}</td>
                                  <td className="p-3 text-xs font-extrabold text-slate-600 text-center font-mono bg-slate-50/50">{q.visualData.p4}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>

                          {/* Visual Svg Model */}
                          <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider mb-3 block text-center md:text-left">მართკუთხედი-უჯრებიანი მოდელი</span>
                            <div className="bg-white rounded-xl p-3 border border-slate-200 flex items-center justify-center shadow-3xs">
                              {(() => {
                                const dec1 = q.visualData.rowHeader[0];
                                const unit1 = q.visualData.rowHeader[1];
                                const dec2 = q.visualData.colHeader[0];
                                const unit2 = q.visualData.colHeader[1];
                                const p1 = q.visualData.p1;
                                const p3 = q.visualData.p3;
                                const p4 = q.visualData.p4;
                                
                                const startX = 45;
                                const startY = 40;
                                const width1 = 100;
                                const width2 = 45;
                                const height1 = 60;
                                const height2 = 35;

                                const totalWidth = startX + width1 + width2 + 25;
                                const totalHeight = startY + height1 + height2 + 15;

                                return (
                                  <svg
                                    width="100%"
                                    viewBox={`0 0 ${totalWidth} ${totalHeight}`}
                                    className="max-w-[240px] h-auto select-none font-sans overflow-visible mx-auto"
                                  >
                                    {/* dec1 top bracket */}
                                    <line x1={startX + 2} y1={startY - 12} x2={startX + width1 - 2} y2={startY - 12} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX + 2} y1={startY - 12} x2={startX + 2} y2={startY - 8} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX + width1 - 2} y1={startY - 12} x2={startX + width1 - 2} y2={startY - 8} stroke="#4A5568" strokeWidth={1.5} />
                                    <text x={startX + width1 / 2} y={startY - 17} textAnchor="middle" fill="#2D3748" fontSize={9} fontWeight="black">{dec1}</text>

                                    {/* unit1 top bracket */}
                                    <line x1={startX + width1 + 2} y1={startY - 12} x2={startX + width1 + width2 - 2} y2={startY - 12} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX + width1 + 2} y1={startY - 12} x2={startX + width1 + 2} y2={startY - 8} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX + width1 + width2 - 2} y1={startY - 12} x2={startX + width1 + width2 - 2} y2={startY - 8} stroke="#4A5568" strokeWidth={1.5} />
                                    <text x={startX + width1 + width2 / 2} y={startY - 17} textAnchor="middle" fill="#2D3748" fontSize={9} fontWeight="black">+{unit1}</text>

                                    {/* Overall Top width label */}
                                    <line x1={startX} y1={startY - 28} x2={startX + width1 + width2} y2={startY - 28} stroke="#2C7A7B" strokeWidth={1.5} />
                                    <line x1={startX} y1={startY - 28} x2={startX} y2={startY - 24} stroke="#2C7A7B" strokeWidth={1.5} />
                                    <line x1={startX + width1 + width2} y1={startY - 28} x2={startX + width1 + width2} y2={startY - 24} stroke="#2C7A7B" strokeWidth={1.5} />
                                    <text x={startX + (width1 + width2) / 2} y={startY - 32} textAnchor="middle" fill="#2C7A7B" fontSize={10} fontWeight="black">{dec1 + unit1}</text>

                                    {/* dec2 left bracket */}
                                    <line x1={startX - 12} y1={startY + 2} x2={startX - 12} y2={startY + height1 - 2} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX - 12} y1={startY + 2} x2={startX - 8} y2={startY + 2} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX - 12} y1={startY + height1 - 2} x2={startX - 8} y2={startY + height1 - 2} stroke="#4A5568" strokeWidth={1.5} />
                                    <text x={startX - 17} y={startY + height1 / 2 + 3} textAnchor="end" fill="#2D3748" fontSize={9} fontWeight="black">{dec2}</text>

                                    {/* unit2 left bracket */}
                                    <line x1={startX - 12} y1={startY + height1 + 2} x2={startX - 12} y2={startY + height1 + height2 - 2} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX - 12} y1={startY + height1 + 2} x2={startX - 8} y2={startY + height1 + 2} stroke="#4A5568" strokeWidth={1.5} />
                                    <line x1={startX - 12} y1={startY + height1 + height2 - 2} x2={startX - 8} y2={startY + height1 + height2 - 2} stroke="#4A5568" strokeWidth={1.5} />
                                    <text x={startX - 17} y={startY + height1 + height2 / 2 + 3} textAnchor="end" fill="#2D3748" fontSize={9} fontWeight="black">+{unit2}</text>

                                    {/* Overall Left height label */}
                                    <line x1={startX - 28} y1={startY} x2={startX - 28} y2={startY + height1 + height2} stroke="#2C7A7B" strokeWidth={1.5} />
                                    <line x1={startX - 28} y1={startY} x2={startX - 24} y2={startY} stroke="#2C7A7B" strokeWidth={1.5} />
                                    <line x1={startX - 28} y1={startY + height1 + height2} x2={startX - 24} y2={startY + height1 + height2} stroke="#2C7A7B" strokeWidth={1.5} />
                                    <text x={startX - 32} y={startY + (height1 + height2) / 2 + 3} textAnchor="middle" transform={`rotate(-90, ${startX - 32}, ${startY + (height1 + height2) / 2})`} fill="#2C7A7B" fontSize={10} fontWeight="black">{dec2 + unit2}</text>

                                    {/* Top Left (dec1 x dec2) */}
                                    <rect x={startX} y={startY} width={width1} height={height1} fill="#EBF8FF" stroke="#90CDF4" strokeWidth={1.5} />
                                    <text x={startX + width1 / 2} y={startY + height1 / 2 + 3} textAnchor="middle" fill="#1A365D" fontSize={9} fontWeight="black">
                                      {dec1} × {dec2} = {p1}
                                    </text>

                                    {/* Top Right (unit1 x dec2) */}
                                    <rect x={startX + width1} y={startY} width={width2} height={height1} fill="#FEFCBF" stroke="#F6E05E" strokeWidth={1.5} />
                                    <text x={startX + width1 + width2 / 2} y={startY + height1 / 2 + 3} textAnchor="middle" fill="#975A16" fontSize={9} fontWeight="black">
                                      {unit1} × {dec2} = {p3}
                                    </text>

                                    {/* Bottom Left (dec1 x unit2) */}
                                    <rect x={startX} y={startY + height1} width={width1} height={height2} fill="#E6FFFA" stroke="#81E6D9" strokeWidth={1.5} className="animate-pulse" />
                                    <text x={startX + width1 / 2} y={startY + height1 + height2 / 2 + 3} textAnchor="middle" fill="#1C3D32" fontSize={10} fontWeight="black">
                                      {dec1} × {unit2} = <tspan fill="#0D9488" fontWeight="black" fontSize={11}>X</tspan>
                                    </text>

                                    {/* Bottom Right (unit1 x unit2) */}
                                    <rect x={startX + width1} y={startY + height1} width={width2} height={height2} fill="#EBF4FF" stroke="#BEE3F8" strokeWidth={1.5} />
                                    <text x={startX + width1 + width2 / 2} y={startY + height1 + height2 / 2 + 3} textAnchor="middle" fill="#2B6CB0" fontSize={9} fontWeight="black">
                                      {unit1} × {unit2} = {p4}
                                    </text>
                                  </svg>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {q.visualType === 'fraction-visual' && (
                      <div className="mb-6 w-full max-w-3xl rounded-2xl border border-purple-200 bg-purple-50/35 p-4 text-center mx-auto">
                        <span className="mb-3 block text-left text-[9px] font-black uppercase tracking-wider text-purple-700">წილადის ვიზუალური მოდელი</span>
{q.visualData.kind==='quarters'?<QuarterLine key={q.id} locked={isSubmitted}/>:(                        <img
                          src={generateFractionVisualPNG(q.visualData)}
                          alt="წილადის ვიზუალური მოდელი"
                          className="mx-auto block h-auto w-full max-w-[620px] rounded-xl border border-purple-100 bg-white"
                        />)}
                      </div>
                    )}

                    {q.visualType === 'column-sub' && (
                      <div className="mb-6 p-5 bg-slate-50/50 rounded-2xl border border-slate-150 max-w-[200px] mx-auto w-full select-none">
                        <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider mb-3 block text-center">თანრიგები</span>
                        <div className="flex flex-col items-center font-mono text-xl font-black text-slate-700 gap-1.5">
                          <div className="flex justify-end w-24 tracking-widest text-right relative pr-1.5">
                            {q.visualData.topDigits.map((d: any, idx: number) => (
                              <span key={idx} className={d === 'A' ? 'text-sky-600 animate-pulse underline decoration-sky-400 decoration-2' : ''}>{d}</span>
                            ))}
                          </div>
                          <div className="flex justify-between w-24 tracking-widest relative border-b-4 border-slate-400 pb-1 pr-1.5">
                            <span className="text-slate-400 font-normal">-</span>
                            <div className="flex justify-end tracking-widest text-right">
                              {q.visualData.botDigits.map((d: any, idx: number) => (
                                <span key={idx}>{d}</span>
                              ))}
                            </div>
                          </div>
                          <div className="flex justify-end w-24 tracking-widest text-right pr-1.5">
                            {q.visualData.diffDigits.map((d: any, idx: number) => (
                              <span key={idx} className={d === 'B' ? 'text-sky-600 animate-pulse underline decoration-sky-400 decoration-2' : ''}>{d}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Multiple-Choice Options (If question has predefined options) */}
                    {q.options && q.options.length > 0 && (
                      <div className="my-5 flex flex-col gap-2">
                        <span className="text-[11px] font-black uppercase text-slate-500 tracking-wider">
                          აირჩიეთ სწორი ვარიანტი:
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {q.options.map((opt) => {
                            const subId = q.subInputs[0]?.id;
                            const currentVal = (userAnswers[subId] || '').trim();
                            const isSelected = currentVal === opt.key || currentVal === opt.text || currentVal.startsWith(opt.key);
                            const isOptionCorrect = q.subInputs[0] && (isAnswerMatch(opt.key, q.subInputs[0].correctValue) || isAnswerMatch(opt.text, q.subInputs[0].correctValue));
                            
                            let btnStyle = 'bg-slate-50 border-slate-200 hover:bg-slate-100/80 text-slate-800';
                            if (isSubmitted) {
                              if (isOptionCorrect) {
                                btnStyle = 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-400 font-black';
                              } else if (isSelected && !isOptionCorrect) {
                                btnStyle = 'bg-rose-50 border-rose-400 text-rose-950 ring-2 ring-rose-300';
                              }
                            } else if (isSelected) {
                              btnStyle = 'bg-emerald-50/70 border-emerald-600 text-emerald-950 ring-2 ring-emerald-400 shadow-xs';
                            }

                            return (
                              <button
                                key={opt.key}
                                type="button"
                                disabled={isSubmitted || (testMode === 'full' && fullViewRole === 'teacher')}
                                onClick={() => {
                                  if (subId) {
                                    handleInputChange(subId, opt.key);
                                  }
                                }}
                                className={`flex items-center gap-3 p-3.5 rounded-xl border-2 font-bold text-xs sm:text-sm text-left transition-all cursor-pointer ${btnStyle}`}
                              >
                                <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                                  isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                                }`}>
                                  {opt.key}
                                </span>
                                <span className="leading-snug"><FractionText text={opt.text} /></span>
                              </button>
                            );
                          })}
                        </div>
                        {isSubmitted && q.subInputs[0] && !isAnswerMatch(userAnswers[q.subInputs[0].id], q.subInputs[0].correctValue) && (
                          <span className="text-[11px] font-black text-rose-500 text-left mt-1">
                            სწორი პასუხია: <span className="font-mono">{q.subInputs[0].correctValue}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Sub Inputs (Only render if not a pure multiple-choice question or if there are additional sub-inputs) */}
                    {(!q.options || q.options.length === 0 || q.subInputs.length > 1) && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        {(q.options && q.options.length > 0 ? q.subInputs.slice(1) : q.subInputs).map((sub) => {
                          const ansValue = userAnswers[sub.id] || '';
                          const isAnsCorrect = isAnswerMatch(ansValue, sub.correctValue,sub.id);

                          return (
                            <div key={sub.id} className="flex flex-col gap-1.5">
                              <label className="text-xs font-black text-slate-600 block">{sub.label}</label>
                              <div className="relative flex items-center">
                                <input
                                  type="text"
                                  disabled={isSubmitted || (testMode === 'full' && fullViewRole === 'teacher')}
                                  value={ansValue}
                                  onChange={(e) => handleInputChange(sub.id, e.target.value)}
                                  placeholder={sub.placeholder}
                                  className={`w-full px-4 py-3 rounded-xl text-sm font-extrabold font-sans border-2 shadow-inner transition-all ${
                                    isSubmitted 
                                      ? (isAnsCorrect 
                                          ? 'bg-emerald-50 border-emerald-400 text-emerald-900' 
                                          : 'bg-rose-50 border-rose-300 text-rose-900')
                                      : 'bg-slate-50 border-slate-200 focus:bg-white focus:border-[#38B2AC] outline-none text-slate-700'
                                  }`}
                                />
                                {isSubmitted && (
                                  <div className="absolute right-3">
                                    {isAnsCorrect ? (
                                      <CheckCircle2 className="text-emerald-500 w-5 h-5 shrink-0" />
                                    ) : (
                                      <XCircle className="text-rose-500 w-5 h-5 shrink-0" />
                                    )}
                                  </div>
                                )}
                              </div>
                              {isSubmitted && !isAnsCorrect && (
                                <span className="text-[10px] font-black text-rose-500 text-left mt-0.5">
                                  სწორია: <span className="font-mono">{sub.correctValue}</span>
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {testMode === 'full' && fullViewRole === 'teacher' && (() => {
                      const alignment = getSummativeAlignment(q.type);
                      const rubric = rubricFor(q);
                      return (
                        <div className="mt-5 border-t border-slate-200 pt-4 bg-sky-50/40 rounded-xl p-3.5">
                          <div className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">მასწავლებლის ნაწილი · {q.points} ქულა</div>
                          <div className="flex flex-wrap gap-1 mb-2">{alignment.targetConcepts.map(concept => <span key={concept} className="px-2 py-0.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 text-[9px] font-black">{concept}</span>)}</div>
                          <div className="text-[10px] text-slate-600 font-semibold leading-relaxed"><strong>შეფასების ინდიკატორი:</strong> {alignment.standardNote}</div>
                          <div className="text-[11px] font-black text-emerald-700 mt-2">ამოხსნა — <FractionText text={q.explanation}/><br/>სწორი პასუხები: {q.subInputs.map(sub => `${sub.label}: ${sub.correctValue}`).join(' · ')}</div>
                          <div className="grid gap-2 mt-3">
                            {(['m','a','t'] as const).map(code => (
                              <label key={code} className="grid grid-cols-[28px_1fr] gap-2 items-start">
                                <span className="mt-2 text-[10px] font-black text-slate-600">{code.toUpperCase()}</span>
                                <textarea value={rubric[code]} onChange={(e) => updateRubric(q, code, e.target.value)} className="w-full min-h-[50px] resize-y rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-semibold text-slate-700 outline-none focus:border-sky-400" aria-label={`${code.toUpperCase()} რუბრიკის რედაქტირება`} />
                              </label>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Collapsible Mark Scheme */}
                  {isSubmitted && (
                    <div className="mt-6 border-t border-slate-150 pt-4 flex flex-col">
                      <button
                        onClick={() => setOpenMarkSchemeId(isOpen ? null : q.id)}
                        className="flex items-center justify-between py-2 text-xs font-black text-[#2C7A7B] hover:text-[#1D4044] transition-all cursor-pointer bg-slate-50 px-4 rounded-xl border border-slate-150 shadow-3xs"
                      >
                        <div className="flex items-center gap-2">
                          <Lightbulb size={14} className="text-amber-500" />
                          <span>შეფასების სქემა და დეტალური ახსნა</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-slate-500 font-mono">
                            მიიღე: {earned?.total} / {getQuestionMaxMarks(q)} ქულა
                          </span>
                          {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </div>
                      </button>

                      <AnimatePresence>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden mt-3 text-xs leading-relaxed bg-[#F8FAFC] rounded-2xl border border-slate-150 p-4 flex flex-col gap-3"
                          >
                            {/* Terminology definition */}
                            <div className="bg-[#EEF2F6] p-2.5 rounded-lg border border-slate-200">
                              <span className="font-black text-slate-500 block mb-1">შეფასების კოდები (M, A, T):</span>
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[10px] mb-2 border-b border-slate-200 pb-2">
                                <div><span className="font-black text-[#1D4ED8]">M — მეთოდი/მოდელი</span>: შესაბამისი მეთოდის, მოდელის ან სტრატეგიის შერჩევა და გამოყენება.</div>
                                <div><span className="font-black text-[#059669]">A — აკურატულობა/სიზუსტე</span>: გამოთვლებისა და ჩანაწერების სიზუსტე.</div>
                                <div><span className="font-black text-[#7E22CE]">T — სრული/საბოლოო პასუხი</span>: დავალების მოთხოვნის სრულად შესრულება და საბოლოო პასუხის სწორად წარმოდგენა.</div>
                              </div>
                              <div className="text-[10px] text-amber-800 font-bold flex items-start gap-1.5 leading-relaxed">
                                <span className="text-xs -mt-0.5 shrink-0">💡</span>
                                <span>მითითება შეფასებისთვის: {assessmentScoringNote}</span>
                              </div>
                            </div>

                            {/* MAT analytic rubric: teacher judgement, not extra automatic points. */}
                            <div className="flex flex-col gap-2 border-b border-slate-200 pb-2.5">
                              <span className="font-black text-slate-600 block">MAT ანალიტიკური კრიტერიუმები:</span>
                              <div className="flex flex-col gap-1 text-slate-700">
                                <div className="flex items-start gap-1.5"><span className="font-black text-blue-700">M</span><span>{rubricFor(q).m}</span></div>
                                <div className="flex items-start gap-1.5"><span className="font-black text-emerald-700">A</span><span>{rubricFor(q).a}</span></div>
                                <div className="flex items-start gap-1.5"><span className="font-black text-purple-700">T</span><span>{rubricFor(q).t}</span></div>
                              </div>
                            </div>

                            {/* Step by step explanation */}
                            <div>
                              <span className="font-black text-slate-600 block mb-1">ნაბიჯ-ნაბიჯ ამოხსნა:</span>
                              <p className="text-slate-700 whitespace-pre-line font-medium leading-relaxed">
                                {q.explanation}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          {isSubmitted && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-left my-4 animate-fade-in">
              <span className="text-xs font-black text-amber-800 flex items-center gap-2">
                💡 მითითება შეფასებისთვის:
              </span>
              <p className="text-xs text-amber-700 font-bold mt-1 leading-relaxed">{assessmentScoringNote}</p>
            </div>
          )}

          {/* Primary submit action */}
          {testMode === 'single' ? (
            !isSubmitted ? (
              <div className="flex justify-center mt-4">
                <button
                  onClick={handleCheckCurrentQuestion}
                  className="px-9 py-3.5 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-sm rounded-2xl shadow-lg transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <Check size={19} />
                  <span>პასუხის შემოწმება</span>
                </button>
              </div>
            ) : !singleFinished ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 bg-purple-50 border border-purple-200 rounded-2xl p-4">
                <div className="text-xs font-bold text-purple-900">
                  პასუხი შემოწმებულია. ნახე სწორი პასუხი და შეფასების სქემა, შემდეგ გადადი მომდევნო კითხვაზე.
                </div>
                <button
                  onClick={handleNextSingleQuestion}
                  className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-black text-sm cursor-pointer flex items-center justify-center gap-2 shrink-0"
                >
                  {currentQuestionIndex < questions.length - 1 ? 'შემდეგი კითხვა' : 'შედეგების ნახვა'} <ArrowRight size={15}/>
                </button>
              </div>
            ) : (
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => {
                    setTestState('dashboard');
                    setTestMode('none');
                    setIsSubmitted(false);
                    setSingleFinished(false);
                    setCurrentQuestionIndex(0);
                    setUserAnswers({});
                    setEarnedMarks({});
                  }}
                  className="px-8 py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <RotateCcw size={16} /> ტესტების არჩევა
                </button>
              </div>
            )
          ) : fullViewRole === 'teacher' ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-4 bg-sky-50 border border-sky-200 rounded-2xl p-4">
              <div className="text-xs font-bold text-sky-900">მასწავლებლის ვერსიაში შეგიძლია შეცვალო კითხვები და თითოეული დავალების MAT რუბრიკა. ცვლილებები აისახება მასწავლებლის PDF/WORD ვერსიაში.</div>
              <div className="text-[11px] font-black text-sky-700 whitespace-nowrap">{questions.reduce((n,q)=>n+q.points,0)} ქულა</div>
            </div>
          ) : (
            !isSubmitted ? (
              <div className="flex justify-center mt-4">
                <button
                  onClick={handleCheckAnswers}
                  className="px-10 py-4 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-lg transition-all hover:scale-105 active:scale-95 flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <Check size={20} />
                  <span>ტესტის შემოწმება და შედეგები ✅</span>
                </button>
              </div>
            ) : (
              <div className="flex justify-center mt-4">
                <button
                  onClick={() => {
                    setTestState('dashboard');
                    setTestMode('none');
                    setIsSubmitted(false);
                    setUserAnswers({});
                    setEarnedMarks({});
                  }}
                  className="px-8 py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer w-full sm:w-auto justify-center"
                >
                  <RotateCcw size={16} /> ტესტების არჩევა
                </button>
              </div>
            )
          )}
        </div>
      )}

      {/* Hidden container formatted exclusively for high-fidelity A4 browser printing & PDF saves */}
      {printQuizData && (
        <>
          <style dangerouslySetInnerHTML={{ __html: `
            @media print {
              body * {
                visibility: hidden !important;
              }
              #printable-area, #printable-area * {
                visibility: visible !important;
              }
              #printable-area {
                position: absolute !important;
                left: 0 !important;
                top: 0 !important;
                width: 100% !important;
                background: white !important;
                color: black !important;
                padding: 10px !important;
              }
              .page-break-before-always {
                page-break-before: always !important;
                break-before: page !important;
              }
              .page-break-inside-avoid {
                page-break-inside: avoid !important;
                break-inside: avoid !important;
              }
            }
          ` }} />
          <div id="printable-area" className="hidden print:block p-8 bg-white text-black font-sans w-full leading-relaxed">
            {/* Header / School Info Card */}
            <table className="w-full border-collapse mb-8" style={{ borderBottom: '2px solid black', paddingBottom: '15px' }}>
              <tbody>
                <tr>
                  <td className="text-sm font-bold pb-2" style={{ width: '50%' }}>
                    მოსწავლის სახელი, გვარი: ____________________________________
                  </td>
                  <td className="text-sm font-bold text-right pb-2" style={{ width: '50%' }}>
                    თარიღი: __________________
                  </td>
                </tr>
                <tr>
                  <td className="text-sm font-bold pt-2" style={{ width: '50%' }}>
                    სკოლა: ____________________________________
                  </td>
                  <td className="text-sm font-bold text-right pt-2" style={{ width: '50%' }}>
                    კლასი: _________
                  </td>
                </tr>
              </tbody>
            </table>

            <div className="text-center mb-6">
              <h1 className="text-2xl font-bold">{activeVariantName}</h1>
              <p className="text-xs text-gray-500 mt-1">სულ {printQuizData.questions.length} კითხვა · სავარაუდო დრო: {printQuizData.questions.length * 3} წუთი</p>
            </div>

            {/* Questions stack */}
            <div className="space-y-6">
              {printQuizData.questions.map((q, idx) => (
                <div key={q.id} className="p-5 border border-gray-300 rounded-lg bg-gray-50 page-break-inside-avoid">
                  <div className="font-bold text-sm text-sky-800 border-b border-dashed border-gray-300 pb-2 mb-2 flex justify-between">
                    <span>დავალება {idx + 1}</span>
                    <span>{getQuestionMaxMarks(q)} ქულა</span>
                  </div>
                  <div className="text-sm mb-4 font-semibold"><FractionText text={q.questionText} /></div>

                  {/* Visuals */}
                  {q.visualType === 'bar-model' && (
                    <div className="mb-4 p-4 bg-gray-100 border-l-4 border-gray-600 rounded">
                      <div className="text-xs font-bold text-gray-500 mb-2">მოკლე ჩანაწერი (ვიზუალური მოდელი):</div>
                      <div>{q.visualData.mondayLabel}: [ {q.visualData.mondayValue} ]</div>
                      <div className="mt-1">{q.visualData.tuesdayLabel}: [ ___ ] [ ___ ] [ ___ ] ... ({q.visualData.tuesdayFactor}-ჯერ მეტი)</div>
                    </div>
                  )}

                  {q.visualType === 'factor-tree' && (
                    <div className="mb-4 p-4 bg-gray-100 border-l-4 border-gray-600 rounded font-mono whitespace-pre">
                      <div className="text-xs font-bold text-gray-500 mb-2">ხისებრი დიაგრამა:</div>
                      {"       "}[ {q.visualData.root} ]<br />
                      {"       "}/       \<br />
                      {"   "}[ A ]      [ {q.visualData.right} ]<br />
                      {"                "}/       \<br />
                      {"            "}[ B ]     [ {q.visualData.rightRight} ]
                    </div>
                  )}

                  {q.visualType === 'area-model' && (
                    <div className="mb-4 p-4 bg-gray-100 border-l-4 border-gray-600 rounded text-center">
                      <div className="text-xs font-bold text-gray-500 mb-2 text-left">მართკუთხედი-უჯრებიანი მოდელი:</div>
                      <img
                        src={generateAreaModelJPG(
                          q.visualData.rowHeader,
                          q.visualData.colHeader,
                          q.visualData.p1,
                          q.visualData.p2,
                          q.visualData.p3,
                          q.visualData.p4
                        )}
                        width="240"
                        height="165"
                        className="mx-auto block my-3 rounded border border-gray-200 p-1"
                        alt="მართკუთხედი-უჯრებიანი მოდელი"
                      />
                    </div>
                  )}

                  {q.visualType === 'fraction-visual' && (
                    <div className="mb-4 rounded border-l-4 border-purple-700 bg-gray-100 p-4 text-center">
                      <div className="mb-2 text-left text-xs font-bold text-gray-500">წილადის ვიზუალური მოდელი:</div>
                      <img
                        src={generateFractionVisualPNG(q.visualData)}
                        width="520"
                        className="mx-auto block h-auto max-w-full rounded border border-gray-200 bg-white"
                        alt="წილადის ვიზუალური მოდელი"
                      />
                    </div>
                  )}

                  {q.visualType === 'column-sub' && (
                    <div className="mb-4 p-4 bg-gray-100 border-l-4 border-gray-600 rounded font-mono text-base whitespace-pre leading-relaxed">
                      <div className="text-xs font-bold text-gray-500 mb-2">თანრიგებიანი ქვეშმიწერა:</div>
                      &nbsp;&nbsp;{q.visualData.topDigits[0]} A {q.visualData.topDigits[2]}<br />
                      -&nbsp;{q.visualData.botDigits[0]} {q.visualData.botDigits[1]} {q.visualData.botDigits[2]}<br />
                      ------<br />
                      &nbsp;&nbsp;{q.visualData.diffDigits[0]} {q.visualData.diffDigits[1]} B
                    </div>
                  )}

                  {/* Sub questions or Options */}
                  {q.options && q.options.length > 0 ? (
                    <div className="grid grid-cols-2 gap-2 mt-3 pl-2">
                      {q.options.map((opt) => (
                        <div key={opt.key} className="text-xs font-bold p-2 border border-gray-200 rounded-lg bg-gray-50">
                          <strong className="text-slate-800 mr-1.5">{opt.key})</strong> <FractionText text={opt.text} />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3 mt-4 pl-4 border-l-2 border-gray-200">
                      {q.subInputs.map((sub, sIdx) => (
                        <div key={sub.id} className="text-xs font-bold">
                          {sIdx + 1}) {sub.label}<br />
                          <span className="text-gray-400 font-normal">პასუხი: ______________________</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Rubrics if withAnswers is true */}
            {printQuizData.withAnswers && (
              <div className="page-break-before-always mt-8">
                <h2 className="text-xl font-bold border-b-2 border-sky-800 pb-2 mb-4 text-sky-950">შეფასების სქემა და დეტალური ახსნა</h2>
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-sky-800 text-white text-xs">
                      <th className="border border-gray-300 p-2 text-center" style={{ width: '5%' }}>№</th>
                      <th className="border border-gray-300 p-2 text-left" style={{ width: '25%' }}>სამიზნე ცნება</th>
                      <th className="border border-gray-300 p-2 text-left" style={{ width: '25%' }}>სწორი პასუხები</th>
                      <th className="border border-gray-300 p-2 text-left" style={{ width: '25%' }}>შეფასების სქემა</th>
                      <th className="border border-gray-300 p-2 text-left" style={{ width: '20%' }}>დეტალური ამოხსნა</th>
                    </tr>
                  </thead>
                  <tbody>
                    {printQuizData.questions.map((q, idx) => (
                      <tr key={q.id} className="text-xs">
                        <td className="border border-gray-300 p-2 text-center font-bold">{idx + 1}</td>
                        <td className="border border-gray-300 p-2">
                          {(() => { const a = getSummativeAlignment(q.type); return (
                            <>
                              <div className="font-bold text-indigo-700">{a.targetConcepts.join(' • ')}</div>
                              <div className="text-gray-600 text-[9px] mt-1 leading-relaxed"><strong>შეფასების ინდიკატორი:</strong> {a.standardNote}</div>
                            </>
                          ); })()}
                        </td>
                        <td className="border border-gray-300 p-2">
                          <div className="space-y-1">
                            {q.subInputs.map((sub) => (
                              <div key={sub.id}>• {sub.label}: <strong className="text-sky-800">{sub.correctValue}</strong></div>
                            ))}
                          </div>
                        </td>
                        <td className="border border-gray-300 p-2 space-y-1">
                          {(() => { const r = rubricFor(q); return (
                            <>
                              <div><span className="font-bold text-blue-700">M — მეთოდი/მოდელი:</span> {r.m}</div>
                              <div><span className="font-bold text-emerald-700">A — აკურატულობა/სიზუსტე:</span> {r.a}</div>
                              <div><span className="font-bold text-purple-700">T — სრული/საბოლოო პასუხი:</span> {r.t}</div>
                            </>
                          ); })()}
                        </td>
                        <td className="border border-gray-300 p-2 whitespace-pre-line">{q.explanation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-4 border border-amber-200 bg-amber-50/50 p-3 rounded-xl">
                  <span className="text-xs font-black text-amber-800">💡 მითითება შეფასებისთვის:</span>
                  <p className="text-xs text-amber-700 font-bold mt-1 leading-relaxed">{assessmentScoringNote}</p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
