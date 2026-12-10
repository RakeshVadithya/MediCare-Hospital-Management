
import { useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import './LabResults.css'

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
  patient_name: string
  items: LabOrderItem[]
}

interface LabResult {
  id: number
  order_item: number | string | { id: number }
  order_item_id?: number
  order_id: string
  test_name: string
  patient_name: string
  result_value: string
  unit: string
  reference_range: string
  remarks: string
  status: string
  tested_at: string | null
}

interface ResultForm {
  order_item: string
  result_value: string
  unit: string
  reference_range: string
  remarks: string
  status: string
}

interface AvailableItem extends LabOrderItem {
  order_id: string
  patient_name: string
}

const initialForm: ResultForm = {
  order_item: '',
  result_value: '',
  unit: '',
  reference_range: '',
  remarks: '',
  status: 'PENDING',
}

// Handle normal and paginated API responses
const getArray = <T,>(data: any): T[] => {
  if (Array.isArray(data)) {
    return data
  }

  if (Array.isArray(data?.results)) {
    return data.results
  }

  return []
}

// Normalize order item IDs
const getOrderItemId = (result: LabResult): number => {
  const value = result.order_item_id ?? result.order_item

  if (typeof value === 'object' && value !== null) {
    return Number(value.id)
  }

  return Number(value)
}

function LabResults() {
  const [orders, setOrders] = useState<LabOrder[]>([])
  const [results, setResults] = useState<LabResult[]>([])
  const [form, setForm] = useState<ResultForm>(initialForm)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Load laboratory orders and results
  const loadData = async () => {
    try {
      setLoading(true)
      setError('')

      const [orderData, resultData] = await Promise.all([
        apiRequest('/laboratory/orders/'),
        apiRequest('/laboratory/results/'),
      ])

      const orderList = getArray<LabOrder>(orderData)
      const resultList = getArray<LabResult>(resultData)

      setOrders(orderList)
      setResults(resultList)

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load laboratory results.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Collect all order items
  const availableItems: AvailableItem[] = orders.flatMap(order =>
    (order.items || []).map(item => ({
      ...item,
      order_id: order.order_id,
      patient_name: order.patient_name,
    }))
  )

  // Get IDs of tests that already have results
  const existingResultItemIds = new Set(
    results
      .map(getOrderItemId)
      .filter(id => Number.isFinite(id) && id > 0)
  )

  // Exclude tests that already have results
  const eligibleItems = availableItems.filter(
    item => !existingResultItemIds.has(Number(item.id))
  )

  // Reset form
  const resetForm = () => {
    setForm(initialForm)
  }

  // Save laboratory result
  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!form.order_item) {
      setError('Please select a laboratory test.')
      return
    }

    const selectedItemId = Number(form.order_item)

    // Prevent duplicate result submission
    if (existingResultItemIds.has(selectedItemId)) {
      setError(
        'A result already exists for this test. Please select another test.'
      )
      return
    }

    const selectedItem = eligibleItems.find(
      item => Number(item.id) === selectedItemId
    )

    if (!selectedItem) {
      setError(
        'This test is no longer available. Please refresh and select another test.'
      )
      return
    }

    const payload = {
      order_item: selectedItemId,
      result_value: form.result_value,
      unit: form.unit,
      reference_range: form.reference_range,
      remarks: form.remarks,
      status: form.status,
      tested_at: new Date().toISOString(),
    }

    try {
      setSaving(true)

      await apiRequest('/laboratory/results/', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      resetForm()

      await loadData()

      setSuccess('Laboratory result saved successfully.')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to save laboratory result.'
      )
    } finally {
      setSaving(false)
    }
  }

  // Search and status filtering
  const filteredResults = results.filter(result => {
    const matchesSearch =
      `${result.order_id} ${result.test_name} ${result.patient_name} ${result.status}`
        .toLowerCase()
        .includes(search.toLowerCase())

    const matchesStatus =
      statusFilter === 'ALL' ||
      result.status.toUpperCase() === statusFilter

    return matchesSearch && matchesStatus
  })

  return (
    <div className="lab-results-page">

      {/* Page Header */}
      <div className="lab-page-heading">
        <div>
          <h2>Laboratory Results Management</h2>
          <p>Enter, manage and review laboratory test results.</p>
        </div>

        <button
          type="button"
          className="lab-refresh-btn"
          onClick={loadData}
          disabled={loading || saving}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="lab-alert lab-error">
          {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="lab-alert lab-success">
          {success}
        </div>
      )}

      {/* Add Result Form */}
      <section className="lab-form-card">
        <h3>Add Laboratory Result</h3>

        <form onSubmit={handleSubmit}>
          <div className="lab-form-grid">

            {/* Select Order and Test */}
            <div className="lab-form-group lab-full-width">
              <label htmlFor="result-order-item">
                Select Order and Test *
              </label>

              <select
                id="result-order-item"
                value={form.order_item}
                onChange={e =>
                  setForm(prev => ({
                    ...prev,
                    order_item: e.target.value,
                  }))
                }
                required
                disabled={loading || saving}
              >
                <option value="">
                  Choose order and test
                </option>

                {eligibleItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.order_id} - {item.patient_name} - {item.lab_test_name}
                  </option>
                ))}
              </select>

              {!loading && eligibleItems.length === 0 && (
                <p className="lab-empty-message">
                  All laboratory tests already have results.
                  No tests are currently available for result entry.
                </p>
              )}
            </div>

            {/* Result Value */}
            <div className="lab-form-group">
              <label htmlFor="result-value">
                Result Value *
              </label>

              <input
                id="result-value"
                value={form.result_value}
                onChange={e =>
                  setForm(prev => ({
                    ...prev,
                    result_value: e.target.value,
                  }))
                }
                placeholder="Enter test result"
                required
              />
            </div>

            {/* Unit */}
            <div className="lab-form-group">
              <label htmlFor="result-unit">Unit</label>

              <input
                id="result-unit"
                value={form.unit}
                onChange={e =>
                  setForm(prev => ({
                    ...prev,
                    unit: e.target.value,
                  }))
                }
                placeholder="e.g. mg/dL"
              />
            </div>

            {/* Reference Range */}
            <div className="lab-form-group">
              <label htmlFor="reference-range">
                Reference Range
              </label>

              <input
                id="reference-range"
                value={form.reference_range}
                onChange={e =>
                  setForm(prev => ({
                    ...prev,
                    reference_range: e.target.value,
                  }))
                }
                placeholder="Enter reference range"
              />
            </div>

            {/* Result Status */}
            <div className="lab-form-group">
              <label htmlFor="result-status">
                Result Status
              </label>

              <select
                id="result-status"
                value={form.status}
                onChange={e =>
                  setForm(prev => ({
                    ...prev,
                    status: e.target.value,
                  }))
                }
              >
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
                <option value="REVIEWED">Reviewed</option>
              </select>
            </div>

            {/* Remarks */}
            <div className="lab-form-group lab-full-width">
              <label htmlFor="result-remarks">Remarks</label>

              <textarea
                id="result-remarks"
                value={form.remarks}
                onChange={e =>
                  setForm(prev => ({
                    ...prev,
                    remarks: e.target.value,
                  }))
                }
                placeholder="Enter remarks..."
                rows={3}
              />
            </div>

          </div>

          {/* Form Buttons */}
          <div className="lab-form-actions">
            <button
              type="submit"
              className="lab-submit-btn"
              disabled={
                saving ||
                loading ||
                eligibleItems.length === 0
              }
            >
              {saving ? 'Saving...' : 'Save Result'}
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

      {/* Results List */}
      <section className="lab-list-card">
        <div className="lab-list-heading">
          <h3>Laboratory Results List</h3>

          <div className="lab-result-filters">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              aria-label="Filter results by status"
            >
              <option value="ALL">All Statuses</option>
              <option value="PENDING">Pending</option>
              <option value="COMPLETED">Completed</option>
              <option value="REVIEWED">Reviewed</option>
            </select>

            <input
              type="search"
              placeholder="Search results..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <p className="lab-empty-message">
            Loading laboratory results...
          </p>
        ) : filteredResults.length === 0 ? (
          <p className="lab-empty-message">
            No laboratory results found.
          </p>
        ) : (
          <div className="lab-table-wrapper">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Patient</th>
                  <th>Test Name</th>
                  <th>Result</th>
                  <th>Unit</th>
                  <th>Reference Range</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredResults.map(result => (
                  <tr key={result.id}>
                    <td>{result.order_id}</td>
                    <td>{result.patient_name}</td>
                    <td>{result.test_name}</td>
                    <td>{result.result_value || '-'}</td>
                    <td>{result.unit || '-'}</td>
                    <td>{result.reference_range || '-'}</td>
                    <td>
                      <span className="lab-order-status">
                        {result.status.replaceAll('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  )
}

export default LabResults
