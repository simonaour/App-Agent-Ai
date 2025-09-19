"use client"

import { useState, useRef } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, Shield, Eye, EyeOff, User, Mail, Lock, Upload } from "lucide-react"
import "./globals.css"
import robotLogin from "./signup.png"; 
import logotext from '@/images/vidalyze.png';
import styles from "./login.module.css"
import Image from "next/image"
import Link from "next/link"

export default function SignUpPage() {
  const router = useRouter()
  const [isDark, setIsDark] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptTerms: false,
    photo: null as File | null,
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, photo: e.target.files![0] }))
    }
  }

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true)
    else if (e.type === "dragleave") setDragActive(false)
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFormData(prev => ({ ...prev, photo: e.dataTransfer.files[0] }))
    }
  }

  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      alert("Les mots de passe ne correspondent pas !")
      return
    }

    try {
      const bodyFormData = new FormData()
      // correspond exactement aux paramètres backend
      bodyFormData.append("name", `${formData.firstName} ${formData.lastName}`)
      bodyFormData.append("email", formData.email)
      bodyFormData.append("passwordHash", formData.password)
      if (formData.photo) {
        bodyFormData.append("photo", formData.photo)
      }

      const response = await fetch("http://localhost:8083/api/auth/register", {
        method: "POST",
        body: bodyFormData,
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(errorText || "Erreur lors de l’inscription")
      }

      const data = await response.json()
      console.log("Utilisateur créé :", data)
      alert("Compte créé avec succès ✅")
      router.push("/login")
    } catch (error: any) {
      console.error("Erreur:", error)
      alert(`Échec de l’inscription : ${error.message}`)
    }
  }

  return (
    <div className={`signup-container ${isDark ? "dark" : ""}`}>
      <div className="signup-layout">
        {/* Hero Section */}
        <div className="hero-section">
          <div className="hero-overlay" />
          <div className="decoration decoration-1" />
          <div className="decoration decoration-2" />
          <div className="decoration decoration-3" />
          <div className="hero-content">
            <div className="hero-text">
              <div className="hero-image">
                <img src={robotLogin.src} alt="Robot IA Futuriste" className={styles.robotImage} />
              </div>
              <h2 className="hero-title">Rejoignez la Révolution IA</h2>
              <p className="hero-description">Créez votre compte et découvrez l'avenir de la protection numérique</p>
            </div>
          </div>
        </div>

        {/* Separator */}
        <div className="separator" />

        {/* Form Section */}
        <div className="form-section">
          <div className="form-container">
            <div className="form-header">
              <div className="brand">
                <Image src={logotext.src} alt="text" width={150} height={150} />
              </div>
              <h2 className="form-title">Créer un Compte</h2>
              <p className="form-description">Rejoignez des milliers d'utilisateurs qui font confiance à Vidalyze pour protéger leurs contenus</p>
            </div>

            <form onSubmit={handleSubmit} className="signup-form" encType="multipart/form-data">
              {/* Name Fields */}
              <div className="name-fields">
                <div className="field-group">
                  <label htmlFor="firstName" className="field-label">Prénom</label>
                  <div className="input-wrapper">
                    <User className="input-icon" />
                    <input id="firstName" name="firstName" type="text" placeholder="Jean" value={formData.firstName} onChange={handleInputChange} className="form-input" required />
                  </div>
                </div>
                <div className="field-group">
                  <label htmlFor="lastName" className="field-label">Nom</label>
                  <div className="input-wrapper">
                    <User className="input-icon" />
                    <input id="lastName" name="lastName" type="text" placeholder="Dupont" value={formData.lastName} onChange={handleInputChange} className="form-input" required />
                  </div>
                </div>
              </div>

              {/* Email Field */}
              <div className="field-group">
                <label htmlFor="email" className="field-label">Adresse Email</label>
                <div className="input-wrapper">
                  <Mail className="input-icon" />
                  <input id="email" name="email" type="email" placeholder="jean.dupont@example.com" value={formData.email} onChange={handleInputChange} className="form-input" required />
                </div>
              </div>

              {/* Password Field */}
              <div className="field-group">
                <label htmlFor="password" className="field-label">Mot de Passe</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" />
                  <input id="password" name="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={formData.password} onChange={handleInputChange} className="form-input password-input" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="password-toggle">{showPassword ? <EyeOff className="icon" /> : <Eye className="icon" />}</button>
                </div>
              </div>

              {/* Confirm Password Field */}
              <div className="field-group">
                <label htmlFor="confirmPassword" className="field-label">Confirmer le Mot de Passe</label>
                <div className="input-wrapper">
                  <Lock className="input-icon" />
                  <input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" value={formData.confirmPassword} onChange={handleInputChange} className="form-input password-input" required />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="password-toggle">{showConfirmPassword ? <EyeOff className="icon" /> : <Eye className="icon" />}</button>
                </div>
              </div>

              {/* Photo Upload Drag & Drop */}
              <div className="field-group">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Photo de Profil</label>
                <div
                  className={`relative border-2 border-dashed rounded-full w-32 h-32 flex items-center justify-center overflow-hidden cursor-pointer ${
                    dragActive
                      ? "border-blue-400 bg-blue-50 dark:bg-blue-900/20"
                      : "border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500"
                  }`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  {formData.photo ? (
                    <img
                      src={URL.createObjectURL(formData.photo)}
                      alt="Preview"
                      className="w-full h-full object-cover rounded-full"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <Upload className="w-12 h-12" />
                      <p className="text-xs mt-2 text-gray-600 dark:text-gray-400 text-center">
                        Cliquez ou glissez pour télécharger
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Terms */}
              <div className="terms-wrapper">
                <input type="checkbox" id="acceptTerms" checked={formData.acceptTerms} onChange={(e) => setFormData((prev) => ({ ...prev, acceptTerms: e.target.checked }))} className="terms-checkbox" />
                <label htmlFor="acceptTerms" className="terms-label">J'accepte les <a href="#" className="terms-link">conditions d'utilisation</a> et la <a href="#" className="terms-link">politique de confidentialité</a></label>
              </div>

              {/* Submit Button */}
              <button type="submit" className={`submit-button ${!formData.acceptTerms ? "disabled" : ""}`} disabled={!formData.acceptTerms}>
                Créer mon Compte
                <ArrowRight className="button-icon" />
              </button>
            </form>

            <div className="signin-link">
              <p className="signin-text">Vous avez déjà un compte ? <Link href="/login" className="signin-anchor">Se connecter</Link></p>
            </div>

            <div className="mobile-footer"><p className="footer-text">© 2025 Vidalyze. Tous droits réservés.</p></div>
          </div>
        </div>
      </div>
    </div>
  )
}
