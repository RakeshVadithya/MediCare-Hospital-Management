
import { useEffect, useState } from 'react'
import { apiRequest } from '../../services/api'
import type { MedicineCategory } from '../../services/api'
import './Medicines.css'

interface Medicine {
  id: number
  medicine_code: string
  name: string
  generic_name: string
  category: number
  category_name: string
  manufacturer: string
  dosage_form: string
  strength: string
  description: string
  unit_price: string
  reorder_level: number
  requires_prescription: boolean
  is_active: boolean
}

const initialForm = {
  name: '',
  generic_name: '',
  category: '',
  manufacturer: '',
  dosage_form: 'TABLET',
  strength: '',
  description: '',
  unit_price: '',
  reorder_level: '10',
  requires_prescription: false,
  is_active: true,
}

function Medicines() {
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [categories, setCategories] = useState<MedicineCategory[]>([])
  const [form, setForm] = useState(initialForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')

    try {
      const [medicineData, categoryData] = await Promise.all([
        apiRequest('/pharmacy/medicines/'),
        apiRequest('/pharmacy/categories/'),
      ])

      setMedicines(medicineData)
      setCategories(categoryData.filter((category: MedicineCategory) => category.is_active))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load medicines.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target

    setForm((previous) => ({
      ...previous,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : value,
    }))
  }

  const resetForm = () => {
    setForm(initialForm)
    setEditingId(null)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const payload = {
      ...form,
      category: Number(form.category),
      unit_price: form.unit_price,
      reorder_level: Number(form.reorder_level),
    }

    try {
      if (editingId !== null) {
        await apiRequest(`/pharmacy/medicines/${medicines.find(m => m.id === editingId)?.medicine_code}/`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
        setSuccess('Medicine updated successfully.')
      } else {
        await apiRequest('/pharmacy/medicines/', {
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setSuccess('Medicine created successfully.')
      }

      resetForm()
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save medicine.')
    }
  }

  const handleEdit = (medicine: Medicine) => {
    setEditingId(medicine.id)
    setForm({
      name: medicine.name,
      generic_name: medicine.generic_name || '',
      category: String(medicine.category),
      manufacturer: medicine.manufacturer || '',
      dosage_form: medicine.dosage_form,
      strength: medicine.strength || '',
      description: medicine.description || '',
      unit_price: medicine.unit_price,
      reorder_level: String(medicine.reorder_level),
      requires_prescription: medicine.requires_prescription,
      is_active: medicine.is_active,
    })
    setError('')
    setSuccess('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (medicine: Medicine) => {
    if (!window.confirm(`Delete ${medicine.name}?`)) return

    setError('')
    setSuccess('')

    try {
      await apiRequest(`/pharmacy/medicines/${medicine.medicine_code}/`, {
        method: 'DELETE',
      })
      setSuccess('Medicine deleted successfully.')
      await loadData()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete medicine.')
    }
  }

  const filteredMedicines = medicines.filter((medicine) =>
    `${medicine.medicine_code} ${medicine.name} ${medicine.generic_name}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <section className="medicines-page">
      <div className="medicines-heading">
        <div>
          <h1>Medicine Management</h1>
          <p>Create and manage pharmacy medicines.</p>
        </div>

        <button type="button" onClick={loadData}>Refresh</button>
      </div>

      {error && <div className="medicine-error">{error}</div>}
      {success && <div className="medicine-success">{success}</div>}

      <div className="medicine-form-card">
        <h2>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="medicine-form-grid">
            <div className="medicine-field">
              <label>Medicine Name *</label>
              <input name="name" value={form.name} onChange={handleChange} required placeholder="Enter medicine name" />
            </div>

            <div className="medicine-field">
              <label>Generic Name</label>
              <input name="generic_name" value={form.generic_name} onChange={handleChange} placeholder="Enter generic name" />
            </div>

            <div className="medicine-field">
              <label>Category *</label>
              <select name="category" value={form.category} onChange={handleChange} required>
                <option value="">Select category</option>
                {categories.map(category => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>

            <div className="medicine-field">
              <label>Manufacturer</label>
              <input name="manufacturer" value={form.manufacturer} onChange={handleChange} placeholder="Enter manufacturer" />
            </div>

            <div className="medicine-field">
              <label>Dosage Form *</label>
              <select name="dosage_form" value={form.dosage_form} onChange={handleChange}>
                <option value="TABLET">Tablet</option>
                <option value="CAPSULE">Capsule</option>
                <option value="SYRUP">Syrup</option>
                <option value="INJECTION">Injection</option>
                <option value="CREAM">Cream</option>
                <option value="OINTMENT">Ointment</option>
                <option value="DROPS">Drops</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div className="medicine-field">
              <label>Strength</label>
              <input name="strength" value={form.strength} onChange={handleChange} placeholder="e.g. 500 mg" />
            </div>

            <div className="medicine-field">
              <label>Unit Price *</label>
              <input name="unit_price" type="number" min="0.01" step="0.01" value={form.unit_price} onChange={handleChange} required placeholder="Enter price" />
            </div>

            <div className="medicine-field">
              <label>Reorder Level</label>
              <input name="reorder_level" type="number" min="0" value={form.reorder_level} onChange={handleChange} />
            </div>

            <div className="medicine-field full-width">
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} placeholder="Enter medicine description" rows={3} />
            </div>
          </div>

          <div className="medicine-checkboxes">
            <label>
              <input type="checkbox" name="requires_prescription" checked={form.requires_prescription} onChange={handleChange} />
              Requires Prescription
            </label>

            <label>
              <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleChange} />
              Active
            </label>
          </div>

          <div className="medicine-form-actions">
            <button type="submit">
              {editingId ? 'Update Medicine' : 'Add Medicine'}
            </button>

            {editingId !== null && (
              <button type="button" className="cancel-btn" onClick={resetForm}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="medicine-list-card">
        <div className="medicine-list-heading">
          <h2>Medicine List</h2>
          <input
            type="text"
            placeholder="Search medicines..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Loading medicines...</p>
        ) : filteredMedicines.length === 0 ? (
          <p className="medicine-empty">No medicines found.</p>
        ) : (
          <div className="medicine-table-wrapper">
            <table className="medicine-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Form</th>
                  <th>Strength</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMedicines.map(medicine => (
                  <tr key={medicine.id}>
                    <td>{medicine.medicine_code}</td>
                    <td>{medicine.name}</td>
                    <td>{medicine.category_name}</td>
                    <td>{medicine.dosage_form}</td>
                    <td>{medicine.strength || '-'}</td>
                    <td>₹{medicine.unit_price}</td>
                    <td>
                      <span className={medicine.is_active ? 'medicine-active' : 'medicine-inactive'}>
                        {medicine.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div className="medicine-actions">
                        <button type="button" className="edit-btn" onClick={() => handleEdit(medicine)}>Edit</button>
                        <button type="button" className="delete-btn" onClick={() => handleDelete(medicine)}>Delete</button>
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

export default Medicines
