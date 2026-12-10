
import { useEffect, useState } from 'react'
import { getPatients, type Patient } from '../../services/api'
import './PatientDashboard.css'

function PatientDashboard() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadPatients = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getPatients()
      setPatients(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load patient data'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients()
  }, [])

  const totalPatients = patients.length

  const bloodGroupCounts = patients.reduce<Record<string, number>>(
    (counts, patient) => {
      const group = patient.blood_group || 'Unknown'
      counts[group] = (counts[group] || 0) + 1
      return counts
    },
    {}
  )

  const recentPatients = [...patients]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 5)

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="patient-dashboard">
        <p className="pd-message">Loading patient dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="patient-dashboard">
        <div className="pd-error">{error}</div>
        <button className="pd-retry-btn" onClick={loadPatients}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="patient-dashboard">
      <div className="pd-header">
        <div>
          <h1>Patient Dashboard</h1>
          <p>Overview of registered patients and their records.</p>
        </div>

        <button className="pd-refresh-btn" onClick={loadPatients}>
          ↻ Refresh
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="pd-stats-grid">
        <div className="pd-stat-card">
          <div className="pd-stat-icon blue">👥</div>
          <div>
            <p>Total Patients</p>
            <h2>{totalPatients}</h2>
            <span>Registered patients</span>
          </div>
        </div>

        <div className="pd-stat-card">
          <div className="pd-stat-icon green">🩸</div>
          <div>
            <p>Blood Groups</p>
            <h2>{Object.keys(bloodGroupCounts).length}</h2>
            <span>Groups represented</span>
          </div>
        </div>

        <div className="pd-stat-card">
          <div className="pd-stat-icon purple">📋</div>
          <div>
            <p>Recent Patients</p>
            <h2>{recentPatients.length}</h2>
            <span>Latest registrations shown</span>
          </div>
        </div>

        <div className="pd-stat-card">
          <div className="pd-stat-icon orange">📅</div>
          <div>
            <p>Registrations</p>
            <h2>
              {
                patients.filter((patient) => {
                  const created = new Date(patient.created_at)
                  const now = new Date()

                  return (
                    created.getMonth() === now.getMonth() &&
                    created.getFullYear() === now.getFullYear()
                  )
                }).length
              }
            </h2>
            <span>Registered this month</span>
          </div>
        </div>
      </div>

      {/* Blood Group Overview */}
      <div className="pd-section-card">
        <h2>Blood Group Overview</h2>

        {Object.keys(bloodGroupCounts).length === 0 ? (
          <p className="pd-message">No blood group data available.</p>
        ) : (
          <div className="pd-blood-grid">
            {Object.entries(bloodGroupCounts).map(([group, count]) => (
              <div className="pd-blood-card" key={group}>
                <div className="pd-blood-icon">🩸</div>
                <h3>{group}</h3>
                <p>{count} patient{count !== 1 ? 's' : ''}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Patients */}
      <div className="pd-section-card">
        <h2>Recent Patient Registrations</h2>

        {recentPatients.length === 0 ? (
          <p className="pd-message">No patient records available.</p>
        ) : (
          <div className="pd-table-wrapper">
            <table className="pd-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                  <th>Registered On</th>
                </tr>
              </thead>

              <tbody>
                {recentPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>{patient.patient_id}</td>
                    <td>{patient.username}</td>
                    <td>{patient.email}</td>
                    <td>{patient.phone}</td>
                    <td>
                      <span className="pd-blood-badge">
                        {patient.blood_group}
                      </span>
                    </td>
                    <td>{formatDate(patient.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default PatientDashboard
