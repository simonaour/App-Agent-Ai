"use client"

import type React from "react"
import { useState } from "react"
import { Eye, EyeOff, Mail, Lock, ArrowRight } from "lucide-react"
import Link from "next/link"
import styles from "./login.module.css"
import logotext from '@/images/vidalyze.png';
import robotLogin from "./llllogin.png"; 
import Image from "next/image";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isDark, setIsDark] = useState(false)
  const [error, setError] = useState(""); // <-- ici
 // You can connect this to your theme system

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault(); // Empêche le form submit classique
  setError(""); // reset erreur

  try {
    const response = await fetch("http://localhost:8083/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      setError("Email ou mot de passe incorrect");
      return;
    }

    const data = await response.json();
    localStorage.setItem("token", data.token); // stocke le JWT

    // Redirection frontend uniquement
    window.location.href = "/";

  } catch (err) {
    console.error(err);
    setError("Erreur lors de la connexion");
  }
};


  return (
    <div className={`${styles.container} ${isDark ? styles.dark : ""}`}>
      {/* Left Column - Robot Image */}
      <div className={styles.leftColumn}>
        <div className={styles.overlay}></div>
        <div className={styles.leftContent}>
          <div className={styles.leftTextCenter}>
            <div>
              <img
                src={robotLogin.src}
                alt="Robot IA Futuriste"
                className={styles.robotImage}
              />
            </div>
            <h2 className={styles.leftTitle}>Protégez vos contenus avec notre agent IA de nouvelle génération</h2>

          </div>
        </div>

        {/* Decorative elements */}
        <div className={styles.decorative1}></div>
        <div className={styles.decorative2}></div>
        <div className={styles.decorative3}></div>
      </div>

      <div className={`${styles.separator} ${isDark ? styles.dark : ""}`}></div>

      {/* Right Column - Login Form */}
      <div className={styles.rightColumn}>
        <div className={styles.formContainer}>
          {/* Logo */}
          <div className={styles.logoContainer}>
            <div className={styles.logoFlex}>
              
              <span className={`${styles.logoTitle} ${isDark ? styles.dark : ""}`}>
                  <Image
                     src={logotext.src}
                      alt='text'
                       width={150}
                        height={150}
                            />
              </span>
            </div>
          </div>

          <div className={`${styles.card} ${isDark ? styles.dark : ""}`}>
            <div className={styles.cardContent}>
              {/* Header */}
              <div className={styles.header}>
                <h1 className={`${styles.headerTitle} ${isDark ? styles.dark : ""}`}>Bon retour !</h1>
                <p className={`${styles.headerSubtitle} ${isDark ? styles.dark : ""}`}>
                  Connectez-vous à Vidalyze et protégez vos contenus dès maintenant.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className={styles.form}>
                {/* Email Field */}
                <div className={styles.fieldContainer}>
                  <label htmlFor="email" className={`${styles.label} ${isDark ? styles.dark : ""}`}>
                    Adresse email
                  </label>
                  <div className={styles.inputContainer}>
                    <Mail className={styles.inputIcon} />
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`${styles.input} ${isDark ? styles.dark : ""}`}
                      placeholder="votre@email.com"
                      required
                    />
                  </div>
                </div>

                {/* Password Field */}
                <div className={styles.fieldContainer}>
                  <label htmlFor="password" className={`${styles.label} ${isDark ? styles.dark : ""}`}>
                    Mot de passe
                  </label>
                  <div className={styles.inputContainer}>
                    <Lock className={styles.inputIcon} />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`${styles.input} ${styles.passwordInput} ${isDark ? styles.dark : ""}`}
                      placeholder="••••••••"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className={`${styles.eyeButton} ${isDark ? styles.dark : ""}`}
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>

                {/* Forgot Password */}
                <div className={styles.forgotPassword}>
                  <Link href="/forgot-password" className={`${styles.forgotPasswordLink} ${isDark ? styles.dark : ""}`}>
                    Mot de passe oublié ?
                  </Link>
                </div>

                {/* Submit Button */}
                <button type="submit" className={styles.submitButton}>
                  Se connecter
                  <ArrowRight size={16} />
                </button>
              </form>

              {/* Register Link */}
              <div className={styles.registerSection}>
                <p className={`${styles.registerText} ${isDark ? styles.dark : ""}`}>
                  Pas encore de compte ?{" "}
                  <Link href="/signup" className={`${styles.registerLink} ${isDark ? styles.dark : ""}`}>
                    Inscrivez-vous
                  </Link>
                </p>
              </div>
            </div>
          </div>

          {/* Mobile Logo for small screens */}
          <div className={styles.mobileFooter}>
            <p className={`${styles.footerText} ${isDark ? styles.dark : ""}`}>
              © 2025 Vidalyze. Tous droits réservés.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
