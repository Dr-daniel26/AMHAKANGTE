import React, { useState } from 'react';

interface LiveCardPreviewProps {
  companyName: string;
  companyLogo?: string;
  firstName: string;
  lastName: string;
  position: string;
  department: string;
  photo?: string;
  primaryColor?: string;
  secondaryColor?: string;
  // Champs supplémentaires
  matricule?: string;
  email?: string;
  phone?: string;
  dateHired?: string;
  accessLevel?: string;
  bloodType?: string;
  emergencyContact?: string;
  address?: string;
  expiryDate?: string;
  gender?: string;
}

export const LiveCardPreview: React.FC<LiveCardPreviewProps> = ({
  companyName,
  companyLogo,
  firstName,
  lastName,
  position,
  department,
  photo,
  primaryColor = '#1e3a8a',
  secondaryColor = '#3b82f6',
  matricule,
  email,
  phone,
  dateHired,
  accessLevel,
  // bloodType est disponible dans les props mais non utilisé actuellement
  emergencyContact,
  address,
  expiryDate,
  gender,
}) => {
  const [showBack, setShowBack] = useState(false);
  
  // Générer un matricule si non fourni
  const displayMatricule = matricule || `EMP-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
  
  // Date d'expiration par défaut (2 ans)
  const displayExpiry = expiryDate || new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toLocaleDateString('fr-FR');
  
  // Date d'embauche formatée
  const displayHireDate = dateHired ? new Date(dateHired).toLocaleDateString('fr-FR') : new Date().toLocaleDateString('fr-FR');

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <p style={styles.title}>Aperçu de la carte</p>
        <button 
          onClick={() => setShowBack(!showBack)} 
          style={{
            ...styles.flipButton,
            backgroundColor: primaryColor,
          }}
        >
          {showBack ? '← Recto' : 'Verso →'}
        </button>
      </div>
      
      <div style={styles.cardWrapper}>
        {/* RECTO */}
        <div style={{ 
          ...styles.card, 
          display: showBack ? 'none' : 'flex',
          background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
        }}>
          {/* Motif décoratif */}
          <div style={styles.decorCircle1} />
          <div style={styles.decorCircle2} />
          
          {/* Header avec logo et nom entreprise */}
          <div style={styles.cardHeader}>
            <div style={styles.logoSection}>
              {companyLogo ? (
                <img src={companyLogo} alt="logo" style={styles.logo} />
              ) : (
                <div style={styles.logoPlaceholder}>🏢</div>
              )}
              <div style={styles.companyInfo}>
                <span style={styles.companyName}>{companyName || 'ENTREPRISE'}</span>
                <span style={styles.cardType}>CARTE D'IDENTIFICATION</span>
              </div>
            </div>
            <div style={styles.validBadge}>
              <span style={styles.validText}>VALIDE</span>
            </div>
          </div>

          {/* Corps de la carte */}
          <div style={styles.cardBody}>
            {/* Photo avec cadre */}
            <div style={styles.photoSection}>
              <div style={styles.photoFrame}>
                {photo ? (
                  <img src={photo} alt="employee" style={styles.photo} />
                ) : (
                  <div style={styles.photoPlaceholder}>
                    <span style={{ fontSize: 32 }}>👤</span>
                  </div>
                )}
              </div>
              {/* Niveau d'accès sous la photo */}
              <div style={{
                ...styles.accessBadge,
                backgroundColor: accessLevel === 'High' ? '#dc2626' : 
                                 accessLevel === 'Medium' ? '#f59e0b' : '#22c55e'
              }}>
                {accessLevel || 'Standard'}
              </div>
            </div>

            {/* Informations principales */}
            <div style={styles.mainInfo}>
              <div style={styles.fullName}>
                {firstName || 'Prénom'} <strong>{(lastName || 'NOM').toUpperCase()}</strong>
              </div>
              
              <div style={styles.infoGrid}>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Poste</span>
                  <span style={styles.infoValue}>{position || '---'}</span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Département</span>
                  <span style={styles.infoValue}>{department || '---'}</span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Matricule</span>
                  <span style={styles.infoValue}>{displayMatricule}</span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.infoLabel}>Téléphone</span>
                  <span style={styles.infoValue}>{phone || '---'}</span>
                </div>
              </div>
            </div>

            {/* QR Code */}
            <div style={styles.qrSection}>
              <div style={styles.qrCode}>
                <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}>
                  {/* QR Code simulé */}
                  <rect fill="white" width="100" height="100"/>
                  <g fill="black">
                    {/* Marqueurs de position */}
                    <rect x="0" y="0" width="30" height="30"/>
                    <rect x="5" y="5" width="20" height="20" fill="white"/>
                    <rect x="10" y="10" width="10" height="10"/>
                    <rect x="70" y="0" width="30" height="30"/>
                    <rect x="75" y="5" width="20" height="20" fill="white"/>
                    <rect x="80" y="10" width="10" height="10"/>
                    <rect x="0" y="70" width="30" height="30"/>
                    <rect x="5" y="75" width="20" height="20" fill="white"/>
                    <rect x="10" y="80" width="10" height="10"/>
                    {/* Pattern */}
                    <rect x="40" y="10" width="5" height="5"/>
                    <rect x="50" y="10" width="5" height="5"/>
                    <rect x="40" y="20" width="5" height="5"/>
                    <rect x="55" y="20" width="5" height="5"/>
                    <rect x="10" y="40" width="5" height="5"/>
                    <rect x="20" y="45" width="5" height="5"/>
                    <rect x="35" y="40" width="10" height="10"/>
                    <rect x="50" y="40" width="5" height="5"/>
                    <rect x="60" y="45" width="5" height="5"/>
                    <rect x="40" y="55" width="5" height="5"/>
                    <rect x="55" y="55" width="5" height="5"/>
                    <rect x="75" y="40" width="5" height="5"/>
                    <rect x="85" y="45" width="5" height="5"/>
                    <rect x="75" y="55" width="5" height="5"/>
                    <rect x="80" y="60" width="5" height="5"/>
                    <rect x="45" y="75" width="5" height="5"/>
                    <rect x="55" y="80" width="5" height="5"/>
                    <rect x="65" y="75" width="5" height="5"/>
                    <rect x="75" y="85" width="5" height="5"/>
                    <rect x="85" y="75" width="5" height="5"/>
                    <rect x="90" y="85" width="5" height="5"/>
                  </g>
                </svg>
              </div>
              <span style={styles.scanText}>Scanner</span>
            </div>
          </div>

          {/* Footer */}
          <div style={styles.cardFooter}>
            <span style={styles.footerText}>Exp: {displayExpiry}</span>
            <span style={styles.footerText}>N° {displayMatricule}</span>
          </div>
        </div>

        {/* VERSO */}
        <div style={{ 
          ...styles.card, 
          display: showBack ? 'flex' : 'none',
          background: '#ffffff',
        }}>
          {/* Header verso */}
          <div style={{
            ...styles.versoHeader,
            background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
          }}>
            <span style={styles.versoTitle}>INFORMATIONS COMPLÉMENTAIRES</span>
          </div>

          {/* Corps du verso */}
          <div style={styles.versoBody}>
            {/* Informations de contact */}
            <div style={styles.versoSection}>
              <div style={styles.versoSectionTitle}>📞 Contact</div>
              <div style={styles.versoGrid}>
                <div style={styles.infoItem}>
                  <span style={styles.versoLabelBold}>TÉLÉPHONE</span>
                  <span style={styles.versoValueBold}>{phone || '+33 6 XX XX XX XX'}</span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.versoLabelBold}>EMAIL</span>
                  <span style={styles.versoValueBold}>{email || 'email@entreprise.com'}</span>
                </div>
              </div>
            </div>

            {/* Informations personnelles */}
            <div style={styles.versoSection}>
              <div style={styles.versoSectionTitle}>👤 Informations</div>
              <div style={styles.versoGrid}>
                <div style={styles.infoItem}>
                  <span style={styles.versoLabelBold}>GENRE</span>
                  <span style={styles.versoValueBold}>{gender === 'M' ? 'Masculin' : gender === 'F' ? 'Féminin' : '---'}</span>
                </div>
                <div style={styles.infoItem}>
                  <span style={styles.versoLabelBold}>DATE D'EMBAUCHE</span>
                  <span style={styles.versoValueBold}>{displayHireDate}</span>
                </div>
              </div>
            </div>

            {/* Contact d'urgence */}
            <div style={styles.versoSection}>
              <div style={styles.versoSectionTitle}>🚨 Urgence</div>
              <div style={styles.versoItem}>
                <span style={styles.versoLabel}>Contact d'urgence</span>
                <span style={styles.versoValue}>{emergencyContact || 'Non renseigné'}</span>
              </div>
            </div>

            {/* Adresse */}
            {address && (
              <div style={styles.versoSection}>
                <div style={styles.versoSectionTitle}>📍 Adresse</div>
                <span style={styles.versoValue}>{address}</span>
              </div>
            )}
          </div>

          {/* Bande magnétique simulée */}
          <div style={styles.magneticStrip} />

          {/* Footer verso */}
          <div style={styles.versoFooter}>
            <div style={styles.versoFooterContent}>
              <span style={styles.footerWarning}>
                Cette carte est strictement personnelle et incessible.
              </span>
              <span style={styles.footerWarning}>
                En cas de perte, veuillez contacter les RH immédiatement.
              </span>
            </div>

          </div>
        </div>
      </div>
      
      <p style={styles.hint}>
        💡 Cliquez sur "{showBack ? 'Recto' : 'Verso'}" pour voir l'autre côté de la carte
      </p>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '1rem',
    backgroundColor: '#f3f4f6',
    borderRadius: '0.75rem',
    width: '100%',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  title: {
    margin: 0,
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#374151',
  },
  flipButton: {
    padding: '0.375rem 0.75rem',
    border: 'none',
    borderRadius: '0.375rem',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  cardWrapper: {
    perspective: '1000px',
  },
  card: {
    width: '100%',
    maxWidth: 180,
    aspectRatio: '1.586',
    borderRadius: '0.3rem',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
    overflow: 'hidden',
    flexDirection: 'column',
    position: 'relative',
    margin: '0 auto',
  },
  // Décorations
  decorCircle1: {
    position: 'absolute',
    top: -15,
    right: -15,
    width: 50,
    height: 50,
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: 10,
    left: -10,
    width: 35,
    height: 35,
    borderRadius: '50%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  // Header
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '0.25rem 0.35rem',
    position: 'relative',
    zIndex: 1,
  },
  logoSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  logo: {
    width: 22,
    height: 22,
    objectFit: 'contain',
    borderRadius: '0.2rem',
    backgroundColor: 'white',
    padding: 1,
  },
  logoPlaceholder: {
    width: 22,
    height: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: '0.2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 11,
  },
  companyInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  companyName: {
    color: 'white',
    fontSize: '0.5rem',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
    textShadow: '0 1px 2px rgba(0,0,0,0.2)',
  },
  cardType: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: '0.32rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  validBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    backdropFilter: 'blur(4px)',
    padding: '0.25rem 0.5rem',
    borderRadius: '0.25rem',
  },
  validText: {
    color: 'white',
    fontSize: '0.5rem',
    fontWeight: 'bold',
    letterSpacing: '0.05em',
  },
  // Body
  cardBody: {
    flex: 1,
    display: 'flex',
    padding: '0.2rem 0.35rem',
    gap: '0.3rem',
    position: 'relative',
    zIndex: 1,
  },
  photoSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.375rem',
  },
  photoFrame: {
    width: 42,
    height: 52,
    border: '1.5px solid rgba(255, 255, 255, 0.5)',
    borderRadius: '0.2rem',
    overflow: 'hidden',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
  },
  photo: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  photoPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e5e7eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#9ca3af',
  },
  accessBadge: {
    padding: '0.125rem 0.5rem',
    borderRadius: '0.25rem',
    fontSize: '0.45rem',
    fontWeight: 'bold',
    color: 'white',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  mainInfo: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    color: 'white',
    minWidth: 0,
  },
  fullName: {
    fontSize: '0.85rem',
    color: 'white',
    textShadow: '0 1px 2px rgba(0,0,0,0.2)',
    marginBottom: '0.125rem',
  },
  positionTitle: {
    fontSize: '0.65rem',
    color: 'rgba(255, 255, 255, 0.9)',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    padding: '0.2rem 0.4rem',
    borderRadius: '0.25rem',
    display: 'inline-block',
    marginBottom: '0.375rem',
    maxWidth: 'fit-content',
  },
  infoGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  infoLabel: {
    fontSize: '0.35rem',
    color: 'rgba(255, 255, 255, 0.7)',
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
  },
  infoValue: {
    fontSize: '0.42rem',
    color: 'white',
    fontWeight: 500,
  },
  qrSection: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.125rem',
  },
  qrCode: {
    width: 30,
    height: 30,
    backgroundColor: 'white',
    borderRadius: '0.15rem',
    padding: 1,
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  scanText: {
    fontSize: '0.3rem',
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
  },
  // Footer
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '0.2rem 0.35rem',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    position: 'relative',
    zIndex: 1,
  },
  footerText: {
    fontSize: '0.35rem',
    color: 'rgba(255, 255, 255, 0.9)',
    letterSpacing: '0.02em',
  },
  // VERSO STYLES
  versoHeader: {
    padding: '0.3rem 0.35rem',
    textAlign: 'center',
  },
  versoTitle: {
    color: 'white',
    fontSize: '0.4rem',
    fontWeight: 'bold',
    letterSpacing: '0.05em',
    textTransform: 'uppercase',
  },
  versoBody: {
    flex: 1,
    padding: '0.25rem 0.35rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  },
  versoSection: {
    backgroundColor: '#f9fafb',
    borderRadius: '0.2rem',
    padding: '0.2rem 0.3rem',
  },
  versoSectionTitle: {
    fontSize: '0.38rem',
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: '0.15rem',
  },
  versoGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.25rem',
  },
  versoItem: {
    display: 'flex',
    flexDirection: 'column',
  },
  versoLabel: {
    fontSize: '0.3rem',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
  },
  versoValue: {
    fontSize: '0.38rem',
    color: '#111827',
    fontWeight: 500,
  },
  versoLabelBold: {
    fontSize: '0.32rem',
    color: '#1e3a8a',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
  },
  versoValueBold: {
    fontSize: '0.38rem',
    color: '#111827',
    fontWeight: 600,
  },
  magneticStrip: {
    height: 14,
    backgroundColor: '#1f2937',
    marginTop: 'auto',
  },
  versoFooter: {
    padding: '0.2rem 0.35rem',
    backgroundColor: '#f3f4f6',
  },
  versoFooterContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.125rem',
    marginBottom: '0.25rem',
  },
  footerWarning: {
    fontSize: '0.35rem',
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 1.3,
  },
  versoBarcode: {
    height: 25,
    backgroundColor: 'white',
    borderRadius: '0.25rem',
    padding: '0.125rem 0.25rem',
  },
  hint: {
    marginTop: '0.75rem',
    marginBottom: 0,
    fontSize: '0.7rem',
    color: '#6b7280',
    textAlign: 'center',
  },
};

export default LiveCardPreview;
