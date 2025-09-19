"use client" ;

import { nanoid } from "nanoid";
import React, { useState, useRef, useCallback } from "react";
import { usePathname } from "next/navigation"
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Upload, ImageIcon, Video, CheckCircle, XCircle, AlertTriangle, Moon, Sun, User, LogOut, Menu, X, MapPin, Hash } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import logoapp from "../../images/vi.png";
import logotext from '@/images/vidalyze.png';
import deleteImg from "../../images/decline.png";
import instagramImg from "../../images/instagram.png";
import "./badge.css";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FormData {
  caption: string;
  hashtags: string;
  location: string;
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


interface FormData {
  caption: string;
  hashtags: string;
  location : string
  file : File | null;
}




export default function InstagramContentAnalyzer() {
  const [darkMode, setDarkMode] = useState(false);
  const pathname = usePathname();
  const [isAuthenticated, setIsAuthenticated] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();

  const [formData, setFormData] = useState<FormData>({
    caption: "",
    hashtags: "",
    location: "",
    file: null,
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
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
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        setFormData((prev) => ({ ...prev, file }));
      }
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type.startsWith("image/") || file.type.startsWith("video/")) {
        setFormData((prev) => ({ ...prev, file }));
      }
    }
  };

  const saveAnalysis = async (analysis: AnalysisResult) => {
  try {
    if (!formData.file) return;

    const formDataToSend = new FormData();
    formDataToSend.append("video", formData.file);
    formDataToSend.append("caption", formData.caption || "");
    formDataToSend.append("hashtags", formData.hashtags  || "");
    formDataToSend.append("location", formData.location  || "");
    formDataToSend.append("summary", analysis.summary);
    formDataToSend.append("violations", JSON.stringify(analysis.violations));

    const token = localStorage.getItem("token");
    if (!token) throw new Error("Utilisateur non connecté");

    const response = await fetch("http://localhost:8083/api/save-analysis-instagram", {
      
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`, // ✅ ajout JWT
      },
      
      body: formDataToSend,
    });

    if (!response.ok) throw new Error(`Erreur sauvegarde: ${response.status}`);
    const result = await response.json();
    console.log("Analyse Instagram sauvegardée:", result);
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
    formDataToSend.append("caption", formData.caption);
    formDataToSend.append("hashtags", formData.hashtags);
    formDataToSend.append("location", formData.location);

    const response = await fetch(
      "http://localhost:8083/api/analyse-completeinstagram",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`, // ✅ JWT aussi ici
        },
        body: formDataToSend,
      }
    );

    if (!response.ok) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const rawText = await response.text();
    console.log("Réponse brute complète du backend :", rawText);

    const startIndex = rawText.indexOf("{");
    const endIndex = rawText.lastIndexOf("}");
    if (startIndex === -1 || endIndex === -1 || endIndex <= startIndex) {
      throw new Error("❌ JSON mal formé ou introuvable dans la réponse");
    }

    const cleanText = rawText.substring(startIndex, endIndex + 1).trim();
    const sanitizedText = cleanText.replace(/\r?\n/g, "\\n");

    let parsed;
    try {
      parsed = JSON.parse(sanitizedText);
      console.log("Objet JSON analysé :", parsed);
    } catch (e) {
      console.error("Erreur lors du parsing JSON :", e);
      throw e;
    }

    const json: AnalysisResult = {
      violations: Array.isArray(parsed.violations) ? parsed.violations : [],
      summary: parsed.summary || "⚠️ Résumé non disponible.",
    };

    setAnalysisResult(json);

    // ✅ Sauvegarde comme dans YouTube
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


  const analyzeContent = async () => {
    setIsAnalyzing(true);
    setAnalysisResult(null);

    // Simulation d'analyse - remplacez par votre API réelle
    setTimeout(() => {
      // Exemple de résultats d'analyse
      const mockViolations: Violation[] = [];
      
      // Vérifications basiques pour la démo
      if (formData.hashtags.split('#').length > 31) {
        mockViolations.push({
          id: nanoid(),
          type: "Excessive Hashtags",
          severity: "Medium",
          recommendation: "Instagram allows maximum 30 hashtags per post. Consider reducing the number of hashtags."
        });
      }

      if (formData.caption.length > 2200) {
        mockViolations.push({
          id: nanoid(),
          type: "Caption Too Long",
          severity: "Low",
          recommendation: "Instagram captions are limited to 2,200 characters. Consider shortening your caption."
        });
      }

      // Vérification de contenu sensible (simulation)
      const sensitiveWords = ['spam', 'fake', 'scam'];
      const hasSensitiveContent = sensitiveWords.some(word => 
        formData.caption.toLowerCase().includes(word)
      );

      if (hasSensitiveContent) {
        mockViolations.push({
          id: nanoid(),
          type: "Potentially Harmful Content",
          severity: "High",
          recommendation: "Your content may contain words that could be flagged. Review and modify if necessary."
        });
      }

      const result: AnalysisResult = {
        violations: mockViolations,
        summary: mockViolations.length === 0 
          ? "✅ Your Instagram post looks great! No policy violations detected. Your content follows Instagram's community guidelines and is ready to be published."
          : `⚠️ Found ${mockViolations.length} potential issue(s) with your Instagram post. Please review the recommendations below to ensure your content complies with Instagram's policies.`
      };

      setAnalysisResult(result);
      setIsAnalyzing(false);
    }, 2000);
  };

  const getFileIcon = () => {
    if (!formData.file) return <Upload className="mx-auto h-12 w-12 text-gray-400" />;
    
    if (formData.file.type.startsWith("image/")) {
      return <ImageIcon className="w-8 h-8 text-blue-500" />;
    } else if (formData.file.type.startsWith("video/")) {
      return <Video className="w-8 h-8 text-purple-500" />;
    }
    return <Upload className="w-8 h-8 text-gray-400" />;
  };

  return (
    <div className={`min-h-screen transition-colors duration-200 ${darkMode ? "dark bg-gray-900" : "bg-gray-50"}`}>
      {/* Navigation */}
      <style jsx>{`
        .app-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: #1a202c;
          transition: all 0.3s ease;
        }

        .dark-mode {
          background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
          color: #f7fafc;
        }

       

        .dark-mode .navbar {
          background: rgba(26, 32, 44, 0.95);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .navbar-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1rem;
        }

       



        .dark-mode-toggle {
          padding: 0.5rem;
          border-radius: 0.5rem;
          background: transparent;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .dark-mode-toggle:hover {
          background: rgba(0, 0, 0, 0.1);
        }

        .toggle-icon {
          width: 1.25rem;
          height: 1.25rem;
        }

        .user-menu-trigger {
          background: none;
          border: none;
          cursor: pointer;
        }

        .user-avatar {
          width: 2rem;
          height: 2rem;
        }

        .mobile-menu-button {
          display: block;
        }

        @media (min-width: 768px) {
          .mobile-menu-button {
            display: none;
          }
        }

        .mobile-toggle {
          padding: 0.5rem;
          background: none;
          border: none;
          cursor: pointer;
        }

        .mobile-menu {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-top: 1px solid rgba(0, 0, 0, 0.1);
          padding: 1rem;
        }

        .dark-mode .mobile-menu {
          background: rgba(26, 32, 44, 0.95);
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .mobile-nav-links {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .mobile-nav-link {
          padding: 0.75rem 1rem;
          border-radius: 0.5rem;
          text-decoration: none;
          color: inherit;
          transition: all 0.2s;
        }

        .mobile-nav-link:hover {
          background: rgba(0, 0, 0, 0.1);
        }

        .mobile-nav-link-active {
          background: #3b82f6;
          color: white;
        }

        .hero-section {
          padding: 6rem 1rem 4rem;
          text-align: center;
        }

        .hero-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .hero-title {
          font-size: 3rem;
          font-weight: 800;
          margin-bottom: 1.5rem;
          color: white;
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2rem;
          }
        }

        .hero-gradient-text {
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-description {
          font-size: 1.25rem;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 2rem;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .platforms-section {
          padding: 4rem 1rem;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
        }

        .dark-mode .platforms-section {
          background: rgba(0, 0, 0, 0.2);
        }

        .platforms-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .section-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: white;
        }

        .section-description {
          font-size: 1.125rem;
          color: rgba(255, 255, 255, 0.8);
          max-width: 600px;
          margin: 0 auto;
        }

        .platforms-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
          margin-top: 3rem;
        }

        .platform-card {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          border-radius: 1rem;
          transition: all 0.3s ease;
          cursor: pointer;
          overflow: hidden;
        }

        .dark-mode .platform-card {
          background: rgba(26, 32, 44, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .platform-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
        }

        .platform-card-content {
          padding: 2rem;
        }

        .platform-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .platform-logo {
          width: 4rem;
          height: 4rem;
          border-radius: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0.75rem;
        }

        .platform-youtube {
          background: linear-gradient(135deg, #ff0000 0%, #cc0000 100%);
        }

        .platform-tiktok {
          background: linear-gradient(135deg, #000000 0%, #ff0050 100%);
        }

        .platform-instagram {
          background: linear-gradient(135deg, #e4405f 0%, #833ab4 50%, #fcb045 100%);
        }

        .platform-img {
          
          object-fit: contain;
        }

        .platform-info h3 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }

        .platform-description {
          color: #6b7280;
          margin-bottom: 1rem;
        }

        .dark-mode .platform-description {
          color: #9ca3af;
        }

        .platform-stats {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .platform-stat {
          background: #f3f4f6;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .dark-mode .platform-stat {
          background: #374151;
          color: #f9fafb;
        }

        .platform-features {
          margin-bottom: 1.5rem;
        }

        .platform-features h4 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 0.75rem;
          color: #374151;
        }

        .dark-mode .platform-features h4 {
          color: #f9fafb;
        }

        .features-list {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 0.5rem;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #6b7280;
        }

        .dark-mode .feature-item {
          color: #9ca3af;
        }

        .feature-icon {
          width: 1rem;
          height: 1rem;
          color: #10b981;
        }

        .platform-risk {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .risk-label {
          font-size: 0.875rem;
          font-weight: 600;
          color: #374151;
        }

        .dark-mode .risk-label {
          color: #f9fafb;
        }

        .risk-badge {
          padding: 0.25rem 0.75rem;
          border-radius: 9999px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .platform-action {
          width: 100%;
        }

        .select-btn {
          width: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 0.5rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
        }

        .select-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }

        .btn-icon {
          width: 1rem;
          height: 1rem;
        }

        .footer {
          background: rgba(0, 0, 0, 0.2);
          backdrop-filter: blur(10px);
          padding: 2rem 1rem;
          margin-top: 4rem;
        }

        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
        }

        .footer-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .footer-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .footer-logo-icon img {
          width: 1.5rem;
          height: 1.5rem;
        }

        .footer-logo-text {
          font-size: 1.25rem;
          font-weight: 700;
          color: white;
        }

        .footer-copyright {
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.875rem;
        }
      `}</style>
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Platform Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
           
  <img src={instagramImg.src} className="w-12 h-12 object-contain" alt="Instagram" />


          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Instagram Analyzer
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Ensure your Instagram posts comply with community guidelines
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Form Section */}
          <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <CardHeader>
              <CardTitle className="text-gray-900 dark:text-white flex items-center gap-2">
              <Image
                src={instagramImg.src}
                alt='image'
                width={32}
                height={32}
              />                Instagram Analyzer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Media Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Upload Media (Image/Video)
                </label>
                <div
                  className={`relative border-2 border-dashed rounded-lg p-6 ${
                    dragActive
                      ? "border-purple-400 bg-purple-50 dark:bg-purple-900/20"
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
                    accept="image/*,video/*"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="text-center">
                    {formData.file ? (
                      <div className="flex items-center justify-center space-x-2">
                        {getFileIcon()}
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
                        {getFileIcon()}
                        <div className="mt-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            <span className="font-medium text-purple-600 dark:text-purple-400">
                              Click to upload
                            </span>{" "}
                            or drag and drop
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            Images (JPG, PNG) or Videos (MP4, MOV)
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Caption */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Caption
                </label>
                <Textarea
                  placeholder="Write your Instagram caption here... Share your story, thoughts, or describe your post!"
                  value={formData.caption}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, caption: e.target.value }))
                  }
                  rows={4}
                  className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formData.caption.length}/2,200 characters
                </p>
              </div>

              {/* Hashtags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Hash className="w-4 h-4 inline mr-1" />
                  Hashtags
                </label>
                <Textarea
                  placeholder="#instagram #photography #lifestyle #love #instagood #photooftheday"
                  value={formData.hashtags}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, hashtags: e.target.value }))
                  }
                  rows={3}
                  className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {formData.hashtags.split('#').filter(tag => tag.trim()).length}/30 hashtags
                </p>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <MapPin className="w-4 h-4 inline mr-1" />
                  Location (Optional)
                </label>
                <Input
                  type="text"
                  placeholder="Add location... (e.g., Paris, France)"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, location: e.target.value }))
                  }
                  className="bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                />
              </div>

              {/* Analyze Button */}
              
               <Button
  onClick={askAgent}
  disabled={!formData.caption.trim() || isAnalyzing}
  className="instagram-button"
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

          {/* Results Section */}
          <div className="space-y-6">
           
          {analysisResult && analysisResult.violations.length > 0 && (
            <Card className="bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 cardrejec">
              <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">
                  Analyses Results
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
    </div>
  );
}
