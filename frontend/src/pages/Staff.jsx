import { useEffect, useMemo, useState } from 'react'
import staffService from '../services/staffService'
import departmentService from '../services/departmentService'
import postService from '../services/postService'

const emptyForm = {
  firstName: '',
  lastName: '',
  depID: '',
  postID: '',
  gender: '',
  DOB: '',
  email: '',
  phone: '',
  address: '',
}

const Staff = () => {
  const [staff, setStaff] = useState([])
  const [departments, setDepartments] = useState([])
  const [posts, setPosts] = useState([])
  const [filters, setFilters] = useState({
    depID: '',
    postID: '',
    status: '',
    hireFrom: '',
    hireTo: '',
    search: '',
  })
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [formData, setFormData] = useState(emptyForm)
  const [editingStaff, setEditingStaff] = useState(null)
  const [loading, setLoading] = useState(false)

  const fetchAll = async () => {
    try {
      const [sRes, dRes, pRes] = await Promise.all([
        staffService.getAll(),
        departmentService.getAll(),
        postService.getAll(),
      ])
      setStaff(sRes.data.data || sRes.data || [])
      setDepartments(dRes.data.data || dRes.data || [])
      setPosts(pRes.data.data || pRes.data || [])
    } catch (err) {
      console.error('Failed to load staff data', err)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const getDepName = (depId) => {
    const dep = departments.find((d) => String(d.depID || d.id || d.DepID) === String(depId))
    return dep ? dep.depName || dep.DepName || dep.name || '-' : '-'
  }

  const getPostTitle = (postId) => {
    const post = posts.find((p) => String(p.postID || p.PostID || p.id) === String(postId))
    return post ? post.postTitle || post.PostTitle || '-' : '-'
  }

  const normalizeDate = (value) => {
    if (!value) return ''
    const str = String(value)
    if (str.length >= 10) return str.slice(0, 10)
    return ''
  }

  // Create modal
  const openCreateModal = () => {
    setFormData(emptyForm)
    setCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setCreateModalOpen(false)
    setFormData(emptyForm)
  }

  // Edit modal
  const openEditModal = (item) => {
    setEditingStaff(item)
    setFormData({
      firstName: item.firstName || '',
      lastName: item.lastName || '',
      depID: item.depID ? String(item.depID) : item.DepID ? String(item.DepID) : '',
      postID: item.postID ? String(item.postID) : item.PostID ? String(item.PostID) : '',
      gender: item.gender || '',
      DOB: normalizeDate(item.DOB || item.dob),
      email: item.email || '',
      phone: item.phone || '',
      address: item.address || '',
    })
    setEditModalOpen(true)
  }

  const closeEditModal = () => {
    setEditModalOpen(false)
    setEditingStaff(null)
    setFormData(emptyForm)
  }

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const buildPayload = () => ({
    firstName: formData.firstName.trim(),
    lastName: formData.lastName.trim(),
    depID: formData.depID ? Number(formData.depID) : null,
    postID: formData.postID ? Number(formData.postID) : null,
    gender: formData.gender || null,
    DOB: formData.DOB || null,
    email: formData.email || null,
    phone: formData.phone || null,
    address: formData.address || null,
  })

  const handleSubmit = async (e, isEdit = false) => {
    e.preventDefault()
    if (!formData.firstName.trim() || !formData.lastName.trim()) return

    setLoading(true)

    try {
      const payload = buildPayload()

      if (isEdit && editingStaff) {
        const id = editingStaff.employeeID || editingStaff.id
        await staffService.update(id, payload)
        closeEditModal()
      } else {
        await staffService.create(payload)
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
    if (!window.confirm('Delete this staff record?')) return
    try {
      await staffService.delete(id)
      await fetchAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  const staffRows = useMemo(() => staff || [], [staff])
  const filteredStaff = useMemo(() => {
    return staffRows.filter((s) => {
      if (filters.depID && String(s.depID || s.DepID) !== String(filters.depID)) return false
      if (filters.postID && String(s.postID || s.PostID) !== String(filters.postID)) return false
      if (filters.status && String(s.recruitStatus || s.status || '') !== filters.status) return false
      if (filters.search) {
        const term = filters.search.toLowerCase()
        const name = `${s.firstName || ''} ${s.lastName || ''}`.toLowerCase()
        if (!name.includes(term)) return false
      }
      if (filters.hireFrom) {
        if (!s.hireDate || s.hireDate < filters.hireFrom) return false
      }
      if (filters.hireTo) {
        if (!s.hireDate || s.hireDate > filters.hireTo) return false
      }
      return true
    })
  }, [staffRows, filters])

  return (
    <div className="p-6">
      <div className="bg-white rounded-3xl shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 items-end">
          <div>
            <label className="block text-sm text-gray-600 mb-2">Department</label>
            <select
              value={filters.depID}
              onChange={(e) => setFilters({ ...filters, depID: e.target.value })}
              className="w-full px-3 py-2 border rounded-xl bg-white text-sm"
            >
              <option value="">All</option>
              {departments.map((d) => (
                <option key={d.id || d.depID || d.DepID} value={String(d.id || d.depID || d.DepID)}>
                  {d.depName || d.DepName || d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">Role</label>
            <select
              value={filters.postID}
              onChange={(e) => setFilters({ ...filters, postID: e.target.value })}
              className="w-full px-3 py-2 border rounded-xl bg-white text-sm"
            >
              <option value="">All</option>
              {posts.map((p) => (
                <option key={p.id || p.postID || p.PostID} value={String(p.id || p.postID || p.PostID)}>
                  {p.postTitle || p.PostTitle}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">Recruitment Status</label>
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
              className="w-full px-3 py-2 border rounded-xl bg-white text-sm"
            >
              <option value="">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">Hire From</label>
            <input
              type="date"
              value={filters.hireFrom}
              onChange={(e) => setFilters({ ...filters, hireFrom: e.target.value })}
              className="w-full px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">Hire To</label>
            <input
              type="date"
              value={filters.hireTo}
              onChange={(e) => setFilters({ ...filters, hireTo: e.target.value })}
              className="w-full px-3 py-2 border rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-2">Search name</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
              className="w-full px-3 py-2 border rounded-xl text-sm"
              placeholder="e.g. Jane"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Staff</h1>
          <p className="text-gray-500 mt-1">Manage employees, roles, and contact details</p>
        </div>
        <button
          onClick={openCreateModal}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-2xl font-medium flex items-center gap-3 text-lg transition"
        >
          + Add Staff
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">ID</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Name</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Department</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Post</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Hire Date</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Status</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Email</th>
              <th className="px-6 py-4 text-left text-gray-500 font-medium">Phone</th>
              <th className="px-6 py-4 text-right text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredStaff.map((s) => {
              const id = s.employeeID || s.id
              return (
                <tr key={id} className="hover:bg-indigo-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-gray-700">{id}</td>
                  <td className="px-6 py-4 font-semibold text-gray-900">
                    {s.firstName} {s.lastName}
                  </td>
                  <td className="px-6 py-4 text-gray-700">{getDepName(s.depID || s.DepID)}</td>
                  <td className="px-6 py-4 text-gray-700">{getPostTitle(s.postID || s.PostID)}</td>
                  <td className="px-6 py-4 text-gray-700">{s.hireDate || '-'}</td>
                  <td className="px-6 py-4 text-gray-700">{s.recruitStatus || '-'}</td>
                  <td className="px-6 py-4 text-gray-700">{s.email || '-'}</td>
                  <td className="px-6 py-4 text-gray-700">{s.phone || '-'}</td>
                  <td className="px-6 py-4 text-right space-x-4">
                    <button
                      onClick={() => openEditModal(s)}
                      className="text-indigo-600 hover:text-indigo-800 font-medium"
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

        {staffRows.length === 0 && (
          <div className="py-12 text-center text-gray-500">No staff found</div>
        )}
      </div>

      {/* CREATE Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-4xl mx-4 overflow-hidden">
            <div className="px-10 py-6 border-b flex items-center justify-between">
              <h2 className="text-3xl font-semibold">Add Staff</h2>
            </div>
            <form onSubmit={(e) => handleSubmit(e, false)} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select
                    value={formData.depID}
                    onChange={(e) => handleChange('depID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d.id || d.depID || d.DepID} value={String(d.id || d.depID || d.DepID)}>
                        {d.depName || d.DepName || d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Post</label>
                  <select
                    value={formData.postID}
                    onChange={(e) => handleChange('postID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Select post</option>
                    {posts.map((p) => (
                      <option key={p.id || p.PostID || p.postID} value={String(p.id || p.PostID || p.postID)}>
                        {p.postTitle || p.PostTitle}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={formData.DOB}
                    onChange={(e) => handleChange('DOB', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    rows={3}
                  />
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
                  className="flex-1 py-4 bg-indigo-600 text-white text-lg rounded-2xl font-medium hover:bg-indigo-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Create Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT Modal */}
      {editModalOpen && editingStaff && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-4xl mx-4 overflow-hidden">
            <div className="px-10 py-6 border-b flex items-center justify-between">
              <div>
                <h2 className="text-3xl font-semibold">Edit Staff</h2>
                <p className="text-gray-500 mt-1 truncate">
                  {editingStaff.firstName} {editingStaff.lastName}
                </p>
              </div>
            </div>
            <form onSubmit={(e) => handleSubmit(e, true)} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => handleChange('firstName', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => handleChange('lastName', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
                  <select
                    value={formData.depID}
                    onChange={(e) => handleChange('depID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d.id || d.depID || d.DepID} value={String(d.id || d.depID || d.DepID)}>
                        {d.depName || d.DepName || d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Post</label>
                  <select
                    value={formData.postID}
                    onChange={(e) => handleChange('postID', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Select post</option>
                    {posts.map((p) => (
                      <option key={p.id || p.PostID || p.postID} value={String(p.id || p.PostID || p.postID)}>
                        {p.postTitle || p.PostTitle}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 bg-white"
                  >
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Date of Birth</label>
                  <input
                    type="date"
                    value={formData.DOB}
                    onChange={(e) => handleChange('DOB', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => handleChange('phone', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="w-full px-4 py-3 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                    rows={3}
                  />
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
                  className="flex-1 py-4 bg-indigo-600 text-white text-lg rounded-2xl font-medium hover:bg-indigo-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Update Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Staff
