
import { useEffect, useState } from 'react'
import {
  getDoctors,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  type Doctor,
  type DoctorPayload,
} from '../../services/api'
import './Doctors.css'

const initialForm: DoctorPayload = {
  user: 0,
  specialization: '',
  qualification: '',
  experience: 0,
  gender: '',
  phone: '',
  consultation_fee: 0,
  available: true,
}

const specializations = [
  'CARDIOLOGY',
  'DERMATOLOGY',
  'NEUROLOGY',
  'ORTHOPEDICS',
  'PEDIATRICS',
  'GENERAL',
  'GYNECOLOGY',
  'DENTISTRY',
]

function Doctors() {
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [form, setForm] = useState<DoctorPayload>(initialForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadDoctors = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getDoctors()
      setDoctors(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load doctors')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDoctors()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target

    setForm((previous) => ({
      ...previous,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : ['user', 'experience', 'consultation_fee'].includes(name)
            ? Number(value)
            : value,
    }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      if (editingId) {
        const { user, ...updateData } = form
        await updateDoctor(editingId, updateData)
        setSuccess('Doctor updated successfully.')
      } else {
        if (!form.user || form.user <= 0) {
          setError('Enter a valid existing doctor account ID.')
          return
        }

        await createDoctor(form)
        setSuccess('Doctor registered successfully.')
      }

      resetForm()
      await loadDoctors()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save doctor')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (doctor: Doctor) => {
    setForm({
      user: doctor.user,
      specialization: doctor.specialization,
      qualification: doctor.qualification,
      experience: doctor.experience,
      gender: doctor.gender,
      phone: doctor.phone,
      consultation_fee: doctor.consultation_fee,
      available: doctor.available,
    })

    setEditingId(doctor.doctor_id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleDelete = async (doctorId: string) => {
    if (!window.confirm(`Delete doctor ${doctorId}?`)) return

    try {
      setError('')
      setSuccess('')
      await deleteDoctor(doctorId)
      setSuccess('Doctor deleted successfully.')
      await loadDoctors()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete doctor')
    }
  }

  const filteredDoctors = doctors.filter((doctor) => {
    const term = search.toLowerCase()

    return (
      doctor.doctor_id.toLowerCase().includes(term) ||
      doctor.username.toLowerCase().includes(term) ||
      doctor.email.toLowerCase().includes(term) ||
      doctor.specialization.toLowerCase().includes(term) ||
      doctor.phone.toLowerCase().includes(term)
    )
  })

  return (
    <div className="doctors-page">
      <div className="doctors-header">
        <div>
          <h1>Doctor Management</h1>
          <p>Manage doctor profiles and availability.</p>
        </div>

        <button
          className="doctor-add-btn"
          onClick={() => {
            resetForm()
            setShowForm(true)
            setError('')
            setSuccess('')
          }}
        >
          + Add Doctor
        </button>
      </div>

      {error && <div className="doctor-alert error">{error}</div>}
      {success && <div className="doctor-alert success">{success}</div>}

      {showForm && (
        <div className="doctor-form-card">
          <h2>{editingId ? 'Edit Doctor' : 'Register New Doctor'}</h2>

          <form onSubmit={handleSubmit}>
            {!editingId && (
              <div className="doctor-form-group">
                <label>Existing Doctor User ID *</label>
                <input
                  type="number"
                  name="user"
                  min="1"
                  value={form.user || ''}
                  onChange={handleChange}
                  placeholder="Enter existing DOCTOR account ID"
                  required
                />
                <small>
                  Enter the database user ID of an existing account with DOCTOR role.
                </small>
              </div>
            )}

            <div className="doctor-form-grid">
              <div className="doctor-form-group">
                <label>Specialization *</label>
                <select
                  name="specialization"
                  value={form.specialization}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Specialization</option>
                  {specializations.map((item) => (
                    <option key={item} value={item}>
                      {item.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              <div className="doctor-form-group">
                <label>Qualification *</label>
                <input
                  name="qualification"
                  value={form.qualification}
                  onChange={handleChange}
                  placeholder="Example: MBBS, MD"
                  required
                />
              </div>

              <div className="doctor-form-group">
                <label>Experience (Years) *</label>
                <input
                  type="number"
                  name="experience"
                  min="0"
                  value={form.experience}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="doctor-form-group">
                <label>Gender *</label>
                <select
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div className="doctor-form-group">
                <label>Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  required
                />
              </div>

              <div className="doctor-form-group">
                <label>Consultation Fee *</label>
                <input
                  type="number"
                  name="consultation_fee"
                  min="0"
                  step="0.01"
                  value={form.consultation_fee}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="doctor-form-group doctor-availability">
                <label>
                  <input
                    type="checkbox"
                    name="available"
                    checked={form.available}
                    onChange={handleChange}
                  />
                  Doctor Available
                </label>
              </div>
            </div>

            <div className="doctor-form-actions">
              <button
                type="button"
                className="doctor-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="doctor-save-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Doctor'
                    : 'Register Doctor'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="doctor-table-card">
        <div className="doctor-table-header">
          <h2>Doctor Records ({filteredDoctors.length})</h2>

          <input
            type="search"
            className="doctor-search"
            placeholder="Search ID, name or specialization..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="doctor-message">Loading doctors...</p>
        ) : filteredDoctors.length === 0 ? (
          <p className="doctor-message">No doctor records found.</p>
        ) : (
          <div className="doctor-table-wrapper">
            <table className="doctor-table">
              <thead>
                <tr>
                  <th>Doctor ID</th>
                  <th>Username</th>
                  <th>Specialization</th>
                  <th>Qualification</th>
                  <th>Experience</th>
                  <th>Phone</th>
                  <th>Fee</th>
                  <th>Availability</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredDoctors.map((doctor) => (
                  <tr key={doctor.id}>
                    <td>{doctor.doctor_id}</td>
                    <td>{doctor.username}</td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.qualification}</td>
                    <td>{doctor.experience} years</td>
                    <td>{doctor.phone}</td>
                    <td>₹{Number(doctor.consultation_fee).toFixed(2)}</td>
                    <td>
                      <span className={doctor.available ? 'doctor-status available' : 'doctor-status unavailable'}>
                        {doctor.available ? 'Available' : 'Unavailable'}
                      </span>
                    </td>
                    <td>
                      <div className="doctor-actions">
                        <button
                          className="doctor-edit-btn"
                          onClick={() => handleEdit(doctor)}
                        >
                          Edit
                        </button>

                        <button
                          className="doctor-delete-btn"
                          onClick={() => handleDelete(doctor.doctor_id)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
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

export default Doctors
