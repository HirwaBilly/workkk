import { useState, useEffect } from 'react'
import departmentService from '../services/departmentService'

const Departments = () => {
  const [departments, setDepartments] = useState([])
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [formData, setFormData] = useState({ depName: '' })
  const [editingDepartment, setEditingDepartment] = useState(null) // null | {depID, depName}
  const [loading, setLoading] = useState(false)

  const fetchData = async () => {
    try {
      const res = await departmentService.getAll()
      setDepartments(res.data.data || res.data || [])
    } catch (err) {
      console.error("Failed to load departments", err)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // ─── Create modal handlers ───
  const openCreateModal = () => {
    setFormData({ depName: '' })
    setCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setCreateModalOpen(false)
    setFormData({ depName: '' })
  }

  // ─── Edit modal handlers ───
  const openEditModal = (dept) => {
    setEditingDepartment(dept)
    setFormData({ depName: dept.depName || dept.DepName || dept.name || '' })
    setEditModalOpen(true)
  }

  const closeEditModal = () => {
    setEditModalOpen(false)
    setEditingDepartment(null)
    setFormData({ depName: '' })
  }

  const handleSubmit = async (e, isEdit = false) => {
    e.preventDefault()
    if (!formData.depName.trim()) return

    setLoading(true)

    try {
      if (isEdit && editingDepartment) {
        const id = editingDepartment.id || editingDepartment.depID || editingDepartment.DepID
        await departmentService.update(id, { depName: formData.depName.trim() })
      } else {
        await departmentService.create({ depName: formData.depName.trim() })
      }

      if (isEdit) {
        closeEditModal()
      } else {
        closeCreateModal()
      }

      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this department?')) return

    try {
      await departmentService.delete(id)
      await fetchData()
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Departments</h1>
        <button
          onClick={openCreateModal}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-medium flex items-center gap-3 text-lg transition"
        >
          + New Department
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-8 py-5 text-left text-gray-500 font-medium">DepID</th>
              <th className="px-8 py-5 text-left text-gray-500 font-medium">Department Name</th>
              <th className="px-8 py-5 text-right text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {departments.map((d) => {
              const id = d.id || d.depID || d.DepID
              const name = d.depName || d.DepName || d.name || '-'

              return (
                <tr key={id} className="hover:bg-blue-50 transition-colors">
                  <td className="px-8 py-6 font-mono text-gray-700">{id}</td>
                  <td className="px-8 py-6 font-semibold text-gray-900">{name}</td>
                  <td className="px-8 py-6 text-right space-x-6">
                    <button
                      onClick={() => openEditModal(d)}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(id)}
                      className="text-red-600 hover:text-red-800 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {departments.length === 0 && (
          <div className="py-12 text-center text-gray-500">
            No departments found
          </div>
        )}
      </div>

      {/* ─── CREATE Modal ─── */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-lg mx-4 overflow-hidden">
            <div className="px-10 py-8 border-b">
              <h2 className="text-3xl font-semibold">Create New Department</h2>
            </div>
            <form onSubmit={(e) => handleSubmit(e, false)} className="p-10">
              <input
                type="text"
                value={formData.depName}
                onChange={(e) => setFormData({ depName: e.target.value })}
                placeholder="e.g. Cardiology"
                className="w-full px-6 py-5 text-xl border border-gray-300 rounded-2xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                required
                autoFocus
              />
              <div className="flex gap-4 mt-10">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="flex-1 py-5 text-lg border border-gray-300 rounded-2xl hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-5 bg-emerald-600 text-white text-lg rounded-2xl font-medium hover:bg-emerald-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Creating...' : 'Create Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── EDIT Modal ─── */}
      {editModalOpen && editingDepartment && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-lg mx-4 overflow-hidden">
            <div className="px-10 py-8 border-b">
              <h2 className="text-3xl font-semibold">Edit Department</h2>
              <p className="text-gray-500 mt-1">
                {editingDepartment.depName || editingDepartment.DepName || 'Department'}
              </p>
            </div>
            <form onSubmit={(e) => handleSubmit(e, true)} className="p-10">
              <input
                type="text"
                value={formData.depName}
                onChange={(e) => setFormData({ depName: e.target.value })}
                placeholder="Department name"
                className="w-full px-6 py-5 text-xl border border-gray-300 rounded-2xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                required
                autoFocus
              />
              <div className="flex gap-4 mt-10">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 py-5 text-lg border border-gray-300 rounded-2xl hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-5 bg-emerald-600 text-white text-lg rounded-2xl font-medium hover:bg-emerald-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Update Department'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Departments
