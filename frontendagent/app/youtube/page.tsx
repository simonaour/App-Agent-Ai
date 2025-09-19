"use client";

import { nanoid } from "nanoid";
import React, { useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation"
import youtubeImg from "../../images/youtube.png";
import tiktokImg from "../../images/tiktok.png";
import instagramImg from "../../images/instagram.png";
import deleteImg from "../../images/decline.png";
import { useRouter } from "next/navigation";

import "./globals.css";
import "./badge.css";

import logoapp from "../../images/vi.png";
import logotext from '@/images/vidalyze.png';

import Image from "next/image";
import Link from "next/link";

import {
  Upload,
  Play,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Moon,
  Sparkles,
  Sun,
  User,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { StaticImageData } from "next/image";


interface FormData {
  title: string;
  description: string;
  file: File | null;
}

interface Violation {
  id: string;
  type: string;
  severity: "Low" | "Medium" | "High";
  recommendation: string;
}

interface AnalysisResult {
  violations: Violation[];
  summary: string;
}

export default function ContentComplianceAgent() {
  const [darkMode, setDarkMode] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  
  

  const router = useRouter();
  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    file: null,
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null
  );

  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("video/")) {
        setFormData((prev) => ({ ...prev, file }));
      }
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith("video/")) {
        setFormData((prev) => ({ ...prev, file }));
      }
    }
  };

  const getSeverityColor = (severity: string): string => {
    switch (severity.toLowerCase()) {
      case "high":
        return "bg-red-600 text-white";
      case "medium":
        return "bg-yellow-400 text-black";
      case "low":
        return "bg-green-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };
  
  const saveAnalysis = async (analysis: AnalysisResult) => {
  try {
    if (!formData.file) return;

    const formDataToSend = new FormData();
    formDataToSend.append("video", formData.file);
    formDataToSend.append("title", formData.title);
    formDataToSend.append("description", formData.description);
    formDataToSend.append("summary", analysis.summary);
    formDataToSend.append("violations", JSON.stringify(analysis.violations));

    const token = localStorage.getItem("token"); // récupère le JWT
    if (!token) throw new Error("Utilisateur non connecté");

    const response = await fetch("http://localhost:8083/api/save-analysis", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`, // ✅ ajout du JWT
      },
      credentials: "include",
      body: formDataToSend,
    });

    if (!response.ok) throw new Error(`Erreur sauvegarde: ${response.status}`);
    const result = await response.json();
    console.log("Analyse sauvegardée:", result);
  } catch (err) {
    console.error("Erreur lors de la sauvegarde:", err);
  }
};


  
  
  const askAgent = async () => {
  setIsAnalyzing(true);
  setAnalysisResult(null);

  try {
    if (!formData.file) {
      throw new Error("La vidéo est requise pour l'analyse combinée.");
    }

    const formDataToSend = new FormData();
    formDataToSend.append("video", formData.file);
    formDataToSend.append("title", formData.title);
    formDataToSend.append("description", formData.description);

    console.log("Envoi du formulaire au backend...", formDataToSend);

   const response = await fetch(
  "http://localhost:8083/api/analyse-completeyoutube",
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token") || ""}`, // ✅ ajout JWT
    },
    body: formDataToSend,
  }
);

    console.log("Status de la réponse :", response.status);

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const rawText = await response.text();
    console.log("Réponse brute complète du backend :", rawText);

    const startIndex = rawText.indexOf("{");
    const endIndex = rawText.lastIndexOf("}");
    console.log("startIndex:", startIndex, "endIndex:", endIndex);

    if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
      throw new Error("❌ JSON mal formé ou introuvable dans la réponse");
    }

    const cleanText = rawText.substring(startIndex, endIndex + 1).trim();
    const sanitizedText = cleanText.replace(/\r?\n/g, "\\n");
    console.log("Clean JSON text:", sanitizedText);

    let parsed;
    try {
      parsed = JSON.parse(sanitizedText);
      console.log("Objet JSON analysé :", parsed);

      if (!parsed.summary) {
        console.warn("⚠️ Le champ 'summary' est absent ou vide !");
      }
    } catch (e) {
      console.error("Erreur lors du parsing JSON :", e);
      console.log("Texte qui a provoqué l'erreur :", sanitizedText);
      throw e;
    }

    const json: AnalysisResult = {
      violations: Array.isArray(parsed.violations) ? parsed.violations : [],
      summary: parsed.summary || "⚠️ Résumé non disponible.",
    };

    console.log("Résultat final analysé :", json);

    setAnalysisResult(json);

    await saveAnalysis(json);
  } catch (error) {
    console.error("Erreur API:", error);
    setAnalysisResult({
      violations: [],
      summary: "❌ Erreur pendant l’analyse.",
    });
  } finally {
    setIsAnalyzing(false);
  }
};


  const platformColors = {
    youtube: "bg-red-500 hover:bg-red-600",
    tiktok: "bg-black hover:bg-gray-800",
    instagram:
      "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${
        darkMode ? "dark bg-gray-900" : "bg-gray-50"
      }`}
    >
      {
    }
        <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-content flex items-center gap-0">
            {}
            <div className="navbar-logo">
              <div className="logo-icon ">
              <Image
                src={logoapp.src}
                alt='image'
                width={60}
                height={60}
              />
              </div>
              <span className="logo-text">
                <Image
                src={logotext.src}
                alt='text'
                width={120}
                height={120}
              />
              </span>
            </div>

            {}
   <div className="navbar-nav-desktop">
      <div className="nav-links">
        {["Home","Plateforms", "Reports", "Settings"].map((item) => {
          let route = "/";
           if (item === "Home") route = "/";
          
            if (item === "Plateforms") route = "/plateforms";
        if (item === "Reports") route = "/reports";
          if (item === "Settings") route = "/settings";
          

          const pathname = usePathname();
         const isActive = pathname === route;

          return (
            <Link
              key={item}
              href={route}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              item === "Plateforms"
                ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200"
                : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
            >
              {item}
            </Link>
          );
        })}
      </div>
    </div>

            {}
            <div className="navbar-actions">
              {}
              <button className="dark-mode-toggle" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <Sun className="toggle-icon" /> : <Moon className="toggle-icon" />}
              </button>

              {}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="user-menu-trigger">
                      <Avatar className="user-avatar">
                        <AvatarImage src="/placeholder.svg?height=32&width=32" alt="User" />
                        <AvatarFallback>JD</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="user-menu-content" align="end">
                    <DropdownMenuItem>
                      <User className="menu-icon" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setIsAuthenticated(false)}>
                      <LogOut className="menu-icon" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button onClick={() => setIsAuthenticated(true)}>Sign In</Button>
              )}

              {}
              <div className="mobile-menu-button">
                <button className="mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                  {mobileMenuOpen ? <X className="toggle-icon" /> : <Menu className="toggle-icon" />}
                </button>
              </div>
            </div>
          </div>

          {}
          {mobileMenuOpen && (
            <div className="mobile-menu">
              <div className="mobile-nav-links">
                {["Home", "Analyze", "Reports", "Settings"].map((item) => (
                  <a
                    key={item}
                    href="#"
                    className={`mobile-nav-link ${item === "Home" ? "mobile-nav-link-active" : ""}`}
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>
      <br />

        <div className="text-center mb-8">
                <div className="flex items-center justify-center mb-4">
                 
        <img src={youtubeImg.src} className="w-12 h-12 object-contain" alt="Instagram" />
      
      
                </div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                  Youtube Analyzer
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Ensure your Youtube posts comply with community guidelines
                </p>
              </div>

    

       
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 px-4 sm:px-6 lg:px-8">
        <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
          <CardHeader>
            <CardTitle className="text-gray-900 dark:text-white capitalize flex items-center gap-2">
              <Image
                src={youtubeImg.src}
                alt='image'
                width={32}
                height={32}
              />
              Youtube Analyzer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
             
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Video Title
              </label>
              <Input
                type="text"
                required
                placeholder="Enter your video title..."
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
                className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>

             
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Upload Video (MP4)
              </label>
              <div
                className={`relative border-2 border-dashed rounded-lg p-6 ${
                  dragActive
                    ? "border-blue-400 bg-blue-50 dark:bg-blue-900/20"
                    : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  required
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="text-center">
                  {formData.file ? (
                    <div className="flex items-center justify-center space-x-2">
                      <Play className="w-8 h-8 text-green-500" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {formData.file.name}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {(formData.file.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Upload className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="mt-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          <span className="font-medium text-blue-600 dark:text-blue-400">
                            Click to upload
                          </span>{" "}
                          or drag and drop
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500">
                          MP4 files only
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

             
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Video Description
              </label>
              <Textarea
                required
                placeholder="Enter your video description..."
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows={4}
                className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
              />
            </div>

             
          <Button
  onClick={askAgent}
  disabled={
    (!formData.description && !formData.title) || isAnalyzing
  }
  style={{
    width: "100%",
    backgroundColor: "#FF0000",
    color: "white",
    cursor: (!formData.description && !formData.title) || isAnalyzing ? "not-allowed" : "pointer",
    opacity: (!formData.description && !formData.title) || isAnalyzing ? 0.7 : 1,
    transition: "background-color 0.3s ease",
  }}
  onMouseEnter={e => {
    if (!e.currentTarget.disabled) {
      e.currentTarget.style.backgroundColor = "#CC0000";
    }
  }}
  onMouseLeave={e => {
    if (!e.currentTarget.disabled) {
      e.currentTarget.style.backgroundColor = "#FF0000";
    }
  }}
>
  {isAnalyzing ? (
    <>
      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
      Analyzing Content...
    </>
  ) : (
    "Analyze Content"
  )}
</Button>

          </CardContent>
        </Card>

         
        <div className="space-y-6">
           
          {analysisResult && analysisResult.violations.length > 0 && (
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 cardrejec">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">
                  Analyze Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex justify-center mb-4">
                  <img
                    src={deleteImg.src}
                    alt="Croix rouge"
                    className="mx-auto mb-4"
                    style={{ width: "60px", height: "60px" }}
                  />
                </div>

                 
                <div className="space-y-4">
                  {analysisResult.violations.map(
                    ({ id, type, severity, recommendation }) => {
                      
                      console.log("Sévérité  :", severity);
                      const uniqueKey = nanoid();

                      return (
                        <div
                          key={uniqueKey}
                          className="p-4 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium text-gray-900 dark:text-black">
                              {type}
                            </h4>
                            <span className={`badge ${severity.toLowerCase()}`}>
                              {severity}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {recommendation}
                          </p>
                        </div>
                      );
                    }
                  )}
                </div>
              </CardContent>
            </Card>
          )}

           
          {analysisResult && analysisResult.violations.length === 0 && (
            <Card className="bg dark:bg-gray-800 border-gray-200 dark:border-gray-700 cardappr ">
              <CardContent className="text-center py-8">
                <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                <h3 className="text-lg  font-bold text-gray-900 dark:text-white mb-2 ">
                  Content Approved!
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  No violations detected. Your content meets platform
                  guidelines.
                </p>
              </CardContent>
            </Card>
          )}

           
          {analysisResult && (
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700  ">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">
                  Summary
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-gray-900 dark:text-white">
                  {analysisResult.summary}
                </p>
              </CardContent>
            </Card>
          )}

           
          {!analysisResult && (
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
              <CardContent className="text-gray-900 dark:text-white py-6 text-center">
                Aucun résultat à afficher.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
