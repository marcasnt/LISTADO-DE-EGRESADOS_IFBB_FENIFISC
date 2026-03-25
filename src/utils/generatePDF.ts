import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { ifbbData } from "../data/ifbbData";
import { fenifiscData } from "../data/fenifiscData";

const IFBB_LOGO_URL = "https://ifbb-academy.com/wp-content/uploads/2022/12/ifbb-academy-logo-2023-2.png";
const FENIFISC_LOGO_URL = "https://fenifisc.com/wp-content/uploads/2024/12/FENIFISC-OFICIAL.webp";

// Helper to load an image as base64 for PDF embedding
function loadImageAsBase64(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/png"));
        } else {
          resolve(null);
        }
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    // Timeout fallback
    setTimeout(() => resolve(null), 3000);
    img.src = url;
  });
}

function buildGroupedTableBody(
  data: { nombre: string; curso: string }[],
  headerColor: [number, number, number],
  headerTextColor: [number, number, number],
  headerBgColor: [number, number, number]
) {
  const courseGroups: Record<string, string[]> = {};
  data.forEach((g) => {
    if (!courseGroups[g.curso]) courseGroups[g.curso] = [];
    courseGroups[g.curso].push(g.nombre);
  });

  const sortedCourses = Object.keys(courseGroups).sort();
  const tableBody: (string | object)[][] = [];
  let globalIndex = 1;

  sortedCourses.forEach((curso) => {
    tableBody.push([
      {
        content: `  ${curso.toUpperCase()}  -  ${courseGroups[curso].length} egresado(s)`,
        colSpan: 3,
        styles: {
          fillColor: headerBgColor,
          textColor: headerTextColor,
          fontStyle: "bold",
          fontSize: 10,
          cellPadding: 4,
          halign: "left",
        },
      },
    ]);

    courseGroups[curso].sort((a, b) => a.localeCompare(b, "es"));
    courseGroups[curso].forEach((nombre) => {
      tableBody.push([String(globalIndex), nombre, curso]);
      globalIndex++;
    });
  });

  return { tableBody, headerColor };
}

export async function generateIFBBPdf() {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Try loading logos
  const ifbbLogo = await loadImageAsBase64(IFBB_LOGO_URL);
  const fenifiscLogo = await loadImageAsBase64(FENIFISC_LOGO_URL);

  // Enhanced header background with gradient effect
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, pageWidth, 55, "F");
  
  // Accent lines
  doc.setFillColor(234, 179, 8);
  doc.rect(0, 55, pageWidth, 3, "F");
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 58, pageWidth, 1, "F");

  // Logos side by side
  if (ifbbLogo) {
    try {
      doc.addImage(ifbbLogo, "PNG", 15, 8, 35, 35);
    } catch { /* fallback */ }
  }
  
  if (fenifiscLogo) {
    try {
      doc.addImage(fenifiscLogo, "PNG", pageWidth - 50, 8, 35, 35);
    } catch { /* fallback */ }
  }

  // Enhanced title section
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("ACADEMIA IFBB INTERNACIONAL", pageWidth / 2, 18, { align: "center" });

  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text("Registro Oficial de Egresados Certificados", pageWidth / 2, 28, { align: "center" });

  doc.setFontSize(11);
  doc.setTextColor(191, 219, 254);
  doc.text(`Total de Egresados: ${ifbbData.length}`, pageWidth / 2, 36, { align: "center" });

  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generado el: ${new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}`,
    pageWidth / 2, 44, { align: "center" }
  );
  
  doc.setFontSize(8);
  doc.text(`Página 1 de ${Math.ceil(ifbbData.length / 25)}`, pageWidth / 2, 50, { align: "center" });

  // Build table with enhanced styling
  const { tableBody } = buildGroupedTableBody(
    ifbbData,
    [30, 64, 175],
    [30, 58, 138],
    [239, 246, 255]
  );

  autoTable(doc, {
    startY: 62,
    head: [["#", "NOMBRE COMPLETO", "CURSO"]],
    body: tableBody as any,
    theme: "grid",
    styles: {
      fontSize: 9,
      cellPadding: 3,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [30, 64, 175],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 11,
      cellPadding: 5,
      halign: "center",
    },
    columnStyles: {
      0: { cellWidth: 12, halign: "center", fontStyle: "bold", textColor: [100, 116, 139] },
      1: { cellWidth: "auto", fontStyle: "bold" },
      2: { cellWidth: 55, fontSize: 8, textColor: [71, 85, 105] },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { top: 10, left: 15, right: 15 },
    didDrawPage: () => {
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `© ${new Date().getFullYear()} Academia IFBB Internacional - Todos los derechos reservados`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: "center" }
      );
    },
  });

  // Save PDF
  doc.save(`IFBB_Egresados_${new Date().toISOString().split('T')[0]}.pdf`);
}

export async function generateFENIFISCPdf() {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Try loading logos
  const fenifiscLogo = await loadImageAsBase64(FENIFISC_LOGO_URL);
  const ifbbLogo = await loadImageAsBase64(IFBB_LOGO_URL);

  // Enhanced header background
  doc.setFillColor(16, 185, 129);
  doc.rect(0, 0, pageWidth, 55, "F");
  
  // Accent lines
  doc.setFillColor(234, 179, 8);
  doc.rect(0, 55, pageWidth, 3, "F");
  doc.setFillColor(34, 197, 94);
  doc.rect(0, 58, pageWidth, 1, "F");

  // Logos side by side
  if (fenifiscLogo) {
    try {
      doc.addImage(fenifiscLogo, "PNG", 15, 8, 35, 35);
    } catch { /* fallback */ }
  }
  
  if (ifbbLogo) {
    try {
      doc.addImage(ifbbLogo, "PNG", pageWidth - 50, 8, 35, 35);
    } catch { /* fallback */ }
  }

  // Enhanced title section
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("ACADEMIA FENIFISC", pageWidth / 2, 18, { align: "center" });

  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.text("Registro Oficial de Egresados Certificados", pageWidth / 2, 28, { align: "center" });

  doc.setFontSize(11);
  doc.setTextColor(191, 219, 254);
  doc.text(`Total de Egresados: ${fenifiscData.length}`, pageWidth / 2, 36, { align: "center" });

  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generado el: ${new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}`,
    pageWidth / 2, 44, { align: "center" }
  );
  
  doc.setFontSize(8);
  doc.text(`Página 1 de ${Math.ceil(fenifiscData.length / 20)}`, pageWidth / 2, 50, { align: "center" });

  // Build table with enhanced styling
  const { tableBody } = buildGroupedTableBody(
    fenifiscData,
    [16, 185, 129],
    [16, 185, 129],
    [239, 246, 255]
  );

  autoTable(doc, {
    startY: 62,
    head: [["#", "NOMBRE COMPLETO", "CURSO"]],
    body: tableBody as any,
    theme: "grid",
    styles: {
      fontSize: 9,
      cellPadding: 3,
      lineColor: [226, 232, 240],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [16, 185, 129],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 11,
      cellPadding: 5,
      halign: "center",
    },
    columnStyles: {
      0: { cellWidth: 12, halign: "center", fontStyle: "bold", textColor: [100, 116, 139] },
      1: { cellWidth: "auto", fontStyle: "bold" },
      2: { cellWidth: 55, fontSize: 8, textColor: [71, 85, 105] },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { top: 10, left: 15, right: 15 },
    didDrawPage: () => {
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `© ${new Date().getFullYear()} Academia FENIFISC - Todos los derechos reservados`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: "center" }
      );
    },
  });

  // Save PDF
  doc.save(`FENIFISC_Egresados_${new Date().toISOString().split('T')[0]}.pdf`);
}

export async function generateBothPdf() {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "letter" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Try loading logos
  const ifbbLogo = await loadImageAsBase64(IFBB_LOGO_URL);
  const fenifiscLogo = await loadImageAsBase64(FENIFISC_LOGO_URL);

  // Enhanced header background
  doc.setFillColor(75, 85, 99);
  doc.rect(0, 0, pageWidth, 55, "F");
  
  // Accent lines
  doc.setFillColor(234, 179, 8);
  doc.rect(0, 55, pageWidth, 3, "F");
  doc.setFillColor(59, 130, 246);
  doc.rect(0, 58, pageWidth, 1, "F");

  // Logos side by side
  if (ifbbLogo) {
    try {
      doc.addImage(ifbbLogo, "PNG", 15, 8, 30, 30);
    } catch { /* fallback */ }
  }
  
  if (fenifiscLogo) {
    try {
      doc.addImage(fenifiscLogo, "PNG", pageWidth - 45, 8, 30, 30);
    } catch { /* fallback */ }
  }

  // Enhanced title section
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("REGISTRO COMBINADO DE EGRESADOS", pageWidth / 2, 18, { align: "center" });

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Academia IFBB Internacional & Academia FENIFISC", pageWidth / 2, 28, { align: "center" });

  doc.setFontSize(10);
  doc.setTextColor(191, 219, 254);
  doc.text(`Total: ${ifbbData.length + fenifiscData.length} egresados`, pageWidth / 2, 36, { align: "center" });

  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(
    `Generado el: ${new Date().toLocaleDateString("es-ES", { year: "numeric", month: "long", day: "numeric" })}`,
    pageWidth / 2, 44, { align: "center" }
  );
  
  doc.setFontSize(8);
  doc.text(`Página 1 de ${Math.ceil((ifbbData.length + fenifiscData.length) / 30)}`, pageWidth / 2, 50, { align: "center" });

  // IFBB Section
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 64, 175);
  doc.text("ACADEMIA IFBB INTERNACIONAL", 15, 70);

  const { tableBody: ifbbBody } = buildGroupedTableBody(
    ifbbData,
    [30, 64, 175],
    [30, 58, 138],
    [239, 246, 255]
  );

  autoTable(doc, {
    startY: 75,
    head: [["#", "NOMBRE COMPLETO", "CURSO"]],
    body: ifbbBody as any,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: 2,
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [30, 64, 175],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
      cellPadding: 3,
      halign: "center",
    },
    margin: { left: 15, right: 15 },
  });

  // FENIFISC Section
  const finalY = (doc as any).lastAutoTable?.finalY || 75;
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(16, 185, 129);
  doc.text("ACADEMIA FENIFISC", 15, finalY + 10);

  const { tableBody: fenifiscBody } = buildGroupedTableBody(
    fenifiscData,
    [16, 185, 129],
    [16, 185, 129],
    [239, 246, 255]
  );

  autoTable(doc, {
    startY: finalY + 15,
    head: [["#", "NOMBRE COMPLETO", "CURSO"]],
    body: fenifiscBody as any,
    theme: "grid",
    styles: {
      fontSize: 8,
      cellPadding: 2,
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    headStyles: {
      fillColor: [16, 185, 129],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 9,
      cellPadding: 3,
      halign: "center",
    },
    margin: { left: 15, right: 15 },
    didDrawPage: () => {
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `© ${new Date().getFullYear()} Academia IFBB & FENIFISC - Todos los derechos reservados`,
        pageWidth / 2,
        doc.internal.pageSize.getHeight() - 10,
        { align: "center" }
      );
    },
  });

  // Save PDF
  doc.save(`Egresados_Combinado_${new Date().toISOString().split('T')[0]}.pdf`);
}
