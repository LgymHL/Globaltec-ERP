import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FEATURE_GROUPS,
  SYSTEM_UPDATED,
  SYSTEM_VERSION,
  totalCapabilities,
  totalModules,
} from "@/lib/system-features";

const BRAND = {
  navy: [15, 23, 42] as [number, number, number],
  navySoft: [30, 41, 59] as [number, number, number],
  accent: [59, 130, 246] as [number, number, number],
  muted: [100, 116, 139] as [number, number, number],
  light: [241, 245, 249] as [number, number, number],
  border: [203, 213, 225] as [number, number, number],
  text: [15, 23, 42] as [number, number, number],
};

function pageW(doc: jsPDF) {
  return doc.internal.pageSize.getWidth();
}
function pageH(doc: jsPDF) {
  return doc.internal.pageSize.getHeight();
}

function footer(doc: jsPDF) {
  const total = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    const w = pageW(doc);
    const h = pageH(doc);
    doc.setDrawColor(...BRAND.border);
    doc.setLineWidth(0.3);
    doc.line(14, h - 14, w - 14, h - 14);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...BRAND.muted);
    doc.text("Globaltec ERP — Documentação Funcional", 14, h - 8);
    doc.text(`Página ${i} de ${total}`, w - 14, h - 8, { align: "right" });
  }
}

function ensureSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed > pageH(doc) - 20) {
    doc.addPage();
    return 22;
  }
  return y;
}

function drawCover(doc: jsPDF) {
  const w = pageW(doc);
  const h = pageH(doc);
  // Background band
  doc.setFillColor(...BRAND.navy);
  doc.rect(0, 0, w, h, "F");
  // Accent stripe
  doc.setFillColor(...BRAND.accent);
  doc.rect(0, h / 2 - 1, w, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("GLOBALTEC EDUCACIONAL", 20, 30);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(180, 200, 230);
  doc.text("Documentação Funcional do ERP", 20, 36);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(34);
  doc.setTextColor(255, 255, 255);
  doc.text("Catálogo de", 20, h / 2 - 18);
  doc.text("Funcionalidades", 20, h / 2 - 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.setTextColor(200, 215, 235);
  doc.text(
    "Tudo o que já está implementado e funcionando no sistema,",
    20,
    h / 2 + 10,
  );
  doc.text("organizado por área, módulo e capacidade.", 20, h / 2 + 16);

  // Stats row
  const statsY = h / 2 + 34;
  const stats = [
    ["Versão", SYSTEM_VERSION],
    ["Módulos", String(totalModules())],
    ["Capacidades", String(totalCapabilities())],
    ["Atualizado", SYSTEM_UPDATED],
  ];
  const colW = (w - 40) / stats.length;
  stats.forEach(([k, v], i) => {
    const x = 20 + i * colW;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(150, 175, 210);
    doc.text(String(k).toUpperCase(), x, statsY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(255, 255, 255);
    doc.text(String(v), x, statsY + 8);
  });

  // Footer of cover
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(150, 175, 210);
  doc.text("Emitido em " + new Date().toLocaleString("pt-BR"), 20, h - 18);
  doc.text("Kosmus · IA interna da Globaltec", w - 20, h - 18, { align: "right" });
}

function drawSectionHeader(doc: jsPDF, title: string, subtitle: string, y: number) {
  const w = pageW(doc);
  doc.setFillColor(...BRAND.navy);
  doc.rect(14, y, w - 28, 14, "F");
  doc.setFillColor(...BRAND.accent);
  doc.rect(14, y, 3, 14, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(title, 22, y + 9);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(190, 210, 230);
  doc.text(subtitle, w - 18, y + 9, { align: "right", maxWidth: w / 1.8 });
  return y + 20;
}

function drawTOC(doc: jsPDF) {
  doc.addPage();
  let y = 22;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...BRAND.text);
  doc.text("Sumário", 14, y);
  y += 8;
  doc.setDrawColor(...BRAND.border);
  doc.line(14, y, pageW(doc) - 14, y);
  y += 6;

  FEATURE_GROUPS.forEach((g, gi) => {
    y = ensureSpace(doc, y, 10);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(...BRAND.navy);
    doc.text(`${gi + 1}. ${g.group}`, 14, y);
    y += 5;
    g.items.forEach((m) => {
      y = ensureSpace(doc, y, 6);
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9.5);
      doc.setTextColor(...BRAND.muted);
      doc.text(`• ${m.title} — ${m.tagline}`, 20, y);
      y += 5;
    });
    y += 3;
  });
}

function drawModule(doc: jsPDF, moduleTitle: string, m: (typeof FEATURE_GROUPS)[number]["items"][number], y: number) {
  y = ensureSpace(doc, y, 26);
  // Module title bar
  doc.setFillColor(...BRAND.light);
  doc.rect(14, y, pageW(doc) - 28, 11, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(...BRAND.navy);
  doc.text(moduleTitle, 18, y + 7.5);
  if (m.route) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...BRAND.accent);
    doc.text(m.route, pageW(doc) - 18, y + 7.5, { align: "right" });
  }
  y += 14;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9.5);
  doc.setTextColor(...BRAND.text);
  const tagline = doc.splitTextToSize(m.tagline, pageW(doc) - 32);
  doc.text(tagline, 18, y);
  y += tagline.length * 4.5 + 1;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...BRAND.muted);
  doc.text(`Público-alvo: ${m.audience}`, 18, y);
  y += 6;

  // Details as small autoTables
  m.details.forEach((d) => {
    y = ensureSpace(doc, y, 24);
    autoTable(doc, {
      startY: y,
      margin: { left: 18, right: 18 },
      head: [[d.title]],
      body: [[d.description]],
      theme: "plain",
      styles: { fontSize: 9, cellPadding: { top: 0, bottom: 1.5, left: 0, right: 0 } },
      headStyles: { fontStyle: "bold", textColor: BRAND.navy, fontSize: 9.5 },
      bodyStyles: { textColor: BRAND.text },
    });
    y = (doc as any).lastAutoTable.finalY + 1;
    autoTable(doc, {
      startY: y,
      margin: { left: 22, right: 18 },
      body: d.items.map((it) => [{ content: "•", styles: { textColor: BRAND.accent, fontStyle: "bold", cellWidth: 4 } }, it]),
      theme: "plain",
      styles: { fontSize: 9, cellPadding: { top: 0.6, bottom: 0.6, left: 0, right: 0 }, textColor: BRAND.text },
    });
    y = (doc as any).lastAutoTable.finalY + 3;
  });

  // Bottom separator
  doc.setDrawColor(...BRAND.border);
  doc.setLineWidth(0.2);
  doc.line(14, y, pageW(doc) - 14, y);
  return y + 5;
}

export function exportSystemFeaturesPdf() {
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  // Cover
  drawCover(doc);

  // TOC
  drawTOC(doc);

  // Content
  FEATURE_GROUPS.forEach((g, gi) => {
    doc.addPage();
    let y = 22;
    y = drawSectionHeader(doc, `${gi + 1}. ${g.group}`, g.blurb, y);
    g.items.forEach((m, mi) => {
      y = drawModule(doc, `${gi + 1}.${mi + 1} ${m.title}`, m, y);
    });
  });

  footer(doc);
  doc.save(`globaltec-erp-funcionalidades-v${SYSTEM_VERSION}.pdf`);
}