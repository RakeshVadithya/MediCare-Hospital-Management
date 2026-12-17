
import { useCallback, useEffect, useMemo, useState } from 'react'

import {
  getBillings,
  createBilling,
  updateBilling,
  deleteBilling,
  getAppointments,
} from '../../services/api'

import type {
  Billing as BillingRecord,
  BillingPayload,
  BillingUpdatePayload,
  Appointment,
  PaymentMethod,
} from '../../services/api'

import './Billing.css'

// ========================================
// CONSTANTS
// ========================================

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

type BillingForm = typeof emptyForm

// ========================================
// HELPERS
// ========================================

const formatCurrency = (value: string | number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)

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
// BILLING COMPONENT
// ========================================

const Billing = () => {
  // ========================================
  // STATE
  // ========================================

  const [billings, setBillings] = useState<BillingRecord[]>([])
  const [appointments, setAppointments] = useState<Appointment[]>([])

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const [showModal, setShowModal] = useState(false)
  const [editingBilling, setEditingBilling] = useState<BillingRecord | null>(null)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [form, setForm] = useState<BillingForm>(emptyForm)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // ========================================
  // USER ROLE
  // ========================================

  const role = (
    sessionStorage.getItem('userRole') || ''
  ).toUpperCase()

  const canManage = role === 'ADMIN' || role === 'RECEPTIONIST'
  const canDelete = role === 'ADMIN'

  // ========================================
  // FETCH BILLING DATA
  // ========================================

  const fetchData = useCallback(async () => {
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
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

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
    if (!canManage) return

    setEditingBilling(null)
    setForm(emptyForm)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (bill: BillingRecord) => {
    if (!canManage || bill.payment_status === 'PAID') return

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
    if (saving) return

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

    if (!canManage) {
      setError('You do not have permission to manage invoices.')
      return
    }

    if (editingBilling?.payment_status === 'PAID') {
      setError('Paid invoices cannot be modified.')
      return
    }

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

      if (discount > amount) {
        setError('Discount cannot exceed the original amount.')
        return
      }

      const total = amount + tax - discount

      if (total < 0 || paidAmount > total) {
        setError('Paid amount cannot exceed the invoice total.')
        return
      }

      if (!editingBilling && !form.appointment) {
        setError('Please select an appointment.')
        return
      }

      const commonFields = {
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
        const updatePayload: BillingUpdatePayload = commonFields

        await updateBilling(
          editingBilling.invoice_id,
          updatePayload
        )

        setSuccess('Invoice updated successfully!')
      } else {
        const payload: BillingPayload = {
          appointment: Number(form.appointment),
          ...commonFields,
        }

        await createBilling(payload)
        setSuccess('Invoice created successfully!')
      }

      setShowModal(false)
      setEditingBilling(null)
      setForm(emptyForm)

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

  const handleDelete = async (bill: BillingRecord) => {
    if (!canDelete) {
      setError('Only administrators can delete invoices.')
      return
    }

    if (bill.payment_status === 'PAID') {
      setError('Paid invoices cannot be deleted.')
      return
    }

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
  // CALCULATED FORM TOTAL
  // ========================================

  const calculatedTotal =
    Number(form.amount || 0) +
    Number(form.tax || 0) -
    Number(form.discount || 0)

  const appointmentOptions = appointments.filter(appointment =>
    !billings.some(
      bill => bill.appointment === appointment.id
    )
  )

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="billing-page">

      <div className="billing-header">
        <div>
          <h1>Billing Management</h1>
          <p>Manage invoices, payments and hospital revenue.</p>
        </div>

        {canManage && (
          <button
            className="billing-btn"
            onClick={openCreateModal}
          >
            + Create Invoice
          </button>
        )}
      </div>

      {!canManage && (
        <div className="billing-message billing-info">
          You have read-only access to billing records.
        </div>
      )}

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
                  {(canManage || canDelete) && <th>Actions</th>}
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

                    {(canManage || canDelete) && (
                      <td>
                        <div className="billing-actions">
                          {canManage && bill.payment_status !== 'PAID' && (
                            <button
                              className="billing-action billing-edit"
                              onClick={() => openEditModal(bill)}
                            >
                              Edit
                            </button>
                          )}

                          {canDelete && bill.payment_status !== 'PAID' && (
                            <button
                              className="billing-action billing-delete"
                              onClick={() => handleDelete(bill)}
                            >
                              Delete
                            </button>
                          )}

                          {bill.payment_status === 'PAID' && (
                            <span className="billing-locked">
                              Locked
                            </span>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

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
              <div>
                <h2>
                  {editingBilling ? 'Edit Invoice' : 'Create New Invoice'}
                </h2>
                <p>
                  Enter the invoice and payment information below.
                </p>
              </div>

              <button
                className="billing-close"
                onClick={closeModal}
                type="button"
                disabled={saving}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="billing-form-grid">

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

                    {editingBilling && (
                      <option value={editingBilling.appointment}>
                        {editingBilling.appointment_id} -{' '}
                        {editingBilling.patient_name} /{' '}
                        {editingBilling.doctor_name}
                      </option>
                    )}

                    {appointmentOptions.map(appointment => (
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

                <div className="billing-total">
                  <span>Invoice Total</span>
                  <strong>{formatCurrency(calculatedTotal)}</strong>
                </div>

                <div className="billing-total billing-remaining">
                  <span>Remaining Amount</span>
                  <strong>
                    {formatCurrency(
                      Math.max(0, calculatedTotal - Number(form.paid_amount || 0))
                    )}
                  </strong>
                </div>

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

                <div className="billing-field">
                  <label>Due Date</label>

                  <input
                    type="date"
                    name="due_date"
                    value={form.due_date}
                    onChange={handleChange}
                  />
                </div>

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
                <div className="billing-message billing-error billing-form-error">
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
