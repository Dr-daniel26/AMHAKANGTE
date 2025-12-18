import React, { useEffect, useState, useRef } from 'react'
import { employeeService } from '../services/employees'
import { companyService, CompanyInfo } from '../services/company'
import { useTranslation } from 'react-i18next'
import { cardService } from '../services/cards'
import { LiveCardPreview } from '../components/LiveCardPreview'

interface Department {
  id: number;
  name: string;
}

interface Position {
  id: number;
  title: string;
  name?: string;
}

interface AccessPriority {
  id: number;
  level: number;
  name: string;
}

interface EmployeeForm {
  first_name: string;
  last_name: string;
  position: string;
  department: string;
  access_priority: string;
  date_hired: string;
  contract_duration: string;
  status: string;
  gender: string;
  email: string;
  phone: string;
}

const initialForm: EmployeeForm = {
  first_name: '',
  last_name: '',
  position: '',
  department: '',
  access_priority: '',
  date_hired: new Date().toISOString().split('T')[0],
  contract_duration: '2',
  status: 'active',
  gender: 'M',
  email: '',
  phone: '',
};

export const Employees: React.FC = () => {
  const { t } = useTranslation();
  const [employees, setEmployees] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<EmployeeForm>(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Entreprise (pour preview de carte)
  const [company, setCompany] = useState<CompanyInfo | null>(null);

  // Départements, positions et priorités depuis l'API
  const [departments, setDepartments] = useState<Department[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [priorities, setPriorities] = useState<AccessPriority[]>([]);

  // Pour l'upload photo
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);

  // Pour la modal des cartes
  const [showCardsModal, setShowCardsModal] = useState(false);
  const [cards, setCards] = useState<any[]>([]);
  const [cardsLoading, setCardsLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);

  // Mode édition
  const [editingEmployee, setEditingEmployee] = useState<any>(null);

  // Charger employés, départements, positions, priorités, entreprise
  useEffect(() => {
    loadEmployees();
    loadDepartments();
    loadPositions();
    loadPriorities();
    loadCompany();
    // eslint-disable-next-line
  }, []);

  const loadEmployees = async () => {
    setIsLoading(true)
    try {
      const response = await employeeService.list()
      setEmployees(response.data.results || response.data)
    } catch (err) {
      setError(t('error_loading_employees') || 'Erreur de chargement')
      console.error('Failed to load employees', err)
    } finally {
      setIsLoading(false)
    }
  };

  const loadDepartments = async () => {
    try {
      const res = await employeeService.departments();
      setDepartments(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load departments', err);
    }
  };

  const loadPositions = async () => {
    try {
      const res = await employeeService.positions();
      setPositions(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load positions', err);
    }
  };

  const loadPriorities = async () => {
    try {
      const res = await employeeService.priorities();
      setPriorities(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to load priorities', err);
    }
  };

  const loadCompany = async () => {
    try {
      const res = await companyService.get();
      setCompany(res.data);
    } catch (err) {
      console.error('Failed to load company', err);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setPhotoFile(null);
    setPhotoPreview(null);
    setEditingEmployee(null);
    if (photoInputRef.current) photoInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!form.first_name || !form.last_name || !form.position || !form.department || !form.access_priority || !form.date_hired) {
      setError(t('error_fill_required') || 'Veuillez remplir tous les champs obligatoires');
      return;
    }

    if (!photoFile && !editingEmployee) {
      setError(t('photo_required') || 'La photo est obligatoire');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('first_name', form.first_name);
      formData.append('last_name', form.last_name);
      formData.append('position', form.position);
      formData.append('department', form.department);
      formData.append('access_priority', form.access_priority);
      formData.append('date_hired', form.date_hired);
      formData.append('contract_duration', form.contract_duration);
      formData.append('status', form.status);
      formData.append('gender', form.gender);
      if (form.email) formData.append('email', form.email);
      if (form.phone) formData.append('phone', form.phone);
      if (photoFile) formData.append('photo', photoFile);

      if (editingEmployee) {
        await employeeService.update(editingEmployee.id, formData);
        setSuccessMsg(t('employee_updated') || 'Employé mis à jour avec succès. Carte régénérée automatiquement.');
      } else {
        await employeeService.create(formData);
        setSuccessMsg(t('employee_created') || 'Employé créé avec succès. Carte générée automatiquement !');
      }

      setShowModal(false);
      resetForm();
      loadEmployees();
    } catch (err: any) {
      const msg = err.response?.data?.detail || err.response?.data?.message || JSON.stringify(err.response?.data) || 'Erreur';
      setError((editingEmployee ? t('error_update_employee') : t('error_create_employee')) || msg);
      console.error('Error saving employee', err);
    }
  };

  const handleEdit = (emp: any) => {
    setEditingEmployee(emp);
    setForm({
      first_name: emp.first_name || '',
      last_name: emp.last_name || '',
      position: emp.position?.toString() || '',
      department: emp.department?.toString() || '',
      access_priority: emp.access_priority?.toString() || '',
      date_hired: emp.date_hired || new Date().toISOString().split('T')[0],
      contract_duration: emp.contract_duration?.toString() || '2',
      status: emp.status || 'active',
      gender: emp.gender || 'M',
      email: emp.email || '',
      phone: emp.phone || '',
    });
    setPhotoPreview(emp.photo || null);
    setPhotoFile(null);
    setShowModal(true);
  };

  const handleDelete = async (emp: any) => {
    if (!window.confirm(t('confirm_delete') || `Supprimer ${emp.first_name} ${emp.last_name} ?`)) {
      return;
    }
    try {
      await employeeService.delete(emp.id);
      setSuccessMsg(t('employee_deleted') || 'Employé supprimé');
      loadEmployees();
    } catch (err) {
      setError(t('error_delete_employee') || 'Erreur lors de la suppression');
      console.error('Error deleting employee', err);
    }
  };

  // Helper pour obtenir le nom du département/position sélectionné
  const getPositionName = () => {
    const pos = positions.find(p => p.id.toString() === form.position);
    return pos?.title || pos?.name || '';
  };

  const getDepartmentName = () => {
    const dep = departments.find(d => d.id.toString() === form.department);
    return dep?.name || '';
  };

  const getAccessLevelName = () => {
    const priority = priorities.find(p => p.id.toString() === form.access_priority);
    return priority?.name || 'Standard';
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>{t('employee_management')}</h1>
        <button style={styles.addButton} onClick={() => { resetForm(); setShowModal(true); }}>{t('add_employee')}</button>
      </div>

      {isLoading && <div>{t('loading')}</div>}
      {error && <div style={styles.errorMsg}>{error}</div>}
      {successMsg && <div style={styles.successMsg}>{successMsg}</div>}

      <div style={styles.table}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={styles.headerRow}>
              <th style={styles.cell}>{t('photo') || 'Photo'}</th>
              <th style={styles.cell}>{t('name')}</th>
              <th style={styles.cell}>{t('position')}</th>
              <th style={styles.cell}>{t('department')}</th>
              <th style={styles.cell}>{t('status')}</th>
              <th style={styles.cell}>{t('card') || 'Carte'}</th>
              <th style={styles.cell}>{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp: any) => (
              <tr key={emp.id} style={styles.row}>
                <td style={styles.cell}>
                  {emp.photo ? (
                    <img src={emp.photo} alt="photo" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={styles.avatarPlaceholder}>
                      {emp.first_name?.[0]}{emp.last_name?.[0]}
                    </div>
                  )}
                </td>
                <td style={styles.cell}>{emp.first_name} {emp.last_name}</td>
                <td style={styles.cell}>{emp.position_name || emp.position_detail?.title || emp.position_detail?.name || '-'}</td>
                <td style={styles.cell}>{emp.department_name || emp.department_detail?.name || '-'}</td>
                <td style={styles.cell}>
                  <span style={{...styles.badge, ...(emp.status === 'active' ? styles.badgeGreen : styles.badgeRed)}}>
                    {emp.status === 'active' ? t('active') || 'Actif' : t('inactive') || 'Inactif'}
                  </span>
                </td>
                <td style={styles.cell}>
                  {emp.card_generated ? (
                    <span style={styles.badgeGreen}>✓ {t('generated') || 'Générée'}</span>
                  ) : (
                    <span style={styles.badgeRed}>✗ {t('pending') || 'En attente'}</span>
                  )}
                </td>
                <td style={styles.cell}>
                  <button style={styles.actionButton} onClick={() => handleEdit(emp)}>{t('edit')}</button>
                  <button style={{...styles.actionButton, ...styles.deleteButton}} onClick={() => handleDelete(emp)}>{t('delete')}</button>
                  <button style={{...styles.actionButton, backgroundColor: '#6366f1'}} onClick={async () => {
                    setSelectedEmployee(emp);
                    setShowCardsModal(true);
                    setCardsLoading(true);
                    try {
                      const res = await cardService.listByEmployee(emp.id);
                      setCards(res.data.results || res.data);
                    } catch (err) {
                      setCards([]);
                    } finally {
                      setCardsLoading(false);
                    }
                  }}>{t('view_cards') || 'Voir carte'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal pour voir la carte de l'employé */}
      {showCardsModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.cardsModal}>
            <h2>{t('card_of_employee') || 'Carte de'} {selectedEmployee && `${selectedEmployee.first_name} ${selectedEmployee.last_name}`}</h2>
            {cardsLoading ? <div>{t('loading')}</div> : cards.length === 0 ? (
              <p style={{ color: '#6b7280' }}>{t('no_cards') || 'Aucune carte pour cet employé'}</p>
            ) : (
              <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>RECTO</p>
                  {cards[0].card_front ? (
                    <img src={cards[0].card_front} alt="Recto" style={{ ...styles.cardImage, maxWidth: '250px' }} />
                  ) : <span>-</span>}
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ fontSize: '0.75rem', color: '#6b7280', marginBottom: '0.5rem' }}>VERSO</p>
                  {cards[0].card_back ? (
                    <img src={cards[0].card_back} alt="Verso" style={{ ...styles.cardImage, maxWidth: '250px' }} />
                  ) : <span>-</span>}
                </div>
              </div>
            )}
            {cards.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', marginTop: '1rem' }}>
                {cards[0].card_front && (
                  <a href={cards[0].card_front} download={`carte_${selectedEmployee?.first_name}_${selectedEmployee?.last_name}_recto.png`} style={{ ...styles.downloadLink, backgroundColor: '#3b82f6', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', textDecoration: 'none' }}>
                    📥 Télécharger Recto
                  </a>
                )}
                {cards[0].card_back && (
                  <a href={cards[0].card_back} download={`carte_${selectedEmployee?.first_name}_${selectedEmployee?.last_name}_verso.png`} style={{ ...styles.downloadLink, backgroundColor: '#10b981', color: 'white', padding: '0.5rem 1rem', borderRadius: '0.375rem', textDecoration: 'none' }}>
                    📥 Télécharger Verso
                  </a>
                )}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
              <button onClick={() => setShowCardsModal(false)} style={styles.cancelButton}>{t('close') || 'Fermer'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Ajouter/Modifier employé avec Preview de carte */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.formWithPreview}>
            {/* Formulaire */}
            <form onSubmit={handleSubmit} style={styles.formSection}>
              <h2>{editingEmployee ? (t('edit_employee') || 'Modifier employé') : t('add_employee')}</h2>

              {/* Photo */}
              <div style={{ marginBottom: '1rem', textAlign: 'center' }}>
                <div style={{ marginBottom: 8 }}>
                  {photoPreview ? (
                    <img src={photoPreview} alt="preview" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: '#e5e7eb', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, color: '#9ca3af' }}>
                      📷
                    </div>
                  )}
                </div>
                <input type="file" accept="image/*" onChange={handlePhotoChange} ref={photoInputRef} style={{ fontSize: 12 }} />
              </div>

              {/* Prénom / Nom */}
              <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label>{t('first_name') || 'Prénom'} *</label>
                  <input name="first_name" value={form.first_name} onChange={handleChange} required style={styles.input} />
                </div>
                <div style={{ flex: 1 }}>
                  <label>{t('last_name') || 'Nom'} *</label>
                  <input name="last_name" value={form.last_name} onChange={handleChange} required style={styles.input} />
                </div>
              </div>

              {/* Genre */}
              <div style={{ marginBottom: '1rem' }}>
                <label>{t('gender') || 'Genre'}</label>
                <select name="gender" value={form.gender} onChange={handleChange} style={styles.input}>
                  <option value="M">{t('male') || 'Masculin'}</option>
                  <option value="F">{t('female') || 'Féminin'}</option>
                </select>
              </div>

              {/* Département */}
              <div style={{ marginBottom: '1rem' }}>
                <label>{t('department')} *</label>
                <select name="department" value={form.department} onChange={handleChange} required style={styles.input}>
                  <option value="">{t('select_department') || '-- Sélectionner --'}</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              {/* Position */}
              <div style={{ marginBottom: '1rem' }}>
                <label>{t('position')} *</label>
                <select name="position" value={form.position} onChange={handleChange} required style={styles.input}>
                  <option value="">{t('select_position') || '-- Sélectionner --'}</option>
                  {positions.map(p => (
                    <option key={p.id} value={p.id}>{p.title || p.name}</option>
                  ))}
                </select>
              </div>

              {/* Niveau d'accès */}
              <div style={{ marginBottom: '1rem' }}>
                <label>{t('access_priority') || 'Niveau d\'accès'} *</label>
                <select name="access_priority" value={form.access_priority} onChange={handleChange} required style={styles.input}>
                  <option value="">{t('select_priority') || '-- Sélectionner --'}</option>
                  {priorities.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Niveau {p.level})</option>
                  ))}
                </select>
              </div>

              {/* Date d'embauche */}
              <div style={{ marginBottom: '1rem' }}>
                <label>{t('date_hired') || 'Date d\'embauche'} *</label>
                <input name="date_hired" type="date" value={form.date_hired} onChange={handleChange} required style={styles.input} />
              </div>

              {/* Durée du contrat */}
              <div style={{ marginBottom: '1rem' }}>
                <label>{t('contract_duration') || 'Durée du contrat (années)'} *</label>
                <select name="contract_duration" value={form.contract_duration} onChange={handleChange} required style={styles.input}>
                  <option value="1">1 an</option>
                  <option value="2">2 ans</option>
                  <option value="3">3 ans</option>
                  <option value="4">4 ans</option>
                  <option value="5">5 ans</option>
                  <option value="10">10 ans</option>
                  <option value="99">Indéterminé (CDI)</option>
                </select>
              </div>

              {/* Email / Téléphone */}
              <div style={{ display: 'flex', gap: 8, marginBottom: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label>{t('email') || 'Email'}</label>
                  <input name="email" type="email" value={form.email} onChange={handleChange} style={styles.input} />
                </div>
                <div style={{ flex: 1 }}>
                  <label>{t('phone') || 'Téléphone'}</label>
                  <input name="phone" value={form.phone} onChange={handleChange} style={styles.input} />
                </div>
              </div>

              {/* Statut */}
              <div style={{ marginBottom: '1rem' }}>
                <label>{t('status')}</label>
                <select name="status" value={form.status} onChange={handleChange} style={styles.input}>
                  <option value="active">{t('active') || 'Actif'}</option>
                  <option value="inactive">{t('inactive') || 'Inactif'}</option>
                </select>
              </div>

              {error && <div style={{ color: 'red', marginBottom: '1rem' }}>{error}</div>}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} style={styles.cancelButton}>{t('cancel') || 'Annuler'}</button>
                <button type="submit" style={styles.submitButton}>{editingEmployee ? (t('save') || 'Enregistrer') : t('add_employee')}</button>
              </div>
            </form>

            {/* Preview de carte en temps réel */}
            <div style={styles.previewSection}>
              <LiveCardPreview
                companyName={company?.name || 'ENTREPRISE'}
                companyLogo={company?.logo_url || company?.logo}
                firstName={form.first_name}
                lastName={form.last_name}
                position={getPositionName()}
                department={getDepartmentName()}
                photo={photoPreview || undefined}
                primaryColor={company?.active_card_design_detail?.primary_color || '#1e3a8a'}
                secondaryColor={company?.active_card_design_detail?.secondary_color || '#3b82f6'}
                email={form.email}
                phone={form.phone}
                dateHired={form.date_hired}
                accessLevel={getAccessLevelName()}
                gender={form.gender}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '2rem',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  addButton: {
    backgroundColor: '#16a34a',
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontWeight: 500,
    fontSize: '1rem',
  },
  errorMsg: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '0.75rem 1rem',
    borderRadius: '0.375rem',
    marginBottom: '1rem',
  },
  successMsg: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '0.75rem 1rem',
    borderRadius: '0.375rem',
    marginBottom: '1rem',
  },
  table: {
    backgroundColor: 'white',
    borderRadius: '0.5rem',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
  },
  headerRow: {
    backgroundColor: '#f3f4f6',
    borderBottom: '2px solid #d1d5db',
  },
  row: {
    borderBottom: '1px solid #e5e7eb',
  },
  cell: {
    padding: '1rem',
    textAlign: 'left',
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: '50%',
    background: '#e5e7eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 12,
    fontWeight: 600,
  },
  badge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '0.25rem',
    fontSize: '0.75rem',
    fontWeight: 500,
  },
  badgeGreen: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  badgeRed: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
  actionButton: {
    padding: '0.25rem 0.5rem',
    marginRight: '0.5rem',
    marginBottom: '0.25rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.25rem',
    cursor: 'pointer',
    fontSize: '0.75rem',
  },
  deleteButton: {
    backgroundColor: '#dc2626',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '1rem',
  },
  formWithPreview: {
    display: 'flex',
    gap: '2rem',
    background: 'white',
    padding: '2rem',
    borderRadius: '0.5rem',
    maxWidth: '900px',
    maxHeight: '90vh',
    overflow: 'auto',
  },
  formSection: {
    flex: 1,
    minWidth: 350,
  },
  previewSection: {
    width: 350,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  previewHint: {
    marginTop: '1rem',
    fontSize: '0.75rem',
    color: '#6b7280',
    textAlign: 'center',
  },
  cardsModal: {
    background: 'white',
    padding: '2rem',
    borderRadius: '0.5rem',
    minWidth: 500,
    maxWidth: 700,
    maxHeight: '90vh',
    overflow: 'auto',
  },
  cardDisplay: {
    padding: '1rem',
    backgroundColor: '#f9fafb',
    borderRadius: '0.5rem',
  },
  cardImage: {
    maxWidth: '100%',
    maxHeight: 200,
    marginTop: '0.5rem',
    borderRadius: '0.25rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  downloadLink: {
    display: 'inline-block',
    marginRight: '1rem',
    marginTop: '0.5rem',
    color: '#2563eb',
    textDecoration: 'none',
    fontSize: '0.875rem',
  },
  input: {
    width: '100%',
    padding: '0.5rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '0.875rem',
  },
  cancelButton: {
    background: '#e5e7eb',
    color: '#111',
    border: 'none',
    borderRadius: 4,
    padding: '0.5rem 1rem',
    cursor: 'pointer',
  },
  submitButton: {
    background: '#16a34a',
    color: 'white',
    border: 'none',
    borderRadius: 4,
    padding: '0.5rem 1rem',
    cursor: 'pointer',
    fontWeight: 500,
  },
}

export default Employees;
