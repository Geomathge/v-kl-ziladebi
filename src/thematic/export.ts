import { jsPDF } from "jspdf";
import { strToU8, zipSync } from "fflate";
import font from "./font.txt?raw";
import { Item, topics, letters } from "./questions";

type Line = {
  s: string;
  type: "heading" | "intro" | "question" | "answer" | "note";
};
const ink = {
  heading: "#45288B",
  intro: "#4B5F79",
  question: "#1B2941",
  answer: "#115B55",
  note: "#43516A",
};
function blocks(items: Item[], id: string, key: boolean): Line[][] {
  const closed = items.filter((q) => q.options.length).length;
  const info =
    "ვარიანტი " +
    id +
    "   •   " +
    items.length +
    " კითხვა   •   " +
    closed +
    " დახურული   •   " +
    (items.length - closed) +
    " ღია   •   " +
    (2 * items.length - closed) +
    " ქულა";
  const intro: Line[] = [
    {
      s: key
        ? "წილადები  /  შეფასების რუბრიკა"
        : "წილადები  /  შეამოწმე შენი ცოდნა",
      type: "heading",
    },
    { s: info, type: "intro" },
  ];
  if (!key)
    intro.push({
      s: "სახელი და გვარი __________________________    თარიღი ___________",
      type: "note",
    });
  if (closed)
    intro.push({
      s: key
        ? "დახურული კითხვა — სწორი არჩევანი 1 ქულა, მცდარი ან გამოტოვებული პასუხი 0 ქულა."
        : "დახურულ კითხვაში მონიშნე ერთი სწორი პასუხი.",
      type: "note",
    });
  if (closed < items.length)
    intro.push({
      s: key
        ? "ღია კითხვა — თითო სწორი ველი 1 ქულა, მცდარი ან გამოტოვებული ველი 0 ქულა. მიიღება ტოლფასი პასუხი, თუ დაცულია მოთხოვნილი ფორმა."
        : "ღია კითხვაში ჩაწერე ორივე პასუხი. თითოეული პასუხი 1 ქულაა.",
      type: "note",
    });
  return [
    intro,
    ...items.map((q, i): Line[] => {
      const lines: Line[] = [
        {
          type: "question",
          s:
            i +
            1 +
            ".  " +
            (key ? topics[q.topic] : q.stem) +
            "   (" +
            q.fields.length +
            " ქ.)",
        },
      ];
      if (key) {
        q.fields.forEach((t) =>
          lines.push({
            type: "answer",
            s:
              (q.options.length
                ? "სწორი არჩევანი — " +
                  letters[q.options.indexOf(t.answer)] +
                  ") "
                : t.label + " — ") +
              t.answer +
              "    (1 ქ.)",
          }),
        );
        lines.push({ type: "note", s: q.solution });
      } else if (q.options.length) {
        lines.push({
          type: "note",
          s: q.options.map((o, j) => letters[j] + ") " + o).join("        "),
        });
      } else
        q.fields.forEach((t, j) =>
          lines.push({
            type: "note",
            s: letters[j] + ") " + t.label + "   __________________",
          }),
        );
      return lines;
    }),
  ];
}
const xml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function word(content: Line[][]) {
  const enc = (s: string) =>
    strToU8('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' + s);
  const math = (v: string) => "<m:r><m:t>" + v + "</m:t></m:r>";
  const paras = content
    .map((group) =>
      group
        .map(({ s, type }, i) => {
          const style =
            '<w:rPr><w:rFonts w:ascii="DejaVu Sans" w:hAnsi="DejaVu Sans" w:cs="DejaVu Sans"/>' +
            (["question", "heading"].includes(type) ? "<w:b/>" : "") +
            '<w:color w:val="' +
            ink[type].slice(1) +
            '"/><w:sz w:val="' +
            (type === "heading" ? 33 : 21) +
            '"/></w:rPr>';
          const parts = s
            .split(/(\d+\/\d+)/g)
            .map((v, k) => {
              if (k % 2) {
                const [a, b] = v.split("/");
                return (
                  "<m:oMath><m:f><m:num>" +
                  math(a) +
                  "</m:num><m:den>" +
                  math(b) +
                  "</m:den></m:f></m:oMath>"
                );
              }
              return (
                "<w:r>" +
                style +
                '<w:t xml:space="preserve">' +
                xml(v) +
                "</w:t></w:r>"
              );
            })
            .join("");
          return (
            "<w:p><w:pPr>" +
            (i < group.length - 1 ? "<w:keepNext/>" : "") +
            '<w:keepLines/><w:spacing w:before="' +
            (i ? 0 : 170) +
            '" w:after="100"/></w:pPr>' +
            parts +
            "</w:p>"
          );
        })
        .join(""),
    )
    .join("");
  const files = zipSync({
    "[Content_Types].xml": enc(
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
    ),
    "_rels/.rels": enc(
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
    ),
    "word/document.xml": enc(
      '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><w:body>' +
        paras +
        '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="920" w:bottom="920" w:left="1030" w:right="1030" w:header="450" w:footer="450" w:gutter="0"/></w:sectPr></w:body></w:document>',
    ),
  });
  return new Blob([new Uint8Array(files)], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}
function pdf(content: Line[][], id: string) {
  const doc = new jsPDF({
    unit: "pt",
    format: "a4",
    compress: true,
    putOnlyUsedFonts: true,
  });
  doc.addFileToVFS("Geo.ttf", font.trim());
  doc.addFont("Geo.ttf", "Geo", "normal");
  doc.setFont("Geo");
  let y = 48;
  function draw(group: Line[], paint: boolean) {
    let top = y;
    for (const { s, type } of group) {
      const size = type === "heading" ? 19 : type === "question" ? 12 : 10.5;
      doc.setFontSize(size);
      doc.setTextColor(ink[type]);
      doc.setDrawColor(ink[type]);
      const row = /\d+\/\d+/.test(s) ? 29 : size + 7;
      let x = 46;
      const width = (t: string) =>
        /^\d+\/\d+$/.test(t)
          ? Math.max(...t.split("/").map((z) => doc.getTextWidth(z))) + 5
          : doc.getTextWidth(t);
      for (const tok of s
        .split(/((?:\d+ )?\d+\/\d+[^\s]*|\s+)/)
        .filter(Boolean)) {
        const chunks = tok.split(/(\d+\/\d+)/).filter(Boolean);
        const w = chunks.reduce((n, t) => n + width(t), 0);
        if (x + w > 549) {
          top += row;
          x = 46;
          if (!tok.trim()) continue;
        }
        for (const t of chunks) {
          const span = width(t),
            base = top + row / 2;
          if (paint && /^\d+\/\d+$/.test(t)) {
            const [a, b] = t.split("/");
            doc.setFontSize(size * 0.84);
            doc.text(a, x + span / 2, base - 2, { align: "center" });
            doc.text(b, x + span / 2, base + 10, { align: "center" });
            doc.setLineWidth(0.7);
            doc.line(x + 1, base, x + span - 1, base);
            doc.setFontSize(size);
          } else if (paint && t.trim()) doc.text(t, x, base + size * 0.34);
          x += span;
        }
      }
      top += row + 3;
    }
    return top + 11;
  }
  for (const group of content) {
    if (draw(group, false) > 786) {
      doc.addPage();
      y = 48;
    }
    y = draw(group, true);
    doc.setDrawColor("#D9E1EF");
    doc.setLineWidth(0.6);
    doc.line(46, y - 5, 549, y - 5);
    y += 5;
  }
  for (let i = 1; i <= doc.getNumberOfPages(); i++) {
    doc.setPage(i);
    doc.setFillColor("#7041CE");
    doc.rect(46, 28, 503, 3, "F");
    doc.setTextColor("#526585");
    doc.setFontSize(9);
    doc.text("წილადები    •    " + id, 46, 811);
    doc.text(i + " / " + doc.getNumberOfPages(), 549, 811, { align: "right" });
  }
  return doc.output("blob");
}
export function download(
  items: Item[],
  id: string,
  key: boolean,
  kind: "pdf" | "docx",
) {
  const content = blocks(items, id, key);
  const url = URL.createObjectURL(
    kind === "pdf" ? pdf(content, id) : word(content),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "Fractions-" + id + (key ? "-Rubric" : "-Test") + "." + kind;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
