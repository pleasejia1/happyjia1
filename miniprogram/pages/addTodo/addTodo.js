Page({
  data: {
    title: '',
    description: '',
    category: '作业',
    priority: 'medium',
    deadlineDate: '',
    deadlineTime: '23:59',
    reminder: false,
    reminderDate: '',
    reminderTime: '09:00',
    categories: ['作业', '考试', '社团', '其他']
  },

  onLoad() {
    const now = new Date()
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    this.setData({ 
      deadlineDate: dateStr,
      reminderDate: dateStr
    })
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value })
  },

  onDescriptionInput(e) {
    this.setData({ description: e.detail.value })
  },

  selectCategory(e) {
    this.setData({ category: e.currentTarget.dataset.category })
  },

  selectPriority(e) {
    this.setData({ priority: e.currentTarget.dataset.priority })
  },

  bindDeadlineDateChange(e) {
    this.setData({ deadlineDate: e.detail.value })
  },

  bindDeadlineTimeChange(e) {
    this.setData({ deadlineTime: e.detail.value })
  },

  bindReminderChange(e) {
    this.setData({ reminder: e.detail.value })
  },

  bindReminderDateChange(e) {
    this.setData({ reminderDate: e.detail.value })
  },

  bindReminderTimeChange(e) {
    this.setData({ reminderTime: e.detail.value })
  },

  async submitTodo() {
    const { title, description, category, priority, deadlineDate, deadlineTime, reminder, reminderDate, reminderTime } = this.data

    if (!title.trim()) {
      return wx.showToast({ title: '请输入标题', icon: 'none' })
    }
    if (!deadlineDate) {
      return wx.showToast({ title: '请选择截止日期', icon: 'none' })
    }

    const deadline = new Date(`${deadlineDate}T${deadlineTime}:00.000Z`).toISOString()
    let reminderTimeISO = null
    if (reminder && reminderDate && reminderTime) {
      reminderTimeISO = new Date(`${reminderDate}T${reminderTime}:00.000Z`).toISOString()
    }

    wx.showLoading({ title: '保存中...' })
    try {
      await wx.cloud.callFunction({
        name: 'todoFunctions',
        data: {
          action: 'addTodo',
          title,
          description,
          category,
          priority,
          deadline,
          reminder,
          reminderTime: reminderTimeISO
        }
      })
      wx.showToast({ title: '添加成功' })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (e) {
      console.error(e)
      wx.showToast({ title: '添加失败', icon: 'none' })
    } finally {
      wx.hideLoading()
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
  }
})