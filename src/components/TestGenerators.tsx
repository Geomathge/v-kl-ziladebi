import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, CheckCircle2, XCircle, AlertCircle, Sparkles, 
  Download, Printer, ArrowRight, BookOpen, Layers, Info, 
  HelpCircle, ChevronRight, RotateCcw, Award, CheckSquare, Square
} from 'lucide-react';

const cleanTerm = (term: string) => {
  const trimmed = term.trim();
  if (trimmed.startsWith('(') && trimmed.endsWith(')')) {
    return trimmed.substring(1, trimmed.length - 1).trim();
  }
  return trimmed;
};

// Fraction inline renderer component to avoid using slashes like "3/6"
const FractionText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  
  // Match "X/Y" where X can be parenthesized, digits, or "?" and Y can be parenthesized or digits
  const fractionRegex = /(\([^()]+\)|\d+|\?)\s*\/\s*(\([^()]+\)|\d+)/g;
  
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;
  
  const renderNonFractionText = (textSegment: string, keyPrefix: number) => {
    // Split the segment by standard mathematical equality / operators so we can style "=" perfectly centered
    const tokens = textSegment.split(/([=\+\-\*×:])/g);
    return (
      <span key={`text-${keyPrefix}`} className="align-middle inline">
        {tokens.map((token, idx) => {
          if (token === '=') {
            return (
              <span 
                key={`eq-${idx}`} 
                className="inline-block align-middle font-bold text-slate-700 mx-2 text-xl md:text-2xl select-none"
                style={{ 
                  verticalAlign: 'middle', 
                  transform: 'translateY(-0.06em)', // Shifts the equals sign to align perfectly with the fraction line
                  lineHeight: 1
                }}
              >
                =
              </span>
            );
          } else if (token === '+' || token === '-' || token === '*' || token === '×' || token === ':') {
            let displayChar = token;
            if (token === '*') displayChar = '×';
            
            // If it's a colon at the end of text ( Georgian colon like "ტოლობა:" ) render it normally
            if (token === ':' && idx === tokens.length - 1 && textSegment.trim().endsWith(':')) {
              return <span key={`op-${idx}`}>{token}</span>;
            }
            
            return (
              <span 
                key={`op-${idx}`} 
                className="inline-block align-middle font-bold text-slate-700 mx-2 text-lg select-none"
                style={{ 
                  verticalAlign: 'middle', 
                  transform: 'translateY(-0.04em)',
                  lineHeight: 1
                }}
              >
                {displayChar}
              </span>
            );
          }
          return <span key={`str-${idx}`} className="align-middle">{token}</span>;
        })}
      </span>
    );
  };
  
  while ((match = fractionRegex.exec(text)) !== null) {
    const matchIndex = match.index;
    
    if (matchIndex > lastIndex) {
      parts.push(renderNonFractionText(text.substring(lastIndex, matchIndex), lastIndex));
    }
    
    const num = cleanTerm(match[1]);
    const den = cleanTerm(match[2]);
    
    parts.push(
      <span 
        key={`frac-${matchIndex}`} 
        className="inline-flex flex-col items-center align-middle mx-1 text-center font-black text-slate-800" 
        style={{ 
          lineHeight: 1.1, 
          fontSize: '0.95em', 
          verticalAlign: 'middle',
          transform: 'translateY(-0.04em)' // Centers the dividing line relative to surrounding text and equals sign
        }}
      >
        <span className="border-b-2 border-slate-700 pb-0.5 px-1 min-w-[0.8em] text-center leading-none block">
          {num}
        </span>
        <span className="pt-0.5 px-1 min-w-[0.8em] text-center leading-none block">
          {den}
        </span>
      </span>
    );
    
    lastIndex = fractionRegex.lastIndex;
  }
  
  if (lastIndex < text.length) {
    parts.push(renderNonFractionText(text.substring(lastIndex), lastIndex));
  }
  
  return <>{parts.length > 0 ? parts : text}</>;
};

// Helper for exporting fractions properly in HTML (used for word / PDF export content)
const formatFractionsHtml = (text: string): string => {
  if (!text) return '';
  const fractionRegex = /(\([^()]+\)|\d+|\?)\s*\/\s*(\([^()]+\)|\d+)/g;
  return text.replace(fractionRegex, (match, rawNum, rawDen) => {
    const num = cleanTerm(rawNum);
    const den = cleanTerm(rawDen);
    return `<table style="display: inline-table; border-collapse: collapse; vertical-align: middle; margin: 0 4px; font-weight: bold; text-align: center; line-height: 1; font-size: 0.95em;" cellpadding="0" cellspacing="0">` +
      `<tr><td style="border-bottom: 1.5px solid #000; padding: 1px 3px; text-align: center; line-height: 1;">${num}</td></tr>` +
      `<tr><td style="padding: 1px 3px; text-align: center; line-height: 1;">${den}</td></tr>` +
      `</table>`;
  });
};

// Word-specific helper for clean inline fractions using superscript/subscript (compatible with MS Word inline rendering)
const formatFractionsWord = (text: string): string => {
  if (!text) return '';
  const fractionRegex = /(\([^()]+\)|\d+|\?)\s*\/\s*(\([^()]+\)|\d+)/g;
  return text.replace(fractionRegex, (match, rawNum, rawDen) => {
    const num = cleanTerm(rawNum);
    const den = cleanTerm(rawDen);
    return `<span style="white-space: nowrap;"><sup>${num}</sup>/<sub>${den}</sub></span>`;
  });
};

// Word Export Helper (.docx compatible HTML)
const exportToWord = (title: string, htmlContent: string, filename: string) => {
  const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' 
        xmlns:w='urn:schemas-microsoft-com:office:word' 
        xmlns='http://www.w3.org/TR/REC-html40'>
        <head>
          <title>${title}</title>
          <style>
            body { 
              font-family: 'Sylfaen', 'Segoe UI', sans-serif; 
              line-height: 1.6; 
              padding: 20px; 
              color: #333333;
            }
            h1 { 
              color: #1e3a8a; 
              font-size: 22pt; 
              text-align: center; 
              margin-bottom: 5px;
            }
            h2 { 
              color: #0f172a; 
              font-size: 14pt; 
              border-bottom: 2px solid #e2e8f0; 
              padding-bottom: 4px; 
              margin-top: 25px;
            }
            .subtitle {
              text-align: center;
              font-style: italic;
              color: #64748b;
              font-size: 11pt;
              margin-bottom: 30px;
            }
            .header-info { 
              border: 1px solid #cbd5e1; 
              padding: 12px; 
              margin-bottom: 30px; 
              background-color: #f8fafc;
            }
            .question-card { 
              margin-bottom: 25px; 
              padding: 15px; 
              border-left: 4px solid #3b82f6; 
              background-color: #fafafa;
            }
            .question-text { 
              font-weight: bold; 
              font-size: 12pt;
              margin-bottom: 10px;
            }
            .option-list { 
              margin-left: 20px; 
              margin-bottom: 15px;
            }
            .option-item { 
              margin-bottom: 5px; 
              font-size: 11pt;
            }
            .rubric-box { 
              background-color: #f1f5f9; 
              border: 1px dashed #94a3b8; 
              padding: 15px; 
              margin-top: 15px; 
              border-radius: 8px;
            }
            .rubric-title { 
              font-weight: bold; 
              color: #1e293b; 
              font-size: 11pt; 
              margin-bottom: 8px;
            }
            .rubric-item { 
              font-size: 10pt; 
              margin-bottom: 4px; 
              display: block; 
            }
            .badge-m { color: #1d4ed8; font-weight: bold; }
            .badge-a { color: #047857; font-weight: bold; }
            .badge-b { color: #7c3aed; font-weight: bold; }
            .page-break { 
              page-break-before: always; 
            }
          </style>
        </head>
        <body>`;
  const footer = "</body></html>";
  const fullHtml = header + htmlContent + footer;
  const blob = new Blob(['\ufeff' + fullHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};

// Beautiful PDF print wrapper
const printToPdf = (title: string, htmlContent: string) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('გთხოვთ ჩართოთ Pop-up ფანჯრები ბრაუზერში, რათა შეძლოთ ტესტის გენერირება!');
    return;
  }
  
  printWindow.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;800&display=swap');
          body { 
            font-family: 'Sylfaen', 'Inter', sans-serif; 
            line-height: 1.6; 
            padding: 40px; 
            color: #1e293b;
            max-width: 800px;
            margin: 0 auto;
          }
          h1 { 
            font-size: 24px; 
            font-weight: 800; 
            text-align: center; 
            color: #0f172a; 
            margin-bottom: 8px;
          }
          .subtitle { 
            text-align: center; 
            font-size: 14px; 
            color: #64748b; 
            margin-bottom: 40px;
          }
          .header-info { 
            display: flex; 
            justify-content: space-between; 
            border-bottom: 2px solid #cbd5e1; 
            padding-bottom: 15px; 
            margin-bottom: 40px; 
            font-size: 14px;
            color: #334155;
          }
          .question-card { 
            margin-bottom: 35px; 
            padding-bottom: 20px; 
            border-bottom: 1px solid #f1f5f9;
          }
          .question-text { 
            font-size: 16px; 
            font-weight: 600; 
            margin-bottom: 15px; 
            color: #0f172a;
          }
          .option-grid { 
            display: grid; 
            grid-template-columns: 1fr 1fr; 
            gap: 12px; 
            margin-left: 10px;
          }
          .option-item { 
            padding: 10px 15px; 
            border: 1px solid #e2e8f0; 
            border-radius: 8px; 
            font-size: 14px;
            background-color: #f8fafc;
          }
          .option-item.correct {
            border-color: #10b981;
            background-color: #ecfdf5;
            font-weight: bold;
          }
          .open-answer-line {
            height: 100px;
            border: 1px solid #e2e8f0;
            border-radius: 8px;
            margin-top: 15px;
            background-color: #fdfdfd;
          }
          .rubric-box { 
            background-color: #f8fafc; 
            border: 1px dashed #cbd5e1; 
            border-radius: 12px; 
            padding: 20px; 
            margin-top: 20px; 
          }
          .rubric-title { 
            font-weight: 800; 
            font-size: 14px; 
            color: #1e293b; 
            margin-bottom: 10px; 
            border-bottom: 1px solid #e2e8f0; 
            padding-bottom: 5px;
          }
          .rubric-item { 
            font-size: 13px; 
            margin-bottom: 6px; 
            color: #475569;
          }
          .badge-m { color: #1d4ed8; font-weight: bold; }
          .badge-a { color: #047857; font-weight: bold; }
          .badge-b { color: #7c3aed; font-weight: bold; }
          .solution-box {
            background-color: #f0fdf4;
            border: 1px solid #bbf7d0;
            padding: 12px 15px;
            border-radius: 8px;
            font-size: 13px;
            margin-top: 10px;
            color: #166534;
          }
          .page-break { 
            page-break-before: always; 
            margin-top: 40px;
          }
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        ${htmlContent}
        <script>
          window.onload = function() {
            setTimeout(function() {
              window.print();
            }, 500);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

// Interface structures
interface Topic {
  id: string;
  name: string;
  emoji: string;
}

interface MCQQuestion {
  id: number;
  topicId: string;
  topicName: string;
  text: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface OpenQuestion {
  id: number;
  topicId: string;
  topicName: string;
  text: string;
  maxScore: number;
  rubric: {
    m: { desc: string; score: number };
    a: { desc: string; score: number };
    b: { desc: string; score: number };
  };
  steps: string[];
}

// Fixed Topics
const ALL_TOPICS: Topic[] = [
  { id: 'write', name: 'წილადი - ნაწილების ჩაწერა', emoji: '🔵' },
  { id: 'subdivide', name: 'წილადი - სხვადასხვა დაყოფა', emoji: '🧮' },
  { id: 'equivalence', name: 'ტოლი წილადები (ეკვივალენტობა)', emoji: '⚖️' },
  { id: 'compare', name: 'წილადების შედარება', emoji: '⚖️' },
  { id: 'ofnumber', name: 'რიცხვის ნაწილის პოვნა (გამოთვლა)', emoji: '🔢' },
  { id: 'completetoone', name: 'შევსება 1 მთელამდე', emoji: '🍕' },
  { id: 'mixed', name: 'არაწესიერი წილადები და შერეული რიცხვები', emoji: '🌟' },
  { id: 'addsub', name: 'შეკრება-გამოკლება', emoji: '➕➖' },
  { id: 'multiply', name: 'გამრავლება', emoji: '✖️' },
  { id: 'division', name: 'გაყოფა', emoji: '➗' },
  { id: 'wordproblems', name: 'ტექსტური ამოცანები', emoji: '💬' }
];

interface TestGeneratorsProps {
  initialTab?: 'thematic' | 'summative';
  presetId?: string;
  initialTopics?: string[];
  initialThematicCount?: number;
  initialSummativeCount?: number;
  hideTabSwitcher?: boolean;
  heading?: string;
  description?: string;
  autoStart?: boolean;
  questionDisplayMode?: 'single' | 'all';
}

export const TestGenerators: React.FC<TestGeneratorsProps> = ({
  initialTab = 'thematic',
  presetId = 'default',
  initialTopics,
  initialThematicCount = 10,
  initialSummativeCount = 6,
  hideTabSwitcher = false,
  heading = '📝 წილადების ტესტების გენერატორი და სამუშაო სივრცე',
  description = 'შექმენი მორგებული ტესტები, გაიარე ონლაინ ან ჩამოტვირთე Word/PDF ფორმატებში',
  autoStart = false,
  questionDisplayMode = 'all',
}) => {
  const [activeTab, setActiveTab] = useState<'thematic' | 'summative'>(initialTab);

  // Thematic test configuration state
  const [selectedTopics, setSelectedTopics] = useState<string[]>(initialTopics || ['write', 'equivalence']);
  const [thematicCount, setThematicCount] = useState<number>(initialThematicCount);
  const [customThematicCount, setCustomThematicCount] = useState<string>(initialThematicCount.toString());
  
  // Summative test configuration state
  const [summativeCount, setSummativeCount] = useState<number>(initialSummativeCount);
  const [customSummativeCount, setCustomSummativeCount] = useState<string>(initialSummativeCount.toString());

  // Interactive Test State
  const [isTestStarted, setIsTestStarted] = useState<boolean>(false);
  const [activeQuestionsMCQ, setActiveQuestionsMCQ] = useState<MCQQuestion[]>([]);
  const [activeQuestionsOpen, setActiveQuestionsOpen] = useState<OpenQuestion[]>([]);
  
  // Student inputs during the test
  const [mcqAnswers, setMcqAnswers] = useState<Record<number, number>>({});
  const [openAnswers, setOpenAnswers] = useState<Record<number, string>>({});
  
  // Self-grading/Evaluation states for open questions
  const [openGrades, setOpenGrades] = useState<Record<number, { m: boolean; a: boolean; b: boolean }>>({});

  // Test completed overview state
  const [isTestSubmitted, setIsTestSubmitted] = useState<boolean>(false);
  const [mcqScore, setMcqScore] = useState<number>(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);

  useEffect(() => {
    setActiveTab(initialTab);
    setSelectedTopics(initialTopics || ['write', 'equivalence']);
    setThematicCount(initialThematicCount);
    setCustomThematicCount(initialThematicCount.toString());
    setSummativeCount(initialSummativeCount);
    setCustomSummativeCount(initialSummativeCount.toString());
    setIsTestStarted(false);
    setIsTestSubmitted(false);
    setCurrentQuestionIndex(0);
  }, [initialTab, presetId]);

  // Synchronize count from manual input
  useEffect(() => {
    const parsed = parseInt(customThematicCount, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 50) {
      setThematicCount(parsed);
    }
  }, [customThematicCount]);

  useEffect(() => {
    const parsed = parseInt(customSummativeCount, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 20) {
      setSummativeCount(parsed);
    }
  }, [customSummativeCount]);

  // Handle Multi-Select Topics
  const toggleTopic = (id: string) => {
    if (selectedTopics.includes(id)) {
      if (selectedTopics.length > 1) {
        setSelectedTopics(selectedTopics.filter(t => t !== id));
      }
    } else {
      setSelectedTopics([...selectedTopics, id]);
    }
  };

  // Safe sound effects generator using Web Audio API
  const playSound = (type: 'success' | 'complete' | 'click') => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const now = ctx.currentTime;
      
      if (type === 'success') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(523.25, now); // C5
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.35);
      } else if (type === 'complete') {
        const freqs = [523.25, 659.25, 783.99, 1046.50]; // Beautiful C major chord
        freqs.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
          gain.gain.setValueAtTime(0.12, now + i * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.6);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + i * 0.08);
          osc.stop(now + i * 0.08 + 0.7);
        });
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(300, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    } catch (e) {
      console.log("Audio contexts blocked or not supported yet.");
    }
  };

  // Generate dynamic MCQ questions
  const generateThematicQuestions = () => {
    playSound('success');
    const questions: MCQQuestion[] = [];
    let qId = 1;

    // We will loop and generate questions from chosen topics
    for (let i = 0; i < thematicCount; i++) {
      const topicId = selectedTopics[i % selectedTopics.length];
      const topicName = ALL_TOPICS.find(t => t.id === topicId)?.name || '';
      
      // Let's vary the questions using index/randomness
      const numMultiplier = 2 + (i % 3);
      const valA = 2 + (i % 4);
      const valB = 5 + (i % 4); // valA < valB always
      const valAProper = valA < valB ? valA : valB - 2;
      const valBProper = valB;

      let qText = '';
      let qOptions: string[] = [];
      let correctIdx = 0;
      let expl = '';

      switch (topicId) {
        case 'write':
          if (i % 4 === 0) {
            qText = `მართკუთხედი დაყოფილია ${valBProper} თანაბარ ნაწილად. გაფერადებულია ${valAProper} ნაწილი. რა ნაწილია გაფერადებული?`;
            qOptions = [
              `${valAProper}/${valBProper}`,
              `${valBProper - valAProper}/${valBProper}`,
              `${valBProper}/${valAProper}`,
              `1/${valBProper}`
            ];
            correctIdx = 0;
            expl = `სწორი პასუხია ${valAProper}/${valBProper}, რადგან მთელი დაყოფილია ${valBProper}-ად და აღებულია ${valAProper} ნაწილი.`;
          } else if (i % 4 === 1) {
            qText = `პიცა დაჭრეს ${valBProper} ტოლ ნაჭრად. მარიამმა შეჭამა ${valAProper} ნაჭერი. პიცის რა ნაწილი დარჩა შეუჭმელი?`;
            qOptions = [
              `${valAProper}/${valBProper}`,
              `${valBProper - valAProper}/${valBProper}`,
              `${valBProper}/${valAProper}`,
              `1/${valBProper}`
            ];
            correctIdx = 1; // total - colored
            expl = `მთლიანი პიცა არის ${valBProper}/${valBProper}. ${valAProper}-ის შეჭმის შემდეგ რჩება ${valBProper} - ${valAProper} = ${valBProper - valAProper} ნაჭერი, ანუ ${valBProper - valAProper}/${valBProper} ნაწილი.`;
          } else if (i % 4 === 2) {
            const wordFractions = [
              { word: "მეხუთედი", num: "1/5" },
              { word: "მეათედი", num: "1/10" },
              { word: "მეექვსედი", num: "1/6" },
              { word: "მეოთხედი", num: "1/4" },
              { word: "ნახევარი", num: "1/2" },
              { word: "მეოცედი", num: "1/20" }
            ];
            const sel = wordFractions[i % wordFractions.length];
            qText = `ჩაწერეთ წილადის სახით: ${sel.word}.`;
            const otherNums = wordFractions.filter(x => x.num !== sel.num).map(x => x.num).slice(0, 3);
            qOptions = [sel.num, ...otherNums];
            correctIdx = 0;
            expl = `სიტყვიერი დასახელება "${sel.word}" მათემატიკურად ჩაიწერება როგორც ${sel.num}.`;
          } else {
            if (i % 3 === 0) {
              qText = `საათის რა ნაწილია 15 წუთი?`;
              qOptions = [`1/4`, `1/2`, `1/3`, `3/4`];
              correctIdx = 0;
              expl = `საათში არის 60 წუთი. 15 წუთი საათის 15/60 = 1/4 ნაწილია.`;
            } else if (i % 3 === 1) {
              qText = `ლარის რა ნაწილია 20 თეთრი?`;
              qOptions = [`1/10`, `1/5`, `1/2`, `1/4`];
              correctIdx = 1;
              expl = `ერთ ლარში არის 100 თეთრი. 20 თეთრი ლარის 20/100 = 1/5 ნაწილია.`;
            } else {
              qText = `დღე-ღამის რა ნაწილია 12 საათი?`;
              qOptions = [`1/3`, `1/4`, `1/2`, `3/4`];
              correctIdx = 2;
              expl = `დღე-ღამეში არის 24 საათი. 12 საათი დღე-ღამის 12/24 = 1/2 ნაწილია.`;
            }
          }
          break;

        case 'subdivide':
          qText = `მოცემულია წილადი ${valAProper}/${valBProper}. თუ ამ წილადის მრიცხველს და მნიშვნელს გავამრავლებთ ${numMultiplier}-ზე, რომელ ტოლ წილადს მივიღებთ?`;
          qOptions = [
            `${valAProper * numMultiplier}/${valBProper * numMultiplier}`,
            `${valAProper}/${valBProper * numMultiplier}`,
            `${valAProper * numMultiplier}/${valBProper}`,
            `${valAProper + numMultiplier}/${valBProper + numMultiplier}`
          ];
          correctIdx = 0;
          expl = `მრიცხველის და მნიშვნელის გამრავლებით ერთსა და იმავე რიცხვზე წილადის სიდიდე არ იცვლება. მივიღებთ: ${valAProper * numMultiplier}/${valBProper * numMultiplier}.`;
          break;

        case 'equivalence':
          qText = `შეავსე გამოტოვებული რიცხვი, რომ მიიღო ჭეშმარიტი ტოლობა: ${valAProper}/${valBProper} = ?/${valBProper * numMultiplier}`;
          qOptions = [
            `${valAProper}`,
            `${valAProper * numMultiplier}`,
            `${valBProper * numMultiplier}`,
            `${valAProper + numMultiplier}`
          ];
          correctIdx = 1;
          expl = `რადგან მნიშვნელი გაიზარდა ${numMultiplier}-ჯერ, ტოლობის შესანარჩუნებლად მრიცხველიც უნდა გავამრავლოთ ${numMultiplier}-ზე. ${valAProper} × ${numMultiplier} = ${valAProper * numMultiplier}.`;
          break;

        case 'compare':
          if (i % 2 === 0) {
            const smallerNum = valAProper;
            const largerNum = valAProper + 1 < valBProper ? valAProper + 1 : valBProper - 1;
            qText = `შეადარე წილადები: ${smallerNum}/${valBProper} და ${largerNum}/${valBProper}. რომელი წილადია მეტი?`;
            qOptions = [
              `${smallerNum}/${valBProper}`,
              `${largerNum}/${valBProper}`,
              `ორივე ტოლია`,
              `შეუძლებელია შედარება`
            ];
            correctIdx = 1;
            expl = `ტოლმნიშვნელიანი წილადებიდან მეტია ის, რომლის მრიცხველიც მეტია. ამიტომ ${largerNum}/${valBProper} > ${smallerNum}/${valBProper}.`;
          } else {
            const smallerDen = valBProper - 1;
            const largerDen = valBProper;
            qText = `შეადარე წილადები: ${valAProper}/${smallerDen} და ${valAProper}/${largerDen}. რომელი წილადია ნაკლები?`;
            qOptions = [
              `${valAProper}/${smallerDen}`,
              `${valAProper}/${largerDen}`,
              `ორივე ტოლია`,
              `შეუძლებელია შედარება`
            ];
            correctIdx = 1; // larger denominator is smaller fraction
            expl = `ტოლმრიცხველიანი წილადებიდან ნაკლებია ის, რომლის მნიშვნელიც მეტია (მთელი იყოფა უფრო მეტ ნაწილად). ამიტომ ${valAProper}/${largerDen} ნაკლებია.`;
          }
          break;

        case 'ofnumber':
          if (i % 3 === 0) {
            const num = 48 + (i * 2) - (i % 2) * 6;
            const baseNum = Math.floor(num / 6) * 6;
            qText = `გამოთვალე: ${baseNum}-ის 1/6 ნაწილი.`;
            const ans = baseNum / 6;
            qOptions = [
              `${ans}`,
              `${ans + 2}`,
              `${ans - 2}`,
              `${ans * 2}`
            ];
            correctIdx = 0;
            expl = `რიცხვის ნაწილის საპოვნელად, რიცხვი უნდა გავყოთ მნიშვნელზე და გავამრავლოთ მრიცხველზე: ${baseNum} : 6 × 1 = ${ans}.`;
          } else if (i % 3 === 1) {
            const baseNum = 100;
            const fractionText = i % 2 === 0 ? "3/5" : "2/5";
            const numVal = i % 2 === 0 ? 3 : 2;
            const ans = (baseNum / 5) * numVal;
            qText = `გამოთვალე: ${baseNum}-ის ${fractionText} ნაწილი.`;
            qOptions = [
              `${ans - 10}`,
              `${ans}`,
              `${ans + 10}`,
              `${ans / 2}`
            ];
            correctIdx = 1;
            expl = `რიცხვის ნაწილის საპოვნელად, რიცხვი უნდა გავყოთ მნიშვნელზე და გავამრავლოთ მრიცხველზე: ${baseNum} : 5 × ${numVal} = ${ans}.`;
          } else {
            const baseNum = 42;
            const fractionText = "5/7";
            const ans = (baseNum / 7) * 5;
            qText = `მონაკვეთის სიგრძეა ${baseNum} სმ. იპოვე ამ მონაკვეთის ${fractionText} ნაწილის სიგრძე.`;
            qOptions = [
              `${ans - 6}`,
              `${ans + 5}`,
              `${ans}`,
              `${ans / 3}`
            ];
            correctIdx = 2;
            expl = `მონაკვეთის სიგრძის ${fractionText} ნაწილის საპოვნელად: ${baseNum} : 7 × 5 = ${ans} სმ.`;
          }
          break;

        case 'completetoone':
          if (i % 3 === 0) {
            qText = `რამდენი აკლია მოცემულ წილადს 5/8 1 მთელამდე?`;
            qOptions = [
              `3/8`,
              `1/8`,
              `5/8`,
              `2/8`
            ];
            correctIdx = 0;
            expl = `1 მთელი არის 8/8. 1 მთელამდე წილადს აკლია: 8/8 - 5/8 = 3/8.`;
          } else if (i % 3 === 1) {
            qText = `რამდენი აკლია მოცემულ წილადს 19/20 1 მთელამდე?`;
            qOptions = [
              `1/10`,
              `1/20`,
              `3/20`,
              `19/20`
            ];
            correctIdx = 1;
            expl = `1 მთელი არის 20/20. 1 მთელამდე წილადს აკლია: 20/20 - 19/20 = 1/20.`;
          } else {
            qText = `რამდენი აკლია მოცემულ წილადს 4/11 1 მთელამდე?`;
            qOptions = [
              `5/11`,
              `3/11`,
              `7/11`,
              `1/11`
            ];
            correctIdx = 2;
            expl = `1 მთელი არის 11/11. 1 მთელამდე წილადს აკლია: 11/11 - 4/11 = 7/11.`;
          }
          break;

        case 'mixed':
          if (i % 3 === 0) {
            qText = `ჩაწერე არაწესიერი წილადი 11/4 შერეული რიცხვის სახით.`;
            qOptions = [
              `2 (3/4)`,
              `2 (1/4)`,
              `3 (1/4)`,
              `2 (2/4)`
            ];
            correctIdx = 0;
            expl = `11 გავყოთ 4-ზე: არასრული განაყოფია 2 (მთელი ნაწილი), ხოლო ნაშთი 3 (მრიცხველი). მნიშვნელი რჩება იგივე (4). მივიღებთ 2 (3/4).`;
          } else if (i % 3 === 1) {
            qText = `ჩაწერე არაწესიერი წილადი 7/3 შერეული რიცხვის სახით.`;
            qOptions = [
              `1 (2/3)`,
              `2 (1/3)`,
              `2 (2/3)`,
              `3 (1/3)`
            ];
            correctIdx = 1;
            expl = `7 გავყოთ 3-ზე: არასრული განაყოფია 2 (მთელი ნაწილი), ნაშთი 1 (მრიცხველი). მივიღებთ 2 (1/3).`;
          } else {
            qText = `ნახაზზე მოცემულია ორი წრე, თითოეული დაყოფილია 4 ტოლ ნაწილად. სულ გაფერადებულია 5 მეოთხედი ნაწილი (5/4). რომელი შერეული რიცხვი შეესაბამება ამ ნახაზს?`;
            qOptions = [
              `1 (1/4)`,
              `1 (3/4)`,
              `2 (1/4)`,
              `1 (2/4)`
            ];
            correctIdx = 0;
            expl = `5/4 ნაწილი ნიშნავს 1 მთელ წრეს და კიდევ 1/4 ნაწილს მეორე წრიდან, რაც შერეული რიცხვის სახით ჩაიწერება როგორც 1 (1/4).`;
          }
          break;

        case 'addsub':
          if (i % 2 === 0) {
            const sumNum = valAProper + 1;
            qText = `გამოთვალე: 1/${valBProper} + ${valAProper}/${valBProper}`;
            qOptions = [
              `${sumNum}/${valBProper}`,
              `${sumNum}/${valBProper * 2}`,
              `1/${valBProper + valAProper}`,
              `${valAProper}/${valBProper}`
            ];
            correctIdx = 0;
            expl = `ტოლმნიშვნელიანი წილადების შეკრებისას მრიცხველები იკრიბება, ხოლო მნიშვნელი უცვლელი რჩება: (1 + ${valAProper})/${valBProper} = ${sumNum}/${valBProper}.`;
          } else {
            qText = `იპოვე სხვაობა: ${valAProper}/${valBProper} - 1/${valBProper}`;
            qOptions = [
              `${valAProper - 1}/0`,
              `${valAProper - 1}/${valBProper}`,
              `${valAProper}/${valBProper}`,
              `${valAProper - 1}/${valBProper * 2}`
            ];
            correctIdx = 1;
            expl = `მნიშვნელები ერთნაირია, ამიტომ მრიცხველებს ვაკლებთ: (${valAProper} - 1)/${valBProper} = ${valAProper - 1}/${valBProper}.`;
          }
          break;

        case 'multiply':
          const factorX = 2;
          const factorY = 3;
          qText = `გამოთვალე ნამრავლი: 1/${factorY} × ${valAProper}/${valBProper}`;
          qOptions = [
            `${valAProper}/${factorY * valBProper}`,
            `${valAProper + 1}/${factorY + valBProper}`,
            `1/${factorY * valBProper}`,
            `${valAProper}/${factorY}`
          ];
          correctIdx = 0;
          expl = `წილადების გამრავლებისას მრიცხველი მრავლდება მრიცხველზე, ხოლო მნიშვნელი - მნიშვნელზე: (1 × ${valAProper}) / (${factorY} × ${valBProper}) = ${valAProper}/${factorY * valBProper}.`;
          break;

        case 'division':
          qText = `გაყავი წილადი მთელ რიცხვზე: ${valAProper}/${valBProper} : ${numMultiplier}`;
          qOptions = [
            `${valAProper * numMultiplier}/${valBProper}`,
            `${valAProper}/${valBProper * numMultiplier}`,
            `${valAProper + numMultiplier}/${valBProper}`,
            `${valAProper}/${valBProper}`
          ];
          correctIdx = 1;
          expl = `წილადის მთელ რიცხვზე გაყოფისას მრიცხველი რჩება იგივე, ხოლო მნიშვნელი მრავლდება ამ რიცხვზე: ${valAProper} / (${valBProper} × ${numMultiplier}) = ${valAProper}/${valBProper * numMultiplier}.`;
          break;

        case 'wordproblems':
          if (i % 4 === 0) {
            qText = `ავტობუსში 24 მგზავრია. გაჩერებაზე მგზავრების 1/4 ნაწილი ჩავიდა და არავინ ამოსულა. რამდენი მგზავრი დარჩა ავტობუსში?`;
            qOptions = [
              `18`,
              `6`,
              `20`,
              `16`
            ];
            correctIdx = 0;
            expl = `ჩავიდა 24-ის 1/4 ნაწილი: 24 : 4 × 1 = 6 მგზავრი. ავტობუსში დარჩებოდა 24 - 6 = 18 მგზავრი.`;
          } else if (i % 4 === 1) {
            qText = `დათომ გაიარა 30 კმ, რაც მთელი გზის 1/3 ნაწილია. რამდენი კილომეტრია მთლიანი გზა?`;
            qOptions = [
              `60 კმ`,
              `90 კმ`,
              `45 კმ`,
              `100 კმ`
            ];
            correctIdx = 1;
            expl = `თუ მთელი გზის 1/3 ნაწილი 30 კმ-ია, მაშინ მთლიანი გზა იქნება 30 × 3 = 90 კმ.`;
          } else if (i % 4 === 2) {
            qText = `ტურისტებმა გაიარეს 9 კმ, რაც მთელი გზის 1/5 ნაწილია. რამდენი კილომეტრი დარჩათ მათ გასავლელი?`;
            qOptions = [
              `45 კმ`,
              `30 კმ`,
              `36 კმ`,
              `40 კმ`
            ];
            correctIdx = 2;
            expl = `მთლიანი გზაა 9 × 5 = 45 კმ. დარჩენილი გასავლელი გზა: 45 - 9 = 36 კმ.`;
          } else {
            qText = `კლასში სულ 24 მოსწავლეა. მოსწავლეთა 1/2 ნაწილს მეგრული ხაჭაპური ურჩევნია, 1/4 ნაწილს - იმერული, ხოლო დანარჩენს - აჭარული. რამდენი მოსწავლის საყვარელი კერძია აჭარული ხაჭაპური?`;
            qOptions = [
              `12`,
              `8`,
              `6`,
              `4`
            ];
            correctIdx = 2;
            expl = `მეგრული უყვარს: 24 : 2 = 12 ბავშვს. იმერული: 24 : 4 = 6 ბავშვს. აჭარული უყვარს დარჩენილებს: 24 - 12 - 6 = 6 ბავშვს.`;
          }
          break;

        default:
          qText = `რას უდრის 1/${valBProper}-ისა და 2/${valBProper}-ის ჯამი?`;
          qOptions = [`3/${valBProper}`, `2/${valBProper}`, `1/${valBProper}`, `3/${valBProper * 2}`];
          correctIdx = 0;
          expl = `მრიცხველები იკრიბება: 1 + 2 = 3. მნიშვნელი იგივე რჩება.`;
      }

      questions.push({
        id: qId++,
        topicId,
        topicName,
        text: qText,
        options: qOptions,
        correctIndex: correctIdx,
        explanation: expl
      });
    }

    setActiveQuestionsMCQ(questions);
    setActiveQuestionsOpen([]);
    setMcqAnswers({});
    setOpenAnswers({});
    setIsTestStarted(true);
    setIsTestSubmitted(false);
    setCurrentQuestionIndex(0);
  };

  // Generate dynamic Open-ended questions (Summative Test)
  const generateSummativeQuestions = () => {
    playSound('success');
    const questions: OpenQuestion[] = [];
    let qId = 1;

    // We will generate different types of structured questions based on our templates
    for (let i = 0; i < summativeCount; i++) {
      const typeIdx = i % 12; // 12 main high-quality open-ended templates
      let qText = '';
      let topicName = '';
      let maxScore = 3;
      let rubric = {
        m: { desc: '', score: 1 },
        a: { desc: '', score: 1 },
        b: { desc: '', score: 1 }
      };
      let steps: string[] = [];

      const mult = 2 + (i % 2);
      const originalTotal = 12 + (i * 4);
      const firstPart = 4 + (i * 2);
      const secondPart = 3 + (i * 2);
      const remaining = originalTotal - firstPart - secondPart;

      switch (typeIdx) {
        case 0:
          topicName = 'წილადის ცნება და მოდელირება';
          qText = `სკოლის ეზო დაყოფილია ${originalTotal} თანაბარ კვადრატულ სეგმენტად. აქედან ${firstPart} სეგმენტზე დარგულია მწვანე ბალახი, ხოლო ${secondPart} სეგმენტზე - ყვავილები, დანარჩენზე კი დაგებულია ფილები. ეზოს რა ნაწილია დაფარული ფილებით? პასუხი ჩაწერეთ შეუკვეცელი და მაქსიმალურად შეკვეცილი წილადების სახით.`;
          
          rubric = {
            m: { 
              desc: 'ფილებით დაფარული კვადრატების რაოდენობის პოვნის მეთოდი (საერთო რაოდენობას გამოკლებული ბალახი და ყვავილები) ან შესაბამისი წილადების გამოკლება მთელიდან.', 
              score: 1 
            },
            a: { 
              desc: `ზუსტი გამოთვლა: ფილების რაოდენობა = ${originalTotal} - ${firstPart} - ${secondPart} = ${remaining} სეგმენტი. შეუკვეცელი წილადი: ${remaining}/${originalTotal}. შეკვეცილი სახე.`, 
              score: 1 
            },
            b: { 
              desc: `საბოლოო პასუხის სწორად მითითება შესაბამისი მათემატიკური ერთეულით (მაგ. „ფილებით დაფარულია ეზოს ... ნაწილი“).`, 
              score: 1 
            }
          };
          steps = [
            `გამოვთვალოთ ფილებით დაფარული კვადრატების რაოდენობა: ${originalTotal} - (${firstPart} + ${secondPart}) = ${remaining} კვადრატი.`,
            `შევადგინოთ შესაბამისი შეუკვეცელი წილადი: ${remaining}/${originalTotal}.`,
            `შევკვეცოთ წილადი მაქსიმალურად (მაგ. თუ იყოფა საერთო გამყოფზე).`
          ];
          break;

        case 1:
          topicName = 'ტოლი წილადები და შეკვეცა';
          const t1_val = 18 + (i * 6);
          const c1_val = 12 + (i * 4);
          const t2_val = 9 + (i * 3);
          const c2_val = 6 + (i * 2);
          // Always equal here
          qText = `ანა და ლადო საინტერესო წიგნებს კითხულობენ. ანამ წაიკითხა თავისი წიგნის ${c1_val}/${t1_val} ნაწილი, ხოლო ლადომ - თავისი წიგნის ${c2_val}/${t2_val} ნაწილი. ანამ განაცხადა, რომ მათ წიგნების თანაბარი ნაწილები აქვთ წაკითხული. მართალია თუ არა ანა? დაასაბუთეთ წილადების შეკვეცის ან გაერთმნიშვნელიანების გზით.`;
          
          rubric = {
            m: { 
              desc: 'წილადების შედარებისთვის შეკვეცის ან საერთო მნიშვნელით გაერთმნიშვნელიანების მეთოდის გამოყენება.', 
              score: 1 
            },
            a: { 
              desc: `ზუსტი არითმეტიკული შეკვეცა: ${c1_val}/${t1_val} იკვეცება 6-ზე და მიიღება 2/3. ${c2_val}/${t2_val} იკვეცება 3-ზე და მიიღება 2/3.`, 
              score: 1 
            },
            b: { 
              desc: 'სწორი დასკვნის ჩაწერა: „ანა მართალია, რადგან ორივე წილადი ტოლია და უდრის 2/3-ს“.', 
              score: 1 
            }
          };
          steps = [
            `შევკვეცოთ ანას წაკითხული ნაწილის გამომსახველი წილადი: ${c1_val}/${t1_val} = (12 : 6) / (18 : 6) = 2/3.`,
            `შევკვეცოთ ლადოს წაკითხული ნაწილის გამომსახველი წილადი: ${c2_val}/${t2_val} = (6 : 3) / (9 : 3) = 2/3.`,
            `რადგან ორივე წილადი გაუთანაბრდა 2/3-ს, ანას ნათქვამი სიმართლეა.`
          ];
          break;

        case 2:
          topicName = 'წილადების შედარება და დალაგება';
          qText = `სამმა მეგობარმა მათემატიკის ოლიმპიადის დავალებები შეასრულა. პირველმა დავალებების 2/5 ნაწილი გააკეთა, მეორემ - 3/10 ნაწილი, ხოლო მესამემ - 1/2 ნაწილი. დაალაგეთ მოსწავლეები მათი შესრულებული სამუშაოს მიხედვით კლებადობით. ჩაწერეთ მსჯელობის ეტაპები.`;
          
          rubric = {
            m: { 
              desc: 'სხვადასხვამნიშვნელიანი წილადების საერთო მნიშვნელზე მიყვანის სტრატეგია შედარებისთვის (საერთო მნიშვნელი 10).', 
              score: 1 
            },
            a: { 
              desc: 'ზუსტი გამოთვლა: 2/5 = 4/10, 1/2 = 5/10. წილადებია: 5/10, 4/10 და 3/10.', 
              score: 1 
            },
            b: { 
              desc: 'მოსწავლეების სწორად დალაგება კლებადობის მიხედვით: „მესამე (1/2), პირველი (2/5), მეორე (3/10)“.', 
              score: 1 
            }
          };
          steps = [
            `მივიყვანოთ წილადები საერთო მნიშვნელთან (10): 2/5 = (2×2)/(5×2) = 4/10.`,
            `მესამე მოსწავლის წილადი: 1/2 = (1×5)/(2×5) = 5/10.`,
            `შევადაროთ მრიცხველები: 5/10 > 4/10 > 3/10. შესაბამისად კლებადობაა: მესამე, პირველი, მეორე.`
          ];
          break;

        case 3:
          topicName = 'შეკრება-გამოკლება';
          qText = `ხილის კალათაში არსებული ხილიდან 1/3 ნაწილი ვაშლია, 2/9 ნაწილი - მსხალი, ხოლო დარჩენილი ნაწილი - ატამი. კალათის რა ნაწილია ატამი? დაწერეთ სრული ამოხსნის გზა.`;
          
          rubric = {
            m: { 
              desc: 'ვაშლისა და მსხლის წილადების შეკრება საერთო მნიშვნელის მოძიებით, და ჯამის მთელიდან (1) გამოკლება.', 
              score: 1 
            },
            a: { 
              desc: 'ზუსტი გამოთვლა: 1/3 + 2/9 = 3/9 + 2/9 = 5/9 ნაწილი. ატმის წილადი: 1 - 5/9 = 4/9 ნაწილი.', 
              score: 1 
            },
            b: { 
              desc: 'საბოლოო პასუხის მითითება შესაბამისი ერთეულით: „ატამი შეადგენს კალათის 4/9 ნაწილს“.', 
              score: 1 
            }
          };
          steps = [
            `ვიპოვოთ ვაშლისა და მსხლის საერთო წილი: 1/3 + 2/9 = 3/9 + 2/9 = 5/9.`,
            `მთლიანი კალათა აღვნიშნოთ როგორც 1 (ანუ 9/9).`,
            `გამოვაკლოთ ჯამი მთელს: 9/9 - 5/9 = 4/9 ნაწილი.`
          ];
          break;

        case 4:
          topicName = 'გამრავლება და მთელის ნაწილი';
          const tot_kg = 40 + (i * 10);
          const share_num = 3;
          const share_den = 8;
          const used_val = (tot_kg * share_num) / share_den;
          const left_val = tot_kg - used_val;

          qText = `საკონდიტრომ ${tot_kg} კილოგრამი შოკოლადის კრემი დაამზადა. აქედან ${share_num}/${share_den} ნაწილი გამოიყენეს სხვადასხვა ტორტების მოსართავად. რამდენი კილოგრამი კრემი დარჩათ გამოუყენებელი?`;
          
          rubric = {
            m: { 
              desc: `გამოყენებული კრემის რაოდენობის გამრავლებით პოვნა (${tot_kg} × ${share_num}/${share_den}) ან დარჩენილი წილადის გამოთვლა (1 - ${share_num}/${share_den}).`, 
              score: 1 
            },
            a: { 
              desc: `ზუსტი გამოთვლა: გამოყენებული = (${tot_kg} : 8) × 3 = ${used_val} კგ. დარჩენილი = ${tot_kg} - ${used_val} = ${left_val} კგ.`, 
              score: 1 
            },
            b: { 
              desc: `საბოლოო პასუხის მითითება შესაბამისი ერთეულით: „გამოუყენებელი დარჩათ ${left_val} კილოგრამი კრემი“.`, 
              score: 1 
            }
          };
          steps = [
            `გამოვთვალოთ გამოყენებული კრემის წონა: ${tot_kg} × ${share_num}/${share_den} = (${tot_kg} / 8) × 3 = ${used_val} კგ.`,
            `გამოვაკლოთ გამოყენებული რაოდენობა მთლიანს: ${tot_kg} - ${used_val} = ${left_val} კგ.`,
            `პასუხი: გამოუყენებელი დარჩა ${left_val} კგ კრემი.`
          ];
          break;

        case 5:
          topicName = 'გაყოფა და განაწილება';
          const total_m = 6 + (i * 2);
          const slice_num = 2;
          const slice_den = 3;
          const pieces_count = (total_m * slice_den) / slice_num;
          qText = `მკერავმა ${total_m} მეტრი სიგრძის ლენტი ${slice_num}/${slice_den} მეტრის სიგრძის თანაბარ ნაჭრებად უნდა დაჭრას. სულ რამდენი ასეთი ნაჭრის მიღებას შეძლებს მკერავი?`;
          
          rubric = {
            m: { 
              desc: `მთლიანი სიგრძის გაყოფის ოპერაციის შერჩევა თითოეული ნაჭრის სიგრძეზე (${total_m} : ${slice_num}/${slice_den}).`, 
              score: 1 
            },
            a: { 
              desc: `ზუსტი არითმეტიკული გაყოფა: ${total_m} × ${slice_den}/${slice_num} = ${pieces_count} ნაჭერი.`, 
              score: 1 
            },
            b: { 
              desc: `სწორი პასუხის მითითება შესაბამისი მათემატიკური ერთეულით: „მკერავი მიიღებს ${pieces_count} ნაჭერს“.`, 
              score: 1 
            }
          };
          steps = [
            `ჩავწეროთ გაყოფის ოპერაცია: ${total_m} : (${slice_num}/${slice_den}).`,
            `წილადზე გაყოფის წესის თანახმად, გავამრავლოთ შებრუნებულ წილადზე: ${total_m} × ${slice_den}/${slice_num}.`,
            `გამოვთვალოთ საბოლოო შედეგი: (${total_m} × ${slice_den}) / ${slice_num} = ${pieces_count} ნაჭერი.`
          ];
          break;

        case 6:
          topicName = 'ტოლფასი წილადები და გამოტოვებული წევრები';
          qText = `შეავსე გამოტოვებული რიცხვები ტოლობებში, რათა მიიღო სწორი თანაფარდობები:\nა) 5/6 = (5 × 2) / (6 × ?) = 10/12;\nბ) 8/9 = (8 × 3) / (9 × ?) = 24/?;\nგ) 5/7 = (5 × ?) / (7 × 5) = 25/?.`;
          
          rubric = {
            m: { 
              desc: 'მრიცხველისა და მნიშვნელის ერთსა და იმავე რიცხვზე გამრავლების (წილადის ძირითადი თვისება) გაცნობიერება.', 
              score: 1 
            },
            a: { 
              desc: 'ა) გამოტოვებულია 2; ბ) გამოტოვებულია 3 და 27; გ) გამოტოვებულია 5 და 35.', 
              score: 1 
            },
            b: { 
              desc: 'ყველა გამოტოვებული რიცხვის სრული, ნაბიჯ-ნაბიჯ გამოთვლა და სწორი პასუხების მკაფიო გაფორმება.', 
              score: 1 
            }
          };
          steps = [
            `ა) რადგან მრიცხველი გამრავლდა 2-ზე, მნიშვნელიც უნდა გამრავლდეს 2-ზე: 6 × 2 = 12. გამოტოვებული რიცხვია 2.`,
            `ბ) რადგან მრიცხველი გამრავლდა 3-ზე, მნიშვნელიც უნდა გამრავლდეს 3-ზე: 9 × 3 = 27. გამოტოვებული რიცხვებია 3 და 27.`,
            `გ) მრიცხველი გახდა 25, რაც ნიშნავს, რომ ის გამრავლდა 25 : 5 = 5-ზე. მნიშვნელიც უნდა გამრავლდეს 5-ზე: 7 × 5 = 35. გამოტოვებული რიცხვებია 5 და 35.`
          ];
          break;

        case 7:
          topicName = 'წილადების შევსება 1 მთელამდე';
          qText = `იპოვე, თუ რამდენი აკლია მოცემულ წილადებს 1 მთელამდე. თითოეული შემთხვევისთვის ჩაწერეთ შესაბამისი გამოკლების მოქმედება:\nა) 2/7;\nბ) 5/8;\nგ) 4/11;\nდ) 19/20.`;
          
          rubric = {
            m: { 
              desc: '1 მთელის შესაბამისი მნიშვნელის მქონე წილადად წარმოდგენა (მაგ. 7/7, 8/8) და გამოკლების ჩაწერა.', 
              score: 1 
            },
            a: { 
              desc: 'ყველა ოთხივე შემთხვევის ზუსტი გამოთვლა: ა) 5/7; ბ) 3/8; გ) 7/11; დ) 1/20.', 
              score: 1 
            },
            b: { 
              desc: 'თითოეული პასუხის სწორი ჩაწერა სრული მსჯელობის ეტაპების ჩვენებით.', 
              score: 1 
            }
          };
          steps = [
            `ა) 1 - 2/7 = 7/7 - 2/7 = 5/7;`,
            `ბ) 1 - 5/8 = 8/8 - 5/8 = 3/8;`,
            `გ) 1 - 4/11 = 11/11 - 4/11 = 7/11;`,
            `დ) 1 - 19/20 = 20/20 - 19/20 = 1/20.`
          ];
          break;

        case 8:
          topicName = 'მონაკვეთის ნაწილი და მთლიანი სიგრძე';
          qText = `ამოხსენით ორნაწილიანი ამოცანა:\nა) მონაკვეთის სიგრძეა 42 სმ. იპოვე ამ მონაკვეთის მეშვიდედი (1/7 ნაწილი) და 5/7 ნაწილის სიგრძე.\nბ) იპოვე მთლიანი მონაკვეთის სიგრძე, თუ ცნობილია, რომ მისი 1/8 ნაწილი 6 სმ-ია.`;
          
          rubric = {
            m: { 
              desc: 'მთელის ნაწილის პოვნისთვის მნიშვნელზე გაყოფისა და მრიცხველზე გამრავლების ოპერაციის გამოყენება; ნაწილის მიხედვით მთელის საპოვნელად შესაბამისი გამრავლების გამოყენება.', 
              score: 1 
            },
            a: { 
              desc: 'ა) მეშვიდედი = 6 სმ, 5/7 = 30 სმ. ბ) მთლიანი სიგრძე = 48 სმ.', 
              score: 1 
            },
            b: { 
              desc: 'ზომის ერთეულების (სმ) სწორად დაწერა ორივე პუნქტში და სრული ამოხსნის მიმდინარეობის მითითება.', 
              score: 1 
            }
          };
          steps = [
            `ა) 42 სმ-ის მეშვიდედი (1/7): 42 : 7 = 6 სმ. 5/7 ნაწილი იქნება: 6 სმ × 5 = 30 სმ.`,
            `ბ) თუ მონაკვეთის 1/8 ნაწილი არის 6 სმ, მაშინ მთლიანი მონაკვეთის სიგრძე იქნება: 6 სმ × 8 = 48 სმ.`
          ];
          break;

        case 9:
          topicName = 'ტექსტური ამოცანები წილადების განაწილებაზე';
          qText = `სკოლის ეზოში მოსწავლეებმა ნაძვის ნერგები დარგეს. Vა კლასმა დარგო ნერგების 3/16 ნაწილი, Vბ კლასმა - 5/16 ნაწილი, ხოლო დარჩენილი ნაწილი Vგ და Vდ კლასებმა თანაბრად გაინაწილეს. ნერგების რა ნაწილი დარგო Vგ კლასმა? ჩაწერეთ მსჯელობა და ეტაპები.`;
          
          rubric = {
            m: { 
              desc: 'პირველი ორი კლასის ნაწილების შეკრება, დარჩენილი ნაწილის პოვნა (1-დან გამოკლებით), და დარჩენილი ნაწილის 2-ზე გაყოფა.', 
              score: 1 
            },
            a: { 
              desc: 'Vა + Vბ = 8/16. დარჩენილი = 8/16. Vგ კლასი = 8/16 : 2 = 4/16 ნაწილი (ანუ შეკვეცილი სახით 1/4 ნაწილი).', 
              score: 1 
            },
            b: { 
              desc: 'ლოგიკური მსჯელობის მკაფიო გადმოცემა და პასუხის შეკვეცილი ფორმითაც მითითება.', 
              score: 1 
            }
          };
          steps = [
            `ვიპოვოთ Vა და Vბ კლასების მიერ ჯამში დარგული ნაწილები: 3/16 + 5/16 = 8/16 ნაწილი.`,
            `ვიპოვოთ დარჩენილი ნერგების წილი: 16/16 - 8/16 = 8/16 ნაწილი.`,
            `ვინაიდან Vგ-მ და Vდ-მ დარჩენილი ნაწილი თანაბრად გაიყვეს, თითოეულმა დარგო: 8/16 : 2 = 4/16 (ანუ შეკვეცილი სახით 1/4) ნაწილი.`,
            `პასუხი: Vგ კლასმა დარგო ნერგების 4/16 (ანუ 1/4) ნაწილი.`
          ];
          break;

        case 10:
          topicName = 'მთელის პოვნა მისი ნაწილის მიხედვით';
          const multiplier = 200 + (i * 50);
          const totalSalary = multiplier * 20;
          const rentPart = 2 * multiplier * 4; // 2/5 of total salary = 8/20 of total
          const foodPart = 1 * multiplier * 5; // 1/4 of total salary = 5/20 of total
          const savedAmount = totalSalary - rentPart - foodPart; // 7/20 of total
          qText = `გიორგიმ თავისი ყოველთვიური ხელფასის 2/5 ნაწილი გადაიხადა ბინის ქირაში, ხოლო 1/4 ნაწილი - კვებაში. დარჩენილი ${savedAmount} ლარი მან შემნახველ ანგარიშზე შეინახა. იპოვეთ გიორგის მთლიანი ყოველთვიური ხელფასი და დაწერეთ სრული მსჯელობა ეტაპობრივად.`;
          
          rubric = {
            m: { 
              desc: `მთლიანი ხელფასის წილადების გაერთმნიშვნელიანება (საერთო მნიშვნელად 20-ის შერჩევა), გაცემული თანხის წილის პოვნა, დარჩენილი ნაწილის გამოთვლა და შესაბამისი პროპორციით მთლიანი ხელფასის დადგენა.`, 
              score: 1 
            },
            a: { 
              desc: `ზუსტი გამოთვლა: 2/5 + 1/4 = 8/20 + 5/20 = 13/20 ნაწილი. დარჩენილია 1 - 13/20 = 7/20 ნაწილი. რადგან 7/20 ნაწილია ${savedAmount} ლარი, 1/20 ნაწილი იქნება ${savedAmount} : 7 = ${multiplier} ლარი, ხოლო მთლიანი ხელფასი: ${multiplier} × 20 = ${totalSalary} ლარი.`, 
              score: 1 
            },
            b: { 
              desc: `საბოლოო დასკვნის სწორად ჩამოყალიბება შესაბამისი დასახელებით (ლარი): „გიორგის ყოველთვიური ხელფასი არის ${totalSalary} ლარი“.`, 
              score: 1 
            }
          };
          steps = [
            `გავაერთმნიშვნელიანოთ წილადები (საერთო მნიშვნელი 20): 2/5 = 8/20 ნაწილი, 1/4 = 5/20 ნაწილი.`,
            `ვიპოვოთ გაცემული თანხის ჯამური წილი: 8/20 + 5/20 = 13/20 ნაწილი.`,
            `ვიპოვოთ შემონახული თანხის წილი: 1 - 13/20 = 7/20 ნაწილი.`,
            `თუ 7/20 ნაწილი არის ${savedAmount} ლარი, მაშინ 1/20 ნაწილი იქნება: ${savedAmount} : 7 = ${multiplier} ლარი.`,
            `ვიპოვოთ მთლიანი ხელფასი (20/20 ნაწილი): ${multiplier} × 20 = ${totalSalary} ლარი.`
          ];
          break;

        case 11:
          topicName = 'ნაწილის ნაწილის პოვნა (გამრავლება)';
          const land_total = 24 + (i * 8);
          const sowed_wheat = (land_total * 3) / 4;
          const fertilized_wheat = (sowed_wheat * 2) / 3;
          qText = `ფერმერმა თავისი ნაკვეთის 3/4 ნაწილზე ხორბალი დათესა. დათესილი ფართობის 2/3 ნაწილზე მან ეკოლოგიურად სუფთა სასუქი გამოიყენა. ნაკვეთის რა ნაწილზე აქვს ფერმერს გამოყენებული სასუქი? ჩაწერეთ მსჯელობის ეტაპები და საბოლოო პასუხი შეკვეცილი წილადის სახით.`;
          
          rubric = {
            m: { 
              desc: 'ნაწილის ნაწილის საპოვნელად წილადების გამრავლების ოპერაციის გამოყენება (3/4 × 2/3) ან შესაბამისი ნახაზის/სქემის აგება.', 
              score: 1 
            },
            a: { 
              desc: `ზუსტი გამოთვლა: 3/4 × 2/3 = (3×2)/(4×3) = 6/12 = 1/2.`, 
              score: 1 
            },
            b: { 
              desc: `პასუხის ჩაწერა მაქსიმალურად შეკვეცილი სახით (1/2 ნაწილი) და შესაბამისი პასუხის გაფორმება.`, 
              score: 1 
            }
          };
          steps = [
            `ჩავწეროთ ნაწილის ნაწილის საპოვნელი გამრავლების მოქმედება: 3/4 × 2/3.`,
            `გავამრავლოთ მრიცხველები მრიცხველზე და მნიშვნელები მნიშვნელზე: (3 × 2) / (4 × 3) = 6/12.`,
            `შევკვეცოთ მიღებული წილადი 6-ზე: 6/12 = 1/2.`,
            `პასუხი: ფერმერმა სასუქი გამოიყენა ნაკვეთის 1/2 ნაწილზე.`
          ];
          break;
      }

      questions.push({
        id: qId++,
        topicId: `summative-${typeIdx}`,
        topicName,
        text: qText,
        maxScore,
        rubric,
        steps
      });
    }

    setActiveQuestionsOpen(questions);
    setActiveQuestionsMCQ([]);
    setMcqAnswers({});
    setOpenAnswers({});
    
    // Reset grades
    const initialGrades: Record<number, { m: boolean; a: boolean; b: boolean }> = {};
    questions.forEach(q => {
      initialGrades[q.id] = { m: false, a: false, b: false };
    });
    setOpenGrades(initialGrades);

    setIsTestStarted(true);
    setIsTestSubmitted(false);
    setCurrentQuestionIndex(0);
  };

  // Book presets open as ready-to-use tests without showing the generic
  // generator configuration first.
  useEffect(() => {
    if (!autoStart) return;
    if (initialTab === 'thematic') {
      generateThematicQuestions();
    } else {
      generateSummativeQuestions();
    }
  }, [autoStart, initialTab, presetId]);

  // Submit Interactive Test
  const submitTest = () => {
    playSound('complete');
    setIsTestSubmitted(true);

    if (activeQuestionsMCQ.length > 0) {
      let correct = 0;
      activeQuestionsMCQ.forEach(q => {
        if (mcqAnswers[q.id] === q.correctIndex) {
          correct++;
        }
      });
      setMcqScore(correct);
    }
  };

  // Check interactive score
  const calculateOpenTotalScore = () => {
    let total = 0;
    Object.keys(openGrades).forEach(key => {
      const g = openGrades[Number(key)];
      if (g) {
        if (g.m) total += 1;
        if (g.a) total += 1;
        if (g.b) total += 1;
      }
    });
    return total;
  };

  // Export to Word (Student Version)
  const handleExportWordStudent = () => {
    playSound('click');
    let content = '';
    const isThematic = activeQuestionsMCQ.length > 0;

    if (isThematic) {
      content += `<h1>თემატური ტესტი მათემატიკაში: შეამოწმე შენი ცოდნა</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მოსწავლის ვერსია</div>`;
      content += `<div class="header-info">
                    <b>მოსწავლის სახელი, გვარი:</b> ___________________________<br/>
                    <b>თარიღი:</b> ___________________________ &nbsp;&nbsp;&nbsp;&nbsp; <b>კლასი:</b> _________<br/>
                  </div>`;
      
      activeQuestionsMCQ.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. ${formatFractionsWord(q.text)}</div>`;
        content += `<div class="option-list">`;
        q.options.forEach((opt, oIdx) => {
          const letter = ['ა', 'ბ', 'გ', 'დ'][oIdx];
          content += `<div class="option-item">${letter}) ${formatFractionsWord(opt)}</div>`;
        });
        content += `</div>`;
        content += `</div>`;
      });
    } else {
      content += `<h1>შემაჯამებელი ტესტი მათემატიკაში: წილადები</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მოსწავლის ვერსია</div>`;
      content += `<div class="header-info">
                    <b>მოსწავლის სახელი, გვარი:</b> ___________________________<br/>
                    <b>თარიღი:</b> ___________________________ &nbsp;&nbsp;&nbsp;&nbsp; <b>კლასი:</b> _________<br/>
                    <b>მაქსიმალური ქულა:</b> ${activeQuestionsOpen.length * 3} ქულა
                  </div>`;
      
      activeQuestionsOpen.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. ${formatFractionsWord(q.text)}</div>`;
        content += `<div style="height: 120px; border: 1px solid #cbd5e1; margin-top: 15px; margin-bottom: 15px;"></div>`;
        content += `</div>`;
      });
    }

    exportToWord(isThematic ? "თემატური_ტესტი_მოსწავლის" : "შემაჯამებელი_ტესტი_მოსწავლის", content, `${isThematic ? 'Thematic_Test' : 'Summative_Test'}_Student.doc`);
  };

  // Export to Word (Teacher/Complete Version with rubrics)
  const handleExportWordTeacher = () => {
    playSound('click');
    let content = '';
    const isThematic = activeQuestionsMCQ.length > 0;

    if (isThematic) {
      content += `<h1>თემატური ტესტი მათემატიკაში: შეამოწმე შენი ცოდნა</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მასწავლებლის ვერსია (პასუხებით)</div>`;
      
      activeQuestionsMCQ.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. [თემა: ${q.topicName}] ${formatFractionsWord(q.text)}</div>`;
        content += `<div class="option-list">`;
        q.options.forEach((opt, oIdx) => {
          const letter = ['ა', 'ბ', 'გ', 'დ'][oIdx];
          const isCorrect = oIdx === q.correctIndex;
          content += `<div class="option-item" style="${isCorrect ? 'color: #16a34a; font-weight: bold; background-color: #f0fdf4; padding: 2px 5px;' : ''}">
            ${letter}) ${formatFractionsWord(opt)} ${isCorrect ? '✔ (სწორი პასუხი)' : ''}
          </div>`;
        });
        content += `</div>`;
        content += `<div class="rubric-box">
                      <div class="rubric-title">განმარტება და ამოხსნა:</div>
                      <p style="font-size: 10.5pt; color: #475569; margin: 0;">${formatFractionsWord(q.explanation)}</p>
                    </div>`;
        content += `</div>`;
      });
    } else {
      content += `<h1>შემაჯამებელი ტესტი მათემატიკაში: წილადები</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მასწავლებლის ვერსია (შეფასების სქემით)</div>`;
      
      activeQuestionsOpen.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. [თემა: ${q.topicName}] ${formatFractionsWord(q.text)} (მაქს. 3 ქულა)</div>`;
        
        content += `<div class="rubric-box">
                      <div class="rubric-title">ეროვნული სასწავლო გეგმის (ესგ) შეფასების სქემა:</div>
                      <span class="rubric-item"><b class="badge-m">M (Method):</b> ${formatFractionsWord(q.rubric.m.desc)} -> <b>1 ქულა</b></span>
                      <span class="rubric-item"><b class="badge-a">A (Accuracy):</b> ${formatFractionsWord(q.rubric.a.desc)} -> <b>1 ქულა</b></span>
                      <span class="rubric-item"><b class="badge-b">T (Task completion):</b> ${formatFractionsWord(q.rubric.b.desc)} -> <b>1 ქულა</b></span>
                    </div>`;

        content += `<div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px; margin-top: 10px; border-radius: 6px;">
                      <b style="color: #15803d; font-size: 10pt;">ეტაპობრივი ნაბიჯები და ამოხსნა:</b>
                      <ol style="font-size: 10pt; color: #166534; margin: 5px 0 0 20px; padding: 0;">`;
        q.steps.forEach(step => {
          content += `<li>${formatFractionsWord(step)}</li>`;
        });
        content += `  </ol>
                    </div>`;
        content += `</div>`;
      });
    }

    exportToWord(isThematic ? "თემატური_ტესტი_მასწავლებლის" : "შემაჯამებელი_ტესტი_მასწავლებლის", content, `${isThematic ? 'Thematic_Test' : 'Summative_Test'}_Teacher_Rubrics.doc`);
  };

  // Export to PDF (Student Version)
  const handleExportPdfStudent = () => {
    playSound('click');
    let content = '';
    const isThematic = activeQuestionsMCQ.length > 0;

    if (isThematic) {
      content += `<h1>თემატური ტესტი მათემატიკაში</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მოსწავლის ვერსია</div>`;
      content += `<div class="header-info">
                    <span><b>სახელი, გვარი:</b> ___________________________</span>
                    <span><b>თარიღი:</b> __________ &nbsp;&nbsp; <b>კლასი:</b> _____</span>
                  </div>`;
      
      activeQuestionsMCQ.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. ${formatFractionsHtml(q.text)}</div>`;
        content += `<div class="option-grid">`;
        q.options.forEach((opt, oIdx) => {
          const letter = ['ა', 'ბ', 'გ', 'დ'][oIdx];
          content += `<div class="option-item">${letter}) ${formatFractionsHtml(opt)}</div>`;
        });
        content += `</div>`;
        content += `</div>`;
      });
    } else {
      content += `<h1>შემაჯამებელი ტესტი მათემატიკაში: წილადები</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მოსწავლის ვერსია</div>`;
      content += `<div class="header-info">
                    <span><b>სახელი, გვარი:</b> ___________________________</span>
                    <span><b>თარიღი:</b> __________ &nbsp;&nbsp; <b>კლასი:</b> _____</span>
                    <span><b>ქულა:</b> ____ / ${activeQuestionsOpen.length * 3}</span>
                  </div>`;
      
      activeQuestionsOpen.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. ${formatFractionsHtml(q.text)}</div>`;
        content += `<div class="open-answer-line"></div>`;
        content += `</div>`;
      });
    }

    printToPdf(isThematic ? "თემატური ტესტი" : "შემაჯამებელი ტესტი", content);
  };

  // Export to PDF (Teacher Version with rubrics)
  const handleExportPdfTeacher = () => {
    playSound('click');
    let content = '';
    const isThematic = activeQuestionsMCQ.length > 0;

    if (isThematic) {
      content += `<h1>თემატური ტესტი მათემატიკაში</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მასწავლებლის ვერსია (პასუხებით)</div>`;
      
      activeQuestionsMCQ.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. [თემა: ${q.topicName}] ${formatFractionsHtml(q.text)}</div>`;
        content += `<div class="option-grid">`;
        q.options.forEach((opt, oIdx) => {
          const letter = ['ა', 'ბ', 'გ', 'დ'][oIdx];
          const isCorrect = oIdx === q.correctIndex;
          content += `<div class="option-item ${isCorrect ? 'correct' : ''}">
            ${letter}) ${formatFractionsHtml(opt)} ${isCorrect ? ' ✔' : ''}
          </div>`;
        });
        content += `</div>`;
        content += `<div class="rubric-box">
                      <div class="rubric-title">ამოხსნა და განმარტება:</div>
                      <p style="margin:0; font-size: 13px; color: #475569;">${formatFractionsHtml(q.explanation)}</p>
                    </div>`;
        content += `</div>`;
      });
    } else {
      content += `<h1>შემაჯამებელი ტესტი მათემატიკაში</h1>`;
      content += `<div class="subtitle">წილადების პორტალი • მასწავლებლის ვერსია (ესგ შეფასების სქემა)</div>`;
      
      activeQuestionsOpen.forEach(q => {
        content += `<div class="question-card">`;
        content += `<div class="question-text">${q.id}. [თემა: ${q.topicName}] ${formatFractionsHtml(q.text)} (3 ქულა)</div>`;
        
        content += `<div class="rubric-box">
                      <div class="rubric-title">ეროვნული სასწავლო გეგმის (ესგ) შეფასების სქემა:</div>
                      <div class="rubric-item"><span class="badge-m">M (Method):</span> ${formatFractionsHtml(q.rubric.m.desc)} -> <b>1 ქულა</b></div>
                      <div class="rubric-item"><span class="badge-a">A (Accuracy):</span> ${formatFractionsHtml(q.rubric.a.desc)} -> <b>1 ქულა</b></div>
                      <div class="rubric-item"><span class="badge-b">T (Task completion):</span> ${formatFractionsHtml(q.rubric.b.desc)} -> <b>1 ქულა</b></div>
                    </div>`;
        
        content += `<div class="solution-box">
                      <b>ეტაპობრივი ამოხსნის ნაბიჯები:</b>
                      <ol style="margin: 5px 0 0 15px; padding: 0;">`;
        q.steps.forEach(step => {
          content += `<li>${formatFractionsHtml(step)}</li>`;
        });
        content += `  </ol>
                    </div>`;
        content += `</div>`;
      });
    }

    printToPdf(isThematic ? "თემატური ტესტი - მასწავლებლის" : "შემაჯამებელი ტესტი - მასწავლებლის", content);
  };

  return (
    <div className="w-full bg-slate-50/50 rounded-[2.5rem] border border-slate-200/80 p-6 md:p-8 shadow-sm">
      
      {/* Tab Selectors */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-slate-200/60 pb-6 mb-8 select-none">
        <div className="text-center sm:text-left">
          <h2 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight leading-none bg-gradient-to-r from-indigo-900 to-indigo-950 bg-clip-text text-transparent">
            {heading}
          </h2>
          <p className="text-xs text-slate-500 font-bold mt-2">
            {description}
          </p>
        </div>

        {!hideTabSwitcher && <div className="flex bg-white border border-slate-200 p-1 rounded-2xl shadow-3xs">
          <button
            onClick={() => {
              setActiveTab('thematic');
              setIsTestStarted(false);
              playSound('click');
            }}
            className={`py-2 px-4 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'thematic'
                ? 'bg-indigo-600 text-white shadow-3xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Layers className="w-4 h-4" />
            🗂 თემატური ტესტი
          </button>
          <button
            onClick={() => {
              setActiveTab('summative');
              setIsTestStarted(false);
              playSound('click');
            }}
            className={`py-2 px-4 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'summative'
                ? 'bg-indigo-600 text-white shadow-3xs'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            📝 შემაჯამებელი ტესტი
          </button>
        </div>}
      </div>

      {/* Main Content Pane */}
      {!isTestStarted ? (
        <div className="flex flex-col gap-6 animate-fadeIn">
          {activeTab === 'thematic' ? (
            /* CONFIGURATION: THEMATIC TEST */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Topics multi-select */}
              <div className="lg:col-span-8 bg-white border border-slate-200/60 p-6 rounded-[2rem] shadow-3xs flex flex-col gap-4">
                <span className="text-xs font-black uppercase text-indigo-700 tracking-widest flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-indigo-600" />
                  აირჩიე სასურველი თემები ტესტისთვის (მინიმუმ 1):
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  {ALL_TOPICS.map((topic) => {
                    const isSelected = selectedTopics.includes(topic.id);
                    return (
                      <button
                        key={topic.id}
                        onClick={() => {
                          toggleTopic(topic.id);
                          playSound('click');
                        }}
                        className={`text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 cursor-pointer select-none ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/20 shadow-3xs'
                            : 'border-slate-100 hover:border-slate-250 bg-slate-50/50'
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-650'
                        }`}>
                          {topic.emoji}
                        </div>
                        <div className="flex-1">
                          <span className="text-xs font-black text-slate-800 block leading-tight">
                            {topic.name}
                          </span>
                        </div>
                        <div className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                          isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                        }`}>
                          {isSelected && '✔'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Count of questions and action buttons */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* Questions Count Card */}
                <div className="bg-white border border-slate-200/60 p-6 rounded-[2rem] shadow-3xs flex flex-col gap-4">
                  <span className="text-xs font-black uppercase text-indigo-700 tracking-widest flex items-center gap-1.5">
                    📊 კითხვების რაოდენობა ტესტში:
                  </span>
                  
                  <div className="flex flex-col gap-3">
                    <input
                      type="number"
                      min="1"
                      max="50"
                      value={customThematicCount}
                      onChange={(e) => setCustomThematicCount(e.target.value)}
                      className="w-full text-center font-mono font-black text-xl border-2 border-indigo-100 p-2.5 rounded-2xl outline-none focus:border-indigo-600 transition"
                    />
                    
                    <div className="grid grid-cols-4 gap-2">
                      {[5, 10, 15, 20].map((num) => (
                        <button
                          key={num}
                          onClick={() => {
                            setCustomThematicCount(num.toString());
                            playSound('click');
                          }}
                          className={`py-2 text-xs font-black rounded-xl border transition cursor-pointer ${
                            thematicCount === num
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Submit / Start Card */}
                <div className="bg-gradient-to-tr from-indigo-700 to-indigo-900 text-white p-6 rounded-[2rem] shadow-md flex flex-col gap-3 justify-center items-center text-center">
                  <span className="text-xs font-black tracking-wider uppercase opacity-85">მზად ხარ დასაწყებად?</span>
                  <p className="text-[11px] text-indigo-200 font-bold max-w-xs leading-normal">
                    ტესტი შეიცავს მხოლოდ არჩევითპასუხიან (ტესტურ) დავალებებს 4 ვარიანტით
                  </p>
                  
                  <button
                    onClick={generateThematicQuestions}
                    className="w-full mt-2 py-3 bg-white text-indigo-900 font-black text-xs rounded-2xl cursor-pointer hover:bg-indigo-50 transition active:scale-95 shadow-lg flex items-center justify-center gap-2"
                  >
                    დაიწყე ტესტირება <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </div>
            </div>
          ) : (
            /* CONFIGURATION: SUMMATIVE TEST */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fadeIn">
              
              {/* Left Column: Description & Guidelines */}
              <div className="lg:col-span-8 bg-white border border-slate-200/60 p-6 rounded-[2rem] shadow-3xs flex flex-col gap-5">
                <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                  <div className="w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center text-xl text-white">
                    📝
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-800">შემაჯამებელი წერითი ტესტი (ღია დავალებები)</h3>
                    <p className="text-[11px] text-slate-500 font-bold">ეროვნული სასწავლო გეგმის (ესგ) შეფასების კრიტერიუმებით</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl">
                    <span className="text-[11px] font-black text-slate-700 block uppercase tracking-wider mb-1.5">🎯 ტესტის სტრუქტურა</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                      ტესტი ავტომატურად მოიცავს ყველა ძირითად თემას მენიუდან. არ შეიცავს ტესტურ (არჩევითპასუხიან) კითხვებს. შედგება კომპლექსური, ღია და ტექსტური ამოცანებისგან.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-50 border border-slate-150 rounded-2xl">
                    <span className="text-[11px] font-black text-slate-700 block uppercase tracking-wider mb-1.5">⚖️ შეფასების სქემა</span>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">
                      თითოეულ ამოცანას ახლავს შეფასების სქემა ეროვნული სასწავლო გეგმის კოდებით: 
                      <b className="text-blue-700"> M (Method)</b>, 
                      <b className="text-emerald-700"> A (Accuracy)</b>, 
                      <b className="text-purple-700"> T (Task completion)</b>.
                    </p>
                  </div>
                </div>

                {/* ESG Codes Preview Legend */}
                <div className="bg-indigo-50/30 border border-indigo-100/80 p-4.5 rounded-2xl flex flex-col gap-2.5">
                  <span className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">ესგ-ს შეფასების კოდები:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="text-[11px] font-semibold text-slate-650">
                      <b className="text-blue-700 font-extrabold">M (Method):</b> ქულა სწორი მეთოდის, მოქმედების ან სტრატეგიის შერჩევისთვის.
                    </div>
                    <div className="text-[11px] font-semibold text-slate-650">
                      <b className="text-emerald-700 font-extrabold">A (Accuracy):</b> ქულა ზუსტი შუალედური ან საბოლოო გამოთვლისთვის.
                    </div>
                    <div className="text-[11px] font-semibold text-slate-650">
                      <b className="text-purple-700 font-extrabold">T (Task completion):</b> ქულა დავალების სრულად შესრულებისა და საბოლოო პასუხის მკაფიოდ წარმოდგენისთვის.
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Configuration & Actions */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                
                {/* Questions Count Card */}
                <div className="bg-white border border-slate-200/60 p-6 rounded-[2rem] shadow-3xs flex flex-col gap-4">
                  <span className="text-xs font-black uppercase text-indigo-700 tracking-widest flex items-center gap-1.5">
                    📊 საკითხების რაოდენობა:
                  </span>
                  
                  <div className="flex flex-col gap-3">
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={customSummativeCount}
                      onChange={(e) => setCustomSummativeCount(e.target.value)}
                      className="w-full text-center font-mono font-black text-xl border-2 border-indigo-100 p-2.5 rounded-2xl outline-none focus:border-indigo-600 transition"
                    />
                    
                    <div className="grid grid-cols-4 gap-2">
                      {[3, 6, 8, 10].map((num) => (
                        <button
                          key={num}
                          onClick={() => {
                            setCustomSummativeCount(num.toString());
                            playSound('click');
                          }}
                          className={`py-2 text-xs font-black rounded-xl border transition cursor-pointer ${
                            summativeCount === num
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {num}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Card */}
                <div className="bg-gradient-to-tr from-indigo-700 to-indigo-900 text-white p-6 rounded-[2rem] shadow-md flex flex-col gap-3 justify-center items-center text-center">
                  <span className="text-xs font-black tracking-wider uppercase opacity-85">შექმენი ტესტი</span>
                  <p className="text-[11px] text-indigo-200 font-bold max-w-xs leading-normal">
                    ტესტს თან მოყვება დეტალური შეფასების კრიტერიუმები და ნაბიჯ-ნაბიჯ ამოხსნები
                  </p>
                  
                  <button
                    onClick={generateSummativeQuestions}
                    className="w-full mt-2 py-3 bg-white text-indigo-900 font-black text-xs rounded-2xl cursor-pointer hover:bg-indigo-50 transition active:scale-95 shadow-lg flex items-center justify-center gap-2"
                  >
                    გენერირება და დაწყება <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

              </div>

            </div>
          )}
        </div>
      ) : (
        /* ACTIVE INTERACTIVE TEST PREVIEW WITH OPTION TO PRINT AND EXPORT */
        <div className="flex flex-col gap-8 animate-fadeIn">
          
          {/* Top Info Toolbar & Downloads */}
          <div className="bg-white border border-slate-200/60 p-5 md:p-6 rounded-[2rem] shadow-3xs flex flex-col md:flex-row justify-between items-center gap-5">
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  setIsTestStarted(false);
                  setIsTestSubmitted(false);
                  playSound('click');
                }}
                className="py-1.5 px-3 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-600 text-[10px] font-black cursor-pointer transition select-none"
              >
                ◀ უკან დაბრუნება
              </button>
              <div>
                <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black px-2.5 py-1 rounded-md block w-max uppercase tracking-wider mb-1">
                  {activeQuestionsMCQ.length > 0 ? 'თემატური ტესტი' : 'შემაჯამებელი წერა'}
                </span>
                <span className="text-xs font-black text-slate-800 block">
                  დავალებების რაოდენობა: {activeQuestionsMCQ.length > 0 ? activeQuestionsMCQ.length : activeQuestionsOpen.length} საკითხი
                </span>
              </div>
            </div>

            {/* Print and Export Actions */}
            <div className="flex flex-wrap gap-2 justify-center select-none">
              
              {/* Student Exports */}
              <div className="flex flex-col gap-1.5 p-2 bg-slate-50 border border-slate-150 rounded-xl items-center">
                <span className="text-[9px] font-black text-slate-500 uppercase tracking-wider">მოსწავლის ვერსია</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleExportPdfStudent}
                    className="py-1.5 px-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-black rounded-lg border border-indigo-100 cursor-pointer flex items-center gap-1 transition"
                  >
                    <Printer className="w-3 h-3" /> PDF
                  </button>
                  <button
                    onClick={handleExportWordStudent}
                    className="py-1.5 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-black rounded-lg border border-blue-100 cursor-pointer flex items-center gap-1 transition"
                  >
                    <Download className="w-3 h-3" /> WORD
                  </button>
                </div>
              </div>

              {/* Teacher/Complete Exports */}
              <div className="flex flex-col gap-1.5 p-2 bg-emerald-50/20 border border-emerald-100/50 rounded-xl items-center">
                <span className="text-[9px] font-black text-emerald-800 uppercase tracking-wider">მასწავლებლის (რუბრიკებით)</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={handleExportPdfTeacher}
                    className="py-1.5 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-100 cursor-pointer flex items-center gap-1 transition"
                  >
                    <Printer className="w-3 h-3" /> PDF
                  </button>
                  <button
                    onClick={handleExportWordTeacher}
                    className="py-1.5 px-3 bg-green-50 hover:bg-green-100 text-green-700 text-[10px] font-black rounded-lg border border-green-100 cursor-pointer flex items-center gap-1 transition"
                  >
                    <Download className="w-3 h-3" /> WORD
                  </button>
                </div>
              </div>

            </div>
          </div>

          {/* THE QUESTIONS CONTAINER */}
          <div className="flex flex-col gap-5">
            {activeQuestionsMCQ.length > 0 ? (
              /* MCQ QUESTIONS RENDER */
              (questionDisplayMode === 'single'
                ? activeQuestionsMCQ.slice(currentQuestionIndex, currentQuestionIndex + 1)
                : activeQuestionsMCQ
              ).map((q) => {
                const isSelected = mcqAnswers[q.id] !== undefined;
                const isCorrect = mcqAnswers[q.id] === q.correctIndex;
                
                return (
                  <div 
                    key={q.id} 
                    className={`bg-white border p-6 rounded-[2rem] shadow-3xs flex flex-col gap-4 transition-all duration-300 ${
                      isTestSubmitted 
                        ? isCorrect 
                          ? 'border-emerald-200 bg-emerald-50/5' 
                          : 'border-red-200 bg-red-50/5'
                        : 'border-slate-200/60'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="bg-indigo-50 text-indigo-700 font-extrabold text-[10px] py-0.5 px-2.5 rounded-md uppercase tracking-wider block w-max mb-1.5">
                          კითხვა {q.id}
                        </span>
                        <h4 className="text-xs md:text-sm font-black text-slate-800 leading-relaxed">
                          <FractionText text={q.text} />
                        </h4>
                      </div>
 
                      {/* Score Badge (After submit) */}
                      {isTestSubmitted && (
                        <div className="shrink-0 select-none">
                          {isCorrect ? (
                            <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black py-1 px-3 rounded-lg flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> 1 / 1 ქულა
                            </span>
                          ) : (
                            <span className="bg-red-100 text-red-800 text-[10px] font-black py-1 px-3 rounded-lg flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> 0 / 1 ქულა
                            </span>
                          )}
                        </div>
                      )}
                    </div>
 
                    {/* Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2 select-none">
                      {q.options.map((opt, oIdx) => {
                        const letter = ['ა', 'ბ', 'გ', 'დ'][oIdx];
                        const isChosen = mcqAnswers[q.id] === oIdx;
                        const isRealCorrect = oIdx === q.correctIndex;
                        
                        let optStyle = 'border-slate-100 bg-slate-50/50 hover:border-slate-250';
                        if (isChosen) {
                          optStyle = 'border-indigo-600 bg-indigo-50/20 ring-2 ring-indigo-100';
                        }
                        
                        if (isTestSubmitted) {
                          if (isRealCorrect) {
                            optStyle = 'border-emerald-600 bg-emerald-100/30 text-emerald-950 font-extrabold';
                          } else if (isChosen) {
                            optStyle = 'border-red-600 bg-red-100/30 text-red-950';
                          } else {
                            optStyle = 'border-slate-100 bg-slate-50/20 opacity-50 pointer-events-none';
                          }
                        }
 
                        return (
                          <button
                            key={oIdx}
                            disabled={isTestSubmitted}
                            onClick={() => {
                              setMcqAnswers({ ...mcqAnswers, [q.id]: oIdx });
                              playSound('click');
                            }}
                            className={`text-left p-3.5 rounded-xl border-2 transition-all flex items-center gap-3 cursor-pointer ${optStyle}`}
                          >
                            <span className="font-black text-[11px] text-slate-400 block shrink-0">{letter})</span>
                            <span className="text-[11.5px] font-bold text-slate-800"><FractionText text={opt} /></span>
                          </button>
                        );
                      })}
                    </div>
 
                    {/* Explanation Section */}
                    {isTestSubmitted && (
                      <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-xl mt-2 flex gap-3">
                        <Info className="w-5 h-5 text-indigo-500 shrink-0" />
                        <div>
                          <span className="text-[10px] font-black text-slate-700 block uppercase tracking-wider mb-0.5">ამოხსნა და განმარტება:</span>
                          <p className="text-[11px] text-slate-500 leading-normal font-semibold">
                            <FractionText text={q.explanation} />
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              /* OPEN-ENDED SUMMATIVE QUESTIONS RENDER */
              (questionDisplayMode === 'single'
                ? activeQuestionsOpen.slice(currentQuestionIndex, currentQuestionIndex + 1)
                : activeQuestionsOpen
              ).map((q) => {
                const answer = openAnswers[q.id] || '';
                const grade = openGrades[q.id] || { m: false, a: false, b: false };
                const pointsEarned = (grade.m ? 1 : 0) + (grade.a ? 1 : 0) + (grade.b ? 1 : 0);
 
                return (
                  <div key={q.id} className="bg-white border border-slate-200/60 p-6 rounded-[2rem] shadow-3xs flex flex-col gap-4">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="bg-indigo-50 text-indigo-700 font-extrabold text-[10px] py-0.5 px-2.5 rounded-md uppercase tracking-wider block w-max mb-1.5">
                          დავალება {q.id}
                        </span>
                        <h4 className="text-xs md:text-sm font-black text-slate-800 leading-relaxed">
                          <FractionText text={q.text} />
                        </h4>
                      </div>
                      
                      <div className="shrink-0 select-none bg-slate-100 text-slate-700 font-black text-[10px] px-3 py-1.5 rounded-xl">
                        {isTestSubmitted ? `${pointsEarned} / 3 ქულა` : '3 ქულა'}
                      </div>
                    </div>
 
                    {/* Student Solution Area */}
                    <div className="flex flex-col gap-1.5 mt-2">
                      <span className="text-[10px] font-black text-slate-450 uppercase tracking-wide">შენი ამოხსნის გზა და პასუხი (თუ საიტზე წერ):</span>
                      <textarea
                        disabled={isTestSubmitted}
                        value={answer}
                        onChange={(e) => setOpenAnswers({ ...openAnswers, [q.id]: e.target.value })}
                        placeholder="ჩაწერე ამოხსნის ნაბიჯები და პასუხი აქ..."
                        rows={3}
                        className="w-full bg-slate-50/50 border border-slate-200 focus:bg-white focus:border-indigo-600 rounded-xl p-3 text-xs font-semibold outline-none transition"
                      />
                    </div>
 
                    {/* EXTREMELY DETAILED EVALUATION RUBNRICS BOX */}
                    {isTestSubmitted && (
                      <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl flex flex-col gap-4.5">
                        
                        {/* Legend */}
                        <div className="border-b border-slate-200/60 pb-2 flex justify-between items-center">
                          <span className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                            <Info className="w-4 h-4 text-indigo-600" />
                            ესგ შეფასების რუბრიკა (მიანიჭე მოსწავლეს შესაბამისი ქულები):
                          </span>
                          
                          <span className="bg-indigo-100 text-indigo-900 font-black text-[10px] px-2.5 py-1 rounded-lg">
                            ქულა: {pointsEarned} / 3
                          </span>
                        </div>
 
                        {/* Interactive grading checklist */}
                        <div className="flex flex-col gap-3">
                          
                          {/* Method code M1 */}
                          <button
                            onClick={() => {
                              setOpenGrades({
                                ...openGrades,
                                [q.id]: { ...grade, m: !grade.m }
                              });
                              playSound('click');
                            }}
                            className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                              grade.m 
                                ? 'border-blue-500 bg-blue-50/20' 
                                : 'border-slate-100 bg-white hover:border-slate-250'
                            }`}
                          >
                            <div className="pt-0.5">
                              {grade.m ? (
                                <CheckSquare className="w-4 h-4 text-blue-600" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-300" />
                              )}
                            </div>
                            <div className="flex-1">
                              <span className="text-[11px] font-black text-blue-800 uppercase block mb-0.5">M (Method) — 1 ქულა</span>
                              <p className="text-[11px] text-slate-500 font-semibold leading-normal"><FractionText text={q.rubric.m.desc} /></p>
                            </div>
                          </button>
 
                          {/* Accuracy code A1 */}
                          <button
                            onClick={() => {
                              setOpenGrades({
                                ...openGrades,
                                [q.id]: { ...grade, a: !grade.a }
                              });
                              playSound('click');
                            }}
                            className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                              grade.a 
                                ? 'border-emerald-500 bg-emerald-50/20' 
                                : 'border-slate-100 bg-white hover:border-slate-250'
                            }`}
                          >
                            <div className="pt-0.5">
                              {grade.a ? (
                                <CheckSquare className="w-4 h-4 text-emerald-600" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-300" />
                              )}
                            </div>
                            <div className="flex-1">
                              <span className="text-[11px] font-black text-emerald-800 uppercase block mb-0.5">A (Accuracy) — 1 ქულა</span>
                              <p className="text-[11px] text-slate-500 font-semibold leading-normal"><FractionText text={q.rubric.a.desc} /></p>
                            </div>
                          </button>
 
                          {/* Task-completion code T1 (stored in the legacy b field for data compatibility) */}
                          <button
                            onClick={() => {
                              setOpenGrades({
                                ...openGrades,
                                [q.id]: { ...grade, b: !grade.b }
                              });
                              playSound('click');
                            }}
                            className={`w-full text-left p-3.5 rounded-xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                              grade.b 
                                ? 'border-purple-500 bg-purple-50/20' 
                                : 'border-slate-100 bg-white hover:border-slate-250'
                            }`}
                          >
                            <div className="pt-0.5">
                              {grade.b ? (
                                <CheckSquare className="w-4 h-4 text-purple-600" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-300" />
                              )}
                            </div>
                            <div className="flex-1">
                              <span className="text-[11px] font-black text-purple-800 uppercase block mb-0.5">T (Task completion) — 1 ქულა</span>
                              <p className="text-[11px] text-slate-500 font-semibold leading-normal"><FractionText text={q.rubric.b.desc} /></p>
                            </div>
                          </button>
 
                        </div>
 
                        {/* Step by step ideal solution */}
                        <div className="bg-emerald-50/30 border border-emerald-100 rounded-xl p-4 mt-1">
                          <span className="text-[10px] font-black text-emerald-800 uppercase block mb-1.5">სწორი პასუხის ეტაპობრივი ნაბიჯები (სანიმუშო ამოხსნა):</span>
                          <ol className="list-decimal pl-5 text-[11px] text-slate-600 leading-relaxed font-semibold flex flex-col gap-1">
                            {q.steps.map((step, sIdx) => (
                              <li key={sIdx}><FractionText text={step} /></li>
                            ))}
                          </ol>
                        </div>
 
                      </div>
                    )}
 
                  </div>
                );
              })
            )}
          </div>

          {questionDisplayMode === 'single' && !isTestSubmitted && (
            <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <span className="text-xs font-black text-slate-600">
                კითხვა {currentQuestionIndex + 1} / {activeQuestionsMCQ.length || activeQuestionsOpen.length}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentQuestionIndex === 0}
                  onClick={() => setCurrentQuestionIndex((index) => Math.max(0, index - 1))}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-black text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  წინა
                </button>
                <button
                  type="button"
                  disabled={currentQuestionIndex >= (activeQuestionsMCQ.length || activeQuestionsOpen.length) - 1}
                  onClick={() => setCurrentQuestionIndex((index) => Math.min((activeQuestionsMCQ.length || activeQuestionsOpen.length) - 1, index + 1))}
                  className="cursor-pointer rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-black text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  შემდეგი
                </button>
              </div>
            </div>
          )}


          {/* SUBMIT BUTTON */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 select-none">
            
            {/* Show Results banner after submit */}
            {isTestSubmitted ? (
              <div className="flex items-center gap-3 bg-white border border-slate-200/60 p-4 rounded-2xl w-full sm:w-auto shadow-3xs">
                <Award className="w-8 h-8 text-indigo-600" />
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase">ტესტირება დასრულებულია:</span>
                  <span className="text-sm font-black text-slate-800 block">
                    {activeQuestionsMCQ.length > 0 ? (
                      `შედეგი: ${mcqScore} / ${activeQuestionsMCQ.length} ქულა (${Math.round((mcqScore / activeQuestionsMCQ.length) * 100)}%)`
                    ) : (
                      `ჯამური ქულა: ${calculateOpenTotalScore()} / ${activeQuestionsOpen.length * 3} (${Math.round((calculateOpenTotalScore() / (activeQuestionsOpen.length * 3)) * 100)}%)`
                    )}
                  </span>
                </div>
              </div>
            ) : (
              <div className="hidden sm:block w-10" />
            )}

            <div className="flex gap-2 w-full sm:w-auto justify-end">
              {isTestSubmitted && (
                <button
                  onClick={() => {
                    setIsTestStarted(false);
                    setIsTestSubmitted(false);
                    playSound('click');
                  }}
                  className="w-full sm:w-auto py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold text-xs rounded-xl cursor-pointer transition select-none flex items-center justify-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" /> თავიდან დაწყება
                </button>
              )}

              {!isTestSubmitted && (
                <button
                  onClick={submitTest}
                  className="w-full sm:w-auto py-3 px-8 bg-indigo-600 hover:bg-indigo-750 text-white font-black text-xs rounded-xl shadow-3xs active:scale-95 cursor-pointer transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> ტესტის დასრულება
                </button>
              )}
            </div>

          </div>

        </div>
      )}

    </div>
  );
};
