
import { useEffect, useMemo, useState } from 'react'

import { getAppointments } from '../../services/api'

import type { Appointment } from '../../services/api'

import './AppointmentDashboard.css'

const AppointmentDashboard = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadAppointments = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAppointments()
      setAppointments(data)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load appointment dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAppointments()
  }, [])

  const today = new Date().toISOString().split('T')[0]

  const statistics = useMemo(() => {
    const total = appointments.length

    const pending = appointments.filter(
      (appointment) => appointment.status === 'PENDING'
    ).length

    const confirmed = appointments.filter(
      (appointment) => appointment.status === 'CONFIRMED'
    ).length

    const completed = appointments.filter(
      (appointment) => appointment.status === 'COMPLETED'
    ).length

    const cancelled = appointments.filter(
      (appointment) => appointment.status === 'CANCELLED'
    ).length

    const todayAppointments = appointments.filter(
      (appointment) => appointment.appointment_date === today
    ).length

    return {
      total,
      pending,
      confirmed,
      completed,
      cancelled,
      todayAppointments,
    }
  }, [appointments, today])

  const upcomingAppointments = useMemo(() => {
    return appointments
      .filter(
        (appointment) =>
          appointment.appointment_date >= today &&
          appointment.status !== 'CANCELLED' &&
          appointment.status !== 'COMPLETED'
      )
      .sort((a, b) => {
        const dateA = `${a.appointment_date}T${a.appointment_time}`
        const dateB = `${b.appointment_date}T${b.appointment_time}`

        return dateA.localeCompare(dateB)
      })
      .slice(0, 5)
  }, [appointments, today])

  const recentAppointments = useMemo(() => {
    return [...appointments]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() -
          new Date(a.created_at).getTime()
      )
      .slice(0, 5)
  }, [appointments])

  const getStatusClass = (status: string) => {
    return `appointment-dashboard-status ${status.toLowerCase()}`
  }

  if (loading) {
    return (
      <div className="appointment-dashboard-loading">
        Loading appointment dashboard...
      </div>
    )
  }

  return (
    <div className="appointment-dashboard">
      <div className="appointment-dashboard-header">
        <div>
          <h2>Appointment Dashboard</h2>
          <p>
            Monitor appointment activity, schedules and booking status.
          </p>
        </div>

        <button
          type="button"
          className="appointment-dashboard-refresh"
          onClick={loadAppointments}
        >
          Refresh Dashboard
        </button>
      </div>

      {error && (
        <div className="appointment-dashboard-error">
          {error}
        </div>
      )}

      <div className="appointment-statistics-grid">
        <div className="appointment-stat-card">
          <div className="appointment-stat-icon total-icon">A</div>
          <div>
            <p>Total Appointments</p>
            <h3>{statistics.total}</h3>
            <span>All recorded appointments</span>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon today-icon">T</div>
          <div>
            <p>Today's Appointments</p>
            <h3>{statistics.todayAppointments}</h3>
            <span>Scheduled for today</span>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon pending-icon">P</div>
          <div>
            <p>Pending</p>
            <h3>{statistics.pending}</h3>
            <span>Awaiting confirmation</span>
          </div>
        </div>

        <div className="appointment-stat-card">
          <div className="appointment-stat-icon confirmed-icon">C</div>
          <div>
            <p>Confirmed</p>
            <h3>{statistics.confirmed}</h3>
            <span>Confirmed appointments</span>
          </div>
        </div>
      </div>

      <div className="appointment-dashboard-content">
        <section className="appointment-dashboard-card">
          <div className="appointment-dashboard-section-heading">
            <div>
              <h3>Appointment Status Overview</h3>
              <p>Current distribution by appointment status</p>
            </div>
          </div>

          <div className="appointment-status-overview">
            <div className="appointment-status-row">
              <div>
                <span className="status-dot pending-dot"></span>
                Pending
              </div>
              <strong>{statistics.pending}</strong>
            </div>

            <div className="appointment-status-row">
              <div>
                <span className="status-dot confirmed-dot"></span>
                Confirmed
              </div>
              <strong>{statistics.confirmed}</strong>
            </div>

            <div className="appointment-status-row">
              <div>
                <span className="status-dot completed-dot"></span>
                Completed
              </div>
              <strong>{statistics.completed}</strong>
            </div>

            <div className="appointment-status-row">
              <div>
                <span className="status-dot cancelled-dot"></span>
                Cancelled
              </div>
              <strong>{statistics.cancelled}</strong>
            </div>
          </div>
        </section>

        <section className="appointment-dashboard-card">
          <div className="appointment-dashboard-section-heading">
            <div>
              <h3>Upcoming Appointments</h3>
              <p>Next scheduled patient visits</p>
            </div>
          </div>

          {upcomingAppointments.length > 0 ? (
            <div className="upcoming-appointment-list">
              {upcomingAppointments.map((appointment) => (
                <div
                  className="upcoming-appointment-item"
                  key={appointment.id}
                >
                  <div className="upcoming-appointment-date">
                    <strong>
                      {new Date(
                        `${appointment.appointment_date}T00:00:00`
                      ).toLocaleDateString('en-IN', {
                        day: '2-digit',
                      })}
                    </strong>

                    <span>
                      {new Date(
                        `${appointment.appointment_date}T00:00:00`
                      ).toLocaleDateString('en-IN', {
                        month: 'short',
                      })}
                    </span>
                  </div>

                  <div className="upcoming-appointment-details">
                    <h4>{appointment.patient_name}</h4>
                    <p>Dr. {appointment.doctor_name}</p>
                    <span>
                      {appointment.appointment_time.slice(0, 5)}
                    </span>
                  </div>

                  <span className={getStatusClass(appointment.status)}>
                    {appointment.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="appointment-dashboard-empty">
              No upcoming appointments available.
            </p>
          )}
        </section>
      </div>

      <section className="appointment-dashboard-card appointment-recent-card">
        <div className="appointment-dashboard-section-heading">
          <div>
            <h3>Recent Appointments</h3>
            <p>Latest appointment records</p>
          </div>

          <span>{recentAppointments.length} records</span>
        </div>

        <div className="appointment-dashboard-table-wrapper">
          <table className="appointment-dashboard-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {recentAppointments.length > 0 ? (
                recentAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.appointment_id}</td>
                    <td>{appointment.patient_name}</td>
                    <td>{appointment.doctor_name}</td>
                    <td>{appointment.appointment_date}</td>
                    <td>{appointment.appointment_time.slice(0, 5)}</td>
                    <td>
                      <span className={getStatusClass(appointment.status)}>
                        {appointment.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="appointment-dashboard-empty">
                    No appointment records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default AppointmentDashboard
