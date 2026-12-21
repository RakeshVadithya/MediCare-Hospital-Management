
import { useEffect, useMemo, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'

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

// Get today's local date
const getTodayDate = (): string => {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Empty appointment form
const getEmptyForm = (): AppointmentPayload => ({
  patient: 0,
  doctor: 0,
  appointment_date: '',
  appointment_time: '',
  reason: '',
  notes: '',
})

const Appointments = () => {
  // Data states
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [patients, setPatients] = useState<Patient[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])

  // Loading and messages
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Search and filter
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  // Form states
  const [showForm, setShowForm] = useState(false)
  const [editingAppointment, setEditingAppointment] =
    useState<Appointment | null>(null)

  const [formData, setFormData] =
    useState<AppointmentPayload>(getEmptyForm())

  // User role
  const userRole = (
    sessionStorage.getItem('userRole') || ''
  ).toUpperCase()

  const isAdminOrReceptionist = [
    'ADMIN',
    'RECEPTIONIST',
  ].includes(userRole)

  // Load appointment data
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
          : 'Unable to load appointment data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Search and filter appointments
  const filteredAppointments = useMemo(() => {
    const searchValue = search.trim().toLowerCase()

    return appointments.filter((appointment) => {
      const matchesSearch =
        appointment.appointment_id.toLowerCase().includes(searchValue) ||
        appointment.patient_name.toLowerCase().includes(searchValue) ||
        appointment.doctor_name.toLowerCase().includes(searchValue) ||
        appointment.reason.toLowerCase().includes(searchValue)

      const matchesStatus =
        statusFilter === 'ALL' ||
        appointment.status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [appointments, search, statusFilter])

  // Reset form
  const resetForm = () => {
    setFormData(getEmptyForm())
    setEditingAppointment(null)
    setShowForm(false)
  }

  // Handle input changes
  const handleInputChange = (
    e: ChangeEvent<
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

  // Open new appointment form
  const handleAdd = () => {
    resetForm()
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  // Submit appointment form
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!formData.patient || !formData.doctor) {
      setError('Please select both a patient and a doctor.')
      return
    }

    if (!formData.appointment_date || !formData.appointment_time) {
      setError('Please select appointment date and time.')
      return
    }

    if (formData.appointment_date < getTodayDate()) {
      setError('Appointment date cannot be in the past.')
      return
    }

    if (!formData.reason.trim()) {
      setError('Please enter the reason for the appointment.')
      return
    }

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const payload: AppointmentPayload = {
        ...formData,
        reason: formData.reason.trim(),
        notes: formData.notes?.trim() || '',
      }

      if (editingAppointment) {
        // Update using the appointment ID
        await updateAppointment(
          editingAppointment.appointment_id,
          payload
        )

        setSuccess('Appointment updated successfully.')
      } else {
        // Create new appointment
        await createAppointment(payload)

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

  // Edit appointment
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

  // Delete appointment
  const handleDelete = async (appointment: Appointment) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete appointment ${appointment.appointment_id}?`
    )

    if (!confirmed) return

    try {
      setDeletingId(appointment.id)
      setError('')
      setSuccess('')

      // Delete using the appointment ID
      await deleteAppointment(appointment.appointment_id)

      setSuccess('Appointment deleted successfully.')
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete appointment.'
      )
    } finally {
      setDeletingId(null)
    }
  }

  // Status class
  const getStatusClass = (status: string) => {
    return `appointment-status ${status.toLowerCase()}`
  }

  // Format date
  const formatDate = (date: string) => {
    if (!date) return '-'

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  // Format time
  const formatTime = (time: string) => {
    if (!time) return '-'

    const [hours, minutes] = time.split(':')
    const date = new Date()

    date.setHours(Number(hours), Number(minutes), 0, 0)

    return date.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
  }

  // Loading screen
  if (loading) {
    return (
      <div className="appointment-loading">
        Loading appointments...
      </div>
    )
  }

  return (
    <div className="appointments-page">

      {/* Page Header */}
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
            disabled={loading}
          >
            Refresh
          </button>

          {isAdminOrReceptionist && (
            <button
              type="button"
              className="appointment-add-btn"
              onClick={handleAdd}
            >
              + Book Appointment
            </button>
          )}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="appointment-alert error">
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="appointment-alert success">
          {success}
        </div>
      )}

      {/* Appointment Form */}
      {showForm && isAdminOrReceptionist && (
        <div className="appointment-form-card">
          <h3>
            {editingAppointment
              ? 'Edit Appointment'
              : 'Book New Appointment'}
          </h3>

          <form onSubmit={handleSubmit}>
            <div className="appointment-form-grid">

              {/* Patient */}
              <div className="appointment-form-group">
                <label htmlFor="patient">Patient</label>

                <select
                  id="patient"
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

              {/* Doctor */}
              <div className="appointment-form-group">
                <label htmlFor="doctor">Doctor</label>

                <select
                  id="doctor"
                  name="doctor"
                  value={formData.doctor || ''}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select Doctor</option>

                  {doctors
                    .filter(
                      (doctor) =>
                        doctor.available ||
                        doctor.id === formData.doctor
                    )
                    .map((doctor) => (
                      <option key={doctor.id} value={doctor.id}>
                        {doctor.doctor_id} - {doctor.username} (
                        {doctor.specialization})
                      </option>
                    ))}
                </select>
              </div>

              {/* Appointment Date */}
              <div className="appointment-form-group">
                <label htmlFor="appointment_date">
                  Appointment Date
                </label>

                <input
                  id="appointment_date"
                  type="date"
                  name="appointment_date"
                  value={formData.appointment_date}
                  onChange={handleInputChange}
                  min={getTodayDate()}
                  required
                />
              </div>

              {/* Appointment Time */}
              <div className="appointment-form-group">
                <label htmlFor="appointment_time">
                  Appointment Time
                </label>

                <input
                  id="appointment_time"
                  type="time"
                  name="appointment_time"
                  value={formData.appointment_time}
                  onChange={handleInputChange}
                  required
                />
              </div>

              {/* Reason */}
              <div className="appointment-form-group full-width">
                <label htmlFor="reason">
                  Reason for Appointment
                </label>

                <textarea
                  id="reason"
                  name="reason"
                  value={formData.reason}
                  onChange={handleInputChange}
                  placeholder="Enter reason for appointment"
                  rows={3}
                  required
                />
              </div>

              {/* Additional Notes */}
              <div className="appointment-form-group full-width">
                <label htmlFor="notes">
                  Additional Notes
                </label>

                <textarea
                  id="notes"
                  name="notes"
                  value={formData.notes || ''}
                  onChange={handleInputChange}
                  placeholder="Enter additional notes (optional)"
                  rows={2}
                />
              </div>

            </div>

            {/* Form Actions */}
            <div className="appointment-form-actions">
              <button
                type="button"
                onClick={resetForm}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
              >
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

      {/* Search and Filter */}
      <div className="appointment-toolbar">
        <input
          type="text"
          placeholder="Search by appointment ID, patient, doctor or reason..."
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

      {/* Appointment Table */}
      <div className="appointment-table-card">
        <div className="appointment-table-heading">
          <h3>Appointments</h3>

          <span>
            {filteredAppointments.length}{' '}
            {filteredAppointments.length === 1 ? 'record' : 'records'}
          </span>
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

                {isAdminOrReceptionist && (
                  <th>Actions</th>
                )}
              </tr>
            </thead>

            <tbody>
              {filteredAppointments.length > 0 ? (
                filteredAppointments.map((appointment) => (
                  <tr key={appointment.id}>
                    <td>{appointment.appointment_id}</td>
                    <td>{appointment.patient_name}</td>
                    <td>{appointment.doctor_name}</td>

                    <td>
                      {formatDate(appointment.appointment_date)}
                    </td>

                    <td>
                      {formatTime(appointment.appointment_time)}
                    </td>

                    <td>{appointment.reason}</td>

                    <td>
                      <span
                        className={getStatusClass(appointment.status)}
                      >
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
                            onClick={() => handleDelete(appointment)}
                            disabled={deletingId === appointment.id}
                          >
                            {deletingId === appointment.id
                              ? 'Deleting...'
                              : 'Delete'}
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
