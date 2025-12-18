import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { companyService } from '../services/company';
import logoSvg from '../assets/logo.svg';

// Les 10 templates de cartes disponibles
const CARD_TEMPLATES = [
  { id: 'standard', name: 'Standard', primaryColor: '#1e3a8a', secondaryColor: '#3b82f6', description: 'Design classique avec dégradé' },
  { id: 'vertical', name: 'Vertical', primaryColor: '#059669', secondaryColor: '#10b981', description: 'Format portrait élégant' },
  { id: 'horizontal', name: 'Horizontal', primaryColor: '#7c3aed', secondaryColor: '#8b5cf6', description: 'Format paysage moderne' },
  { id: 'minimal', name: 'Minimal', primaryColor: '#374151', secondaryColor: '#6b7280', description: 'Design épuré et simple' },
  { id: 'modern', name: 'Modern', primaryColor: '#0f172a', secondaryColor: '#1e40af', description: 'Style contemporain sombre' },
  { id: 'classic', name: 'Classic', primaryColor: '#991b1b', secondaryColor: '#dc2626', description: 'Style traditionnel rouge' },
  { id: 'diagonal', name: 'Diagonal', primaryColor: '#c2410c', secondaryColor: '#ea580c', description: 'Design dynamique orange' },
  { id: 'circular', name: 'Circular', primaryColor: '#0891b2', secondaryColor: '#06b6d4', description: 'Formes arrondies cyan' },
  { id: 'asymmetric', name: 'Asymétrique', primaryColor: '#4338ca', secondaryColor: '#6366f1', description: 'Design créatif indigo' },
  { id: 'geometric', name: 'Géométrique', primaryColor: '#be185d', secondaryColor: '#ec4899', description: 'Formes géométriques rose' },
];

type Step = 'welcome' | 'company' | 'design' | 'complete';

export const Onboarding: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [step, setStep] = useState<Step>('welcome');
  const [companyName, setCompanyName] = useState('');
  const [companyLogo, setCompanyLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const logoInputRef = useRef<HTMLInputElement>(null);

  // Vérifier si l'entreprise est déjà configurée
  useEffect(() => {
    checkCompanySetup();
  }, []);

  const checkCompanySetup = async () => {
    try {
      const res = await companyService.get();
      if (res.data && res.data.name && res.data.active_card_design) {
        // Entreprise déjà configurée, rediriger vers dashboard
        navigate('/dashboard');
      }
    } catch (err) {
      // Pas d'entreprise configurée, continuer onboarding
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCompanyLogo(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCompanySubmit = () => {
    if (!companyName.trim()) {
      setError(t('company_name_required') || 'Le nom de l\'entreprise est requis');
      return;
    }
    setError(null);
    setStep('design');
  };

  const handleDesignSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
  };

  const handleComplete = async () => {
    if (!selectedTemplate) {
      setError(t('select_design') || 'Veuillez sélectionner un design');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Sauvegarder les informations de l'entreprise
      const formData = new FormData();
      formData.append('name', companyName);
      if (companyLogo) {
        formData.append('logo', companyLogo);
      }
      
      // Sauvegarder le template sélectionné pour une utilisation ultérieure
      const template = CARD_TEMPLATES.find(t => t.id === selectedTemplate);
      if (template) {
        // Stocker les préférences de design dans localStorage pour l'utiliser plus tard
        localStorage.setItem('selectedCardTemplate', JSON.stringify(template));
      }
      
      await companyService.update(formData);

      setStep('complete');
      
      // Rediriger après 2 secondes
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    } catch (err: any) {
      console.error('Onboarding error:', err);
      const errorMsg = err.response?.data?.detail || 
                       err.response?.data?.error ||
                       err.response?.data?.name?.[0] ||
                       JSON.stringify(err.response?.data) ||
                       'Erreur lors de la configuration';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Rendu de la preview de carte
  const renderCardPreview = (template: typeof CARD_TEMPLATES[0], isSelected: boolean) => {
    return (
      <div
        key={template.id}
        onClick={() => handleDesignSelect(template.id)}
        style={{
          ...styles.cardPreview,
          background: `linear-gradient(135deg, ${template.primaryColor} 0%, ${template.secondaryColor} 100%)`,
          border: isSelected ? '3px solid #22c55e' : '3px solid transparent',
          transform: isSelected ? 'scale(1.02)' : 'scale(1)',
        }}
      >
        {/* Mini preview de carte */}
        <div style={styles.miniCard}>
          <div style={styles.miniHeader}>
            {logoPreview ? (
              <img src={logoPreview} alt="Logo" style={{ height: 16, maxWidth: 60, objectFit: 'contain' }} />
            ) : (
              <span style={{ fontSize: 8, color: 'white', opacity: 0.8 }}>{companyName || 'ENTREPRISE'}</span>
            )}
          </div>
          <div style={styles.miniBody}>
            <div style={styles.miniPhoto}>👤</div>
            <div style={styles.miniInfo}>
              <div style={styles.miniLine} />
              <div style={{ ...styles.miniLine, width: '60%' }} />
            </div>
          </div>
        </div>
        
        <div style={styles.templateInfo}>
          <strong>{template.name}</strong>
          <span style={{ fontSize: 11, opacity: 0.8 }}>{template.description}</span>
        </div>
        
        {isSelected && (
          <div style={styles.selectedBadge}>✓</div>
        )}
      </div>
    );
  };

  return (
    <div style={styles.container}>
      {/* Étape Bienvenue */}
      {step === 'welcome' && (
        <div style={styles.welcomeScreen}>
          <img src={logoSvg} alt="AMHAKANGTE" style={styles.logo} />
          <h1 style={styles.welcomeTitle}>{t('welcome') || 'Bienvenue'}</h1>
          <p style={styles.welcomeText}>
            {t('onboarding_intro') || 'Système de gestion des cartes d\'identité professionnelles'}
          </p>
          <p style={styles.welcomeSubtext}>
            {t('onboarding_description') || 'Créez et gérez facilement les cartes d\'identification de vos employés avec des designs personnalisables.'}
          </p>
          <button style={styles.primaryButton} onClick={() => setStep('company')}>
            {t('get_started') || 'Commencer'} →
          </button>
        </div>
      )}

      {/* Étape Configuration Entreprise */}
      {step === 'company' && (
        <div style={styles.stepContainer}>
          <div style={styles.stepHeader}>
            <span style={styles.stepNumber}>1</span>
            <h2>{t('company_setup') || 'Configuration de votre entreprise'}</h2>
          </div>
          
          <div style={styles.formGroup}>
            <label style={styles.label}>{t('company_name') || 'Nom de l\'entreprise'} *</label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder={t('enter_company_name') || 'Entrez le nom de votre entreprise'}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>{t('company_logo') || 'Logo de l\'entreprise'}</label>
            <div style={styles.logoUpload}>
              {logoPreview ? (
                <div style={styles.logoPreviewContainer}>
                  <img src={logoPreview} alt="Logo preview" style={styles.logoPreviewImg} />
                  <button 
                    onClick={() => { setCompanyLogo(null); setLogoPreview(null); }}
                    style={styles.removeLogo}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div 
                  style={styles.logoPlaceholder}
                  onClick={() => logoInputRef.current?.click()}
                >
                  <span style={{ fontSize: 40 }}>🏢</span>
                  <span style={{ fontSize: 14, color: '#6b7280' }}>
                    {t('click_to_upload') || 'Cliquez pour télécharger'}
                  </span>
                </div>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.buttonGroup}>
            <button style={styles.secondaryButton} onClick={() => setStep('welcome')}>
              ← {t('back') || 'Retour'}
            </button>
            <button style={styles.primaryButton} onClick={handleCompanySubmit}>
              {t('next') || 'Suivant'} →
            </button>
          </div>
        </div>
      )}

      {/* Étape Choix du Design */}
      {step === 'design' && (
        <div style={styles.stepContainer}>
          <div style={styles.stepHeader}>
            <span style={styles.stepNumber}>2</span>
            <h2>{t('choose_design') || 'Choisissez votre design de carte'}</h2>
          </div>
          
          <p style={styles.designIntro}>
            {t('design_description') || 'Sélectionnez le design qui correspond le mieux à l\'image de votre entreprise. Ce design sera appliqué à toutes les cartes d\'identité de vos employés.'}
          </p>

          <div style={styles.designGrid}>
            {CARD_TEMPLATES.map(template => 
              renderCardPreview(template, selectedTemplate === template.id)
            )}
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.buttonGroup}>
            <button style={styles.secondaryButton} onClick={() => setStep('company')}>
              ← {t('back') || 'Retour'}
            </button>
            <button 
              style={{
                ...styles.primaryButton,
                opacity: selectedTemplate ? 1 : 0.5,
                cursor: selectedTemplate ? 'pointer' : 'not-allowed'
              }}
              onClick={handleComplete}
              disabled={!selectedTemplate || isLoading}
            >
              {isLoading ? (t('saving') || 'Enregistrement...') : (t('finish') || 'Terminer')} ✓
            </button>
          </div>
        </div>
      )}

      {/* Étape Terminé */}
      {step === 'complete' && (
        <div style={styles.completeScreen}>
          <div style={styles.successIcon}>✓</div>
          <h1 style={styles.successTitle}>{t('setup_complete') || 'Configuration terminée !'}</h1>
          <p style={styles.successText}>
            {t('setup_complete_text') || 'Votre entreprise est maintenant configurée. Vous allez être redirigé vers le tableau de bord.'}
          </p>
          <div style={styles.loader} />
        </div>
      )}

      {/* Indicateur de progression */}
      {step !== 'welcome' && step !== 'complete' && (
        <div style={styles.progressBar}>
          <div style={{
            ...styles.progressFill,
            width: step === 'company' ? '50%' : '100%'
          }} />
        </div>
      )}
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '2rem',
  },
  welcomeScreen: {
    textAlign: 'center',
    maxWidth: 500,
  },
  logo: {
    width: 350,
    marginBottom: '2rem',
  },
  welcomeTitle: {
    fontSize: '2.5rem',
    color: '#1e3a8a',
    marginBottom: '1rem',
  },
  welcomeText: {
    fontSize: '1.25rem',
    color: '#374151',
    marginBottom: '0.5rem',
  },
  welcomeSubtext: {
    fontSize: '1rem',
    color: '#6b7280',
    marginBottom: '2rem',
    lineHeight: 1.6,
  },
  stepContainer: {
    background: 'white',
    borderRadius: '1rem',
    padding: '2rem',
    maxWidth: 900,
    width: '100%',
    boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
  },
  stepHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  stepNumber: {
    width: 40,
    height: 40,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '1.25rem',
  },
  formGroup: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: 500,
    color: '#374151',
  },
  input: {
    width: '100%',
    padding: '0.75rem 1rem',
    border: '2px solid #e5e7eb',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    transition: 'border-color 0.2s',
  },
  logoUpload: {
    border: '2px dashed #d1d5db',
    borderRadius: '0.5rem',
    padding: '1.5rem',
    textAlign: 'center',
  },
  logoPlaceholder: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
    cursor: 'pointer',
  },
  logoPreviewContainer: {
    position: 'relative',
    display: 'inline-block',
  },
  logoPreviewImg: {
    maxHeight: 100,
    maxWidth: 200,
    objectFit: 'contain',
  },
  removeLogo: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 24,
    height: 24,
    borderRadius: '50%',
    background: '#dc2626',
    color: 'white',
    border: 'none',
    cursor: 'pointer',
    fontSize: 12,
  },
  designIntro: {
    color: '#6b7280',
    marginBottom: '1.5rem',
    lineHeight: 1.6,
  },
  designGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  cardPreview: {
    borderRadius: '0.75rem',
    padding: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    position: 'relative',
    minHeight: 160,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  miniCard: {
    background: 'rgba(255,255,255,0.15)',
    borderRadius: '0.5rem',
    padding: '0.5rem',
    backdropFilter: 'blur(4px)',
  },
  miniHeader: {
    borderBottom: '1px solid rgba(255,255,255,0.2)',
    paddingBottom: '0.25rem',
    marginBottom: '0.5rem',
  },
  miniBody: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  },
  miniPhoto: {
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
  },
  miniInfo: {
    flex: 1,
  },
  miniLine: {
    height: 4,
    background: 'rgba(255,255,255,0.4)',
    borderRadius: 2,
    marginBottom: 4,
    width: '80%',
  },
  templateInfo: {
    color: 'white',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    marginTop: '0.5rem',
  },
  selectedBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: '50%',
    background: '#22c55e',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '1rem',
    marginTop: '1rem',
  },
  primaryButton: {
    background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)',
    color: 'white',
    border: 'none',
    padding: '0.875rem 2rem',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  secondaryButton: {
    background: '#f3f4f6',
    color: '#374151',
    border: 'none',
    padding: '0.875rem 2rem',
    borderRadius: '0.5rem',
    fontSize: '1rem',
    fontWeight: 500,
    cursor: 'pointer',
  },
  error: {
    background: '#fee2e2',
    color: '#991b1b',
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    marginBottom: '1rem',
  },
  completeScreen: {
    textAlign: 'center',
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2.5rem',
    margin: '0 auto 1.5rem',
  },
  successTitle: {
    fontSize: '2rem',
    color: '#166534',
    marginBottom: '1rem',
  },
  successText: {
    color: '#6b7280',
    marginBottom: '1.5rem',
  },
  loader: {
    width: 40,
    height: 40,
    border: '4px solid #e5e7eb',
    borderTopColor: '#3b82f6',
    borderRadius: '50%',
    margin: '0 auto',
    animation: 'spin 1s linear infinite',
  },
  progressBar: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    background: '#e5e7eb',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #1e3a8a 0%, #3b82f6 100%)',
    transition: 'width 0.3s ease',
  },
};

export default Onboarding;
