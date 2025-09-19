"use client"

import type React from "react"
import { useState, useRef, useCallback } from "react"
import { Upload, Play, AlertTriangle, CheckCircle, XCircle, Moon, Sun, User, LogOut, Menu, X } from "lucide-react"
import "./App.css"

type Platform = "youtube" | "tiktok" | "instagram"

interface FormData {
  title: string
  description: string
  file: File | null
}

interface Violation {
  id: string
  type: string
  severity: "low" | "medium" | "high"
  recommendation: string
}

const mockViolations: Violation[] = [
  {
    id: "1",
    type: "Inappropriate Language",
    severity: "medium",
    recommendation: "Consider removing or censoring explicit language to comply with platform guidelines.",
  },
  {
    id: "2",
    type: "Copyright Content",
    severity: "high",
    recommendation: "Replace copyrighted music with royalty-free alternatives or obtain proper licensing.",
  },
  {
    id: "3",
    type: "Misleading Information",
    severity: "low",
    recommendation: "Add disclaimers or fact-check claims to improve content accuracy.",
  },
]

// Button Component
const Button: React.FC<{
  children: React.ReactNode
  onClick?: () => void
  disabled?: boolean
  variant?: "primary" | "secondary" | "ghost"
  size?: "sm" | "md" | "lg"
  className?: string
}> = ({ children, onClick, disabled = false, variant = "primary", size = "md", className = "" }) => {
  const baseClasses =
    "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"

  const variantClasses = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary:
      "bg-gray-200 text-gray-900 hover:bg-gray-300 focus:ring-gray-500 dark:bg-gray-700 dark:text-gray-100 dark:hover:bg-gray-600",
    ghost:
      "text-gray-600 hover:text-gray-900 hover:bg-gray-100 dark:text-gray-300 dark:hover:text-white dark:hover:bg-gray-700",
  }

  const sizeClasses = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-6 py-3 text-base",
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
    >
      {children}
    </button>
  )
}

// Input Component
const Input: React.FC<{
  type?: string
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  className?: string
}> = ({ type = "text", placeholder, value, onChange, className = "" }) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white ${className}`}
    />
  )
}

// Textarea Component
const Textarea: React.FC<{
  placeholder?: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  rows?: number
  className?: string
}> = ({ placeholder, value, onChange, rows = 3, className = "" }) => {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className={`w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none ${className}`}
    />
  )
}

// Card Components
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 ${className}`}
    >
      {children}
    </div>
  )
}

const CardHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">{children}</div>
}

const CardTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  return <h3 className={`text-lg font-semibold text-gray-900 dark:text-white ${className}`}>{children}</h3>
}

const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  return <div className={`px-6 py-4 ${className}`}>{children}</div>
}

// Badge Component
const Badge: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {children}
    </span>
  )
}

// Avatar Component
const Avatar: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => {
  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden bg-gray-100 rounded-full dark:bg-gray-600 ${className}`}
    >
      {children}
    </div>
  )
}

// Dropdown Component
const Dropdown: React.FC<{
  trigger: React.ReactNode
  children: React.ReactNode
  isOpen: boolean
  onToggle: () => void
}> = ({ trigger, children, isOpen, onToggle }) => {
  return (
    <div className="relative">
      <div onClick={onToggle} className="cursor-pointer">
        {trigger}
      </div>
      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg border border-gray-200 dark:border-gray-700 z-50">
          {children}
        </div>
      )}
    </div>
  )
}

const DropdownItem: React.FC<{ children: React.ReactNode; onClick: () => void }> = ({ children, onClick }) => {
  return (
    <div
      onClick={onClick}
      className="px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer flex items-center"
    >
      {children}
    </div>
  )
}

function App() {
  const [darkMode, setDarkMode] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [activePlatform, setActivePlatform] = useState<Platform>("youtube")
  const [formData, setFormData] = useState<FormData>({
    title: "",
    description: "",
    file: null,
  })
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [violations, setViolations] = useState<Violation[]>([])
  const [showResults, setShowResults] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type.startsWith("video/")) {
        setFormData((prev) => ({ ...prev, file }))
      }
    }
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (file.type.startsWith("video/")) {
        setFormData((prev) => ({ ...prev, file }))
      }
    }
  }

  const handleAnalyze = async () => {
    if (!formData.title || !formData.file) return

    setIsAnalyzing(true)
    setShowResults(false)

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 3000))

    setViolations(mockViolations)
    setShowResults(true)
    setIsAnalyzing(false)
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "high":
        return <XCircle className="w-4 h-4" />
      case "medium":
        return <AlertTriangle className="w-4 h-4" />
      case "low":
        return <CheckCircle className="w-4 h-4" />
      default:
        return null
    }
  }

  const platformColors = {
    youtube: "bg-red-500 hover:bg-red-600",
    tiktok: "bg-black hover:bg-gray-800",
    instagram: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
  }

  return (
    <div className={`min-h-screen transition-colors duration-200 ${darkMode ? "dark bg-gray-900" : "bg-gray-50"}`}>
      {/* Top Navbar */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">AI</span>
                </div>
                <span className="ml-2 text-xl font-semibold text-gray-900 dark:text-white">Compliance Agent</span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                {["Home", "Analyze", "Reports", "Settings"].map((item) => (
                  <a
                    key={item}
                    href="#"
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      item === "Analyze"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200"
                        : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>

            {/* Right side */}
            <div className="flex items-center space-x-4">
              {/* Dark mode toggle */}
              <Button variant="ghost" size="sm" onClick={() => setDarkMode(!darkMode)} className="p-2">
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </Button>

              {/* User menu */}
              {isAuthenticated ? (
                <Dropdown
                  isOpen={userMenuOpen}
                  onToggle={() => setUserMenuOpen(!userMenuOpen)}
                  trigger={
                    <Avatar className="h-8 w-8 cursor-pointer">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-300">JD</span>
                    </Avatar>
                  }
                >
                  <DropdownItem onClick={() => setUserMenuOpen(false)}>
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </DropdownItem>
                  <DropdownItem
                    onClick={() => {
                      setIsAuthenticated(false)
                      setUserMenuOpen(false)
                    }}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign out
                  </DropdownItem>
                </Dropdown>
              ) : (
                <Button onClick={() => setIsAuthenticated(true)}>Sign In</Button>
              )}

              {/* Mobile menu button */}
              <div className="md:hidden">
                <Button variant="ghost" size="sm" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden">
              <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-gray-200 dark:border-gray-700">
                {["Home", "Analyze", "Reports", "Settings"].map((item) => (
                  <a
                    key={item}
                    href="#"
                    className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                      item === "Analyze"
                        ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200"
                        : "text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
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

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Platform Tabs */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2 sm:gap-4">
            {(["youtube", "tiktok", "instagram"] as Platform[]).map((platform) => (
              <Button
                key={platform}
                onClick={() => setActivePlatform(platform)}
                variant={activePlatform === platform ? "primary" : "secondary"}
                className={`capitalize font-medium transition-all ${
                  activePlatform === platform
                    ? `${platformColors[platform]} text-white border-0`
                    : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-300 dark:border-gray-600"
                }`}
              >
                {platform}
              </Button>
            ))}
          </div>
        </div>

        {/* Content Form */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="capitalize">{activePlatform} Content Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Video Title */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Video Title</label>
                <Input
                  type="text"
                  placeholder="Enter your video title..."
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Upload Video (MP4)
                </label>
                <div
                  className={`relative border-2 border-dashed rounded-lg p-6 transition-colors ${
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
                    accept="video/*"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="text-center">
                    {formData.file ? (
                      <div className="flex items-center justify-center space-x-2">
                        <Play className="w-8 h-8 text-green-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{formData.file.name}</p>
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
                            <span className="font-medium text-blue-600 dark:text-blue-400">Click to upload</span> or
                            drag and drop
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">MP4 files only</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Video Description
                </label>
                <Textarea
                  placeholder="Enter your video description..."
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  rows={4}
                />
              </div>

              {/* Analyze Button */}
              <Button
                onClick={handleAnalyze}
                disabled={!formData.title || !formData.file || isAnalyzing}
                className="w-full"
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
            {showResults && violations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Analysis Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {violations.map((violation) => (
                      <div
                        key={violation.id}
                        className="p-4 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-gray-900 dark:text-white">{violation.type}</h4>
                          <Badge className={`${getSeverityColor(violation.severity)} flex items-center gap-1`}>
                            {getSeverityIcon(violation.severity)}
                            {violation.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300">{violation.recommendation}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {showResults && violations.length === 0 && (
              <Card>
                <CardContent className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Content Approved!</h3>
                  <p className="text-gray-600 dark:text-gray-300">
                    No violations detected. Your content meets platform guidelines.
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
