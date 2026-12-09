
import { useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import './Suppliers.css'

interface Supplier {
  id: number
  supplier_code: string
  name: string
  contact_person: string
  phone: string
  email: string
  address: string
  gst_number: string
  is_active: boolean
  created_at: string
  updated_at: string
}

interface SupplierForm {
  name: string
  contact_person: string
  phone: string
  email: string
  address: string
  gst_number: string
  is_active: boolean
}

const initialForm: SupplierForm = {
  name: '',
  contact_person: '',
  phone: '',
  email: '',
  address: '',
  gst_number: '',
  is_active: true,
}

function Suppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [form, setForm] = useState<SupplierForm>(initialForm)
  const [editingCode, setEditingCode] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadSuppliers = async () => {
    try {
      setLoading(true)
      setError('')
      const data = await apiRequest('/pharmacy/suppliers/')
      setSuppliers(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load suppliers.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSuppliers()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingCode(null)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSaving(true)

    try {
      if (editingCode) {
        await apiRequest(`/pharmacy/suppliers/${editingCode}/`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        })
        setSuccess('Supplier updated successfully.')
      } else {
        await apiRequest('/pharmacy/suppliers/', {
          method: 'POST',
          body: JSON.stringify(form),
        })
        setSuccess('Supplier created successfully.')
      }

      resetForm()
      await loadSuppliers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save supplier.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (supplier: Supplier) => {
    setEditingCode(supplier.supplier_code)
    setForm({
      name: supplier.name,
      contact_person: supplier.contact_person,
      phone: supplier.phone,
      email: supplier.email,
      address: supplier.address,
      gst_number: supplier.gst_number,
      is_active: supplier.is_active,
    })
    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (supplier: Supplier) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${supplier.name}?`
    )

    if (!confirmed) return

    setError('')
    setSuccess('')

    try {
      await apiRequest(`/pharmacy/suppliers/${supplier.supplier_code}/`, {
        method: 'DELETE',
      })
      setSuccess('Supplier deleted successfully.')
      await loadSuppliers()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete supplier.')
    }
  }

  const filteredSuppliers = suppliers.filter((supplier) => {
    const searchText = search.toLowerCase()

    return (
      supplier.name.toLowerCase().includes(searchText) ||
      supplier.supplier_code.toLowerCase().includes(searchText) ||
      supplier.phone.toLowerCase().includes(searchText) ||
      supplier.email.toLowerCase().includes(searchText)
    )
  })

  return (
    <section className="suppliers-page">
      <div className="suppliers-heading">
        <div>
          <h1>Supplier Management</h1>
          <p>Create and manage pharmacy suppliers.</p>
        </div>

        <button type="button" onClick={loadSuppliers}>
          Refresh
        </button>
      </div>

      {error && <div className="supplier-error">{error}</div>}
      {success && <div className="supplier-success">{success}</div>}

      <div className="supplier-form-card">
        <h2>{editingCode ? 'Edit Supplier' : 'Add New Supplier'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="supplier-form-grid">
            <div className="supplier-field">
              <label>Supplier Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter supplier name"
                maxLength={150}
                required
              />
            </div>

            <div className="supplier-field">
              <label>Contact Person</label>
              <input
                name="contact_person"
                value={form.contact_person}
                onChange={handleChange}
                placeholder="Enter contact person"
                maxLength={100}
              />
            </div>

            <div className="supplier-field">
              <label>Phone Number *</label>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                maxLength={15}
                required
              />
            </div>

            <div className="supplier-field">
              <label>Email Address</label>
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email address"
              />
            </div>

            <div className="supplier-field">
              <label>GST Number</label>
              <input
                name="gst_number"
                value={form.gst_number}
                onChange={handleChange}
                placeholder="Enter GST number"
                maxLength={20}
              />
            </div>

            <div className="supplier-field">
              <label>Status</label>
              <select
                value={form.is_active ? 'true' : 'false'}
                onChange={(e) =>
                  setForm((previous) => ({
                    ...previous,
                    is_active: e.target.value === 'true',
                  }))
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div className="supplier-field full-width">
              <label>Address</label>
              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter supplier address"
                rows={3}
              />
            </div>
          </div>

          <div className="supplier-form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingCode
                  ? 'Update Supplier'
                  : 'Add Supplier'}
            </button>

            {editingCode && (
              <button type="button" className="cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="supplier-list-card">
        <div className="supplier-list-heading">
          <h2>Supplier List</h2>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search suppliers..."
          />
        </div>

        {loading ? (
          <p>Loading suppliers...</p>
        ) : filteredSuppliers.length === 0 ? (
          <p className="supplier-empty">
            {search
              ? 'No matching suppliers found.'
              : 'No suppliers found. Add your first supplier.'}
          </p>
        ) : (
          <div className="supplier-table-wrapper">
            <table className="supplier-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Supplier Name</th>
                  <th>Contact Person</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>GST Number</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier.id}>
                    <td>{supplier.supplier_code}</td>
                    <td>{supplier.name}</td>
                    <td>{supplier.contact_person || '-'}</td>
                    <td>{supplier.phone}</td>
                    <td>{supplier.email || '-'}</td>
                    <td>{supplier.gst_number || '-'}</td>
                    <td>
                      <span
                        className={
                          supplier.is_active
                            ? 'supplier-active'
                            : 'supplier-inactive'
                        }
                      >
                        {supplier.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="supplier-actions">
                        <button
                          type="button"
                          className="edit-btn"
                          onClick={() => handleEdit(supplier)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() => handleDelete(supplier)}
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
    </section>
  )
}

export default Suppliers
