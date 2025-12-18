
import React from 'react'
import '../styles/index.css'
import { LanguageSwitcher } from './LanguageSwitcher'

interface NavbarProps {
  onLogout?: () => void
}

export const Navbar: React.FC<NavbarProps> = ({ onLogout }) => {
  return (
    <nav style={styles.navbar}>
      <div style={styles.container}>
        <h1 style={styles.logo}>AMHAKANGTE</h1>
        <div style={styles.menu}>
          <a href="/dashboard" style={styles.link}>Dashboard</a>
          <a href="/employees" style={styles.link}>Employés</a>
          <a href="/cards" style={styles.link}>Cartes</a>
          <a href="/audit" style={styles.link}>Audit</a>
          <a href="/settings" style={styles.link}>⚙️ Paramètres</a>
          <LanguageSwitcher />
          <button onClick={onLogout} style={styles.button}>Déconnexion</button>
        </div>
      </div>
    </nav>
  )
}

const styles = {
  navbar: {
    backgroundColor: '#1e3a8a',
    color: 'white',
    padding: '1rem 0',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 1rem',
  },
  logo: {
    margin: 0,
    fontSize: '1.5rem',
    fontWeight: 'bold',
  },
  menu: {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center',
  },
  link: {
    color: 'white',
    textDecoration: 'none',
    cursor: 'pointer',
    transition: 'opacity 0.3s',
  },
  button: {
    backgroundColor: '#dc2626',
    color: 'white',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    transition: 'background-color 0.3s',
  },
}
