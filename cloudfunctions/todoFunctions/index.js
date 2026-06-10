const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const openid = wxContext.OPENID

  switch (event.action) {
    case 'addTodo':
      return await addTodo(event, openid)
    case 'getTodoList':
      return await getTodoList(event, openid)
    case 'getTodoDetail':
      return await getTodoDetail(event, openid)
    case 'updateTodo':
      return await updateTodo(event, openid)
    case 'deleteTodo':
      return await deleteTodo(event, openid)
    case 'toggleStatus':
      return await toggleStatus(event, openid)
    default:
      return { success: false, errMsg: '未知操作' }
  }
}

async function addTodo(event, openid) {
  try {
    const { title, description, category, priority, deadline, reminder, reminderTime } = event
    const result = await db.collection('todos').add({
      data: {
        _openid: openid,
        title,
        description: description || '',
        category,
        priority,
        status: 'pending',
        deadline,
        reminder: reminder || false,
        reminderTime: reminderTime || null,
        createdAt: db.serverDate(),
        updatedAt: db.serverDate()
      }
    })
    return { success: true, data: result }
  } catch (e) {
    return { success: false, errMsg: e.message }
  }
}

async function getTodoList(event, openid) {
  try {
    const { status, category, orderBy = 'deadline' } = event
    let query = db.collection('todos').where({ _openid: openid })

    if (status) {
      query = query.where({ status })
    }
    if (category) {
      query = query.where({ category })
    }

    const result = await query.orderBy(orderBy, 'asc').get()
    return { success: true, data: result.data }
  } catch (e) {
    return { success: false, errMsg: e.message }
  }
}

async function getTodoDetail(event, openid) {
  try {
    const { todoId } = event
    const result = await db.collection('todos').where({
      _openid: openid,
      _id: todoId
    }).get()
    return { success: true, data: result.data[0] || null }
  } catch (e) {
    return { success: false, errMsg: e.message }
  }
}

async function updateTodo(event, openid) {
  try {
    const { todoId, title, description, category, priority, deadline, reminder, reminderTime } = event
    const updateData = {
      updatedAt: db.serverDate()
    }
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (category !== undefined) updateData.category = category
    if (priority !== undefined) updateData.priority = priority
    if (deadline !== undefined) updateData.deadline = deadline
    if (reminder !== undefined) updateData.reminder = reminder
    if (reminderTime !== undefined) updateData.reminderTime = reminderTime

    const result = await db.collection('todos').where({
      _openid: openid,
      _id: todoId
    }).update({ data: updateData })
    return { success: true, data: result }
  } catch (e) {
    return { success: false, errMsg: e.message }
  }
}

async function deleteTodo(event, openid) {
  try {
    const { todoId } = event
    const result = await db.collection('todos').where({
      _openid: openid,
      _id: todoId
    }).remove()
    return { success: true, data: result }
  } catch (e) {
    return { success: false, errMsg: e.message }
  }
}

async function toggleStatus(event, openid) {
  try {
    const { todoId, status } = event
    const result = await db.collection('todos').where({
      _openid: openid,
      _id: todoId
    }).update({
      data: {
        status,
        updatedAt: db.serverDate()
      }
    })
    return { success: true, data: result }
  } catch (e) {
    return { success: false, errMsg: e.message }
  }
}