Page({
  data: {
    todo: null,
    loading: true,
    showEditModal: false,
    editData: {
      title: '',
      description: '',
      category: '作业',
      priority: 'medium'
    },
    categories: ['作业', '考试', '社团', '其他']
  },

  onLoad(options) {
    this.todoId = options.id
    this.loadTodoDetail()
  },

  async loadTodoDetail() {
    this.setData({ loading: true })
    try {
      const res = await wx.cloud.callFunction({
        name: 'todoFunctions',
        data: {
          action: 'getTodoDetail',
          todoId: this.todoId
        }
      })
      if (res.result.success && res.result.data) {
        this.setData({ 
          todo: res.result.data,
          editData: {
            title: res.result.data.title,
            description: res.result.data.description,
            category: res.result.data.category,
            priority: res.result.data.priority
          }
        })
      } else {
        wx.showToast({ title: '待办不存在', icon: 'none' })
        setTimeout(() => {
          wx.navigateBack()
        }, 1500)
      }
    } catch (e) {
      console.error(e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  async toggleComplete() {
    const { todo } = this.data
    const newStatus = todo.status === 'pending' ? 'completed' : 'pending'
    
    wx.showLoading({ title: '操作中...' })
    try {
      await wx.cloud.callFunction({
        name: 'todoFunctions',
        data: {
          action: 'toggleStatus',
          todoId: this.todoId,
          status: newStatus
        }
      })
      this.setData({
        todo: { ...todo, status: newStatus }
      })
      wx.showToast({ title: newStatus === 'completed' ? '已完成' : '已取消' })
    } catch (e) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  goToEdit() {
    this.setData({ showEditModal: true })
  },

  closeEditModal() {
    this.setData({ showEditModal: false })
  },

  stopPropagation() {},

  onEditTitleInput(e) {
    this.setData({ 'editData.title': e.detail.value })
  },

  onEditDescriptionInput(e) {
    this.setData({ 'editData.description': e.detail.value })
  },

  selectEditCategory(e) {
    this.setData({ 'editData.category': e.currentTarget.dataset.category })
  },

  selectEditPriority(e) {
    this.setData({ 'editData.priority': e.currentTarget.dataset.priority })
  },

  async submitEdit() {
    const { editData } = this.data
    
    if (!editData.title.trim()) {
      return wx.showToast({ title: '请输入标题', icon: 'none' })
    }

    wx.showLoading({ title: '保存中...' })
    try {
      await wx.cloud.callFunction({
        name: 'todoFunctions',
        data: {
          action: 'updateTodo',
          todoId: this.todoId,
          ...editData
        }
      })
      await this.loadTodoDetail()
      this.setData({ showEditModal: false })
      wx.showToast({ title: '保存成功' })
    } catch (e) {
      console.error(e)
      wx.showToast({ title: '保存失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  },

  confirmDelete() {
    wx.showModal({
      title: '确认删除',
      content: '删除后无法恢复，确定要删除吗？',
      success: async (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' })
          try {
            await wx.cloud.callFunction({
              name: 'todoFunctions',
              data: {
                action: 'deleteTodo',
                todoId: this.todoId
              }
            })
            wx.showToast({ title: '删除成功' })
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          } catch (e) {
            wx.showToast({ title: '删除失败', icon: 'none' })
          } finally {
            wx.hideLoading()
          }
        }
      }
    })
  },

  getCategoryIcon(category) {
    const icons = {
      '作业': '📚',
      '考试': '📝',
      '社团': '🎭',
      '其他': '📌'
    }
    return icons[category] || '📌'
  },

  getPriorityText(priority) {
    const texts = {
      'high': '高',
      'medium': '中',
      'low': '低'
    }
    return texts[priority] || '中'
  },

  formatDateTime(dateStr) {
    if (!dateStr) return '-'
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  }
})