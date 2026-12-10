
import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../../services/api'
import './LabOrders.css'

interface Patient {
  id: number
  patient_id: string
  username: string
  email: string
}

interface Doctor {
  id: number
  doctor_id: string
  username: string
  specialization: string
  available: boolean
}

interface Appointment {
  id: number
  appointment_id: string
  patient: number
  patient_name: string
  doctor: number
  doctor_name: string
  appointment_date: string
  appointment_time: string
  status: string
}

interface LabTest {
  id: number
  test_code: string
  test_name: string
  sample_type: string
  price: string
  is_active: boolean
}

interface LabOrderItem {
  id: number
  lab_test: number
  lab_test_name: string
  lab_test_code: string
  price: string
}

interface LabOrder {
  id: number
  order_id: string
  patient: number
  patient_name: string
  doctor: number
  doctor_name: string
  appointment: number | null
  order_date: string
  status: string
  notes: string
  items: LabOrderItem[]
}

function LabOrders() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [tests, setTests] = useState<LabTest[]>([])
  const [orders, setOrders] = useState<LabOrder[]>([])

  const [patientId, setPatientId] = useState('')
  const [doctorId, setDoctorId] = useState('')
  const [appointmentId, setAppointmentId] = useState('')
  const [selectedTests, setSelectedTests] = useState<number[]>([])
  const [notes, setNotes] = useState('')
  const [search, setSearch] = useState('')

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load all required data
  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [
        patientData,
        doctorData,
        appointmentData,
        testData,
        orderData,
      ] = await Promise.all([
        apiRequest('/patients/'),
        apiRequest('/doctors/'),
        apiRequest('/appointments/'),
        apiRequest('/laboratory/tests/'),
        apiRequest('/laboratory/orders/'),
      ])

      setPatients(patientData)
      setDoctors(doctorData)
      setAppointments(appointmentData)
      setTests(testData)
      setOrders(orderData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load laboratory order data.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Filter appointments according to selected patient and doctor
  const availableAppointments = useMemo(() => {
    return appointments.filter(appointment =>
      appointment.status !== 'CANCELLED' &&
      (!patientId || appointment.patient === Number(patientId)) &&
      (!doctorId || appointment.doctor === Number(doctorId))
    )
  }, [appointments, patientId, doctorId])

  // Calculate selected test details
  const selectedTestDetails = tests.filter(test =>
    selectedTests.includes(test.id)
  )

  // Calculate total amount
  const totalAmount = selectedTestDetails.reduce(
    (total, test) => total + Number(test.price),
    0
  )

  // Select or remove laboratory tests
  const handleTestChange = (testId: number) => {
    setSelectedTests(previous =>
      previous.includes(testId)
        ? previous.filter(id => id !== testId)
        : [...previous, testId]
    )
  }

  // Reset form
  const resetForm = () => {
    setPatientId('')
    setDoctorId('')
    setAppointmentId('')
    setSelectedTests([])
    setNotes('')
  }

  // Create laboratory order
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (selectedTests.length === 0) {
      setError('Please select at least one laboratory test.')
      return
    }

    const payload: {
      patient: number
      doctor: number
      appointment?: number
      notes: string
      items: { lab_test: number }[]
    } = {
      patient: Number(patientId),
      doctor: Number(doctorId),
      notes,
      items: selectedTests.map(id => ({
        lab_test: id,
      })),
    }

    if (appointmentId) {
      payload.appointment = Number(appointmentId)
    }

    try {
      setSaving(true)

      await apiRequest('/laboratory/orders/', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      setSuccess('Laboratory order created successfully.')

      resetForm()
      await loadData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create laboratory order.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Search laboratory orders
  const filteredOrders = orders.filter(order =>
    `${order.order_id} ${order.patient_name} ${order.doctor_name} ${order.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="lab-orders-page">

      {/* Page Heading */}
      <div className="lab-page-heading">
        <div>
          <h2>Laboratory Order Management</h2>
          <p>Create laboratory orders and view existing orders.</p>
        </div>

        <button
          type="button"
          className="lab-refresh-btn"
          onClick={loadData}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {/* Alerts */}
      {error && (
        <div className="lab-alert lab-error">
          {error}
        </div>
      )}

      {success && (
        <div className="lab-alert lab-success">
          {success}
        </div>
      )}

      {/* Create Order Form */}
      <section className="lab-form-card">
        <h3>Create New Laboratory Order</h3>

        <form onSubmit={handleSubmit}>

          <div className="lab-form-grid">

            {/* Patient Dropdown */}
            <div className="lab-form-group">
              <label htmlFor="order-patient">
                Select Patient *
              </label>

              <select
                id="order-patient"
                value={patientId}
                onChange={e => {
                  setPatientId(e.target.value)
                  setAppointmentId('')
                }}
                required
              >
                <option value="">Choose patient</option>

                {patients.map(patient => (
                  <option
                    key={patient.id}
                    value={patient.id}
                  >
                    {patient.patient_id} - {patient.username}
                  </option>
                ))}
              </select>
            </div>

            {/* Doctor Dropdown */}
            <div className="lab-form-group">
              <label htmlFor="order-doctor">
                Select Doctor *
              </label>

              <select
                id="order-doctor"
                value={doctorId}
                onChange={e => {
                  setDoctorId(e.target.value)
                  setAppointmentId('')
                }}
                required
              >
                <option value="">Choose doctor</option>

                {doctors
                  .filter(doctor => doctor.available)
                  .map(doctor => (
                    <option
                      key={doctor.id}
                      value={doctor.id}
                    >
                      {doctor.doctor_id} - {doctor.username}
                      {' '}({doctor.specialization})
                    </option>
                  ))}
              </select>
            </div>

            {/* Appointment Dropdown */}
            <div className="lab-form-group lab-full-width">
              <label htmlFor="order-appointment">
                Appointment (Optional)
              </label>

              <select
                id="order-appointment"
                value={appointmentId}
                onChange={e => setAppointmentId(e.target.value)}
              >
                <option value="">
                  No appointment linked
                </option>

                {availableAppointments.map(appointment => (
                  <option
                    key={appointment.id}
                    value={appointment.id}
                  >
                    {appointment.appointment_id}
                    {' - '}
                    {appointment.appointment_date}
                    {' at '}
                    {appointment.appointment_time}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Laboratory Test Selection */}
          <div className="lab-order-test-section">
            <h4>Select Laboratory Tests *</h4>

            {tests.filter(test => test.is_active).length === 0 ? (
              <p className="lab-empty-message">
                No active laboratory tests available.
              </p>
            ) : (
              <div className="lab-order-test-grid">

                {tests
                  .filter(test => test.is_active)
                  .map(test => (
                    <label
                      key={test.id}
                      className={`lab-order-test-option ${
                        selectedTests.includes(test.id)
                          ? 'selected'
                          : ''
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selectedTests.includes(test.id)}
                        onChange={() => handleTestChange(test.id)}
                      />

                      <span className="lab-order-test-info">
                        <strong>{test.test_name}</strong>

                        <small>
                          {test.test_code} · {test.sample_type}
                        </small>
                      </span>

                      <strong className="lab-order-test-price">
                        ₹{Number(test.price).toFixed(2)}
                      </strong>
                    </label>
                  ))}

              </div>
            )}
          </div>

          {/* Notes */}
          <div className="lab-form-group lab-full-width lab-order-notes">
            <label htmlFor="order-notes">
              Notes
            </label>

            <textarea
              id="order-notes"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Enter order notes..."
              rows={3}
            />
          </div>

          {/* Total Amount */}
          <div className="lab-order-total">
            <span>
              Selected Tests: {selectedTests.length}
            </span>

            <strong>
              Total Amount: ₹{totalAmount.toFixed(2)}
            </strong>
          </div>

          {/* Form Buttons */}
          <div className="lab-form-actions">

            <button
              type="submit"
              className="lab-submit-btn"
              disabled={saving || loading}
            >
              {saving ? 'Creating...' : 'Create Lab Order'}
            </button>

            <button
              type="button"
              className="lab-cancel-btn"
              onClick={resetForm}
              disabled={saving}
            >
              Clear
            </button>

          </div>

        </form>
      </section>

      {/* Laboratory Order List */}
      <section className="lab-list-card">

        <div className="lab-list-heading">
          <h3>Laboratory Order List</h3>

          <input
            type="search"
            placeholder="Search orders..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="lab-empty-message">
            Loading laboratory orders...
          </p>
        ) : filteredOrders.length === 0 ? (
          <p className="lab-empty-message">
            No laboratory orders found.
          </p>
        ) : (
          <div className="lab-table-wrapper">

            <table className="lab-table">

              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Tests</th>
                  <th>Total Amount</th>
                  <th>Order Date</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map(order => {

                  const orderTotal = order.items.reduce(
                    (total, item) => total + Number(item.price),
                    0
                  )

                  return (
                    <tr key={order.id}>

                      <td>{order.order_id}</td>

                      <td>{order.patient_name}</td>

                      <td>{order.doctor_name}</td>

                      {/* Correct backend serializer field */}
                      <td>
                        {order.items
                          .map(item => item.lab_test_name)
                          .join(', ')}
                      </td>

                      <td>
                        ₹{orderTotal.toFixed(2)}
                      </td>

                      <td>
                        {order.order_date
                          ? new Date(order.order_date).toLocaleDateString()
                          : '-'}
                      </td>

                      <td>
                        <span className="lab-order-status">
                          {order.status.replaceAll('_', ' ')}
                        </span>
                      </td>

                    </tr>
                  )
                })}
              </tbody>

            </table>

          </div>
        )}

      </section>

    </div>
  )
}

export default LabOrders
