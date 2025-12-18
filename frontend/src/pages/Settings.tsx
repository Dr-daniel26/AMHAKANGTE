import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { companyService, CompanyInfo } from '../services/company';
import { cardService } from '../services/cards';

interface CardDesign {
  id: number;
  name: string;
  description: string;
  primary_color: string;
  secondary_color?: string;
  is_active: boolean;
}

export const Settings: React.FC = () => {
  const { t } = useTranslation();
  const [company, setCompany] = useState<CompanyInfo>({
    name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
  });
  const [designs, setDesigns] = useState<CardDesign[]>([]);
  const [selectedDesign, setSelectedDesign] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [companyRes, designsRes] = await Promise.all([
        companyService.get(),
        cardService.designs(),
      ]);
      
      const companyData = companyRes.data;
      setCompany(companyData);
      setLogoPreview(companyData.logo_url || null);
      setSelectedDesign(companyData.active_card_design || null);
      
      const designsData = designsRes.data.results || designsRes.data;
      setDesigns(designsData);
    } catch (err) {
      console.error('Error loading settings:', err);
      setError(t('error_loading') || 'Erreur de chargement');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setLogoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const formData = new FormData();
      formData.append('name', company.name);
      if (company.address) formData.append('address', company.address);
      if (company.phone) formData.append('phone', company.phone);
      if (company.email) formData.append('email', company.email);
      if (company.website) formData.append('website', company.website);
      if (logoFile) formData.append('logo', logoFile);

      await companyService.update(formData);
      setSuccess(t('settings_saved') || 'Paramètres enregistrés avec succès');
      setLogoFile(null);
    } catch (err) {
      console.error('Error saving company:', err);
      setError(t('error_saving') || 'Erreur lors de l\'enregistrement');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSelectDesign = async (designId: number) => {
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await companyService.setDesign(designId);
      setSelectedDesign(designId);
      setSuccess(t('design_selected') || 'Design sélectionné avec succès');
      
      // Reload designs to update is_active status
      const designsRes = await cardService.designs();
      setDesigns(designsRes.data.results || designsRes.data);
    } catch (err) {
      console.error('Error selecting design:', err);
      setError(t('error_selecting_design') || 'Erreur lors de la sélection du design');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div style={styles.container}><p>{t('loading')}</p></div>;
  }

  return (
    <div style={styles.container}>
      <h1>{t('settings') || 'Paramètres'}</h1>

      {error && <div style={styles.error}>{error}</div>}
      {success && <div style={styles.success}>{success}</div>}

      {/* Section Entreprise */}
      <section style={styles.section}>
        <h2>{t('company_info') || 'Informations de l\'entreprise'}</h2>
        <form onSubmit={handleSaveCompany} style={styles.form}>
          {/* Logo */}
          <div style={styles.logoSection}>
            <label>{t('company_logo') || 'Logo de l\'entreprise'}</label>
            <div style={styles.logoPreviewContainer}>
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" style={styles.logoPreview} />
              ) : (
                <div style={styles.logoPlaceholder}>
                  <span>📷</span>
                  <span>{t('no_logo') || 'Aucun logo'}</span>
                </div>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={handleLogoChange}
              ref={logoInputRef}
              style={{ marginTop: 8 }}
            />
          </div>

          {/* Nom */}
          <div style={styles.field}>
            <label>{t('company_name') || 'Nom de l\'entreprise'} *</label>
            <input
              type="text"
              value={company.name}
              onChange={(e) => setCompany({ ...company, name: e.target.value })}
              required
              style={styles.input}
            />
          </div>

          {/* Adresse */}
          <div style={styles.field}>
            <label>{t('address') || 'Adresse'}</label>
            <textarea
              value={company.address || ''}
              onChange={(e) => setCompany({ ...company, address: e.target.value })}
              style={{ ...styles.input, minHeight: 80 }}
            />
          </div>

          {/* Contact */}
          <div style={styles.row}>
            <div style={styles.field}>
              <label>{t('phone') || 'Téléphone'}</label>
              <input
                type="text"
                value={company.phone || ''}
                onChange={(e) => setCompany({ ...company, phone: e.target.value })}
                style={styles.input}
              />
            </div>
            <div style={styles.field}>
              <label>{t('email') || 'Email'}</label>
              <input
                type="email"
                value={company.email || ''}
                onChange={(e) => setCompany({ ...company, email: e.target.value })}
                style={styles.input}
              />
            </div>
          </div>

          {/* Site web */}
          <div style={styles.field}>
            <label>{t('website') || 'Site web'}</label>
            <input
              type="url"
              value={company.website || ''}
              onChange={(e) => setCompany({ ...company, website: e.target.value })}
              placeholder="https://..."
              style={styles.input}
            />
          </div>

          <button type="submit" style={styles.saveButton} disabled={isSaving}>
            {isSaving ? (t('saving') || 'Enregistrement...') : (t('save') || 'Enregistrer')}
          </button>
        </form>
      </section>

      {/* Section Design de carte */}
      <section style={styles.section}>
        <h2>{t('card_design') || 'Design des cartes d\'identité'}</h2>
        <p style={styles.hint}>
          {t('select_design_hint') || 'Sélectionnez le design qui sera utilisé pour toutes les nouvelles cartes d\'employés.'}
        </p>

        <div style={styles.designGrid}>
          {designs.map((design) => (
            <div
              key={design.id}
              style={{
                ...styles.designCard,
                borderColor: selectedDesign === design.id ? '#16a34a' : '#e5e7eb',
                borderWidth: selectedDesign === design.id ? 3 : 1,
              }}
              onClick={() => handleSelectDesign(design.id)}
            >
              {/* Preview de la carte */}
              <div
                style={{
                  ...styles.designPreview,
                  background: `linear-gradient(135deg, ${design.primary_color} 0%, ${design.secondary_color || '#ffffff'} 100%)`,
                }}
              >
                <div style={styles.previewHeader}>
                  {logoPreview && <img src={logoPreview} alt="" style={styles.previewLogo} />}
                  <span style={styles.previewCompanyName}>{company.name || 'ENTREPRISE'}</span>
                </div>
                <div style={styles.previewBody}>
                  <div style={styles.previewPhoto}>📷</div>
                  <div style={styles.previewInfo}>
                    <div style={styles.previewName}>NOM PRÉNOM</div>
                    <div style={styles.previewDetail}>Fonction</div>
                    <div style={styles.previewDetail}>Département</div>
                  </div>
                </div>
                <div style={styles.previewQR}>QR</div>
              </div>

              <div style={styles.designInfo}>
                <h3 style={styles.designName}>{design.name}</h3>
                <p style={styles.designDesc}>{design.description}</p>
                {selectedDesign === design.id && (
                  <span style={styles.activeBadge}>{t('active') || 'Actif'}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  section: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '0.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  form: {
    maxWidth: '600px',
  },
  field: {
    marginBottom: '1rem',
    flex: 1,
  },
  row: {
    display: 'flex',
    gap: '1rem',
  },
  input: {
    width: '100%',
    padding: '0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
  },
  logoSection: {
    marginBottom: '1.5rem',
  },
  logoPreviewContainer: {
    marginTop: '0.5rem',
  },
  logoPreview: {
    width: 120,
    height: 120,
    objectFit: 'contain',
    border: '1px solid #e5e7eb',
    borderRadius: '0.5rem',
  },
  logoPlaceholder: {
    width: 120,
    height: 120,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
    borderRadius: '0.5rem',
    color: '#9ca3af',
    fontSize: '0.875rem',
  },
  saveButton: {
    backgroundColor: '#16a34a',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontWeight: 500,
    marginTop: '1rem',
  },
  error: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '1rem',
    borderRadius: '0.375rem',
    marginBottom: '1rem',
  },
  success: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '1rem',
    borderRadius: '0.375rem',
    marginBottom: '1rem',
  },
  hint: {
    color: '#6b7280',
    marginBottom: '1rem',
  },
  designGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
  },
  designCard: {
    border: '1px solid #e5e7eb',
    borderRadius: '0.5rem',
    padding: '1rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  designPreview: {
    height: 180,
    borderRadius: '0.375rem',
    padding: '0.75rem',
    position: 'relative',
    marginBottom: '0.75rem',
  },
  previewHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.5rem',
  },
  previewLogo: {
    width: 24,
    height: 24,
    objectFit: 'contain',
  },
  previewCompanyName: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.75rem',
    textShadow: '0 1px 2px rgba(0,0,0,0.3)',
  },
  previewBody: {
    display: 'flex',
    gap: '0.5rem',
  },
  previewPhoto: {
    width: 50,
    height: 60,
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.5rem',
  },
  previewInfo: {
    flex: 1,
  },
  previewName: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: '0.625rem',
    textShadow: '0 1px 2px rgba(0,0,0,0.3)',
  },
  previewDetail: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: '0.5rem',
    marginTop: '0.125rem',
  },
  previewQR: {
    position: 'absolute',
    bottom: '0.5rem',
    right: '0.5rem',
    width: 30,
    height: 30,
    backgroundColor: 'white',
    borderRadius: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.5rem',
    fontWeight: 'bold',
  },
  designInfo: {
    textAlign: 'center',
  },
  designName: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: 600,
  },
  designDesc: {
    margin: '0.25rem 0',
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  activeBadge: {
    display: 'inline-block',
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '0.25rem 0.75rem',
    borderRadius: '1rem',
    fontSize: '0.75rem',
    fontWeight: 500,
    marginTop: '0.5rem',
  },
};

export default Settings;
