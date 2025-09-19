"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Moon, Sun, User, LogOut, Menu, X, ArrowRight, CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import Link from "next/link"
import Image from "next/image";
import "./platform.css";

import logoapp from "../../images/vi.png";
import logotext from '@/images/vidalyze.png';

import youtubeLogo from "@/images/youtube.png";
import tiktokLogo from "@/images/tiktok.png";
import instagramLogo from "@/images/instagram.png";

export default function PlatformsPage() {
  const pathname = usePathname()
  const router = useRouter()
  const [darkMode, setDarkMode] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null)


  function slugify(name: string) {
  return name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // supprime accents
    .replace(/\s+/g, "-")           // remplace espaces par des tirets
}

  const platforms = [
    {
      name: "YouTube",
      logo: youtubeLogo,
      color: "platform-youtube",
      users: "2.7B",
      rules: "150+",
      description: "Plateforme de partage vidéo la plus populaire au monde",
      features: ["Monétisation AdSense", "YouTube Shorts", "Live Streaming", "Community Posts"],
      riskLevel: "Élevé",
      commonIssues: ["Contenu violent", "Droits d'auteur", "Spam", "Contenu trompeur"],
    },
    {
      name: "TikTok",
      logo: tiktokLogo,
      color: "platform-tiktok",
      users: "1.7B",
      rules: "120+",
      description: "Plateforme de vidéos courtes et de contenu viral",
      features: ["Vidéos courtes", "Effets AR", "Duets", "Live Streaming"],
      riskLevel: "Très Élevé",
      commonIssues: ["Contenu inapproprié", "Harcèlement", "Désinformation", "Contenu dangereux"],
    },
    {
      name: "Instagram",
      logo: instagramLogo,
      color: "platform-instagram",
      users: "2.4B",
      rules: "100+",
      description: "Plateforme de partage de photos et vidéos",
      features: ["Stories", "Reels", "IGTV", "Shopping"],
      riskLevel: "Modéré",
      commonIssues: ["Nudité", "Harcèlement", "Spam", "Faux comptes"],
    },
  ]

  const handlePlatformSelect = (platformName: string) => {
    setSelectedPlatform(platformName)
    // Rediriger vers la page d'analyse avec la plateforme sélectionnée
    router.push(`/${slugify(platformName)}`)
  }

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "Très Élevé":
        return "text-red-600 bg-red-100"
      case "Élevé":
        return "text-orange-600 bg-orange-100"
      case "Modéré":
        return "text-yellow-600 bg-yellow-100"
      default:
        return "text-gray-600 bg-gray-100"
    }
  }

  return (
    <div className={`app-container ${darkMode ? "dark-mode" : ""}`}>
      <style jsx>{`
        .app-container {
          min-height: 100vh;
          color: #1a202c;
          transition: all 0.3s ease;
        }

        .dark-mode {
          background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
          color: #f7fafc;
        }

        .navbar {
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.2);
          position: sticky;
          top: 0;
          z-index: 50;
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

        .navbar-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 4rem;
        }

        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .logo-icon img {
          width: 2rem;
          height: 2rem;
        }

        .logo-text {
          font-size: 1.5rem;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .navbar-nav-desktop {
          display: none;
        }

        @media (min-width: 768px) {
          .navbar-nav-desktop {
            display: block;
          }
        }

        .nav-links {
          display: flex;
          gap: 0.5rem;
        }

        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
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
          color: black;
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2rem;
          }
        }

        .hero-gradient-text {
    background: linear-gradient(to right, var(--color-primary), var(--color-purple));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .hero-description {
          font-size: 1.25rem;
          color: rgba(0, 0, 0, 0.9);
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
          color: black;
        }

        .section-description {
          font-size: 1.125rem;
          color: rgba(0, 0, 0, 0.8);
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
          width: 1.1rem;
          height: 1.1rem;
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

      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-content">
            {/* Logo */}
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

            {/* Desktop Navigation */}
            <div className="navbar-nav-desktop">
              <div className="nav-links">
                {["Home", "Plateforms", "Reports", "Settings"].map((item) => {
                  let route = "/"
                  if (item === "Home") route = "/"
                  if (item === "Plateforms") route = "/plateforms"
                  if (item === "Reports") route = "/reports";
                  if (item === "Settings") route = "/settings";
                 
                  const isActive = pathname === route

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
                  )
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="navbar-actions">
              {/* Dark mode toggle */}
              <button className="dark-mode-toggle" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <Sun className="toggle-icon" /> : <Moon className="toggle-icon" />}
              </button>

              {/* User menu */}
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

              {/* Mobile menu button */}
              <div className="mobile-menu-button">
                <button className="mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                  {mobileMenuOpen ? <X className="toggle-icon" /> : <Menu className="toggle-icon" />}
                </button>
              </div>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="mobile-menu">
              <div className="mobile-nav-links">
                {["Home", "Plateforms", "Reports", "Settings"].map((item) => (
                  <a
                    key={item}
                    href="#"
                    className={`mobile-nav-link ${item === "Plateforms" ? "mobile-nav-link-active" : ""}`}
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-container">
          <h1 className="hero-title">
            Choisissez votre <span className="hero-gradient-text">Plateforme</span>
          </h1>
          <p className="hero-description">
            Sélectionnez la plateforme sociale que vous souhaitez analyser. Chaque plateforme dispose de règles et
            d'algorithmes spécifiques que notre IA maîtrise parfaitement.
          </p>
        </div>
      </section>

      {/* Platforms Section */}
<section className="platforms-section">
  <div className="platforms-container">
    <div className="section-header">
      <h2 className="section-title">Plateformes Disponibles</h2>
      <p className="section-description">
        Moteur de règles spécialisé et optimisé pour chaque plateforme sociale
      </p>
    </div>

    <div className="platforms-grid">
      {platforms.map((platform, index) => (
        <Card 
          key={index} 
          className="platform-card" 
          onClick={() => handlePlatformSelect(platform.name)}
        >
          <CardContent className="platform-card-content">
            
            {/* Logo */}
            <div className="platform-logo">
              <Image
                src={platform.logo.src}
                alt={platform.name}
                width={56}
                height={56}
                className="platform-img"
              />
            </div>

            {/* Nom + Description */}
            <div className="platform-info">
              <h3>{platform.name}</h3>
              <p className="platform-description">{platform.description}</p>
            </div>

            {/* Stats */}
            <div className="platform-stats">
              <div className="platform-stat">{platform.users} utilisateurs</div>
              <div className="platform-stat">{platform.rules} règles analysées</div>
            </div>

            {/* Fonctionnalités */}
            <div className="platform-features">
              <h4>Fonctionnalités principales :</h4>
              <div className="features-list">
                {platform.features.map((feature, idx) => (
                  <div key={idx} className="feature-item">
                    <CheckCircle className="feature-icon" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Risque */}
            <div className="platform-risk">
              <span className="risk-label">Niveau de risque :</span>
              <Badge className={`risk-badge ${getRiskColor(platform.riskLevel)}`}>
                {platform.riskLevel}
              </Badge>
            </div>

            {/* Bouton */}
            <div className="platform-action">
              <Link href={`/${slugify(platform.name)}`}>
                <button className="select-btn">
                  Analyser sur {platform.name}
                  <ArrowRight className="btn-icon" />
                </button>
              </Link>
            </div>

          </CardContent>
        </Card>
      ))}
    </div>
  </div>
</section>

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-logo">
              <div className="">
   <Image
                src={logoapp.src}
                alt='image'
                width={60}
                height={60}
              />              </div>
              <span className="footer-logo-text">Vidalyze</span>
            </div>
            <div className="footer-copyright">© 2025 Vidalyze. Tous droits réservés.</div>
          </div>
        </div>
      </footer>


      {/* Footer */}

    </div>
  )
}
