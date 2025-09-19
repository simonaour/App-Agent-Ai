"use client"

import { useState, useEffect } from "react"
import { usePathname } from 'next/navigation';
import youtubeLogo from "@/images/youtube.png";
import tiktokLogo from "@/images/tiktok.png";
import instagramLogo from "@/images/instagram.png";
import logoapp from '@/images/vi.png';
import logotext from '@/images/vidalyze.png';

import {
  Play,
  Moon,
  Sun,
  User,
  LogOut,
  Menu,
  X,
  Shield,
  Zap,
  Target,
  Users,
  Clock,
  ArrowRight,
  Star,
  BarChart3,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import "./badge.css"
import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  const [darkMode, setDarkMode] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [user, setUser] = useState<{name: string, photo?: string} | null>(null)

  // 🔹 Récupérer les infos du user connecté
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("jwt");
      if (!token) return;

      try {
        const res = await fetch("http://localhost:8083/api/user/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Impossible de récupérer l'utilisateur");
        const data = await res.json();
        setUser(data);
      } catch (err) {
        console.error(err);
        setIsAuthenticated(false);
        localStorage.removeItem("jwt");
      }
    };

    if (isAuthenticated) fetchUser();
  }, [isAuthenticated]);

  const features = [
    { icon: <Shield className="feature-icon" style={{ color: "#3b82f6" }} />, title: "Analyse Multi-modale", description: "Analyse complète de vos vidéos, audio, textes et images en une seule fois" },
    { icon: <Zap className="feature-icon" style={{ color: "#eab308" }} />, title: "Temps Réel", description: "Résultats instantanés avec système de notation en temps réel" },
    { icon: <Target className="feature-icon" style={{ color: "#22c55e" }} />, title: "Corrections Ciblées", description: "Recommandations précises pour optimiser votre contenu" },
    { icon: <BarChart3 className="feature-icon" style={{ color: "#a855f7" }} />, title: "Moteur de Règles", description: "Spécialisé pour chaque plateforme (YouTube, TikTok, Instagram)" },
  ]

  const platforms = [
    { name: "YouTube", logo: youtubeLogo, color: "platform-youtube", users: "2.7B", rules: "150+" },
    { name: "TikTok", logo: tiktokLogo, color: "platform-tiktok", users: "1.7B", rules: "120+" },
    { name: "Instagram", logo: instagramLogo, color: "platform-instagram", users: "2.4B", rules: "100+" },
  ]

  const stats = [
    { label: "Contenus Analysés", value: "50K+", icon: <Play className="stat-icon" /> },
    { label: "Violations Évitées", value: "12K+", icon: <Shield className="stat-icon" /> },
    { label: "Créateurs Protégés", value: "2.5K+", icon: <Users className="stat-icon" /> },
    { label: "Temps Moyen d'Analyse", value: "< 30s", icon: <Clock className="stat-icon" /> },
  ]

  const testimonials = [
    { name: "Salaheddine Bacha", role: "YouTubeur Gaming", avatar: "/placeholder.svg?height=40&width=40", content: "Vidalyze m'a sauvé de 3 démonétisations cette année. Un outil indispensable !", rating: 5 },
    { name: "Walid Bahad", role: "Créateur TikTok", avatar: "/placeholder.svg?height=40&width=40", content: "L'analyse en temps réel me permet d'ajuster mon contenu avant publication.", rating: 5 },
    { name: "Nasr ELyamami", role: "Influenceur Instagram", avatar: "/placeholder.svg?height=40&width=40", content: "Interface intuitive et recommandations très précises. Je recommande !", rating: 5 },
  ]

  const pathname = usePathname();

  return (
    <div className={`app-container ${darkMode ? "dark-mode" : ""}`}>
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-content flex items-center gap-0">
            <div className="navbar-logo">
              <div className="logo-icon">
                <Image src={logoapp.src} alt='image' width={60} height={60} />
              </div>
              <span className="logo-text">
                <Image src={logotext.src} alt='text' width={120} height={120} />
              </span>
            </div>

            <div className="navbar-nav-desktop">
              <div className="nav-links">
                {["Home","Plateforms", "Reports", "Settings"].map((item) => {
                  let route = "/";
                  if (item === "Home") route = "/";
                  if (item === "Plateforms") route = "/plateforms";
                  if (item === "Reports") route = "/reports";
                  if (item === "Settings") route = "/settings";

                  return (
                    <Link
                      key={item}
                      href={route}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        pathname === route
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

            <div className="navbar-actions">
              <button className="dark-mode-toggle" onClick={() => setDarkMode(!darkMode)}>
                {darkMode ? <Sun className="toggle-icon" /> : <Moon className="toggle-icon" />}
              </button>

              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="user-menu-trigger">
                      <Avatar className="user-avatar">
                        {user?.photo ? (
                          <AvatarImage src={`data:image/jpeg;base64,${user.photo}`} alt={user.name} />
                        ) : (
                          <AvatarFallback>
                            {user?.name ? user.name.split(" ").map(n => n[0]).join("") : "U"}
                          </AvatarFallback>
                        )}
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="user-menu-content" align="end">
                    <DropdownMenuItem>
                      <User className="menu-icon" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => {
                        localStorage.removeItem("jwt");
                        setIsAuthenticated(false);
                        window.location.href = "/login";
                      }}
                    >
                      <LogOut className="menu-icon" />
                      Déconnexion
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button onClick={() => setIsAuthenticated(true)}>Sign In</Button>
              )}

              <div className="mobile-menu-button">
                <button className="mobile-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                  {mobileMenuOpen ? <X className="toggle-icon" /> : <Menu className="toggle-icon" />}
                </button>
              </div>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="mobile-menu">
              <div className="mobile-nav-links">
                {["Home", "Platformes", "Reports", "Settings"].map((item) => (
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
      {}
      <section className="hero-section">
        <div className="hero-container">
          <div className="hero-badge-container">
            <button className="buttona">
           <div className="blob1"></div>
             <div className="blob2"></div>
           <div className="inner">Agent AI Intelligent </div>
</button>

          </div>

          <h1 className="hero-title">
            Premier <span className="hero-gradient-text">Agent AI Intelligent</span>
          </h1>

          <p className="hero-description">
            Analysez automatiquement vos vidéos, audio, textes et images pour éviter la démonétisation, la réduction de
            portée et les suspensions de compte sur toutes les plateformes sociales.
          </p>

          <div className="hero-buttons">
            <Link href="/" className="btn-primary inline-flex items-center">
            Commencer l'analyse
         <ArrowRight className="btn-icon ml-2" />
            </Link>
            <button className="btn-secondary">
              Voir la démo
              <Play className="btn-icon" />
            </button>
          </div>
        </div>
      </section>

      {}
      <section className="stats-section">
        <div className="stats-container">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-icon-container">{stat.icon}</div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="features-section">
        <div className="features-container">
          <div className="section-header">
            <h2 className="section-title">Fonctionnalités Avancées</h2>
            <p className="section-description">
              Notre agent IA utilise les dernières technologies pour analyser et protéger votre contenu
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <Card key={index} className="feature-card">
                <CardContent className="feature-card-content">
                  <div className="feature-icon-container">{feature.icon}</div>
                  <h3 className="feature-title">{feature.title}</h3>
                  <p className="feature-description">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="platforms-section">
        <div className="platforms-container">
          <div className="section-header">
            <h2 className="section-title">Plateformes Supportées</h2>
            <p className="section-description">Moteur de règles spécialisé pour chaque plateforme sociale</p>
          </div>

          <div className="platforms-grid">
            {platforms.map((platform, index) => (
              <Card key={index} className="platform-card">
                <CardContent className="platform-card-content">
                  <div className={`platform-logo ${platform.color}`}>
                    <img src={platform.logo.src || "/placeholder.svg"} alt={platform.name} className="platform-img" />
                  </div>
                  <h3 className="platform-name">{platform.name}</h3>
                  <div className="platform-stats">
                    <div className="platform-stat">{platform.users} utilisateurs</div>
                    <div className="platform-stat">{platform.rules} règles analysées</div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="testimonials-section">
        <div className="testimonials-container">
          <div className="section-header">
            <h2 className="section-title">Ce que disent nos utilisateurs</h2>
          </div>

          <div className="testimonials-grid">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="testimonial-card">
                <CardContent className="testimonial-content">
                  <div className="testimonial-header">
                    <Avatar className="testimonial-avatar">
                      <AvatarImage src={testimonial.avatar || "/placeholder.svg"} alt={testimonial.name} />
                      <AvatarFallback>
                        {testimonial.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="testimonial-info">
                      <div className="testimonial-name">{testimonial.name}</div>
                      <div className="testimonial-role">{testimonial.role}</div>
                    </div>
                  </div>
                  <div className="testimonial-rating">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="star-icon" />
                    ))}
                  </div>
                  <p className="testimonial-text">"{testimonial.content}"</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {}
      <section className="cta-section">
        <div className="cta-container">
          <h2 className="cta-title">Prêt à protéger votre contenu ?</h2>
          <p className="cta-description">Rejoignez des milliers de créateurs qui font confiance à Vidalyze</p>
          <div className="cta-buttons">
            <button className="cta-btn-primary">
              Commencer gratuitement
              <ArrowRight className="btn-icon" />
            </button>
            <button className="cta-btn-secondary">Contacter l'équipe</button>
          </div>
        </div>
      </section>

      {}
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-content">
            <div className="footer-logo">
              <div className="footer-logo-icon">
<img src={logoapp.src}  />
              </div>
              <span className="footer-logo-text">Vidalyze</span>
            </div>
            <div className="footer-copyright">© 2025 Vidalyze. Tous droits réservés.</div>
          </div>
        </div>
      </footer>
    </div>
  )
}
