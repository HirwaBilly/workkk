import { useEffect, useMemo, useState } from 'react'
import recruitmentService from '../services/recruitmentService'
import staffService from '../services/staffService'

const emptyForm = {
  employeeID: '',
  hireDate: '',
  salary: '',
  status: '',
}

const todayStr = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.toISOString().slice(0, 10)
}

const Recruitment = () => {
  const [recs, setRecs] = useState([])
  const [staff, setStaff] = useState([])
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [formData, setFormData] = useState({ ...emptyForm, hireDate: todayStr() })
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchAll = async () => {
    try {
      const [rRes, sRes] = await Promise.all([
        recruitmentService.getAll(),
        staffService.getAll(),
      ])
      setRecs(rRes.data.data || rRes.data || [])
      setStaff(sRes.data.data || sRes.data || [])
    } catch (err) {
      console.error('Failed to load recruitment data', err)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const openCreateModal = () => {
    setFormData({ ...emptyForm, hireDate: todayStr() })
    setCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setCreateModalOpen(false)
    setFormData({ ...emptyForm, hireDate: todayStr() })
  }

  const openEditModal = (item) => {
    setEditing(item)
    setFormData({
      employeeID: item.employeeID ? String(item.employeeID) : '',
      hireDate: (item.hireDate || '').slice(0, 10) || todayStr(),
      salary: item.salary ?? '',
      status: item.status || '',
    })
    setEditModalOpen(true)
  }

  const closeEditModal = () => {
    setEditModalOpen(false)
    setEditing(null)
    setFormData({ ...emptyForm, hireDate: todayStr() })
  }

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const buildPayload = () => ({
    employeeID: formData.employeeID ? Number(formData.employeeID) : null,
    hireDate: formData.hireDate,
    salary: formData.salary === '' ? null : Number(formData.salary),
    status: formData.status || null,
  })

  const validateDate = () => {
    if (!formData.hireDate) return false
    const input = new Date(formData.hireDate)
    const today = new Date()
    input.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)
    return input.getTime() <= today.getTime()
  }

  const handleSubmit = async (e, isEdit = false) => {
    e.preventDefault()
    if (!formData.hireDate || !validateDate()) {
      alert('Hire date must be today or in the past')
      return
    }

    setLoading(true)

    try {
      const payload = buildPayload()

      if (isEdit && editing) {
        const id = editing.resID || editing.id
        await recruitmentService.update(id, payload)
        closeEditModal()
      } else {
        await recruitmentService.create(payload)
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
    if (!window.confirm('Delete this recruitment record?')) return
    try {
      await recruitmentService.delete(id)
      await fetchAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  const recRows = useMemo(() => recs || [], [recs])

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Recruitment</h1>
          <p className="text-gray-500 mt-1">Track hires, salaries, and status</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-4 rounded-2xl font-medium flex items-center gap-3 text-lg transition"
        >
          + Add Recruitment
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">ID</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Employee</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Hire Date</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Salary</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Status</th>
              <th className="px-6 py-4 text-right text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {recRows.map((r) => {
              const id = r.resID || r.id
              const staffName = () => {
                const s = staff.find((x) => String(x.employeeID || x.id) === String(r.employeeID))
                return s ? `${s.firstName} ${s.lastName}` : 'Unknown'
              }
              return (
                <tr key={id} className="hover:bg-purple-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-700">{id}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">{staffName()}</td>
                  <td className="px-6 py-4 text-gray-700">{(r.hireDate || '').slice(0, 10)}</td>
                  <td className="px-6 py-4 text-gray-700">
                    {r.salary !== null && r.salary !== undefined ? Number(r.salary).toFixed(2) : '-'}
                  </td>
                  <td className="px-6 py-4 text-gray-700">{r.status || '-'}</td>
                  <td className="px-6 py-4 text-right space-x-4">
                    <button
                      onClick={() => openEditModal(r)}
                      className="text-purple-600 hover:text-purple-800 font-medium"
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

        {recRows.length === 0 && (
          <div className="py-12 text-center text-gray-500">No recruitment records found</div>
        )}
      </div>

      {/* CREATE Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-3xl mx-4 overflow-hidden">
            <div className="px-10 py-6 border-b flex items-center justify-between">
              <h2 className="text-3xl font-semibold">Add Recruitment</h2>
            </div>
            <form onSubmit={(e) => handleSubmit(e, false)} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
                  <select
                    value={formData.employeeID}
                    onChange={(e) => handleChange('employeeID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-white"
                  >
                    <option value="">Select employee</option>
                    {staff.map((s) => (
                      <option key={s.employeeID || s.id} value={String(s.employeeID || s.id)}>
                        {s.firstName} {s.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hire Date</label>
                  <input
                    type="date"
                    value={formData.hireDate}
                    max={todayStr()}
                    onChange={(e) => handleChange('hireDate', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Salary</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.salary}
                    onChange={(e) => handleChange('salary', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-white"
                  >
                    <option value="">Select status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Leave">On Leave</option>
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
                  className="flex-1 py-4 bg-purple-600 text-white text-lg rounded-2xl font-medium hover:bg-purple-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Create Recruitment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT Modal */}
      {editModalOpen && editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-3xl mx-4 overflow-hidden">
            <div className="px-10 py-6 border-b flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-semibold">Edit Recruitment</h2>
                <p className="text-gray-500 mt-1 truncate">
                  {editing.resID || editing.id} · {(editing.hireDate || '').slice(0, 10)}
                </p>
              </div>
            </div>
            <form onSubmit={(e) => handleSubmit(e, true)} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Employee</label>
                  <select
                    value={formData.employeeID}
                    onChange={(e) => handleChange('employeeID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-white"
                  >
                    <option value="">Select employee</option>
                    {staff.map((s) => (
                      <option key={s.employeeID || s.id} value={String(s.employeeID || s.id)}>
                        {s.firstName} {s.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Hire Date</label>
                  <input
                    type="date"
                    value={formData.hireDate}
                    max={todayStr()}
                    onChange={(e) => handleChange('hireDate', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Salary</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.salary}
                    onChange={(e) => handleChange('salary', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 bg-white"
                  >
                    <option value="">Select status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                    <option value="On Leave">On Leave</option>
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
                  className="flex-1 py-4 bg-purple-600 text-white text-lg rounded-2xl font-medium hover:bg-purple-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Update Recruitment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Recruitment
