import React, { useEffect, useState } from 'react'
import { auditService } from '../services/audit'

export const Audit: React.FC = () => {
  const [logs, setLogs] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [dateFilter, setDateFilter] = useState('')

  useEffect(() => {
    loadLogs()
  }, [])

  const loadLogs = async () => {
    setIsLoading(true)
    try {
      const params = dateFilter ? { date: dateFilter } : {}
      const response = await auditService.getLogs(params)
      setLogs(response.data.results || response.data)
    } catch (error) {
      console.error('Failed to load logs', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerateDailyReport = async () => {
    try {
      const response = await auditService.dailyReport(dateFilter)
      console.log('Daily report:', response.data)
    } catch (error) {
      console.error('Failed to generate report', error)
    }
  }

  return (
    <div style={styles.container}>
      <h1>Access Audit Logs</h1>

      <div style={styles.controls}>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          style={styles.input}
        />
        <button onClick={loadLogs} style={styles.button}>Filter</button>
        <button onClick={handleGenerateDailyReport} style={{...styles.button, backgroundColor: '#10b981'}}>
          Daily Report
        </button>
      </div>

      {isLoading && <div>Loading...</div>}

      <div style={styles.table}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={styles.headerRow}>
              <th style={styles.cell}>Employee</th>
              <th style={styles.cell}>Movement Type</th>
              <th style={styles.cell}>Location</th>
              <th style={styles.cell}>Status</th>
              <th style={styles.cell}>Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log: any) => (
              <tr key={log.id} style={styles.row}>
                <td style={styles.cell}>{log.employee_name}</td>
                <td style={styles.cell}>{log.movement_type}</td>
                <td style={styles.cell}>{log.location}</td>
                <td style={styles.cell}>
                  <span style={{...styles.badge, ...(log.status === 'success' ? styles.badgeGreen : styles.badgeRed)}}>
                    {log.status}
                  </span>
                </td>
                <td style={styles.cell}>{new Date(log.access_time).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const styles = {
  container: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
  },
  controls: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  input: {
    padding: '0.75rem',
    border: '1px solid #d1d5db',
    borderRadius: '0.375rem',
    fontSize: '1rem',
  },
  button: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '0.375rem',
    cursor: 'pointer',
    fontWeight: '500',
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
    textAlign: 'left' as const,
  },
  badge: {
    padding: '0.25rem 0.75rem',
    borderRadius: '0.25rem',
    fontSize: '0.875rem',
    fontWeight: '500',
  },
  badgeGreen: {
    backgroundColor: '#dcfce7',
    color: '#166534',
  },
  badgeRed: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
}
