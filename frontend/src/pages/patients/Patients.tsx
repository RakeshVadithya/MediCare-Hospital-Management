
import { useEffect, useState } from 'react'
import {
  getPatients,
  createPatient,
  updatePatient,
  deletePatient,
  type Patient,
  type PatientPayload,
} from '../../services/api'
import './Patients.css'

const initialForm: PatientPayload = {
  user: 0,
  date_of_birth: '',
  gender: '',
  blood_group: '',
  phone: '',
  address: '',
  emergency_contact: '',
}

function Patients() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [form, setForm] = useState<PatientPayload>(initialForm)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadPatients = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getPatients()
      setPatients(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load patients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target

    setForm((previous) => ({
      ...previous,
      [name]: name === 'user' ? Number(value) : value,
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
        await updatePatient(editingId, updateData)
        setSuccess('Patient updated successfully.')
      } else {
        if (!form.user || form.user <= 0) {
          setError('Enter a valid existing patient account ID.')
          setSaving(false)
          return
        }

        await createPatient(form)
        setSuccess('Patient registered successfully.')
      }

      resetForm()
      await loadPatients()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save patient')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (patient: Patient) => {
    setForm({
      user: patient.user,
      date_of_birth: patient.date_of_birth,
      gender: patient.gender,
      blood_group: patient.blood_group,
      phone: patient.phone,
      address: patient.address,
      emergency_contact: patient.emergency_contact,
    })

    setEditingId(patient.patient_id)
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  const handleDelete = async (patientId: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete patient ${patientId}?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')
      await deletePatient(patientId)
      setSuccess('Patient deleted successfully.')
      await loadPatients()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete patient')
    }
  }

  const filteredPatients = patients.filter((patient) => {
    const searchText = search.toLowerCase()

    return (
      patient.patient_id.toLowerCase().includes(searchText) ||
      patient.username.toLowerCase().includes(searchText) ||
      patient.email.toLowerCase().includes(searchText) ||
      patient.phone.toLowerCase().includes(searchText)
    )
  })

  return (
    <div className="patients-page">
      <div className="patients-header">
        <div>
          <h1>Patient Management</h1>
          <p>Manage and maintain patient records.</p>
        </div>

        <button
          className="patient-add-btn"
          onClick={() => {
            resetForm()
            setShowForm(true)
            setError('')
            setSuccess('')
          }}
        >
          + Add Patient
        </button>
      </div>

      {error && <div className="patient-alert error">{error}</div>}
      {success && <div className="patient-alert success">{success}</div>}

      {showForm && (
        <div className="patient-form-card">
          <h2>{editingId ? 'Edit Patient' : 'Register New Patient'}</h2>

          <form onSubmit={handleSubmit}>
            {!editingId && (
              <div className="patient-form-group">
                <label>Existing Patient User ID *</label>
                <input
                  type="number"
                  name="user"
                  min="1"
                  value={form.user || ''}
                  onChange={handleChange}
                  placeholder="Enter existing PATIENT account ID"
                  required
                />
                <small>
                  Use the database user ID of an existing account with PATIENT role.
                </small>
              </div>
            )}

            <div className="patient-form-grid">
              <div className="patient-form-group">
                <label>Date of Birth *</label>
                <input
                  type="date"
                  name="date_of_birth"
                  value={form.date_of_birth}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="patient-form-group">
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

              <div className="patient-form-group">
                <label>Blood Group *</label>
                <select
                  name="blood_group"
                  value={form.blood_group}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select Blood Group</option>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(
                    (group) => (
                      <option key={group} value={group}>{group}</option>
                    )
                  )}
                </select>
              </div>

              <div className="patient-form-group">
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

              <div className="patient-form-group">
                <label>Emergency Contact *</label>
                <input
                  type="tel"
                  name="emergency_contact"
                  value={form.emergency_contact}
                  onChange={handleChange}
                  placeholder="Enter emergency contact"
                  required
                />
              </div>

              <div className="patient-form-group full-width">
                <label>Address *</label>
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="Enter complete address"
                  rows={3}
                  required
                />
              </div>
            </div>

            <div className="patient-form-actions">
              <button type="button" className="patient-cancel-btn" onClick={resetForm}>
                Cancel
              </button>

              <button type="submit" className="patient-save-btn" disabled={saving}>
                {saving ? 'Saving...' : editingId ? 'Update Patient' : 'Register Patient'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="patient-table-card">
        <div className="patient-table-header">
          <h2>Patient Records ({filteredPatients.length})</h2>

          <input
            type="search"
            className="patient-search"
            placeholder="Search by ID, username, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="patient-message">Loading patients...</p>
        ) : filteredPatients.length === 0 ? (
          <p className="patient-message">No patient records found.</p>
        ) : (
          <div className="patient-table-wrapper">
            <table className="patient-table">
              <thead>
                <tr>
                  <th>Patient ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Blood Group</th>
                  <th>Gender</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredPatients.map((patient) => (
                  <tr key={patient.id}>
                    <td>{patient.patient_id}</td>
                    <td>{patient.username}</td>
                    <td>{patient.email}</td>
                    <td>{patient.phone}</td>
                    <td>{patient.blood_group}</td>
                    <td>{patient.gender}</td>
                    <td>
                      <div className="patient-actions">
                        <button
                          className="patient-edit-btn"
                          onClick={() => handleEdit(patient)}
                        >
                          Edit
                        </button>

                        <button
                          className="patient-delete-btn"
                          onClick={() => handleDelete(patient.patient_id)}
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

export default Patients
