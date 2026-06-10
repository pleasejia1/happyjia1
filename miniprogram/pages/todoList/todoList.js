Page({
  data: {
    todos: [],
    currentStatus: 'all',
    currentCategory: '',
    loading: true,
    pendingCount: 0,
    completedCount: 0
  },

  onLoad() {
    this.loadTodos()
  },

  onShow() {
    this.loadTodos()
  },

  async loadTodos() {
    this.setData({ loading: true })
    try {
      const res = await wx.cloud.callFunction({
        name: 'todoFunctions',
        data: {
          action: 'getTodoList',
          status: this.data.currentStatus === 'all' ? '' : this.data.currentStatus,
          category: this.data.currentCategory
        }
      })
      if (res.result.success) {
        const todos = res.result.data
        const pendingCount = todos.filter(t => t.status === 'pending').length
        const completedCount = todos.filter(t => t.status === 'completed').length
        this.setData({ 
          todos,
          pendingCount,
          completedCount
        })
      }
    } catch (e) {
      console.error(e)
      wx.showToast({ title: '加载失败', icon: 'none' })
    } finally {
      this.setData({ loading: false })
    }
  },

  filterByStatus(e) {
    const status = e.currentTarget.dataset.status
    this.setData({ currentStatus: status })
    this.loadTodos()
  },

  filterByCategory(e) {
    const category = e.currentTarget.dataset.category
    this.setData({ currentCategory: category })
    this.loadTodos()
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/todoDetail/todoDetail?id=${id}`
    })
  },

  goToAdd() {
    wx.navigateTo({
      url: '/pages/addTodo/addTodo'
    })
  },

  async toggleComplete(e) {
    const { id, status } = e.currentTarget.dataset
    try {
      await wx.cloud.callFunction({
        name: 'todoFunctions',
        data: {
          action: 'toggleStatus',
          todoId: id,
          status: status === 'pending' ? 'completed' : 'pending'
        }
      })
      this.loadTodos()
    } catch (e) {
      wx.showToast({ title: '操作失败', icon: 'none' })
    }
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

  formatDeadline(deadline) {
    if (!deadline) return ''
    const date = new Date(deadline)
    const now = new Date()
    const diff = date.getTime() - now.getTime()
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
    
    if (days < 0) {
      return `已过期 ${Math.abs(days)} 天`
    } else if (days === 0) {
      return '今天截止'
    } else if (days === 1) {
      return '明天截止'
    } else if (days < 7) {
      return `${days} 天后截止`
    } else {
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${month}月${day}日截止`
    }
  }
})