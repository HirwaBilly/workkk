import { useEffect, useMemo, useState } from 'react'
import userService from '../services/userService'
import staffService from '../services/staffService'

const emptyForm = {
  employeeID: '',
  username: '',
  password: '',
}

const Users = () => {
  const [users, setUsers] = useState([])
  const [staff, setStaff] = useState([])
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchAll = async () => {
    try {
      const [uRes, sRes] = await Promise.all([userService.getAll(), staffService.getAll()])
      setUsers(uRes.data.data || uRes.data || [])
      setStaff(sRes.data.data || sRes.data || [])
    } catch (err) {
      console.error('Failed to load users', err)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const openCreateModal = () => {
    setFormData(emptyForm)
    setCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setCreateModalOpen(false)
    setFormData(emptyForm)
  }

  const openEditModal = (item) => {
    setEditing(item)
    setFormData({
      employeeID: item.employeeID ? String(item.employeeID) : '',
      username: item.username || '',
      password: '',
    })
    setEditModalOpen(true)
  }

  const closeEditModal = () => {
    setEditModalOpen(false)
    setEditing(null)
    setFormData(emptyForm)
  }

  const handleChange = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }))

  const buildPayload = (isEdit) => {
    const payload = {
      employeeID: formData.employeeID ? Number(formData.employeeID) : null,
      username: formData.username.trim(),
    }
    if (!isEdit || formData.password.trim()) {
      payload.password = formData.password.trim()
    }
    return payload
  }

  const handleSubmit = async (e, isEdit = false) => {
    e.preventDefault()
    if (!formData.username.trim() || (!isEdit && !formData.password.trim())) return

    setLoading(true)
    try {
      const payload = buildPayload(isEdit)
      if (isEdit && editing) {
        const id = editing.userID || editing.id
        await userService.update(id, payload)
        closeEditModal()
      } else {
        await userService.create(payload)
        closeCreateModal()
      }
      await fetchAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Operation failed')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this user?')) return
    try {
      await userService.delete(id)
      await fetchAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  const userRows = useMemo(() => users || [], [users])
  const staffName = (employeeID) => {
    const s = staff.find((x) => String(x.employeeID || x.id) === String(employeeID))
    return s ? `${s.firstName} ${s.lastName}` : '-'
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Users</h1>
          <p className="text-gray-500 mt-1">Manage admin accounts and links to staff</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-amber-600 hover:bg-amber-700 text-white px-8 py-4 rounded-2xl font-medium flex items-center gap-3 text-lg transition"
        >
          + Add User
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">ID</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Username</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Employee</th>
              <th className="px-6 py-4 text-right text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {userRows.map((u) => {
              const id = u.userID || u.id
              return (
                <tr key={id} className="hover:bg-amber-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-700">{id}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{u.username}</td>
                  <td className="px-6 py-4 text-gray-700">{staffName(u.employeeID)}</td>
                  <td className="px-6 py-4 text-right space-x-4">
                    <button
                      onClick={() => openEditModal(u)}
                      className="text-amber-600 hover:text-amber-800 font-medium"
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

        {userRows.length === 0 && (
          <div className="py-12 text-center text-gray-500">No users found</div>
        )}
      </div>

      {/* CREATE Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-xl mx-4 overflow-hidden">
            <div className="px-8 py-6 border-b flex items-center justify-between">
              <h2 className="text-3xl font-semibold">Add User</h2>
            </div>
            <form onSubmit={(e) => handleSubmit(e, false)} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => handleChange('username', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Link to Staff (optional)</label>
                  <select
                    value={formData.employeeID}
                    onChange={(e) => handleChange('employeeID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-white"
                  >
                    <option value="">Not linked</option>
                    {staff.map((s) => (
                      <option key={s.employeeID || s.id} value={String(s.employeeID || s.id)}>
                        {s.firstName} {s.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={closeCreateModal}
                  className="flex-1 py-4 text-lg border border-gray-300 rounded-2xl hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-4 bg-amber-600 text-white text-lg rounded-2xl font-medium hover:bg-amber-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT Modal */}
      {editModalOpen && editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-xl mx-4 overflow-hidden">
            <div className="px-8 py-6 border-b flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-semibold">Edit User</h2>
                <p className="text-gray-500 mt-1 truncate">{editing.username}</p>
              </div>
            </div>
            <form onSubmit={(e) => handleSubmit(e, true)} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Username</label>
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => handleChange('username', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Password (leave blank to keep current)
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                    placeholder="••••••••"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Link to Staff (optional)</label>
                  <select
                    value={formData.employeeID}
                    onChange={(e) => handleChange('employeeID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 bg-white"
                  >
                    <option value="">Not linked</option>
                    {staff.map((s) => (
                      <option key={s.employeeID || s.id} value={String(s.employeeID || s.id)}>
                        {s.firstName} {s.lastName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="flex-1 py-4 text-lg border border-gray-300 rounded-2xl hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-4 bg-amber-600 text-white text-lg rounded-2xl font-medium hover:bg-amber-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Update User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Users
