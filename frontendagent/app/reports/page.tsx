"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import youtubeLogo from "@/images/youtube.png"
import tiktokLogo from "@/images/tiktok.png"
import instagramLogo from "@/images/instagram.png"
import logoapp from "@/images/vi.png"
import logotext from "@/images/vidalyze.png"

import {
  Moon,
  Sun,
  User,
  LogOut,
  Menu,
  X,
  Clock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  MoreVertical,
  Edit3,
  Trash2,
  Calendar,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import Link from "next/link"
import Image from "next/image"

import "./badge.css"
import "./report.css"

interface Report {
  id: number
  title: string
  platform: { name: string }
  status: string
  createdAt: string
  violations: { id: number; severity?: string }[]
  duration?: string
  score?: number
}

export default function ReportsPage() {
  const pathname = usePathname()
  const [darkMode, setDarkMode] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(true)
  const [editingReport, setEditingReport] = useState<number | null>(null)
  const [editTitle, setEditTitle] = useState("")
  const [dropdownOpen, setDropdownOpen] = useState<number | null>(null)

  const [reports, setReports] = useState<Report[]>([])

  useEffect(() => {
    fetch("http://localhost:8083/api/reports")
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} - ${res.statusText}`)
        }
        return res.json()
      })
      .then((data) => {
        const severityWeights: Record<string, number> = {
          high: 30,
          medium: 15,
          low: 5,
        }

        const mappedReports = data.map((r: any) => {
          let score = 100
          r.violations?.forEach((v: any) => {
            const weight = severityWeights[v.severity?.toLowerCase()] || 0
            score -= weight
          })
          score = Math.max(0, Math.min(100, score))

          return {
            id: r.id,
            title: "Analyse " + r.platformName,
            platform: { name: r.platformName || "youtube" },
            status: r.status,
            createdAt: r.createdAt,
            violations: r.violations || [],
            duration: "00:00",
            score,
          }
        })

        setReports(mappedReports)
      })
      .catch((err) => console.error("Fetch error:", err))
  }, [])

  // --- Fonctions utilitaires ---
  const handleRename = (reportId: number, newTitle: string) => {
    setReports(
      reports.map((report) =>
        report.id === reportId ? { ...report, title: newTitle } : report
      )
    )
    setEditingReport(null)
    setEditTitle("")
  }

  const handleDelete = (reportId: number) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer ce rapport ?")) {
      setReports(reports.filter((report) => report.id !== reportId))
    }
    setDropdownOpen(null)
  }

  const startEdit = (report: Report) => {
    setEditingReport(report.id)
    setEditTitle(report.title)
    setDropdownOpen(null)
  }

  const getPlatformLogo = (platform: { name: string }) => {
    switch (platform.name.toLowerCase()) {
      case "youtube":
        return youtubeLogo.src
      case "tiktok":
        return tiktokLogo.src
      case "instagram":
        return instagramLogo.src
      default:
        return "/generic-platform-logo.png"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="status-icon status-completed" />
      case "processing":
        return <Clock className="status-icon status-processing" />
      case "rejected":
        return <XCircle className="status-icon status-failed" />
      default:
        return <Clock className="status-icon" />
    }
  }

  const getScoreClass = (score: number) => {
    if (score >= 90) return "score-high"
    if (score >= 70) return "score-medium"
    if (score >= 50) return "score-low"
    return "score-very-low"
  }

  const getStatusClass = (status: string) => {
    switch (status) {
      case "approved":
        return "status-completed"
      case "processing":
        return "status-processing"
      case "rejected":
        return "status-failed"
      default:
        return ""
    }
  }

  const themeClass = darkMode ? "dark" : "light"

  return (
    <div className={`container ${themeClass}`}>
      {/* Navigation */}
      <nav className="navbar">
        <div className="navbar-container">
          <div className="navbar-content flex items-center gap-0">
            <div className="navbar-logo">
              <div className="logo-icon ">
                <Image src={logoapp.src} alt="image" width={60} height={60} />
              </div>
              <span className="logo-text">
                <Image
                  src={logotext.src}
                  alt="text"
                  width={120}
                  height={120}
                />
              </span>
            </div>

            <div className="navbar-nav-desktop">
              <div className="nav-links">
                {["Home", "Plateforms", "Reports", "Settings"].map((item) => {
                  let route = "/"
                  if (item === "Plateforms") route = "/plateforms"
                  if (item === "Reports") route = "/reports"
                  if (item === "Settings") route = "/settings"

                  const isActive = pathname === route

                  return (
                    <Link
                      key={item}
                      href={route}
                      className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        item === "Reports"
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

            <div className="navbar-actions">
              <button
                className="dark-mode-toggle"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? (
                  <Sun className="toggle-icon" />
                ) : (
                  <Moon className="toggle-icon" />
                )}
              </button>

              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="user-menu-trigger">
                      <Avatar className="user-avatar">
                        <AvatarImage
                          src="/placeholder.svg?height=32&width=32"
                          alt="User"
                        />
                        <AvatarFallback>JD</AvatarFallback>
                      </Avatar>
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className="user-menu-content"
                    align="end"
                  >
                    <DropdownMenuItem>
                      <User className="menu-icon" />
                      Profile
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => setIsAuthenticated(false)}
                    >
                      <LogOut className="menu-icon" />
                      Sign out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button onClick={() => setIsAuthenticated(true)}>Sign In</Button>
              )}

              <div className="mobile-menu-button">
                <button
                  className="mobile-toggle"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? (
                    <X className="toggle-icon" />
                  ) : (
                    <Menu className="toggle-icon" />
                  )}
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
                    className={`mobile-nav-link ${
                      item === "Reports" ? "mobile-nav-link-active" : ""
                    }`}
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Reports Header */}
      <section className="reports-header">
        <div className="reports-header-content">
          <div className="reports-header-text">
            <h1>Mes Rapports d&apos;Analyse</h1>
            <p>
              Consultez tous vos rapports d&apos;analyse de contenu et leurs
              résultats détaillés
            </p>
          </div>
          <div className="reports-stats">
            <div className="stat-card">
              <span className="stat-number">{reports.length}</span>
              <span className="stat-label">Total</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">
                {reports.filter((r) => r.status === "approved").length}
              </span>
              <span className="stat-label">Terminés</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">
                {reports.filter((r) => r.status === "processing").length}
              </span>
              <span className="stat-label">En cours</span>
            </div>
          </div>
        </div>
      </section>

      {/* Reports Grid */}
      <section className={`reports-section ${themeClass}`}>
        <div className="reports-grid">
          <div className="reports-cards">
            {reports.map((report) => (
              <div key={report.id} className={`report-card ${themeClass}`}>
                <div className="report-card-header">
                  <div className="platform-info">
                    <img
                      src={getPlatformLogo(report.platform)}
                      alt={report.platform.name}
                      className="platform-logo"
                    />
                    <span className={`platform-name ${themeClass}`}>
                      {report.platform.name}
                    </span>
                  </div>

                  {isAdmin && (
                    <DropdownMenu
                      open={dropdownOpen === report.id}
                      onOpenChange={(open) =>
                        setDropdownOpen(open ? report.id : null)
                      }
                    >
                      <DropdownMenuTrigger asChild>
                        <button className={`menu-button ${themeClass}`}>
                          <MoreVertical />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => startEdit(report)}>
                          <Edit3 className="mr-2 h-4 w-4" /> Renommer
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(report.id)}
                          className="text-red-500"
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                <div className="report-card-content">
                  {editingReport === report.id ? (
                    <div>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className={`edit-input ${themeClass}`}
                        onKeyDown={(e) => {
                          if (e.key === "Enter")
                            handleRename(report.id, editTitle)
                        }}
                        autoFocus
                      />
                      <div className="edit-buttons">
                        <button
                          onClick={() => handleRename(report.id, editTitle)}
                          className="edit-button save"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => setEditingReport(null)}
                          className="edit-button cancel"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ) : (
                    <h3 className="report-title">{report.title}</h3>
                  )}

                  <div className="status-info">
                    {getStatusIcon(report.status)}
                    <span
                      className={`status-text ${getStatusClass(report.status)}`}
                    >
                      {report.status === "approved"
                        ? "Terminé"
                        : report.status === "processing"
                        ? "En cours"
                        : "Échec"}
                    </span>
                  </div>

                  <div className="report-meta">
                    <div className={`meta-item ${themeClass}`}>
                      <Calendar className="meta-icon" />
                      <span>
                        {new Date(report.createdAt).toLocaleDateString("fr-FR")}
                      </span>
                    </div>
                    <div className={`meta-item ${themeClass}`}>
                      <Clock className="meta-icon" />
                      <span>{report.duration}</span>
                    </div>
                  </div>

                  {report.status === "approved" && (
                    <div className={`score-section ${themeClass}`}>
                      <div className="score-info">
                        <span className={`score-label ${themeClass}`}>
                          Score:
                        </span>
                        <span
                          className={`score-value ${getScoreClass(
                            report.score || 0
                          )}`}
                        >
                          {report.score}/100
                        </span>
                      </div>
                      <div className="violations-info">
                        <AlertTriangle className="violations-icon" />
                        <span className={`violations-text ${themeClass}`}>
                          {report.violations.length} violation
                          {report.violations.length !== 1 ? "s" : ""}
                        </span>
                      </div>
                    </div>
                  )}

                  <button className="details-button">Voir les détails</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`footer ${themeClass}`}>
        <div className="footer-content">
          <div className="footer-inner">
            <div className="footer-brand">
              <img
                src={logoapp.src}
                alt="Vidalyze"
                className="footer-logo"
              />
              <span className="footer-title">Vidalyze</span>
            </div>
            <div className={`footer-copyright ${themeClass}`}>
              © 2025 Vidalyze. Tous droits réservés.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

