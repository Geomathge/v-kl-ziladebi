export interface FractionAssessmentSubInput {
  id: string;
  label: string;
  placeholder: string;
  correctValue: string;
}

export interface FractionAssessmentOption {
  key: string;
  text: string;
}

export interface FractionAssessmentQuestion {
  id: number;
  type: string;
  title: string;
  curriculumArea: string;
  difficulty: 'Standard' | 'Advanced';
  points: number;
  questionText: string;
  options?: FractionAssessmentOption[];
  visualType: 'fraction-visual' | 'none';
  visualData: Record<string, unknown>;
  subInputs: FractionAssessmentSubInput[];
  explanation: string;
  markScheme: {
    mMarks: string;
    aMarks: string;
    tMarks: string;
  };
}

export interface PredefinedVariant {
  id: string;
  name: string;
  badge: string;
  subtitle: string;
  description: string;
  questions: FractionAssessmentQuestion[];
}

type McqConfig = {
  id: number;
  title: string;
  area: string;
  text: string;
  options: [string, string, string, string];
  answer: 'ა' | 'ბ' | 'გ' | 'დ';
  explanation: string;
  visualData?: Record<string, unknown>;
};

const optionKeys: Array<'ა' | 'ბ' | 'გ' | 'დ'> = ['ა', 'ბ', 'გ', 'დ'];

export const mcq = ({ id, title, area, text, options, answer, explanation, visualData }: McqConfig): FractionAssessmentQuestion => ({
  id,
  type: 'multiple-choice',
  title,
  curriculumArea: area,
  difficulty: 'Standard',
  points: 1,
  questionText: text,
  options: options.map((option, index) => ({ key: optionKeys[index], text: option })),
  visualType: visualData ? 'fraction-visual' : 'none',
  visualData: visualData ?? {},
  subInputs: [{ id: `fraction_q_${id}`, label: 'აირჩიეთ სწორი პასუხი', placeholder: 'ა, ბ, გ ან დ', correctValue: answer }],
  explanation,
  markScheme: {
    mMarks: '[M] არჩევს შესაბამის წარმოდგენას ან მოქმედებას.',
    aMarks: '[A] სწორად ასრულებს შედარებას ან გამოთვლას.',
    tMarks: `[T] ირჩევს სწორ პასუხს: ${answer}.`,
  },
});

type OpenConfig = {
  id: number;
  title: string;
  area: string;
  text: string;
  answers: Array<{ label: string; answer: string; placeholder?: string }>;
  explanation: string;
  visualData?: Record<string, unknown>;
};

export const open = ({ id, title, area, text, answers, explanation, visualData }: OpenConfig): FractionAssessmentQuestion => ({
  id,
  type: 'open-ended',
  title,
  curriculumArea: area,
  difficulty: 'Standard',
  points: 3,
  questionText: text,
  visualType: visualData ? 'fraction-visual' : 'none',
  visualData: visualData ?? {},
  subInputs: answers.map((answer, index) => ({
    id: `fraction_q_${id}_${index + 1}`,
    label: answer.label,
    placeholder: answer.placeholder ?? 'ჩაწერეთ პასუხი',
    correctValue: answer.answer,
  })),
  explanation,
  markScheme: {
    mMarks: '[M1] სწორად ირჩევს წილადის მოდელს, მოქმედებას ან ამოხსნის სტრატეგიას.',
    aMarks: '[A1] გამოთვლები და გარდაქმნები შესრულებულია სწორად.',
    tMarks: '[T1] საბოლოო პასუხი სრულად და მკაფიოდ არის წარმოდგენილი.',
  },
});

const BOOK_TEST_N1: PredefinedVariant = {
  id: 'fraction_book_test_1',
  name: 'N1 — შეამოწმე შენი ცოდნა',
  badge: 'წიგნის ტესტი N1',
  subtitle: 'წილადის ცნება, მთელის ნაწილი და რიცხვის ნაწილის პოვნა',
  description: 'სახელმძღვანელოს IV თავის N1 ტესტი, გვერდი 109. ათივე დავალება და პასუხები გადატანილია წიგნიდან.',
  questions: [
    mcq({ id: 1101, title: 'ფიგურის გაფერადებული ნაწილი', area: 'წილადის ჩაწერა მოდელის მიხედვით', text: 'რომელი წილადი შეესაბამება ფიგურის გაფერადებულ ნაწილს?', options: ['3/8', '8/3', '3/5', '5/3'], answer: 'ა', explanation: 'ფიგურა დაყოფილია 8 ტოლ ნაწილად და გაფერადებულია 3 ნაწილი, ამიტომ შესაბამისი წილადია 3/8.', visualData: { kind: 'bar', total: 8, filled: 3 } }),
    mcq({ id: 1102, title: 'წილადის მნიშვნელი', area: 'მრიცხველი და მნიშვნელი', text: 'წილადში 5/9 რომელია მნიშვნელი?', options: ['5', '14', '4', '9'], answer: 'დ', explanation: 'წილადის ხაზის ქვემოთ ჩაწერილი რიცხვი არის მნიშვნელი. 5/9-ის მნიშვნელია 9.' }),
    mcq({ id: 1103, title: 'გაფერადებული ზოლები', area: 'წილადის მოდელი', text: 'კიდევ რამდენი ზოლი უნდა გაფერადდეს, რომ გაფერადებული ნაწილი შეესაბამებოდეს 3/5-ს?', options: ['2', '3', '5', '1'], answer: 'ა', explanation: 'ხუთი ზოლიდან ერთი უკვე გაფერადებულია; 3/5-ის მისაღებად კიდევ 2 ზოლი უნდა გაფერადდეს.', visualData: { kind: 'bar', total: 5, filled: 1 } }),
    mcq({ id: 1104, title: 'წილადის სიტყვიერი დასახელება', area: 'წილადის წაკითხვა', text: '„მეხუთედი“ — ეს სიტყვა რომელ წილადს შეესაბამება?', options: ['1/4', '1/6', '1/5', '1/10'], answer: 'გ', explanation: 'მეხუთედი ნიშნავს ერთ ნაწილს ხუთი ტოლი ნაწილიდან, ანუ 1/5-ს.' }),
    mcq({ id: 1105, title: 'ერთ მთელამდე შევსება', area: 'მთელის შევსება', text: 'რა ნაწილი უნდა გაფერადდეს კიდევ, რომ გახდეს მთელი?', options: ['2/3', '1/2', '1/3', '3/2'], answer: 'გ', explanation: 'სამი ტოლი ნაწილიდან ორი გაფერადებულია, ამიტომ მთელამდე აკლია 1/3.', visualData: { kind: 'bar', total: 3, filled: 2 } }),
    mcq({ id: 1106, title: 'რიცხვის ნაწილის პოვნა', area: 'რიცხვის ნაწილის პოვნა', text: 'იპოვე 21-ის 1/3 ნაწილი.', options: ['6', '8', '12', '7'], answer: 'დ', explanation: '21 ÷ 3 = 7, ამიტომ 21-ის 1/3 ნაწილი არის 7.', visualData: { kind: 'dots', count: 21, groups: 3 } }),
    mcq({ id: 1107, title: 'მონაკვეთის ნაწილის სიგრძე', area: 'მონაკვეთის ტოლი ნაწილები', text: 'მონაკვეთის სიგრძე 42 სმ-ია და ის 6 ტოლ ნაწილადაა დაყოფილი. რამდენი სანტიმეტრია მონაკვეთის მეექვსედი?', options: ['8 სმ', '6 სმ', '7 სმ', '9 სმ'], answer: 'გ', explanation: '42 ÷ 6 = 7 სმ.', visualData: { kind: 'number-line', denominator: 6, point: 0, totalLabel: '42 სმ', showPoint: false } }),
    open({ id: 1108, title: 'მთელის პოვნა მისი ნაწილის მიხედვით', area: 'მთელის პოვნა', text: 'მონაკვეთის 1/5 ნაწილია 9 სმ. რა სიგრძისაა მთელი მონაკვეთი?', answers: [{ label: 'მთელი მონაკვეთის სიგრძე', answer: '45', placeholder: 'სანტიმეტრებში' }], explanation: 'თუ ერთი მეხუთედი 9 სმ-ია, მთელი ხუთი ასეთი ნაწილისგან შედგება: 9 × 5 = 45 სმ.', visualData: { kind: 'part-whole', denominator: 5, knownParts: 1, knownLabel: '9 სმ', totalLabel: '? სმ' } }),
    mcq({ id: 1109, title: 'კვირის ნაწილი', area: 'წილადი რეალურ კონტექსტში', text: 'დათომ დაისვენა შაბათ-კვირას. კვირის რა ნაწილი დაისვენა მან?', options: ['5/2', '2/5', '7/2', '2/7'], answer: 'დ', explanation: 'კვირაში 7 დღეა, შაბათ-კვირა კი 2 დღეა, ამიტომ დათომ კვირის 2/7 ნაწილი დაისვენა.' }),
    mcq({ id: 1110, title: 'გზის მთლიანი სიგრძე', area: 'მთელის პოვნა მისი ნაწილის მიხედვით', text: 'გიორგი და ნინი მგზავრობისას ავტობუსით გაიარეს გზის 2/5 ნაწილი, დარჩენილი 60 კმ კი მანქანით. რამდენი კილომეტრია მთელი გზა?', options: ['120 კმ', '100 კმ', '60 კმ', '80 კმ'], answer: 'ბ', explanation: 'დარჩენილი გზა არის 3/5 და უდრის 60 კმ-ს. ერთი მეხუთედია 20 კმ, ხოლო მთელი გზა: 20 × 5 = 100 კმ.' }),
  ],
};

const BOOK_TEST_N2: PredefinedVariant = {
  id: 'fraction_book_test_2',
  name: 'N2 — შეამოწმე შენი ცოდნა',
  badge: 'წიგნის ტესტი N2',
  subtitle: 'ტოლი წილადები, რიცხვითი სხივი, შედარება და დალაგება',
  description: 'სახელმძღვანელოს IV თავის N2 ტესტი, გვერდი 124. ათივე დავალება და პასუხები გადატანილია წიგნიდან.',
  questions: [
    mcq({ id: 1201, title: 'ტოლი წილადები მოდელებით', area: 'ტოლი წილადები', text: 'პირველი ფიგურის შესაბამისი წილადია 5/6. იპოვე მეორე ფიგურის შესაბამისი ტოლი წილადი.', options: ['6/5', '10/12', '12/10', '2/10'], answer: 'ბ', explanation: '5/6-ის მრიცხველისა და მნიშვნელის 2-ზე გამრავლებით მივიღებთ 10/12-ს.', visualData: { kind: 'grids', models: [{ rows: 2, cols: 3, filled: 5 }, { rows: 3, cols: 4, filled: 10 }] } }),
    mcq({ id: 1202, title: 'გამოტოვებული მრიცხველი', area: 'წილადის ძირითადი თვისება', text: 'იპოვე უჯროში მისაწერი რიცხვი: 2/4 = □/8.', options: ['2', '4', '8', '3'], answer: 'ბ', explanation: 'მნიშვნელი 4-დან 8-მდე 2-ჯერ გაიზარდა, ამიტომ მრიცხველიც 2-ჯერ იზრდება: 2 × 2 = 4.', visualData: { kind: 'grids', models: [{ rows: 2, cols: 2, filled: 2 }, { rows: 2, cols: 4, filled: 4 }] } }),
    mcq({ id: 1203, title: 'ტოლი წილადების წყვილი', area: 'ტოლი წილადები', text: 'ნახაზის მიხედვით დაადგინე, რომელია ტოლი წილადები.', options: ['2/6 და 4/6', '4/6 და 8/12', '2/4 და 4/10', '2/12 და 3/8'], answer: 'ბ', explanation: '4/6-ის მრიცხველისა და მნიშვნელის 2-ზე გამრავლებით მიიღება 8/12.', visualData: { kind: 'grids', models: [{ rows: 2, cols: 3, filled: 4 }, { rows: 2, cols: 6, filled: 8 }] } }),
    mcq({ id: 1204, title: 'წერტილი რიცხვით სხივზე', area: 'წილადი რიცხვით სხივზე', text: '0-სა და 1-ს შორის მონაკვეთი 6 ტოლ ნაწილად დაიყო. 0-ის შემდეგ მე-4 წერტილს შეესაბამება:', options: ['3/6', '4/6', '5/6', '2/6'], answer: 'ბ', explanation: 'ექვს თანაბარ ნაწილად დაყოფილ მონაკვეთზე მეოთხე დანაყოფი აღნიშნავს 4/6-ს.', visualData: { kind: 'number-line', denominator: 6, point: 4, totalLabel: '', showPoint: true } }),
    mcq({ id: 1205, title: '1/4-ის ტოლი წილადი', area: 'ტოლი წილადები რიცხვით სხივზე', text: 'ნახაზის მიხედვით იპოვე 1/4-ის ტოლი წილადი.', options: ['2/4', '4/8', '1/8', '2/8'], answer: 'დ', explanation: '1/4 და 2/8 რიცხვით სხივზე ერთსა და იმავე წერტილს შეესაბამება.', visualData: { kind: 'number-lines', models: [{ denominator: 4, point: 1 }, { denominator: 8, point: 2 }] } }),
    mcq({ id: 1206, title: '1/3-ის ტოლი წილადი', area: 'ტოლი წილადები რიცხვით სხივზე', text: 'იპოვე 1/3-ის ტოლი წილადი.', options: ['2/6', '1/6', '4/6', '5/6'], answer: 'ა', explanation: '1/3-ის მრიცხველისა და მნიშვნელის 2-ზე გამრავლებით მივიღებთ 2/6-ს.', visualData: { kind: 'number-line', denominator: 6, point: 2, totalLabel: '1/3 = 2/6', showPoint: true } }),
    mcq({ id: 1207, title: 'წილადების შედარება', area: 'ტოლმნიშვნელიანი წილადების შედარება', text: 'რომელი უტოლობაა სწორი?', options: ['3/5 > 4/5', '2/7 > 3/7', '5/9 > 4/9', '6/8 < 5/8'], answer: 'გ', explanation: 'ტოლმნიშვნელიანი წილადებიდან მეტია ის, რომლის მრიცხველიც მეტია: 5/9 > 4/9.' }),
    mcq({ id: 1208, title: 'ტოლი წილადების ამოცნობა', area: 'ტოლი წილადები', text: 'რომელი წყვილია ტოლი?', options: ['1/2 და 2/5', '3/4 და 9/12', '2/3 და 3/5', '4/5 და 6/8'], answer: 'ბ', explanation: '3/4-ის მრიცხველისა და მნიშვნელის 3-ზე გამრავლებით მივიღებთ 9/12-ს.' }),
    mcq({ id: 1209, title: 'თანხის დარჩენილი ნაწილი', area: 'რიცხვის ნაწილის პოვნა', text: 'მარიამს ჰქონდა 60 ლარი. მან დახარჯა თანხის 2/5 ნაწილი. რამდენი ლარი დარჩა?', options: ['24 ლარი', '36 ლარი', '30 ლარი', '40 ლარი'], answer: 'ბ', explanation: 'დახარჯა 60 × 2/5 = 24 ლარი; დარჩა 60 − 24 = 36 ლარი.' }),
    mcq({ id: 1210, title: 'წილადების ზრდადობით დალაგება', area: 'წილადების შედარება და დალაგება', text: 'დაალაგე წილადები ზრდადობით: 3/8, 1/2, 1/4, 5/8.', options: ['1/4; 3/8; 1/2; 5/8', '1/4; 1/2; 3/8; 5/8', '3/8; 1/4; 1/2; 5/8', '5/8; 1/2; 3/8; 1/4'], answer: 'ა', explanation: 'საერთო მნიშვნელით: 1/4=2/8, 3/8, 1/2=4/8, 5/8. ამიტომ ზრდადობითაა 1/4; 3/8; 1/2; 5/8.' }),
  ],
};

const BOOK_TEST_N3: PredefinedVariant = {
  id: 'fraction_book_test_3',
  name: 'N3 — შეამოწმე შენი ცოდნა',
  badge: 'წიგნის ტესტი N3',
  subtitle: 'წესიერი და არაწესიერი წილადები, შერეული რიცხვი',
  description: 'სახელმძღვანელოს IV თავის N3 ტესტი, გვერდი 131. ათივე დავალება და პასუხები გადატანილია წიგნიდან.',
  questions: [
    mcq({ id: 1301, title: 'არაწესიერი წილადი', area: 'წესიერი და არაწესიერი წილადები', text: 'რომელია არაწესიერი წილადი?', options: ['1/8', '7/8', '9/8', '5/6'], answer: 'გ', explanation: 'არაწესიერ წილადში მრიცხველი მნიშვნელზე მეტია ან მისი ტოლია. 9/8 არაწესიერი წილადია.' }),
    mcq({ id: 1302, title: 'შერეული რიცხვი', area: 'შერეული რიცხვის ამოცნობა', text: 'რომელია შერეული რიცხვი?', options: ['4 2/5', '8/9', '19/6', '1/9'], answer: 'ა', explanation: 'შერეული რიცხვი შედგება მთელი და წილადი ნაწილისგან: 4 2/5.' }),
    mcq({ id: 1303, title: 'მოდელის შესაბამისი შერეული რიცხვი', area: 'შერეული რიცხვის მოდელი', text: 'რომელი რიცხვი შეესაბამება გაფერადებულ ფიგურებს?', options: ['2 2/3', '2 1/3', '3 2/3', '3 1/3'], answer: 'ა', explanation: 'ორი წრე მთლიანადაა გაფერადებული, მესამეში კი სამი ნაწილიდან ორი: 2 2/3.', visualData: { kind: 'circles', denominator: 3, filled: [3, 3, 2] } }),
    mcq({ id: 1304, title: 'შერეული რიცხვის გაშლილი ფორმა', area: 'შერეული რიცხვის შემადგენლობა', text: 'რომელია სწორი?', options: ['3 1/8 = 1 + 1 + 1 + 1/8', '3 1/8 = 2 + 1/8', '3 1/8 = 1 + 2/8', '3 1/8 = 1 + 1/2'], answer: 'ა', explanation: '3 1/8 ნიშნავს სამ მთელს და ერთ მერვედს: 1 + 1 + 1 + 1/8.' }),
    mcq({ id: 1305, title: 'წილადი 2-სა და 3-ს შორის', area: 'არაწესიერი წილადის შეფასება', text: 'რომელია 2-სა და 3-ს შორის მოთავსებული წილადი?', options: ['6/3', '9/4', '7/2', '2/5'], answer: 'ბ', explanation: '9/4 = 2 1/4, ამიტომ ის 2-სა და 3-ს შორისაა.' }),
    mcq({ id: 1306, title: 'არაწესიერი წილადის გარდაქმნა', area: 'არაწესიერი წილადი და შერეული რიცხვი', text: 'რას მივიღებთ, თუ 33/8-ს გადავაქცევთ შერეულ რიცხვად?', options: ['4 1/8', '3 5/8', '4 3/8', '5 1/8'], answer: 'ა', explanation: '33 ÷ 8 = 4 და ნაშთი 1, ამიტომ 33/8 = 4 1/8.' }),
    mcq({ id: 1307, title: 'გამოტოვებული ნაწილი მოდელში', area: 'წილადების გამოკლება მოდელით', text: 'მთელი მონაკვეთი არის 5/8, ხოლო გაფერადებული ნაწილი — 3/8. იპოვე n.', options: ['7/8', '2/8', '8/2', '1/8'], answer: 'ბ', explanation: 'n = 5/8 − 3/8 = 2/8.', visualData: { kind: 'part-whole', denominator: 5, knownParts: 3, knownLabel: '3/8', totalLabel: '5/8', unknownLabel: 'n' } }),
    mcq({ id: 1308, title: 'ტოლი წილადების უცნობი წევრი', area: 'წილადის ძირითადი თვისება', text: 'რა რიცხვი უნდა ეწეროს ცარიელ უჯრაში: □/7 = 64/56?', options: ['4', '2', '4/8', '8'], answer: 'დ', explanation: '64/56-ის 8-ზე შეკვეცით მივიღებთ 8/7-ს, ამიტომ ცარიელ უჯრაში უნდა ეწეროს 8.' }),
    mcq({ id: 1309, title: 'რვა მეოთხედი', area: 'წილადი როგორც გაყოფა', text: 'რამდენია 8 ცალი მეოთხედი?', options: ['4', '8/2', '2', '3'], answer: 'გ', explanation: '8 × 1/4 = 8/4 = 2.' }),
    mcq({ id: 1310, title: 'არაწესიერი წილადი რიცხვით ღერძზე', area: 'არაწესიერი წილადი რიცხვით ღერძზე', text: 'არაწესიერი წილადი რიცხვით ღერძზე არის:', options: ['0-სა და 1-ს შორის', '1-ის შესაბამის წერტილზე ან მის მარჯვნივ', '1-ის მარცხნივ', 'ყოველთვის მხოლოდ 1-ზე'], answer: 'ბ', explanation: 'არაწესიერი წილადი 1-ის ტოლია ან 1-ზე მეტია, ამიტომ რიცხვით ღერძზე ის 1-ის შესაბამის წერტილზე ან მის მარჯვნივ მდებარეობს.' }),
  ],
};

const CHAPTER_SUMMATIVE: PredefinedVariant = {
  id: 'fraction_chapter_4_summative',
  name: 'IV თავის შემაჯამებელი ტესტი',
  badge: 'წიგნის შემაჯამებელი',
  subtitle: 'წილადების თავის სრული შეფასება',
  description: 'სახელმძღვანელოს IV თავის შემაჯამებელი ტესტი, გვერდები 137–138. არჩევითპასუხიანი დავალებები ფასდება 1 ქულით, ღია დავალებები — MAT სქემით 3 ქულით.',
  questions: [
    mcq({ id: 1401, title: 'გაფერადებული ნაწილი', area: 'წილადის მოდელი', text: 'მთელის რა ნაწილია გაფერადებული?', options: ['3/7', '4/7', '3/4', '7/3'], answer: 'ა', explanation: 'მოდელი დაყოფილია 7 ტოლ ნაწილად და გაფერადებულია 3, ამიტომ პასუხია 3/7.', visualData: { kind: 'bar', total: 7, filled: 3 } }),
    mcq({ id: 1402, title: 'ყვავილების დარჩენილი რაოდენობა', area: 'რიცხვის ნაწილის პოვნა', text: 'მინდორში სულ 45 ყვავილი ხარობს. მათგან 2/9 ნაწილი ყაყაჩოა, ხოლო დანარჩენი — გვირილა. რამდენი გვირილა ხარობს მინდორში?', options: ['10', '35', '25', '9'], answer: 'ბ', explanation: 'ყაყაჩოა 45 × 2/9 = 10; გვირილაა 45 − 10 = 35.' }),
    mcq({ id: 1403, title: 'ერთ მთელამდე შევსება', area: 'შევსება ერთ მთელამდე', text: 'წილადს 8/15 ერთ მთელამდე შესავსებად აკლია:', options: ['15/15', '1/15', '7/15', '8/15'], answer: 'გ', explanation: '15/15 − 8/15 = 7/15.' }),
    mcq({ id: 1404, title: 'A წერტილის კოორდინატი', area: 'წილადი რიცხვით სხივზე', text: 'დააკვირდი რიცხვით სხივს. რომელი წილადი შეესაბამება A წერტილის კოორდინატს?', options: ['1/8', '4/7', '4/8', '5/8'], answer: 'დ', explanation: '0-დან 1-მდე მონაკვეთი 8 ტოლ ნაწილადაა დაყოფილი; A მეხუთე დანაყოფზეა, ამიტომ მისი კოორდინატია 5/8.', visualData: { kind: 'number-line', denominator: 8, point: 5, pointLabel: 'A', totalLabel: '', showPoint: true } }),
    mcq({ id: 1405, title: 'გამოტოვებული მრიცხველი', area: 'წილადის შეკვეცა', text: 'რა რიცხვი უნდა ჩავსვათ ცარიელ უჯრაში: 12/18 = □/3?', options: ['2', '4', '6', '9'], answer: 'ა', explanation: '12/18 ორივე წევრის 6-ზე გაყოფით მიიღება 2/3.' }),
    mcq({ id: 1406, title: 'წილადის შედარება', area: 'ტოლმრიცხველიანი და ტოლმნიშვნელიანი წილადები', text: 'ჩამოთვლილთაგან რომელი უტოლობაა სწორი?', options: ['3/11 > 5/11', '4/7 < 4/9', '5/8 > 5/6', '2/5 > 2/7'], answer: 'დ', explanation: 'ტოლმრიცხველიანი დადებითი წილადებიდან მეტია ის, რომლის მნიშვნელიც ნაკლებია: 2/5 > 2/7.' }),
    mcq({ id: 1407, title: 'ჭეშმარიტი წინადადება', area: 'წესიერი და არაწესიერი წილადები', text: 'რომელი წინადადებაა ჭეშმარიტი?', options: ['ყველა არაწესიერი წილადი 1-ზე ნაკლებია', 'წესიერი წილადის მრიცხველი ყოველთვის მეტია მის მნიშვნელზე', 'არაწესიერი წილადი 13/5 შერეული რიცხვის სახით ჩაიწერება როგორც 2 3/5', 'ყველა წესიერი წილადი 1-ზე ნაკლებია'], answer: 'დ', explanation: 'წესიერი წილადის მრიცხველი მნიშვნელზე ნაკლებია, ამიტომ მისი მნიშვნელობა ყოველთვის 1-ზე ნაკლებია.' }),
    open({ id: 1408, title: 'წილადების შეკვეცა', area: 'წილადის შეკვეცა', text: 'შეკვეცე წილადები ისე, რომ უკვეცი წილადები მიიღო.', answers: [{ label: 'ა) 45/60', answer: '3/4' }, { label: 'ბ) 120/360', answer: '1/3' }], explanation: '45/60 ორივე წევრის 15-ზე გაყოფით არის 3/4; 120/360 ორივე წევრის 120-ზე გაყოფით არის 1/3.' }),
    open({ id: 1409, title: 'სიდიდეთა შორის კავშირი', area: 'წილადი და საზომი ერთეულები', text: 'ჩაწერე სიდიდეთა შორის კავშირი წილადის სახით.', answers: [{ label: 'ა) ლარის რა ნაწილია 3 თეთრი?', answer: '3/100' }, { label: 'ბ) საათის რა ნაწილია 12 წუთი?', answer: '1/5' }], explanation: '1 ლარი = 100 თეთრი, ამიტომ 3 თეთრი არის 3/100 ლარი. 1 საათი = 60 წუთი; 12/60 = 1/5.' }),
    open({ id: 1410, title: 'წყალი ავზში', area: 'რიცხვის ნაწილის პოვნა და ერთ მთელამდე შევსება', text: 'ავზში 400 ლიტრი წყალი ეტევა. ამჟამად ავზის 3/8 ნაწილი შევსებულია წყლით. რამდენი ლიტრი წყალია ავზში? ავზის რა ნაწილია შესავსები?', answers: [{ label: 'წყლის რაოდენობა', answer: '150', placeholder: 'ლიტრებში' }, { label: 'შესავსები ნაწილი', answer: '5/8' }], explanation: '400 × 3/8 = 150 ლიტრი. შესავსებია 1 − 3/8 = 5/8.' }),
    open({ id: 1411, title: 'ყვავილების ამოცანა', area: 'რიცხვის ნაწილის პოვნა', text: 'მინდორში 45 ყვავილი ხარობს, მათგან 2/9 ნაწილი ყაყაჩოა, ხოლო დანარჩენი — გვირილა. რამდენი გვირილაა მინდორში?', answers: [{ label: 'გვირილების რაოდენობა', answer: '35' }], explanation: '45 × 2/9 = 10 ყაყაჩო; 45 − 10 = 35 გვირილა.' }),
    open({ id: 1412, title: 'პენსიის განაწილება', area: 'წილადების შედარება და რიცხვის ნაწილის პოვნა', text: 'ბაბუამ პენსია ორ შვილიშვილს გაუნაწილა. პენსიის 3/8 ნაწილი უფროს შვილიშვილს მისცა, ხოლო უმცროსს — 1/4 ნაწილი.', answers: [{ label: 'ა) რომელ შვილიშვილს მისცა თანხის მეტი ნაწილი?', answer: 'უფროსს' }, { label: 'ბ) უფროსის თანხა, თუ პენსია 320 ლარია', answer: '120' }, { label: 'ბ) უმცროსის თანხა, თუ პენსია 320 ლარია', answer: '80' }, { label: 'გ) დარჩენილი ნაწილი', answer: '3/8' }, { label: 'გ) დარჩენილი თანხა', answer: '120' }], explanation: '1/4 = 2/8, ამიტომ 3/8 > 2/8 და უფროსმა მეტი მიიღო. 320 × 3/8 = 120 ლარი; 320 × 1/4 = 80 ლარი; დარჩა 320 − 120 − 80 = 120 ლარი, ანუ 3/8.', visualData: { kind: 'bars', models: [{ total: 8, filled: 3, label: 'უფროსი: 3/8' }, { total: 4, filled: 1, label: 'უმცროსი: 1/4' }] } }),
    open({ id: 1413, title: 'სირბილის შედეგების დალაგება', area: 'წილადების შედარება', text: 'სამმა მეგობარმა მათემატიკის ოლიმპიადის დავალებები შეასრულა. საბამ დავალებების 2/5 ნაწილი დაძლია, ანამ — 3/10 ნაწილი, ხოლო ლუკამ — 1/2 ნაწილი. დაალაგე მეგობრების სახელები შესრულებული სამუშაოს ზრდის მიხედვით.', answers: [{ label: 'სახელები ზრდის მიხედვით', answer: 'ანა, საბა, ლუკა' }], explanation: 'საერთო მნიშვნელით: 3/10, 2/5 = 4/10, 1/2 = 5/10. ამიტომ ზრდის მიხედვითაა: ანა, საბა, ლუკა.' }),
  ],
};

export const PREDEFINED_VARIANTS: PredefinedVariant[] = [
  BOOK_TEST_N1,
  BOOK_TEST_N2,
  BOOK_TEST_N3,
  CHAPTER_SUMMATIVE,
];
