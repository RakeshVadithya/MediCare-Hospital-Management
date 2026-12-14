
import { useEffect, useMemo, useState } from 'react'

import {
  getAppointments,
  getPatients,
  getDoctors,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from '../../services/api'

import type {
  Appointment,
  AppointmentPayload,
  Patient,
  Doctor,
} from '../../services/api'

import './Appointments.css'

const Appointments = () => {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [showForm, setShowForm] = useState(false)
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null)

  const [formData, setFormData] = useState<AppointmentPayload>({
    patient: 0,
    doctor: 0,
    appointment_date: '',
    appointment_time: '',
    reason: '',
    notes: '',
  })

  const isAdminOrReceptionist =
    !sessionStorage.getItem('userRole') ||
    ['ADMIN', 'RECEPTIONIST'].includes(
      sessionStorage.getItem('userRole') || ''
    )

  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [appointmentData, patientData, doctorData] =
        await Promise.all([
          getAppointments(),
          getPatients(),
          getDoctors(),
        ])

      setAppointments(appointmentData)
      setPatients(patientData)
      setDoctors(doctorData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load appointments.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const searchValue = search.toLowerCase()

      const matchesSearch =
        appointment.appointment_id.toLowerCase().includes(searchValue) ||
        appointment.patient_name.toLowerCase().includes(searchValue) ||
        appointment.doctor_name.toLowerCase().includes(searchValue)

      const matchesStatus =
        statusFilter === 'ALL' ||
        appointment.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [appointments, search, statusFilter])

  const resetForm = () => {
    setFormData({
      patient: 0,
      doctor: 0,
      appointment_date: '',
      appointment_time: '',
      reason: '',
      notes: '',
    })

    setEditingAppointment(null)
    setShowForm(false)
  }

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]:
        name === 'patient' || name === 'doctor'
          ? Number(value)
          : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!formData.patient || !formData.doctor) {
      setError('Please select both a patient and a doctor.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      if (editingAppointment) {
        await updateAppointment(
          editingAppointment.appointment_id,
          formData
        )

        setSuccess('Appointment updated successfully.')
      } else {
        await createAppointment(formData)

        setSuccess('Appointment booked successfully.')
      }

      resetForm()
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save appointment.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment)

    setFormData({
      patient: appointment.patient,
      doctor: appointment.doctor,
      appointment_date: appointment.appointment_date,
      appointment_time: appointment.appointment_time.slice(0, 5),
      reason: appointment.reason,
      notes: appointment.notes || '',
    })

    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleDelete = async (appointmentId: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${appointmentId}?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await deleteAppointment(appointmentId)

      setSuccess('Appointment deleted successfully.')
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete appointment.'
      )
    }
  }

  const getStatusClass = (status: string) => {
    return `appointment-status ${status.toLowerCase()}`
  }

  if (loading) {
    return <div className="appointment-loading">Loading appointments...</div>
  }

  return (
    <div className="appointments-page">
      <div className="appointments-header">
        <div>
          <h2>Appointment Management</h2>
          <p>Manage patient appointments and doctor schedules.</p>
        </div>

        <div className="appointment-header-actions">
          <button
            type="button"
            className="appointment-refresh-btn"
            onClick={loadData}
          >
            Refresh
          </button>

          {isAdminOrReceptionist && (
            <button
              type="button"
              className="appointment-add-btn"
              onClick={() => {
                resetForm()
                setShowForm(true)
                setError('')
                setSuccess('')
              }}
            >
              + Book Appointment
            </button>
          )}
        </div>
      </div>

      {error && <div className="appointment-alert error">{error}</div>}
      {success && <div className="appointment-alert success">{success}</div>}

      {showForm && isAdminOrReceptionist && (
        <div className="appointment-form-card">
          <h3>
            {editingAppointment ? 'Edit Appointment' : 'Book New Appointment'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="appointment-form-grid">
              <div className="appointment-form-group">
                <label>Patient</label>
                <select
                  name="patient"
                  value={formData.patient || ''}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Patient</option>

                  {patients.map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.patient_id} - {patient.username}
                    </option>
                  ))}
                </select>
              </div>

              <div className="appointment-form-group">
                <label>Doctor</label>
                <select
                  name="doctor"
                  value={formData.doctor || ''}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Doctor</option>

                  {doctors
                    .filter((doctor) => doctor.available)
                    .map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.doctor_id} - {doctor.username} (
                        {doctor.specialization})
                      </option>
                    ))}
                </select>
              </div>

              <div className="appointment-form-group">
                <label>Appointment Date</label>
                <input
                  type="date"
                  name="appointment_date"
                  value={formData.appointment_date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split('T')[0]}
                  required
                />
              </div>

              <div className="appointment-form-group">
                <label>Appointment Time</label>
                <input
                  type="time"
                  name="appointment_time"
                  value={formData.appointment_time}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="appointment-form-group full-width">
                <label>Reason for Appointment</label>
                <textarea
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  placeholder="Enter reason for appointment"
                  rows={3}
                  required
                />
              </div>

              <div className="appointment-form-group full-width">
                <label>Additional Notes</label>
                <textarea
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleInputChange}
                  placeholder="Enter additional notes (optional)"
                  rows={2}
                />
              </div>
            </div>

            <div className="appointment-form-actions">
              <button type="button" onClick={resetForm}>
                Cancel
              </button>

              <button type="submit" disabled={saving}>
                {saving
                  ? 'Saving...'
                  : editingAppointment
                    ? 'Update Appointment'
                    : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="appointment-toolbar">
        <input
          type="text"
          placeholder="Search by appointment ID, patient or doctor..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="CONFIRMED">Confirmed</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      <div className="appointment-table-card">
        <div className="appointment-table-heading">
          <h3>Appointments</h3>
          <span>{filteredAppointments.length} records</span>
        </div>

        <div className="appointment-table-wrapper">
          <table className="appointment-table">
            <thead>
              <tr>
                <th>Appointment ID</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Reason</th>
                <th>Status</th>
                {isAdminOrReceptionist && <th>Actions</th>}
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.appointment_id}</td>
                    <td>{appointment.patient_name}</td>
                    <td>{appointment.doctor_name}</td>
                    <td>{appointment.appointment_date}</td>
                    <td>{appointment.appointment_time.slice(0, 5)}</td>
                    <td>{appointment.reason}</td>
                    <td>
                      <span className={getStatusClass(appointment.status)}>
                        {appointment.status}
                      </span>
                    </td>

                    {isAdminOrReceptionist && (
                      <td>
                        <div className="appointment-action-buttons">
                          <button
                            type="button"
                            className="appointment-edit-btn"
                            onClick={() => handleEdit(appointment)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="appointment-delete-btn"
                            onClick={() =>
                              handleDelete(appointment.appointment_id)
                            }
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={isAdminOrReceptionist ? 8 : 7}
                    className="appointment-empty"
                  >
                    No appointments found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Appointments
