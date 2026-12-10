
import { useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import './LabTests.css'

interface LabTest {
  id: number
  test_code: string
  test_name: string
  description: string
  sample_type: string
  price: string
  normal_range: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface LabTestForm {
  test_code: string
  test_name: string
  description: string
  sample_type: string
  price: string
  normal_range: string
  is_active: boolean
}

const initialForm: LabTestForm = {
  test_code: '',
  test_name: '',
  description: '',
  sample_type: 'BLOOD',
  price: '',
  normal_range: '',
  is_active: true,
}

function LabTests() {
  const [tests, setTests] = useState<LabTest[]>([])
  const [form, setForm] = useState<LabTestForm>(initialForm)
  const [editingCode, setEditingCode] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadTests = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiRequest('/laboratory/tests/')
      setTests(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load laboratory tests.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTests()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : value,
    }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingCode(null)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const payload = {
      ...form,
      price: Number(form.price),
    }

    try {
      if (editingCode) {
        await apiRequest(`/laboratory/tests/${editingCode}/`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setSuccess('Laboratory test updated successfully.')
      } else {
        await apiRequest('/laboratory/tests/', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setSuccess('Laboratory test created successfully.')
      }

      resetForm()
      await loadTests()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save laboratory test.')
    }
  }

  const handleEdit = (test: LabTest) => {
    setEditingCode(test.test_code)
    setForm({
      test_code: test.test_code,
      test_name: test.test_name,
      description: test.description || '',
      sample_type: test.sample_type,
      price: String(test.price),
      normal_range: test.normal_range || '',
      is_active: test.is_active,
    })
    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (testCode: string) => {
    if (!window.confirm(`Are you sure you want to delete ${testCode}?`)) {
      return
    }

    setError('')
    setSuccess('')

    try {
      await apiRequest(`/laboratory/tests/${testCode}/`, {
        method: 'DELETE',
      })
      setSuccess('Laboratory test deleted successfully.')
      if (editingCode === testCode) resetForm()
      await loadTests()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete laboratory test.')
    }
  }

  const filteredTests = tests.filter(test =>
    `${test.test_code} ${test.test_name} ${test.sample_type}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="lab-tests-page">
      <div className="lab-page-heading">
        <div>
          <h2>Laboratory Test Management</h2>
          <p>Create and manage laboratory tests.</p>
        </div>

        <button type="button" className="lab-refresh-btn" onClick={loadTests}>
          Refresh
        </button>
      </div>

      {error && <div className="lab-alert lab-error">{error}</div>}
      {success && <div className="lab-alert lab-success">{success}</div>}

      <section className="lab-form-card">
        <h3>{editingCode ? 'Edit Laboratory Test' : 'Add New Laboratory Test'}</h3>

        <form onSubmit={handleSubmit}>
          <div className="lab-form-grid">
            <div className="lab-form-group">
              <label htmlFor="test_code">Test Code *</label>
              <input
                id="test_code"
                name="test_code"
                value={form.test_code}
                onChange={handleChange}
                placeholder="e.g. LABTEST004"
                required
                disabled={Boolean(editingCode)}
              />
            </div>

            <div className="lab-form-group">
              <label htmlFor="test_name">Test Name *</label>
              <input
                id="test_name"
                name="test_name"
                value={form.test_name}
                onChange={handleChange}
                placeholder="Enter test name"
                required
              />
            </div>

            <div className="lab-form-group">
              <label htmlFor="sample_type">Sample Type *</label>
              <select
                id="sample_type"
                name="sample_type"
                value={form.sample_type}
                onChange={handleChange}
                required
              >
                <option value="BLOOD">Blood</option>
                <option value="URINE">Urine</option>
                <option value="STOOL">Stool</option>
                <option value="SALIVA">Saliva</option>
                <option value="SWAB">Swab</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="lab-form-group">
              <label htmlFor="price">Price (₹) *</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="Enter test price"
                required
              />
            </div>

            <div className="lab-form-group lab-full-width">
              <label htmlFor="normal_range">Normal Range</label>
              <input
                id="normal_range"
                name="normal_range"
                value={form.normal_range}
                onChange={handleChange}
                placeholder="Enter reference range"
              />
            </div>

            <div className="lab-form-group lab-full-width">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter test description"
                rows={3}
              />
            </div>
          </div>

          <div className="lab-checkbox-group">
            <label>
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
              />
              Active
            </label>
          </div>

          <div className="lab-form-actions">
            <button type="submit" className="lab-submit-btn">
              {editingCode ? 'Update Test' : 'Add Test'}
            </button>

            {editingCode && (
              <button type="button" className="lab-cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="lab-list-card">
        <div className="lab-list-heading">
          <h3>Laboratory Test List</h3>
          <input
            type="search"
            placeholder="Search laboratory tests..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="lab-empty-message">Loading laboratory tests...</p>
        ) : filteredTests.length === 0 ? (
          <p className="lab-empty-message">No laboratory tests found.</p>
        ) : (
          <div className="lab-table-wrapper">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Test Name</th>
                  <th>Sample Type</th>
                  <th>Price</th>
                  <th>Normal Range</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTests.map(test => (
                  <tr key={test.id}>
                    <td>{test.test_code}</td>
                    <td>{test.test_name}</td>
                    <td>{test.sample_type}</td>
                    <td>₹{Number(test.price).toFixed(2)}</td>
                    <td>{test.normal_range || '-'}</td>
                    <td>
                      <span className={test.is_active ? 'lab-status-active' : 'lab-status-inactive'}>
                        {test.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="lab-action-buttons">
                      <button
                        type="button"
                        className="lab-edit-btn"
                        onClick={() => handleEdit(test)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="lab-delete-btn"
                        onClick={() => handleDelete(test.test_code)}
                      >
                        Delete
                      </button>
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

export default LabTests
