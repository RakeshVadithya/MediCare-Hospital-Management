
import { useEffect, useState } from 'react'
import {
  apiRequest,
  type MedicineCategory,
} from '../../services/api'
import './Categories.css'

function Categories() {
  const [categories, setCategories] = useState<MedicineCategory[]>([])
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const loadCategories = async () => {
    try {
      setLoading(true)
      setError('')

      const data = await apiRequest('/pharmacy/categories/')
      setCategories(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCategories()
  }, [])

  const resetForm = () => {
    setName('')
    setDescription('')
    setEditingId(null)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    try {
      setSaving(true)
      setError('')
      setSuccess('')

      const categoryData = {
        name: name.trim(),
        description: description.trim(),
        is_active: true,
      }

      if (editingId !== null) {
        await apiRequest(`/pharmacy/categories/${editingId}/`, {
          method: 'PATCH',
          body: JSON.stringify(categoryData),
        })
        setSuccess('Category updated successfully.')
      } else {
        await apiRequest('/pharmacy/categories/', {
          method: 'POST',
          body: JSON.stringify(categoryData),
        })
        setSuccess('Category created successfully.')
      }

      resetForm()
      await loadCategories()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save category')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (category: MedicineCategory) => {
    setEditingId(category.id)
    setName(category.name)
    setDescription(category.description)
    setError('')
    setSuccess('')
  }

  const handleDelete = async (id: number) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this category?'
    )

    if (!confirmed) return

    try {
      setError('')
      setSuccess('')

      await apiRequest(`/pharmacy/categories/${id}/`, {
        method: 'DELETE',
      })

      setSuccess('Category deleted successfully.')
      await loadCategories()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete category')
    }
  }

  return (
    <div className="categories-page">
      <div className="categories-header">
        <div>
          <h1>Medicine Categories</h1>
          <p>Create and manage medicine categories.</p>
        </div>

        <button className="refresh-button" onClick={loadCategories}>
          Refresh
        </button>
      </div>

      {error && <div className="message error-message">{error}</div>}
      {success && <div className="message success-message">{success}</div>}

      <div className="category-form-card">
        <h2>{editingId !== null ? 'Edit Category' : 'Add New Category'}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="category-name">Category Name</label>
            <input
              id="category-name"
              type="text"
              placeholder="Enter category name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="category-description">Description</label>
            <textarea
              id="category-description"
              placeholder="Enter category description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
            />
          </div>

          <div className="form-actions">
            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingId !== null
                  ? 'Update Category'
                  : 'Add Category'}
            </button>

            {editingId !== null && (
              <button
                type="button"
                className="cancel-button"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="category-table-card">
        <h2>Category List</h2>

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="empty-message">No categories found. Add your first category.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td>{category.id}</td>
                    <td>{category.name}</td>
                    <td>{category.description || '-'}</td>
                    <td>
                      <span className={category.is_active ? 'active-status' : 'inactive-status'}>
                        {category.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <button
                        className="edit-button"
                        onClick={() => handleEdit(category)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(category.id)}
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
      </div>
    </div>
  )
}

export default Categories
