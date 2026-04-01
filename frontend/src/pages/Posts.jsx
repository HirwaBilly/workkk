import { useState, useEffect } from 'react'
import postService from '../services/postService'
import departmentService from '../services/departmentService'

const Posts = () => {
  const [posts, setPosts] = useState([])
  const [departments, setDepartments] = useState([])
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [formData, setFormData] = useState({ postTitle: '', depID: '' })
  const [editingPost, setEditingPost] = useState(null) // null | post object
  const [loading, setLoading] = useState(false)

  const fetchAll = async () => {
    try {
      const [pRes, dRes] = await Promise.all([
        postService.getAll(),
        departmentService.getAll()
      ])
      setPosts(pRes.data.data || pRes.data || [])
      setDepartments(dRes.data.data || dRes.data || [])
    } catch (err) {
      console.error('Failed to load data:', err)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  const getDepName = (depId) => {
    const target = String(depId)
    const dep = departments.find(
      (d) => String(d.id || d.DepID || d.depID) === target
    )
    return dep ? (dep.depName || dep.DepName || dep.name || '-') : '-'
  }

  // Create modal
  const openCreateModal = () => {
    setFormData({ postTitle: '', depID: '' })
    setCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setCreateModalOpen(false)
    setFormData({ postTitle: '', depID: '' })
  }

  // Edit modal
  const openEditModal = (post) => {
    setEditingPost(post)
    setFormData({
      postTitle: post.postTitle || post.PostTitle || '',
      depID: String(post.depID || post.DepartmentID || '')
    })
    setEditModalOpen(true)
  }

  const closeEditModal = () => {
    setEditModalOpen(false)
    setEditingPost(null)
    setFormData({ postTitle: '', depID: '' })
  }

  const handleSubmit = async (e, isEdit = false) => {
    e.preventDefault()
    if (!formData.postTitle.trim() || !formData.depID) return

    setLoading(true)

    const payload = {
      postTitle: formData.postTitle.trim(),
      depID: Number(formData.depID)
    }

    try {
      if (isEdit && editingPost) {
        const id = editingPost.id || editingPost.PostID || editingPost.postID
        await postService.update(id, payload)
        closeEditModal()
      } else {
        await postService.create(payload)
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
    if (!window.confirm('Delete this job post?')) return

    try {
      await postService.delete(id)
      await fetchAll()
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed')
    }
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Job Posts</h1>
        <button
          onClick={openCreateModal}
          className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-4 rounded-2xl font-medium flex items-center gap-3 text-lg transition"
        >
          + New Job Post
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-8 py-5 text-left text-gray-500 font-medium">PostID</th>
              <th className="px-8 py-5 text-left text-gray-500 font-medium">Title</th>
              <th className="px-8 py-5 text-left text-gray-500 font-medium">Department</th>
              <th className="px-8 py-5 text-right text-gray-500 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {posts.map((p) => {
              const id = p.id || p.PostID || p.postID
              return (
                <tr key={id} className="hover:bg-violet-50 transition-colors">
                  <td className="px-8 py-6 font-mono text-gray-700">{id}</td>
                  <td className="px-8 py-6 font-medium text-gray-900">{p.postTitle || p.PostTitle || '-'}</td>
                  <td className="px-8 py-6 text-gray-700">{getDepName(p.depID || p.DepartmentID || p.depId)}</td>
                  <td className="px-8 py-6 text-right space-x-6">
                    <button
                      onClick={() => openEditModal(p)}
                      className="text-violet-600 hover:text-violet-800 font-medium"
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

        {posts.length === 0 && (
          <div className="py-12 text-center text-gray-500">
            No job posts found
          </div>
        )}
      </div>

      {/* ─── CREATE Modal ─── */}
      {createModalOpen && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-lg mx-4 overflow-hidden">
            <div className="px-10 py-8 border-b">
              <h2 className="text-3xl font-semibold">Create New Job Post</h2>
            </div>
            <form onSubmit={(e) => handleSubmit(e, false)} className="p-10">
              <div className="space-y-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Job Title</label>
                  <input
                    type="text"
                    value={formData.postTitle}
                    onChange={(e) => setFormData({ ...formData, postTitle: e.target.value })}
                    placeholder="e.g. Senior React Developer"
                    className="w-full px-6 py-5 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    required
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Department</label>
                  <select
                    value={formData.depID}
                    onChange={(e) => setFormData({ ...formData, depID: e.target.value })}
                    className="w-full px-6 py-5 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 bg-white"
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d.id || d.DepID} value={String(d.id || d.DepID || d.depID)}>
                        {d.depName || d.DepName || d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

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
                  className="flex-1 py-5 bg-violet-600 text-white text-lg rounded-2xl font-medium hover:bg-violet-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Creating...' : 'Create Job Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─── EDIT Modal ─── */}
      {editModalOpen && editingPost && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl w-full max-w-lg mx-4 overflow-hidden">
            <div className="px-10 py-8 border-b">
              <h2 className="text-3xl font-semibold">Edit Job Post</h2>
              <p className="text-gray-500 mt-1 truncate">
                {editingPost.postTitle || editingPost.PostTitle || 'Job Post'}
              </p>
            </div>
            <form onSubmit={(e) => handleSubmit(e, true)} className="p-10">
              <div className="space-y-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Job Title</label>
                  <input
                    type="text"
                    value={formData.postTitle}
                    onChange={(e) => setFormData({ ...formData, postTitle: e.target.value })}
                    placeholder="e.g. Senior React Developer"
                    className="w-full px-6 py-5 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500"
                    required
                    autoFocus
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">Department</label>
                  <select
                    value={formData.depID}
                    onChange={(e) => setFormData({ ...formData, depID: e.target.value })}
                    className="w-full px-6 py-5 text-lg border border-gray-300 rounded-2xl focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 bg-white"
                    required
                  >
                    <option value="">Select department</option>
                    {departments.map((d) => (
                      <option key={d.id || d.DepID} value={String(d.id || d.DepID || d.depID)}>
                        {d.depName || d.DepName || d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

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
                  className="flex-1 py-5 bg-violet-600 text-white text-lg rounded-2xl font-medium hover:bg-violet-700 disabled:opacity-60 transition"
                >
                  {loading ? 'Saving...' : 'Update Job Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Posts
