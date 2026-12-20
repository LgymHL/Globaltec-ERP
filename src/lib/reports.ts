import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import { formatBRL, parseBRL } from "@/lib/purchase-helpers";
import type { StageApproval, TaskCompletion } from "@/context/ApprovalsContext";
import { formatApprovalLine } from "@/context/ApprovalsContext";
import type { Project, Task } from "@/data";

export type PurchaseReportRow = {
  date: string;
  item: string;
  category: string;
  project: string;
  requestedBy: string;
  total: string; // BRL string
};

function nowStamp() {
  return new Date().toLocaleString("pt-BR");
}

function brandHeader(doc: jsPDF, title: string, subtitle?: string) {
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("GLOBALTEC", 14, 14);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("ERP — Relatório", doc.internal.pageSize.getWidth() - 14, 14, { align: "right" });
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(title, 14, 32);
  if (subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(80, 80, 80);
    doc.text(subtitle, 14, 38);
    doc.setTextColor(0, 0, 0);
  }
}

// ---------- Financial Report (Compras) ----------

export function exportPurchaseReportPdf(opts: {
  rows: PurchaseReportRow[];
  periodLabel: string;
  filename?: string;
}) {
  const { rows, periodLabel } = opts;
  const doc = new jsPDF();
  brandHeader(doc, "Relatório Financeiro de Compras", `Período: ${periodLabel} · Emitido em ${nowStamp()}`);

  const body = rows.map((r) => [r.date, r.item, r.category, r.project, r.requestedBy, r.total]);
  const total = rows.reduce((s, r) => s + parseBRL(r.total), 0);

  autoTable(doc, {
    startY: 44,
    head: [["Data", "Item", "Categoria", "Projeto", "Solicitante", "Valor"]],
    body,
    foot: [["", "", "", "", "Total", formatBRL(total)]],
    styles: { fontSize: 9 },
    headStyles: { fillColor: [30, 41, 59], textColor: 255 },
    footStyles: { fillColor: [241, 245, 249], textColor: 15, fontStyle: "bold" },
    columnStyles: { 5: { halign: "right" } },
  });

  doc.save(opts.filename ?? `relatorio-compras-${Date.now()}.pdf`);
}

export function exportPurchaseReportXlsx(opts: {
  rows: PurchaseReportRow[];
  filename?: string;
}) {
  const { rows } = opts;
  const aoa: (string | number)[][] = [
    ["Data", "Item", "Categoria", "Projeto", "Solicitante", "Valor"],
    ...rows.map((r) => [r.date, r.item, r.category, r.project, r.requestedBy, parseBRL(r.total)]),
  ];
  const total = rows.reduce((s, r) => s + parseBRL(r.total), 0);
  aoa.push(["", "", "", "", "Total", total]);

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  // Format the value column as currency
  const range = XLSX.utils.decode_range(ws["!ref"]!);
  for (let R = 1; R <= range.e.r; ++R) {
    const cell = ws[XLSX.utils.encode_cell({ r: R, c: 5 })];
    if (cell && typeof cell.v === "number") cell.z = '"R$" #,##0.00';
  }
  ws["!cols"] = [{ wch: 12 }, { wch: 36 }, { wch: 14 }, { wch: 22 }, { wch: 22 }, { wch: 14 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Compras");
  XLSX.writeFile(wb, opts.filename ?? `relatorio-compras-${Date.now()}.xlsx`);
}

// ---------- Project Execution Report ----------

export function exportProjectExecutionPdf(opts: {
  project: Project;
  periodLabel: string;
  completedTasks: Array<Task & { completion?: TaskCompletion }>;
  pendingTasks: Task[];
  approvals: StageApproval[];
}) {
  const { project, periodLabel, completedTasks, pendingTasks, approvals } = opts;
  const doc = new jsPDF();
  brandHeader(doc, `Relatório de Execução — ${project.name}`, `Período: ${periodLabel} · Status: ${project.status} · Emitido em ${nowStamp()}`);

  let y = 46;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Tarefas concluídas", 14, y);
  y += 2;

  if (completedTasks.length === 0) {
    autoTable(doc, { startY: y + 2, body: [["Nenhuma tarefa concluída no período."]], styles: { fontSize: 9, textColor: 90 } });
  } else {
    autoTable(doc, {
      startY: y + 2,
      head: [["Tarefa", "Executor", "Conclusão", "Descrição"]],
      body: completedTasks.map((t) => [
        t.task,
        t.completion?.executor ?? t.assignee,
        t.completion ? new Date(t.completion.completedAt).toLocaleString("pt-BR") : t.deadline,
        t.completion?.description ?? "—",
      ]),
      styles: { fontSize: 9, cellWidth: "wrap" },
      headStyles: { fillColor: [30, 41, 59], textColor: 255 },
      columnStyles: { 3: { cellWidth: 70 } },
    });
  }

  y = (doc as any).lastAutoTable?.finalY ?? y + 10;
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Assinaturas digitais de etapas aprovadas", 14, y);
  if (approvals.length === 0) {
    autoTable(doc, { startY: y + 2, body: [["Nenhuma etapa aprovada registrada."]], styles: { fontSize: 9, textColor: 90 } });
  } else {
    autoTable(doc, {
      startY: y + 2,
      head: [["Etapa", "Registro"]],
      body: approvals.map((a) => [a.stage, formatApprovalLine(a)]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [30, 41, 59], textColor: 255 },
    });
  }

  y = (doc as any).lastAutoTable?.finalY ?? y + 10;
  y += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Pendências (tarefas ainda abertas)", 14, y);
  if (pendingTasks.length === 0) {
    autoTable(doc, { startY: y + 2, body: [["Sem pendências."]], styles: { fontSize: 9, textColor: 90 } });
  } else {
    autoTable(doc, {
      startY: y + 2,
      head: [["Tarefa", "Responsável", "Prazo", "Status"]],
      body: pendingTasks.map((t) => [t.task, t.assignee, t.deadline, t.status]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [30, 41, 59], textColor: 255 },
    });
  }

  doc.save(`relatorio-execucao-${project.name.replace(/\s+/g, "-").toLowerCase()}.pdf`);
}