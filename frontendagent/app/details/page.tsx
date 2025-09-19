"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { FileText, Download, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { generatePDFReport } from "./pdf-generator"

// Types pour les données
interface Violation {
  id: number
  analysis_id: number
  type: string
  severity: "Low" | "Medium" | "High"
  recommendation: string
  detected_at: string
}

interface VideoAnalysis {
  id: number
  user_id: number
  platform_id: number
  title: string
  description: string
  file_path: string
  summary: string
  status: "approved" | "rejected" | "pending"
  created_at: string
}

// Données d'exemple fournies
const sampleData = {
  violations: [
    {
      id: 16,
      analysis_id: 16,
      type: "Insulte Détectée",
      severity: "Low" as const,
      recommendation: "Le mot 'merde' est considéré comme vulgaire et pourrait entraîner une sanction.",
      detected_at: "2025-09-12 18:03:54",
    },
  ],
  videoAnalysis: {
    id: 16,
    user_id: 10,
    platform_id: 2,
    title: "merde",
    description: "dssd dssdds",
    file_path: "bandicam 2025-09-04 02-59-49-627.mp4",
    summary: "3 violation(s) détectée(s) dans le texte et/ou la vidéo",
    status: "rejected" as const,
    created_at: "2025-09-12 18:03:54",
  },
}

export default function VideoAnalysisReport() {
  const [isGenerating, setIsGenerating] = useState(false)
  const { violations, videoAnalysis } = sampleData

  const handleGeneratePDF = async () => {
    setIsGenerating(true)
    try {
      await generatePDFReport(violations, videoAnalysis)
    } catch (error) {
      console.error("Erreur lors de la génération du PDF:", error)
    } finally {
      setIsGenerating(false)
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "High":
        return "destructive"
      case "Medium":
        return "secondary"
      case "Low":
        return "outline"
      default:
        return "outline"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "pending":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* En-tête */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold text-foreground">Rapport d'Analyse Vidéo - Modération de Contenu</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Système automatisé de détection d'insultes et de langage offensant dans le contenu vidéo
          </p>
        </div>

        {/* Informations générales */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Informations Générales
            </CardTitle>
            <CardDescription>Résumé de l'analyse effectuée</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Date d'analyse</p>
              <p className="text-lg font-semibold">{new Date(videoAnalysis.created_at).toLocaleDateString("fr-FR")}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">ID Analyse</p>
              <p className="text-lg font-semibold">#{videoAnalysis.id}</p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Statut</p>
              <div className="flex items-center gap-2">
                {getStatusIcon(videoAnalysis.status)}
                <Badge variant={videoAnalysis.status === "rejected" ? "destructive" : "default"}>
                  {videoAnalysis.status.toUpperCase()}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Violations détectées */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Violations Détectées
            </CardTitle>
            <CardDescription>Liste des violations identifiées lors de l'analyse</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium">ID</th>
                    <th className="text-left p-3 font-medium">Type</th>
                    <th className="text-left p-3 font-medium">Sévérité</th>
                    <th className="text-left p-3 font-medium">Recommandation</th>
                    <th className="text-left p-3 font-medium">Détecté le</th>
                  </tr>
                </thead>
                <tbody>
                  {violations.map((violation) => (
                    <tr key={violation.id} className="border-b hover:bg-muted/50">
                      <td className="p-3">{violation.id}</td>
                      <td className="p-3 font-medium">{violation.type}</td>
                      <td className="p-3">
                        <Badge variant={getSeverityColor(violation.severity)}>{violation.severity}</Badge>
                      </td>
                      <td className="p-3 text-sm max-w-md">{violation.recommendation}</td>
                      <td className="p-3 text-sm">{new Date(violation.detected_at).toLocaleString("fr-FR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Informations de la vidéo */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Informations de la Vidéo Analysée
            </CardTitle>
            <CardDescription>Métadonnées de la vidéo soumise à l'analyse</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3 font-medium">Propriété</th>
                    <th className="text-left p-3 font-medium">Valeur</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">ID</td>
                    <td className="p-3">{videoAnalysis.id}</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">User ID</td>
                    <td className="p-3">{videoAnalysis.user_id}</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">Platform ID</td>
                    <td className="p-3">{videoAnalysis.platform_id}</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">Titre</td>
                    <td className="p-3 font-medium">{videoAnalysis.title}</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">Description</td>
                    <td className="p-3">{videoAnalysis.description}</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">Fichier</td>
                    <td className="p-3 font-mono text-sm">{videoAnalysis.file_path}</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">Résumé</td>
                    <td className="p-3">{videoAnalysis.summary}</td>
                  </tr>
                  <tr className="border-b hover:bg-muted/50">
                    <td className="p-3 font-medium">Statut</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        {getStatusIcon(videoAnalysis.status)}
                        <Badge variant={videoAnalysis.status === "rejected" ? "destructive" : "default"}>
                          {videoAnalysis.status.toUpperCase()}
                        </Badge>
                      </div>
                    </td>
                  </tr>
                  <tr className="hover:bg-muted/50">
                    <td className="p-3 font-medium">Créé le</td>
                    <td className="p-3">{new Date(videoAnalysis.created_at).toLocaleString("fr-FR")}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Conclusion */}
        <Card>
          <CardHeader>
            <CardTitle>Conclusion et Recommandations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
              <h4 className="font-semibold text-destructive mb-2">Analyse Complétée - Contenu Rejeté</h4>
              <p className="text-sm">
                L'analyse a détecté {violations.length} violation(s) dans le contenu soumis. Le contenu a été
                automatiquement rejeté en raison de la présence de langage inapproprié.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-semibold">Recommandations :</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Réviser le contenu pour supprimer le langage offensant détecté</li>
                <li>Respecter les conditions d'utilisation de la plateforme</li>
                <li>Soumettre à nouveau après correction du contenu</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Bouton de génération PDF */}
        <div className="flex justify-center">
          <Button onClick={handleGeneratePDF} disabled={isGenerating} size="lg" className="gap-2">
            <Download className="h-4 w-4" />
            {isGenerating ? "Génération en cours..." : "Télécharger le Rapport PDF"}
          </Button>
        </div>
      </div>
    </div>
  )
}
