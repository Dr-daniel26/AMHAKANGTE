import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '../utils/authStore'
import { employeeService } from '../services/employees'
import { cardService } from '../services/cards'

interface DashboardStats {
  totalEmployees: number
  activeEmployees: number
  inactiveEmployees: number
  totalCards: number
  activeCards: number
  departments: number
  recentEmployees: any[]
  recentCards: any[]
}

export const Dashboard: React.FC = () => {
  const { t } = useTranslation()
  const { user } = useAuthStore()
  const [stats, setStats] = useState<DashboardStats>({
    totalEmployees: 0,
    activeEmployees: 0,
    inactiveEmployees: 0,
    totalCards: 0,
    activeCards: 0,
    departments: 0,
    recentEmployees: [],
    recentCards: []
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      setLoading(true)
      
      // Charger les employés (format paginé: {count, results})
      const employeesRes = await employeeService.list()
      const employeesData = employeesRes.data
      const employees = Array.isArray(employeesData) ? employeesData : (employeesData?.results || [])
      
      // Charger les cartes (format paginé: {count, results})
      const cardsRes = await cardService.employeeCards()
      const cardsData = cardsRes.data
      const cards = Array.isArray(cardsData) ? cardsData : (cardsData?.results || [])
      
      // Charger les départements
      const deptRes = await employeeService.departments()
      const deptData = deptRes.data
      const departments = Array.isArray(deptData) ? deptData : (deptData?.results || [])
      
      // Calculer les statistiques
      const activeEmployees = employees.filter((e: any) => e.status === 'active' || e.status === 'actif')
      const inactiveEmployees = employees.filter((e: any) => e.status !== 'active' && e.status !== 'actif')
      const activeCards = cards.filter((c: any) => !c.status || c.status === 'active' || c.status === 'actif')
      
      setStats({
        totalEmployees: employees.length,
        activeEmployees: activeEmployees.length,
        inactiveEmployees: inactiveEmployees.length,
        totalCards: cards.length,
        activeCards: activeCards.length,
        departments: departments.length,
        recentEmployees: employees.slice(0, 5),
        recentCards: cards.slice(0, 5)
      })
    } catch (error) {
      console.error('Error loading dashboard stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>{t('loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container}>
      <div style={styles.content}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>{t('welcome_dashboard')}</h1>
            <p style={styles.subtitle}>{t('dashboard_subtitle')}</p>
          </div>
          {user && (
            <div style={styles.userBadge}>
              <span style={styles.userIcon}>👤</span>
              <div>
                <div style={styles.userName}>{user.username}</div>
                <div style={styles.userRole}>{user?.role?.toUpperCase() ?? '—'}</div>
              </div>
            </div>
          )}
        </div>

        {/* Statistiques principales */}
        <div style={styles.statsGrid}>
          <div style={{...styles.statCard, borderLeft: '4px solid #3b82f6'}}>
            <div style={styles.statIcon}>👥</div>
            <div style={styles.statInfo}>
              <span style={styles.statNumber}>{stats.totalEmployees}</span>
              <span style={styles.statLabel}>{t('total_employees')}</span>
            </div>
          </div>
          
          <div style={{...styles.statCard, borderLeft: '4px solid #10b981'}}>
            <div style={styles.statIcon}>✅</div>
            <div style={styles.statInfo}>
              <span style={styles.statNumber}>{stats.activeEmployees}</span>
              <span style={styles.statLabel}>{t('active_employees')}</span>
            </div>
          </div>
          
          <div style={{...styles.statCard, borderLeft: '4px solid #f59e0b'}}>
            <div style={styles.statIcon}>🏢</div>
            <div style={styles.statInfo}>
              <span style={styles.statNumber}>{stats.departments}</span>
              <span style={styles.statLabel}>{t('departments')}</span>
            </div>
          </div>
          
          <div style={{...styles.statCard, borderLeft: '4px solid #8b5cf6'}}>
            <div style={styles.statIcon}>💳</div>
            <div style={styles.statInfo}>
              <span style={styles.statNumber}>{stats.totalCards}</span>
              <span style={styles.statLabel}>{t('cards_generated')}</span>
            </div>
          </div>
        </div>

        {/* Graphique de répartition */}
        <div style={styles.chartsGrid}>
          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>{t('employee_status')}</h3>
            <div style={styles.chartContent}>
              <div style={styles.pieChart}>
                <div style={styles.pieChartInner}>
                  <span style={styles.pieChartNumber}>{stats.totalEmployees}</span>
                  <span style={styles.pieChartLabel}>{t('total')}</span>
                </div>
              </div>
              <div style={styles.legend}>
                <div style={styles.legendItem}>
                  <span style={{...styles.legendDot, backgroundColor: '#10b981'}}></span>
                  <span>{t('active')}: {stats.activeEmployees}</span>
                </div>
                <div style={styles.legendItem}>
                  <span style={{...styles.legendDot, backgroundColor: '#ef4444'}}></span>
                  <span>{t('inactive')}: {stats.inactiveEmployees}</span>
                </div>
              </div>
            </div>
            {stats.totalEmployees > 0 && (
              <div style={styles.progressBar}>
                <div 
                  style={{
                    ...styles.progressFill,
                    width: `${(stats.activeEmployees / stats.totalEmployees) * 100}%`,
                    backgroundColor: '#10b981'
                  }}
                ></div>
              </div>
            )}
          </div>

          <div style={styles.chartCard}>
            <h3 style={styles.chartTitle}>{t('cards_overview')}</h3>
            <div style={styles.chartContent}>
              <div style={styles.pieChart}>
                <div style={styles.pieChartInner}>
                  <span style={styles.pieChartNumber}>{stats.totalCards}</span>
                  <span style={styles.pieChartLabel}>{t('cards')}</span>
                </div>
              </div>
              <div style={styles.legend}>
                <div style={styles.legendItem}>
                  <span style={{...styles.legendDot, backgroundColor: '#8b5cf6'}}></span>
                  <span>{t('active_cards')}: {stats.activeCards}</span>
                </div>
                <div style={styles.legendItem}>
                  <span style={{...styles.legendDot, backgroundColor: '#94a3b8'}}></span>
                  <span>{t('other')}: {stats.totalCards - stats.activeCards}</span>
                </div>
              </div>
            </div>
            {stats.totalCards > 0 && (
              <div style={styles.progressBar}>
                <div 
                  style={{
                    ...styles.progressFill,
                    width: `${(stats.activeCards / stats.totalCards) * 100}%`,
                    backgroundColor: '#8b5cf6'
                  }}
                ></div>
              </div>
            )}
          </div>
        </div>

        {/* Listes récentes */}
        <div style={styles.recentGrid}>
          <div style={styles.recentCard}>
            <h3 style={styles.recentTitle}>
              <span>📋</span> {t('recent_employees')}
            </h3>
            {stats.recentEmployees.length > 0 ? (
              <ul style={styles.recentList}>
                {stats.recentEmployees.map((emp: any) => (
                  <li key={emp.id} style={styles.recentItem}>
                    <div style={styles.recentItemLeft}>
                      <div style={styles.avatar}>
                        {emp.photo ? (
                          <img src={emp.photo} alt="" style={styles.avatarImg} />
                        ) : (
                          <span>{emp.first_name?.[0]}{emp.last_name?.[0]}</span>
                        )}
                      </div>
                      <div>
                        <div style={styles.recentName}>{emp.first_name} {emp.last_name}</div>
                        <div style={styles.recentSub}>{emp.position_name || emp.department_name || emp.email || ''}</div>
                      </div>
                    </div>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: emp.status === 'active' || emp.status === 'actif' ? '#dcfce7' : '#fee2e2',
                      color: emp.status === 'active' || emp.status === 'actif' ? '#166534' : '#991b1b'
                    }}>
                      {emp.status === 'active' || emp.status === 'actif' ? t('active') : t('inactive')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={styles.emptyText}>{t('no_employees_yet')}</p>
            )}
          </div>

          <div style={styles.recentCard}>
            <h3 style={styles.recentTitle}>
              <span>💳</span> {t('recent_cards')}
            </h3>
            {stats.recentCards.length > 0 ? (
              <ul style={styles.recentList}>
                {stats.recentCards.map((card: any) => (
                  <li key={card.id} style={styles.recentItem}>
                    <div style={styles.recentItemLeft}>
                      <div style={{...styles.avatar, backgroundColor: '#ede9fe'}}>
                        <span>💳</span>
                      </div>
                      <div>
                        <div style={styles.recentName}>{card.employee_name || `${t('card')} #${card.id}`}</div>
                        <div style={styles.recentSub}>{card.created_at ? new Date(card.created_at).toLocaleDateString() : ''}</div>
                      </div>
                    </div>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: '#f3e8ff',
                      color: '#7c3aed'
                    }}>
                      {card.status || t('generated')}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={styles.emptyText}>{t('no_cards_yet')}</p>
            )}
          </div>
        </div>

        {/* Actions rapides */}
        <div style={styles.actionsSection}>
          <h3 style={styles.actionsTitle}>{t('quick_actions')}</h3>
          <div style={styles.actionsGrid}>
            <a href="/employees" style={styles.actionCard}>
              <span style={styles.actionIcon}>👥</span>
              <span style={styles.actionText}>{t('manage_employees')}</span>
            </a>
            <a href="/card-design" style={styles.actionCard}>
              <span style={styles.actionIcon}>🎨</span>
              <span style={styles.actionText}>{t('card_design')}</span>
            </a>
            <a href="/audit" style={styles.actionCard}>
              <span style={styles.actionIcon}>📊</span>
              <span style={styles.actionText}>{t('view_audit')}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f1f5f9',
    padding: '1.5rem',
  },
  content: {
    maxWidth: '1400px',
    margin: '0 auto',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '60vh',
    gap: '1rem',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e2e8f0',
    borderTop: '4px solid #3b82f6',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  title: {
    fontSize: '1.875rem',
    fontWeight: '700',
    color: '#1e293b',
    margin: 0,
  },
  subtitle: {
    fontSize: '1rem',
    color: '#64748b',
    margin: '0.25rem 0 0 0',
  },
  userBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    backgroundColor: 'white',
    padding: '0.75rem 1rem',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  userIcon: {
    fontSize: '1.5rem',
  },
  userName: {
    fontWeight: '600',
    color: '#1e293b',
  },
  userRole: {
    fontSize: '0.75rem',
    color: '#64748b',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '1.25rem',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  statIcon: {
    fontSize: '2rem',
    width: '50px',
    height: '50px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: '0.5rem',
  },
  statInfo: {
    display: 'flex',
    flexDirection: 'column',
  },
  statNumber: {
    fontSize: '1.75rem',
    fontWeight: '700',
    color: '#1e293b',
  },
  statLabel: {
    fontSize: '0.875rem',
    color: '#64748b',
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  chartCard: {
    backgroundColor: 'white',
    padding: '1.25rem',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  chartTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '1rem',
    margin: '0 0 1rem 0',
  },
  chartContent: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: '1rem',
  },
  pieChart: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    background: 'conic-gradient(#10b981 0deg 200deg, #ef4444 200deg 360deg)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieChartInner: {
    width: '70px',
    height: '70px',
    backgroundColor: 'white',
    borderRadius: '50%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pieChartNumber: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#1e293b',
  },
  pieChartLabel: {
    fontSize: '0.625rem',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  legend: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.875rem',
    color: '#475569',
  },
  legendDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
  },
  progressBar: {
    height: '8px',
    backgroundColor: '#e2e8f0',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.5s ease',
  },
  recentGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  recentCard: {
    backgroundColor: 'white',
    padding: '1.25rem',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  recentTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '1rem',
    margin: '0 0 1rem 0',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  recentList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
  },
  recentItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0.75rem 0',
    borderBottom: '1px solid #f1f5f9',
  },
  recentItemLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  avatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#e0f2fe',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#0369a1',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  recentName: {
    fontWeight: '500',
    color: '#1e293b',
    fontSize: '0.875rem',
  },
  recentSub: {
    fontSize: '0.75rem',
    color: '#94a3b8',
  },
  statusBadge: {
    fontSize: '0.75rem',
    padding: '0.25rem 0.5rem',
    borderRadius: '9999px',
    fontWeight: '500',
  },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    padding: '2rem 0',
    fontSize: '0.875rem',
  },
  actionsSection: {
    marginTop: '0.5rem',
  },
  actionsTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: '1rem',
  },
  actionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem',
  },
  actionCard: {
    backgroundColor: 'white',
    padding: '1.25rem',
    borderRadius: '0.75rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.75rem',
    textDecoration: 'none',
    color: '#1e293b',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  actionIcon: {
    fontSize: '2rem',
  },
  actionText: {
    fontSize: '0.875rem',
    fontWeight: '500',
    textAlign: 'center',
  },
}
