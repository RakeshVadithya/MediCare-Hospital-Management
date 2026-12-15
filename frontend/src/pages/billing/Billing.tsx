
import { useEffect, useMemo, useState } from 'react'
import {
  getBillings,
  createBilling,
  updateBilling,
  deleteBilling,
  getAppointments,
} from '../../services/api'

import type {
  Billing,
  BillingPayload,
  BillingUpdatePayload,
  Appointment,
  PaymentMethod,
} from '../../services/api'

const paymentMethods: PaymentMethod[] = [
  'CASH',
  'CARD',
  'UPI',
  'NET_BANKING',
  'INSURANCE',
]

const emptyForm = {
  appointment: '',
  amount: '',
  discount: '0',
  tax: '0',
  paid_amount: '0',
  payment_method: 'CASH' as PaymentMethod,
  transaction_id: '',
  due_date: '',
  notes: '',
}

const formatCurrency = (value: string | number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)

const Billing = () => {
  const [billings, setBillings] = useState<Billing[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showModal, setShowModal] = useState(false)
  const [editingBilling, setEditingBilling] = useState<Billing | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // ========================================
  // FETCH BILLING DATA
  // ========================================

  const fetchData = async () => {
    try {
      setLoading(true)
      setError('')

      const [billingData, appointmentData] = await Promise.all([
        getBillings(),
        getAppointments(),
      ])

      setBillings(billingData)
      setAppointments(appointmentData)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load billing records'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // ========================================
  // DASHBOARD STATISTICS
  // ========================================

  const stats = useMemo(() => {
    const totalInvoices = billings.length

    const totalRevenue = billings.reduce(
      (sum, bill) => sum + Number(bill.total_amount || 0),
      0
    )

    const totalCollected = billings.reduce(
      (sum, bill) => sum + Number(bill.paid_amount || 0),
      0
    )

    const outstanding = billings.reduce(
      (sum, bill) =>
        sum +
        Math.max(
          0,
          Number(bill.total_amount || 0) -
            Number(bill.paid_amount || 0)
        ),
      0
    )

    const paid = billings.filter(
      bill => bill.payment_status === 'PAID'
    ).length

    const pending = billings.filter(
      bill => bill.payment_status === 'PENDING'
    ).length

    const partial = billings.filter(
      bill => bill.payment_status === 'PARTIAL'
    ).length

    return {
      totalInvoices,
      totalRevenue,
      totalCollected,
      outstanding,
      paid,
      pending,
      partial,
    }
  }, [billings])

  // ========================================
  // SEARCH AND FILTER
  // ========================================

  const filteredBillings = useMemo(() => {
    return billings.filter(bill => {
      const searchValue = search.toLowerCase()

      const matchesSearch =
        bill.invoice_id.toLowerCase().includes(searchValue) ||
        bill.patient_name.toLowerCase().includes(searchValue) ||
        bill.doctor_name.toLowerCase().includes(searchValue)

      const matchesStatus =
        statusFilter === 'ALL' ||
        bill.payment_status === statusFilter

      return matchesSearch && matchesStatus
    })
  }, [billings, search, statusFilter])

  // ========================================
  // FORM HANDLING
  // ========================================

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target

    setForm(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  const openCreateModal = () => {
    setEditingBilling(null)
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (bill: Billing) => {
    setEditingBilling(bill)

    setForm({
      appointment: String(bill.appointment),
      amount: String(bill.amount),
      discount: String(bill.discount),
      tax: String(bill.tax),
      paid_amount: String(bill.paid_amount),
      payment_method: bill.payment_method || 'CASH',
      transaction_id: bill.transaction_id || '',
      due_date: bill.due_date || '',
      notes: bill.notes || '',
    })

    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingBilling(null)
    setForm(emptyForm)
    setError('')
  }

  // ========================================
  // CREATE / UPDATE BILLING
  // ========================================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const amount = Number(form.amount)
      const discount = Number(form.discount)
      const tax = Number(form.tax)
      const paidAmount = Number(form.paid_amount)

      if (
        !Number.isFinite(amount) ||
        !Number.isFinite(discount) ||
        !Number.isFinite(tax) ||
        !Number.isFinite(paidAmount) ||
        amount <= 0 ||
        discount < 0 ||
        tax < 0 ||
        paidAmount < 0
      ) {
        setError('Please enter valid billing amounts.')
        return
      }

      const total = amount - discount + tax

      if (total < 0 || paidAmount > total) {
        setError('Paid amount cannot exceed the invoice total.')
        return
      }

      if (!editingBilling && !form.appointment) {
        setError('Please select an appointment.')
        return
      }

      const payload: BillingPayload = {
        appointment: Number(form.appointment),
        amount,
        discount,
        tax,
        paid_amount: paidAmount,
        payment_method: form.payment_method,
        transaction_id: form.transaction_id || null,
        due_date: form.due_date || null,
        notes: form.notes || null,
      }

      if (editingBilling) {
        const updatePayload: BillingUpdatePayload = {
          amount,
          discount,
          tax,
          paid_amount: paidAmount,
          payment_method: form.payment_method,
          transaction_id: form.transaction_id || null,
          due_date: form.due_date || null,
          notes: form.notes || null,
        }

        await updateBilling(
          editingBilling.invoice_id,
          updatePayload
        )

        setSuccess('Invoice updated successfully!')
      } else {
        await createBilling(payload)
        setSuccess('Invoice created successfully!')
      }

      closeModal()
      await fetchData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save billing record'
      )
    } finally {
      setSaving(false)
    }
  }

  // ========================================
  // DELETE BILLING
  // ========================================

  const handleDelete = async (bill: Billing) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete invoice ${bill.invoice_id}?`
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await deleteBilling(bill.invoice_id)

      setSuccess('Invoice deleted successfully!')

      await fetchData()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete invoice'
      )
    }
  }

  // ========================================
  // STATUS BADGE
  // ========================================

  const getStatusClass = (status: string) => {
    switch (status) {
      case 'PAID':
        return 'paid'

      case 'PENDING':
        return 'pending'

      case 'PARTIAL':
        return 'partial'

      case 'CANCELLED':
        return 'cancelled'

      default:
        return ''
    }
  }

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="billing-page">
      <style>{`
        .billing-page {
          padding: 28px;
          color: #1e293b;
          font-family: inherit;
          background: #f8fafc;
          min-height: 100vh;
        }

        .billing-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 26px;
          flex-wrap: wrap;
        }

        .billing-header h1 {
          font-size: 26px;
          margin: 0 0 6px;
          color: #0f172a;
        }

        .billing-header p {
          margin: 0;
          color: #64748b;
        }

        .billing-btn {
          padding: 11px 18px;
          border: none;
          border-radius: 7px;
          background: #2563eb;
          color: white;
          font-weight: 600;
          cursor: pointer;
        }

        .billing-btn:hover {
          background: #1d4ed8;
        }

        .billing-stats {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 18px;
          margin-bottom: 28px;
        }

        .billing-stat {
          background: white;
          border: 1px solid #e2e8f0;
          padding: 20px;
          border-radius: 12px;
        }

        .billing-stat span {
          display: block;
          font-size: 13px;
          color: #64748b;
          margin-bottom: 12px;
        }

        .billing-stat h2 {
          font-size: 23px;
          margin: 0;
          color: #0f172a;
          overflow-wrap: anywhere;
        }

        .billing-stat small {
          display: block;
          margin-top: 10px;
          color: #64748b;
        }

        .billing-panel {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 22px;
        }

        .billing-panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 20px;
        }

        .billing-panel-header h2 {
          margin: 0;
          font-size: 19px;
        }

        .billing-filters {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .billing-filters input,
        .billing-filters select {
          padding: 10px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
          font-size: 14px;
          outline: none;
        }

        .billing-table-wrapper {
          overflow-x: auto;
        }

        .billing-table {
          width: 100%;
          border-collapse: collapse;
          min-width: 850px;
        }

        .billing-table th,
        .billing-table td {
          padding: 14px 12px;
          text-align: left;
          border-bottom: 1px solid #e2e8f0;
          font-size: 13px;
        }

        .billing-table th {
          background: #f8fafc;
          color: #64748b;
          font-weight: 600;
        }

        .billing-table td {
          color: #334155;
        }

        .billing-table tr:hover {
          background: #f8fafc;
        }

        .billing-status {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 11px;
          font-weight: 700;
        }

        .billing-status.paid {
          background: #dcfce7;
          color: #15803d;
        }

        .billing-status.pending {
          background: #fee2e2;
          color: #b91c1c;
        }

        .billing-status.partial {
          background: #fef3c7;
          color: #b45309;
        }

        .billing-status.cancelled {
          background: #e2e8f0;
          color: #475569;
        }

        .billing-actions {
          display: flex;
          gap: 8px;
        }

        .billing-action {
          border: none;
          padding: 7px 10px;
          border-radius: 5px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .billing-edit {
          background: #dbeafe;
          color: #1d4ed8;
        }

        .billing-delete {
          background: #fee2e2;
          color: #dc2626;
        }

        .billing-message {
          padding: 12px 15px;
          border-radius: 7px;
          margin-bottom: 18px;
          font-size: 14px;
        }

        .billing-error {
          background: #fee2e2;
          color: #b91c1c;
        }

        .billing-success {
          background: #dcfce7;
          color: #15803d;
        }

        .billing-empty {
          text-align: center;
          padding: 40px 15px;
          color: #64748b;
        }

        .billing-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, .55);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
          z-index: 1000;
        }

        .billing-modal {
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          background: white;
          border-radius: 12px;
          padding: 25px;
        }

        .billing-modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
        }

        .billing-modal-header h2 {
          margin: 0;
          font-size: 21px;
        }

        .billing-close {
          border: none;
          background: transparent;
          font-size: 25px;
          cursor: pointer;
          color: #64748b;
        }

        .billing-form-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .billing-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .billing-field.full {
          grid-column: 1 / -1;
        }

        .billing-field label {
          font-size: 13px;
          font-weight: 600;
          color: #334155;
        }

        .billing-field input,
        .billing-field select,
        .billing-field textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 11px;
          border: 1px solid #cbd5e1;
          border-radius: 7px;
          font-size: 14px;
          font-family: inherit;
        }

        .billing-field textarea {
          min-height: 75px;
          resize: vertical;
        }

        .billing-total {
          padding: 13px;
          background: #eff6ff;
          border-radius: 7px;
          color: #1d4ed8;
          font-weight: 700;
          grid-column: 1 / -1;
        }

        .billing-modal-footer {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 22px;
        }

        .billing-cancel {
          padding: 10px 17px;
          border: 1px solid #cbd5e1;
          background: white;
          border-radius: 7px;
          cursor: pointer;
        }

        .billing-loading {
          padding: 40px;
          text-align: center;
          color: #64748b;
        }

        @media (max-width: 1000px) {
          .billing-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 600px) {
          .billing-page {
            padding: 15px;
          }

          .billing-stats {
            grid-template-columns: 1fr;
          }

          .billing-form-grid {
            grid-template-columns: 1fr;
          }

          .billing-field.full,
          .billing-total {
            grid-column: auto;
          }

          .billing-modal {
            padding: 18px;
          }
        }
      `}</style>

      {/* PAGE HEADER */}

      <div className="billing-header">
        <div>
          <h1>Billing Management</h1>
          <p>Manage invoices, payments and hospital revenue.</p>
        </div>

        <button
          className="billing-btn"
          onClick={openCreateModal}
        >
          + Create Invoice
        </button>
      </div>

      {/* MESSAGES */}

      {error && (
        <div className="billing-message billing-error">
          {error}
        </div>
      )}

      {success && (
        <div className="billing-message billing-success">
          {success}
        </div>
      )}

      {/* DASHBOARD CARDS */}

      <div className="billing-stats">
        <div className="billing-stat">
          <span>Total Invoices</span>
          <h2>{stats.totalInvoices}</h2>
          <small>All billing records</small>
        </div>

        <div className="billing-stat">
          <span>Total Revenue</span>
          <h2>{formatCurrency(stats.totalRevenue)}</h2>
          <small>Invoice value</small>
        </div>

        <div className="billing-stat">
          <span>Amount Collected</span>
          <h2>{formatCurrency(stats.totalCollected)}</h2>
          <small>{stats.paid} fully paid invoices</small>
        </div>

        <div className="billing-stat">
          <span>Outstanding Amount</span>
          <h2>{formatCurrency(stats.outstanding)}</h2>
          <small>
            {stats.pending} pending / {stats.partial} partial
          </small>
        </div>
      </div>

      {/* BILLING TABLE */}

      <div className="billing-panel">
        <div className="billing-panel-header">
          <h2>Invoice Records</h2>

          <div className="billing-filters">
            <input
              type="text"
              placeholder="Search invoice, patient, doctor..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Status</option>
              <option value="PAID">Paid</option>
              <option value="PENDING">Pending</option>
              <option value="PARTIAL">Partial</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="billing-loading">
            Loading billing records...
          </div>
        ) : filteredBillings.length === 0 ? (
          <div className="billing-empty">
            <h3>No billing records found</h3>
            <p>Create an invoice or change your search filters.</p>
          </div>
        ) : (
          <div className="billing-table-wrapper">
            <table className="billing-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Patient</th>
                  <th>Doctor</th>
                  <th>Amount</th>
                  <th>Total</th>
                  <th>Paid</th>
                  <th>Status</th>
                  <th>Method</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredBillings.map(bill => (
                  <tr key={bill.id}>
                    <td>
                      <strong>{bill.invoice_id}</strong>
                    </td>

                    <td>{bill.patient_name}</td>

                    <td>{bill.doctor_name}</td>

                    <td>{formatCurrency(bill.amount)}</td>

                    <td>
                      <strong>
                        {formatCurrency(bill.total_amount)}
                      </strong>
                    </td>

                    <td>{formatCurrency(bill.paid_amount)}</td>

                    <td>
                      <span
                        className={`billing-status ${getStatusClass(
                          bill.payment_status
                        )}`}
                      >
                        {bill.payment_status}
                      </span>
                    </td>

                    <td>
                      {bill.payment_method?.replace('_', ' ') || '-'}
                    </td>

                    <td>
                      <div className="billing-actions">
                        <button
                          className="billing-action billing-edit"
                          onClick={() => openEditModal(bill)}
                        >
                          Edit
                        </button>

                        <button
                          className="billing-action billing-delete"
                          onClick={() => handleDelete(bill)}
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

      {/* CREATE / EDIT MODAL */}

      {showModal && (
        <div
          className="billing-modal-overlay"
          onClick={closeModal}
        >
          <div
            className="billing-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="billing-modal-header">
              <h2>
                {editingBilling ? 'Edit Invoice' : 'Create New Invoice'}
              </h2>

              <button
                className="billing-close"
                onClick={closeModal}
                type="button"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="billing-form-grid">

                {/* APPOINTMENT */}

                <div className="billing-field full">
                  <label>Appointment *</label>

                  <select
                    name="appointment"
                    value={form.appointment}
                    onChange={handleChange}
                    required
                    disabled={!!editingBilling}
                  >
                    <option value="">Select Appointment</option>

                    {appointments.map(appointment => (
                      <option
                        key={appointment.id}
                        value={appointment.id}
                      >
                        {appointment.appointment_id} -{' '}
                        {appointment.patient_name} /{' '}
                        {appointment.doctor_name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* AMOUNT */}

                <div className="billing-field">
                  <label>Amount (₹) *</label>

                  <input
                    type="number"
                    name="amount"
                    min="0.01"
                    step="0.01"
                    value={form.amount}
                    onChange={handleChange}
                    placeholder="Enter amount"
                    required
                  />
                </div>

                {/* DISCOUNT */}

                <div className="billing-field">
                  <label>Discount (₹)</label>

                  <input
                    type="number"
                    name="discount"
                    min="0"
                    step="0.01"
                    value={form.discount}
                    onChange={handleChange}
                  />
                </div>

                {/* TAX */}

                <div className="billing-field">
                  <label>Tax (₹)</label>

                  <input
                    type="number"
                    name="tax"
                    min="0"
                    step="0.01"
                    value={form.tax}
                    onChange={handleChange}
                  />
                </div>

                {/* PAID AMOUNT */}

                <div className="billing-field">
                  <label>Paid Amount (₹)</label>

                  <input
                    type="number"
                    name="paid_amount"
                    min="0"
                    step="0.01"
                    value={form.paid_amount}
                    onChange={handleChange}
                  />
                </div>

                {/* TOTAL */}

                <div className="billing-total">
                  Invoice Total:{' '}
                  {formatCurrency(
                    Number(form.amount || 0) -
                    Number(form.discount || 0) +
                    Number(form.tax || 0)
                  )}
                </div>

                {/* PAYMENT METHOD */}

                <div className="billing-field">
                  <label>Payment Method</label>

                  <select
                    name="payment_method"
                    value={form.payment_method}
                    onChange={handleChange}
                  >
                    {paymentMethods.map(method => (
                      <option key={method} value={method}>
                        {method.replace('_', ' ')}
                      </option>
                    ))}
                  </select>
                </div>

                {/* TRANSACTION ID */}

                <div className="billing-field">
                  <label>Transaction ID</label>

                  <input
                    type="text"
                    name="transaction_id"
                    value={form.transaction_id}
                    onChange={handleChange}
                    placeholder="Enter transaction ID"
                  />
                </div>

                {/* DUE DATE */}

                <div className="billing-field">
                  <label>Due Date</label>

                  <input
                    type="date"
                    name="due_date"
                    value={form.due_date}
                    onChange={handleChange}
                  />
                </div>

                {/* NOTES */}

                <div className="billing-field full">
                  <label>Notes</label>

                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Enter additional notes..."
                  />
                </div>
              </div>

              {error && (
                <div className="billing-message billing-error" style={{ marginTop: 15 }}>
                  {error}
                </div>
              )}

              <div className="billing-modal-footer">
                <button
                  type="button"
                  className="billing-cancel"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="billing-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingBilling
                      ? 'Update Invoice'
                      : 'Create Invoice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Billing
