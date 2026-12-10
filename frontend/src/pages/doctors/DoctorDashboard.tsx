
import { useEffect, useState } from 'react'
import { getDoctors, type Doctor } from '../../services/api'
import './DoctorDashboard.css'

function DoctorDashboard() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDoctors = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getDoctors()
      setDoctors(data)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to load doctor data'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDoctors()
  }, [])

  const totalDoctors = doctors.length
  const availableDoctors = doctors.filter(
    (doctor) => doctor.available
  ).length
  const unavailableDoctors = totalDoctors - availableDoctors

  const specializations = doctors.reduce<Record<string, number>>(
    (counts, doctor) => {
      counts[doctor.specialization] =
        (counts[doctor.specialization] || 0) + 1
      return counts
    },
    {}
  )

  const recentDoctors = [...doctors]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() -
        new Date(a.created_at).getTime()
    )
    .slice(0, 5)

  const averageFee =
    totalDoctors > 0
      ? doctors.reduce(
          (total, doctor) => total + Number(doctor.consultation_fee),
          0
        ) / totalDoctors
      : 0

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })

  if (loading) {
    return (
      <div className="doctor-dashboard">
        <p className="dd-message">Loading doctor dashboard...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="doctor-dashboard">
        <div className="dd-error">{error}</div>
        <button className="dd-refresh-btn" onClick={loadDoctors}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="doctor-dashboard">
      <div className="dd-header">
        <div>
          <h1>Doctor Dashboard</h1>
          <p>Overview of doctors and their availability.</p>
        </div>

        <button className="dd-refresh-btn" onClick={loadDoctors}>
          ↻ Refresh
        </button>
      </div>

      <div className="dd-stats-grid">
        <div className="dd-stat-card">
          <div className="dd-stat-icon blue">👨‍⚕️</div>
          <div>
            <p>Total Doctors</p>
            <h2>{totalDoctors}</h2>
            <span>Registered doctors</span>
          </div>
        </div>

        <div className="dd-stat-card">
          <div className="dd-stat-icon green">✓</div>
          <div>
            <p>Available Doctors</p>
            <h2>{availableDoctors}</h2>
            <span>Currently available</span>
          </div>
        </div>

        <div className="dd-stat-card">
          <div className="dd-stat-icon red">⊘</div>
          <div>
            <p>Unavailable Doctors</p>
            <h2>{unavailableDoctors}</h2>
            <span>Currently unavailable</span>
          </div>
        </div>

        <div className="dd-stat-card">
          <div className="dd-stat-icon purple">₹</div>
          <div>
            <p>Average Consultation Fee</p>
            <h2>₹{averageFee.toFixed(2)}</h2>
            <span>Across all doctors</span>
          </div>
        </div>
      </div>

      <div className="dd-section-card">
        <h2>Specialization Overview</h2>

        {Object.keys(specializations).length === 0 ? (
          <p className="dd-message">No specialization data available.</p>
        ) : (
          <div className="dd-specialization-grid">
            {Object.entries(specializations).map(([name, count]) => (
              <div className="dd-specialization-card" key={name}>
                <div className="dd-specialization-icon">🩺</div>
                <h3>{name.replace('_', ' ')}</h3>
                <p>{count} doctor{count !== 1 ? 's' : ''}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="dd-section-card">
        <h2>Recent Doctor Registrations</h2>

        {recentDoctors.length === 0 ? (
          <p className="dd-message">No doctor records available.</p>
        ) : (
          <div className="dd-table-wrapper">
            <table className="dd-table">
              <thead>
                <tr>
                  <th>Doctor ID</th>
                  <th>Username</th>
                  <th>Specialization</th>
                  <th>Qualification</th>
                  <th>Consultation Fee</th>
                  <th>Availability</th>
                  <th>Registered On</th>
                </tr>
              </thead>

              <tbody>
                {recentDoctors.map((doctor) => (
                  <tr key={doctor.id}>
                    <td>{doctor.doctor_id}</td>
                    <td>{doctor.username}</td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.qualification}</td>
                    <td>
                      ₹{Number(doctor.consultation_fee).toFixed(2)}
                    </td>
                    <td>
                      <span
                        className={
                          doctor.available
                            ? 'dd-status available'
                            : 'dd-status unavailable'
                        }
                      >
                        {doctor.available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td>{formatDate(doctor.created_at)}</td>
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

export default DoctorDashboard
