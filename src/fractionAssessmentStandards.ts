export type TargetConcept = 'მათემატიკური მოდელი' | 'კანონზომიერება' | 'ლოგიკა/ლოგიკური მსჯელობა';

export interface CurriculumAlignment {
  theme: string;
  issue: string;
  targetConcepts: TargetConcept[];
  standardNote: string;
}

const fractionsGeneral: CurriculumAlignment = {
  theme: 'რიცხვები და მოქმედებები',
  issue: 'წილადი რიცხვები — მთელისა და ერთობლიობის ნაწილის წარმოდგენა, წილადების წაკითხვა, ჩაწერა, შედარება და გამოყენება პრობლემის გადასაჭრელად.',
  targetConcepts: ['მათემატიკური მოდელი', 'კანონზომიერება', 'ლოგიკა/ლოგიკური მსჯელობა'],
  standardNote: 'V–VI კლასების სტანდარტი: წილადი რიცხვის სხვადასხვა ფორმით წარმოდგენა; წილადებს შორის კავშირების აღმოჩენა; შესაბამისი მოდელისა და გამოთვლის სტრატეგიის გამოყენება პრობლემის გადასაჭრელად.',
};

const alignments: Record<string, CurriculumAlignment> = {
  'fraction-model': {
    ...fractionsGeneral,
    issue: 'წილადის წარმოდგენა ფიგურით, ერთობლიობით, მონაკვეთით ან რიცხვითი სხივით.',
    targetConcepts: ['მათემატიკური მოდელი', 'ლოგიკა/ლოგიკური მსჯელობა'],
  },
  'fraction-concept': {
    ...fractionsGeneral,
    issue: 'წილადის ცნება; მრიცხველისა და მნიშვნელის მნიშვნელობა; წილადის წაკითხვა და ჩაწერა.',
  },
  'fraction-equivalence': {
    ...fractionsGeneral,
    issue: 'წილადის ძირითადი თვისება, ტოლი წილადები და წილადის შეკვეცა.',
  },
  'fraction-comparison': {
    ...fractionsGeneral,
    issue: 'წილადების შედარება, დალაგება და რიცხვით სხივზე წარმოდგენა.',
  },
  'fraction-part-whole': {
    ...fractionsGeneral,
    issue: 'რიცხვის ნაწილისა და მთელის პოვნა; წილადების გამოყენება რეალურ კონტექსტში.',
    targetConcepts: ['მათემატიკური მოდელი', 'კანონზომიერება', 'ლოგიკა/ლოგიკური მსჯელობა'],
  },
  'improper-mixed': {
    ...fractionsGeneral,
    issue: 'წესიერი და არაწესიერი წილადები; შერეული რიცხვი; ერთი ფორმიდან მეორეში გარდაქმნა.',
  },
};

export const getSummativeAlignment = (type: string): CurriculumAlignment => alignments[type] || fractionsGeneral;

export type MATRubric = { m: string; a: string; t: string };

export const createDefaultMATRubric = (): MATRubric => ({
  m: 'ირჩევს და სწორად იყენებს შესაბამის წილადის მოდელს, მოქმედებას ან ამოხსნის სტრატეგიას; აჩვენებს ამოხსნის ძირითად ნაბიჯებს.',
  a: 'წილადების გარდაქმნა, შედარება, გამოთვლები და მათემატიკური ჩანაწერები შესრულებულია სწორად და ზუსტად.',
  t: 'დავალების ყველა მოთხოვნა შესრულებულია და საბოლოო პასუხი მკაფიოდ, სწორად და შესაბამისი ფორმითაა წარმოდგენილი.',
});

export const assessmentScoringNote = 'დახურული, ოთხი ასარჩევი პასუხის მქონე კითხვა ავტომატურად ფასდება 1 ქულით. არჩევითი პასუხების გარეშე ღია დავალება ფასდება 3-ქულიანი MAT სქემით: M — 1 ქულა, A — 1 ქულა, T — 1 ქულა.';

export const targetConceptChipsHtml = (concepts: TargetConcept[]): string => concepts
  .map((concept) => `<span style="display:inline-block;margin:2px 4px 2px 0;padding:2px 6px;border-radius:5px;background:#eef2ff;color:#4338ca;font-size:9px;font-weight:800;border:1px solid #c7d2fe;">${concept}</span>`)
  .join('');
