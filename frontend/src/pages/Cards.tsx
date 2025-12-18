import React, { useEffect, useState } from 'react';
import { cardService } from '../services/cards';
import { employeeService } from '../services/employees';
import { useTranslation } from 'react-i18next';

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    padding: '1.5rem',
    maxWidth: '1400px',
    margin: '0 auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  title: {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: '#1f2937',
  },
  stats: {
    display: 'flex',
    gap: '1rem',
  },
  statBadge: {
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1.5rem',
  },
  cardContainer: {
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  cardHeader: {
    padding: '1rem',
    borderBottom: '1px solid #e5e7eb',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  employeeName: {
    fontWeight: '600',
    color: '#1f2937',
    fontSize: '0.95rem',
  },
  employeeInfo: {
    fontSize: '0.75rem',
    color: '#6b7280',
  },
  cardImages: {
    display: 'flex',
    gap: '0.5rem',
    padding: '1rem',
    backgroundColor: '#f9fafb',
  },
  cardImageWrapper: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  },
  cardImage: {
    width: '100%',
    maxWidth: '180px',
    borderRadius: '0.375rem',
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s',
  },
  cardLabel: {
    fontSize: '0.65rem',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  cardActions: {
    padding: '0.75rem 1rem',
    display: 'flex',
    gap: '0.5rem',
    borderTop: '1px solid #e5e7eb',
  },
  actionButton: {
    flex: 1,
    padding: '0.5rem',
    borderRadius: '0.375rem',
    border: 'none',
    cursor: 'pointer',
    fontSize: '0.75rem',
    fontWeight: '500',
    transition: 'background-color 0.2s',
  },
  downloadBtn: {
    backgroundColor: '#3b82f6',
    color: 'white',
  },
  printBtn: {
    backgroundColor: '#10b981',
    color: 'white',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: '#6b7280',
  },
  loading: {
    textAlign: 'center',
    padding: '2rem',
    color: '#6b7280',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: '0.75rem',
    padding: '1rem',
    maxWidth: '90vw',
    maxHeight: '90vh',
  },
  modalImage: {
    maxWidth: '100%',
    maxHeight: '80vh',
    borderRadius: '0.5rem',
  },
  closeBtn: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    backgroundColor: 'white',
    border: 'none',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    cursor: 'pointer',
    fontSize: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
};

interface EmployeeCard {
  id: number;
  employee: number;
  employee_name?: string;
  employee_position?: string;
  employee_department?: string;
  card_front: string;
  card_back: string;
  created_at: string;
}

interface Employee {
  id: number;
  first_name: string;
  last_name: string;
  position_name?: string;
  department_name?: string;
}

export const Cards: React.FC = () => {
  const { t } = useTranslation();
  const [cards, setCards] = useState<EmployeeCard[]>([]);
  const [employees, setEmployees] = useState<{ [key: number]: Employee }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    loadAllCards();
  }, []);

  const loadAllCards = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Charger toutes les cartes
      const cardsResponse = await cardService.employeeCards();
      const cardsData = cardsResponse.data.results || cardsResponse.data || [];
      setCards(cardsData);

      // Charger les employés pour avoir les noms
      const employeesResponse = await employeeService.list();
      const employeesData = employeesResponse.data.results || employeesResponse.data || [];
      const employeesMap: { [key: number]: Employee } = {};
      employeesData.forEach((emp: Employee) => {
        employeesMap[emp.id] = emp;
      });
      setEmployees(employeesMap);
    } catch (err) {
      console.error('Failed to load cards', err);
      setError(t('error_loading_cards') || 'Erreur lors du chargement des cartes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async (imageUrl: string, filename: string) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  const handlePrint = (frontUrl: string, backUrl: string) => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Imprimer carte</title>
            <style>
              body { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 20px; padding: 20px; }
              img { max-width: 400px; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
              .label { font-size: 12px; color: #666; margin-bottom: 5px; }
              @media print { body { gap: 10px; } img { max-width: 350px; } }
            </style>
          </head>
          <body>
            <div class="label">RECTO</div>
            <img src="${frontUrl}" />
            <div class="label">VERSO</div>
            <img src="${backUrl}" />
            <script>window.onload = function() { window.print(); }</script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  const getEmployeeName = (card: EmployeeCard) => {
    const emp = employees[card.employee];
    if (emp) {
      return `${emp.first_name} ${emp.last_name}`;
    }
    return card.employee_name || `Employé #${card.employee}`;
  };

  const getEmployeePosition = (card: EmployeeCard) => {
    const emp = employees[card.employee];
    return emp?.position_name || card.employee_position || '';
  };

  const getEmployeeDepartment = (card: EmployeeCard) => {
    const emp = employees[card.employee];
    return emp?.department_name || card.employee_department || '';
  };

  if (isLoading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>
          <p>⏳ {t('loading') || 'Chargement des cartes...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🎴 {t('all_cards') || 'Toutes les cartes'}</h1>
        <div style={styles.stats}>
          <span style={{ ...styles.statBadge, backgroundColor: '#dbeafe', color: '#1d4ed8' }}>
            {cards.length} {t('cards_generated') || 'cartes générées'}
          </span>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: '#fee2e2', color: '#dc2626', padding: '1rem', borderRadius: '0.5rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {cards.length === 0 ? (
        <div style={styles.emptyState}>
          <p style={{ fontSize: '3rem', marginBottom: '1rem' }}>📭</p>
          <p style={{ fontSize: '1.125rem', fontWeight: '500' }}>
            {t('no_cards') || 'Aucune carte générée'}
          </p>
          <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>
            {t('create_employee_to_generate') || 'Créez des employés pour générer leurs cartes automatiquement'}
          </p>
        </div>
      ) : (
        <div style={styles.grid}>
          {cards.map((card) => (
            <div key={card.id} style={styles.cardContainer}>
              <div style={styles.cardHeader}>
                <div>
                  <div style={styles.employeeName}>{getEmployeeName(card)}</div>
                  <div style={styles.employeeInfo}>
                    {getEmployeePosition(card)} {getEmployeeDepartment(card) && `• ${getEmployeeDepartment(card)}`}
                  </div>
                </div>
                <span style={{ fontSize: '0.7rem', color: '#9ca3af' }}>
                  {new Date(card.created_at).toLocaleDateString('fr-FR')}
                </span>
              </div>
              
              <div style={styles.cardImages}>
                <div style={styles.cardImageWrapper}>
                  <span style={styles.cardLabel}>Recto</span>
                  <img
                    src={card.card_front}
                    alt="Recto"
                    style={styles.cardImage}
                    onClick={() => setPreviewImage(card.card_front)}
                    onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
                    onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                </div>
                <div style={styles.cardImageWrapper}>
                  <span style={styles.cardLabel}>Verso</span>
                  <img
                    src={card.card_back}
                    alt="Verso"
                    style={styles.cardImage}
                    onClick={() => setPreviewImage(card.card_back)}
                    onMouseOver={(e) => (e.currentTarget.style.transform = 'scale(1.02)')}
                    onMouseOut={(e) => (e.currentTarget.style.transform = 'scale(1)')}
                  />
                </div>
              </div>

              <div style={styles.cardActions}>
                <button
                  style={{ ...styles.actionButton, ...styles.downloadBtn }}
                  onClick={() => handleDownload(card.card_front, `carte_${getEmployeeName(card).replace(' ', '_')}_recto.png`)}
                >
                  📥 Télécharger
                </button>
                <button
                  style={{ ...styles.actionButton, ...styles.printBtn }}
                  onClick={() => handlePrint(card.card_front, card.card_back)}
                >
                  🖨️ Imprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de prévisualisation */}
      {previewImage && (
        <div style={styles.modal} onClick={() => setPreviewImage(null)}>
          <button style={styles.closeBtn} onClick={() => setPreviewImage(null)}>×</button>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <img src={previewImage} alt="Preview" style={styles.modalImage} />
          </div>
        </div>
      )}
    </div>
  );
};

export default Cards;
