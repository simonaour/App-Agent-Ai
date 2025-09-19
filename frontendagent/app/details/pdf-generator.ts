"use client"

import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface Violation {
  id: number;
  analysis_id: number;
  type: string;
  severity: "Low" | "Medium" | "High";
  recommendation: string;
  detected_at: string;
}

interface VideoAnalysis {
  id: number;
  user_id: number;
  platform_id: number;
  title: string;
  description: string;
  file_path: string;
  summary: string;
  status: "approved" | "rejected" | "pending";
  created_at: string;
}

export const generatePDFReport = async (violations: Violation[], videoAnalysis: VideoAnalysis) => {
  const doc = new jsPDF();

  // Titre
  doc.setFontSize(18);
  doc.text("Rapport d'Analyse Vidéo", 14, 20);

  doc.setFontSize(12);
  doc.text(`Titre de la vidéo : ${videoAnalysis.title}`, 14, 30);
  doc.text(`Résumé : ${videoAnalysis.summary}`, 14, 36);
  doc.text(`Statut : ${videoAnalysis.status.toUpperCase()}`, 14, 42);
  doc.text(`Date : ${new Date(videoAnalysis.created_at).toLocaleString("fr-FR")}`, 14, 48);

  // Violations
  if (violations.length > 0) {
    autoTable(doc, {
      startY: 60,
      head: [["ID", "Type", "Sévérité", "Recommandation", "Détecté le"]],
      body: violations.map(v => [
        v.id.toString(),
        v.type,
        v.severity,
        v.recommendation,
        new Date(v.detected_at).toLocaleString("fr-FR"),
      ]),
      styles: { fontSize: 10 },
      headStyles: { fillColor: [220, 220, 220] },
    });
  } else {
    doc.text("Aucune violation détectée.", 14, 60);
  }

  // Télécharger le PDF
  doc.save(`rapport_video_${videoAnalysis.id}.pdf`);
};
