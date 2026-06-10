# 校园待办清单 - 设计方案

> **云环境ID**: `cloud1-d3gfffgvt32de1065`
> **项目类型**: 微信小程序云开发
> **创建日期**: 2026-06-10

---

## 一、项目概述

### 1.1 项目名称
**校园待办清单** (Campus Todo)

### 1.2 项目定位
一个面向校园学生的轻量级待办事项管理工具，帮助学生高效管理学习任务、作业提交、考试安排等日常事务。

### 1.3 核心价值
- **解决痛点**: 学生容易忘记作业提交时间、考试安排、社团活动等
- **数据持久化**: 使用云数据库存储，换设备登录数据不丢失
- **简单易用**: 极简设计，快速上手

---

## 二、功能设计

### 2.1 核心功能模块

```
┌─────────────────────────────────────────────────────────┐
│                    校园待办清单                          │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │   待办列表   │  │   新增待办   │  │   待办详情   │      │
│  │   (首页)    │  │   (添加页)   │  │   (详情页)   │      │
│  └─────────────┘  └─────────────┘  └─────────────┘      │
│         │                │                │               │
│         ▼                ▼                ▼               │
│  ┌─────────────────────────────────────────────────┐    │
│  │              云数据库 (todos 集合)               │    │
│  └─────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
```

### 2.2 功能流程

```
输入 → 处理 → 输出
────────────────────────────────────
用户输入待办信息 → 云函数处理数据 → 存储到云数据库
                    ↓
              返回操作结果 → 更新页面显示
```

### 2.3 页面结构（至少2个功能页面）

| 页面 | 路径 | 功能说明 |
|------|------|----------|
| 待办列表页 | `pages/todoList/todoList` | 展示所有待办事项，支持筛选、标记完成 |
| 新增待办页 | `pages/addTodo/addTodo` | 添加新待办，设置标题、分类、截止时间 |
| 待办详情页 | `pages/todoDetail/todoDetail` | 查看/编辑待办详情，删除待办 |

---

## 三、数据库设计

### 3.1 数据库集合配置

#### 集合名称: `todos`

**权限设置**: 仅创建者可读写
```
权限模型: read: true, write: true (用户只能操作自己的数据)
```

**索引配置**:

| 索引名称 | 字段 | 类型 | 说明 |
|----------|------|------|------|
| openid_index | `_openid` | 升序 | 按用户查询，必须索引 |
| deadline_index | `deadline` | 升序 | 按截止时间排序 |
| status_index | `status` | 升序 | 按完成状态筛选 |
| category_index | `category` | 升序 | 按分类筛选 |

### 3.2 数据结构设计

```json
{
  "_id": "自动生成的唯一ID",
  "_openid": "用户唯一标识（系统自动添加）",
  "title": "完成数学作业",
  "description": "第三章习题1-10",
  "category": "作业",
  "priority": "high",
  "status": "pending",
  "deadline": "2026-06-15T23:59:59.000Z",
  "reminder": true,
  "reminderTime": "2026-06-14T09:00:00.000Z",
  "createdAt": "2026-06-10T10:00:00.000Z",
  "updatedAt": "2026-06-10T10:00:00.000Z"
}
```

**字段说明**:

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| _id | string | 自动 | 文档唯一标识 |
| _openid | string | 自动 | 用户微信openid |
| title | string | 是 | 待办标题，最长50字符 |
| description | string | 否 | 详细描述，最长500字符 |
| category | string | 是 | 分类：作业/考试/社团/其他 |
| priority | string | 是 | 优先级：high/medium/low |
| status | string | 是 | 状态：pending/completed |
| deadline | string | 是 | 截止时间，ISO格式 |
| reminder | boolean | 否 | 是否开启提醒 |
| reminderTime | string | 否 | 提醒时间 |
| createdAt | string | 自动 | 创建时间 |
| updatedAt | string | 自动 | 更新时间 |

---

## 四、云函数设计

### 4.1 云函数结构

```
cloudfunctions/
├── todoFunctions/          # 待办相关云函数
│   ├── index.js           # 主函数入口
│   ├── package.json       # 依赖配置
│   └── config.json        # 云函数配置
```

### 4.2 云函数功能列表

| 函数名 | 功能 | 参数 |
|--------|------|------|
| addTodo | 新增待办 | { title, description, category, priority, deadline, reminder, reminderTime } |
| getTodoList | 获取待办列表 | { status, category, orderBy } |
| getTodoDetail | 获取待办详情 | { todoId } |
| updateTodo | 更新待办 | { todoId, ...更新字段 } |
| deleteTodo | 删除待办 | { todoId } |
| toggleStatus | 切换完成状态 | { todoId, status } |

### 4.3 云函数代码示例

**index.js** (核心结构):

```javascript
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

// 新增待办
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

// 获取待办列表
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

// 其他函数实现...
```

---

## 五、页面详细设计

### 5.1 待办列表页 (pages/todoList/todoList)

**功能**:
- 展示所有待办事项列表
- 支持按状态筛选（全部/待完成/已完成）
- 支持按分类筛选（作业/考试/社团/其他）
- 点击跳转详情页
- 快速标记完成/取消完成
- 跳转新增页面

**页面结构**:
```
┌─────────────────────────────┐
│  📋 我的待办清单              │
├─────────────────────────────┤
│ [全部] [待完成] [已完成]      │ ← 状态筛选
├─────────────────────────────┤
│ [作业] [考试] [社团] [其他]   │ ← 分类筛选
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ ⭕ 完成数学作业           │ │
│ │    作业 | 高优先级        │ │
│ │    截止: 2026-06-15      │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ✅ 提交英语报告           │ │
│ │    作业 | 中优先级        │ │
│ │    已完成                │ │
│ └─────────────────────────┘ │
├─────────────────────────────┤
│         [+] 新增待办         │ ← 底部按钮
└─────────────────────────────┘
```

### 5.2 新增待办页 (pages/addTodo/addTodo)

**功能**:
- 输入待办标题
- 输入详细描述
- 选择分类
- 选择优先级
- 设置截止时间
- 设置提醒（可选）
- 保存到云数据库

**页面结构**:
```
┌─────────────────────────────┐
│  ← 新增待办                  │
├─────────────────────────────┤
│ 标题 *                       │
│ ┌─────────────────────────┐ │
│ │ 请输入待办标题           │ │
│ └─────────────────────────┘ │
│                             │
│ 详细描述                     │
│ ┌─────────────────────────┐ │
│ │ 请输入详细描述（可选）    │ │
│ └─────────────────────────┘ │
│                             │
│ 分类 *                       │
│ [作业] [考试] [社团] [其他]  │
│                             │
│ 优先级 *                     │
│ [高] [中] [低]               │
│                             │
│ 截止时间 *                   │
│ ┌─────────────────────────┐ │
│ │ 2026-06-15 23:59        │ │
│ └─────────────────────────┘ │
│                             │
│ 开启提醒                     │
│ [开关]                       │
│                             │
├─────────────────────────────┤
│       [保存待办]             │
└─────────────────────────────┘
```

### 5.3 待办详情页 (pages/todoDetail/todoDetail)

**功能**:
- 显示待办完整信息
- 编辑待办内容
- 标记完成/取消完成
- 删除待办
- 返回列表页

**页面结构**:
```
┌─────────────────────────────┐
│  ← 待办详情                  │
├─────────────────────────────┤
│ 完成数学作业                 │
│ ─────────────────────────── │
│ 分类: 作业                   │
│ 优先级: 高                   │
│ 状态: 待完成                  │
│ 截止时间: 2026-06-15 23:59   │
│ 提醒: 已开启                 │
│ ─────────────────────────── │
│ 详细描述:                    │
│ 第三章习题1-10，需要手写      │
│ ─────────────────────────── │
│ 创建时间: 2026-06-10 10:00   │
│ 更新时间: 2026-06-10 10:00   │
├─────────────────────────────┤
│ [标记完成] [编辑] [删除]      │
└─────────────────────────────┘
```

---

## 六、项目文件结构

```
miniprogram/
├── app.js                    # 应用入口（配置云环境ID）
├── app.json                  # 应用配置
├── app.wxss                  # 全局样式
├── pages/
│   ├── index/                # 原有首页（可保留或删除）
│   ├── todoList/             # 待办列表页
│   │   ├── todoList.js
│   │   ├── todoList.json
│   │   ├── todoList.wxml
│   │   └── todoList.wxss
│   ├── addTodo/              # 新增待办页
│   │   ├── addTodo.js
│   │   ├── addTodo.json
│   │   ├── addTodo.wxml
│   │   └── addTodo.wxss
│   └── todoDetail/           # 待办详情页
│       ├── todoDetail.js
│       ├── todoDetail.json
│       ├── todoDetail.wxml
│       └── todoDetail.wxss
├── components/              # 公共组件
│   └── todoItem/             # 待办项组件（可选）
├── utils/                   # 工具函数
│   └── util.js               # 时间格式化等工具
└── images/                  # 图片资源

cloudfunctions/
├── quickstartFunctions/      # 原有云函数（可保留）
└── todoFunctions/            # 待办云函数
    ├── index.js
    ├── package.json
    └── config.json
```

---

## 七、实施步骤指南

### 7.1 数据库配置步骤

1. **打开微信开发者工具**
2. **点击"云开发"按钮**
3. **进入数据库管理**
4. **创建集合 `todos`**
5. **设置权限规则**:
   - 点击集合名称旁边的"权限设置"
   - 选择"仅创建者可读写"
   - 保存设置

6. **创建索引**:
   - 点击"索引管理"
   - 添加以下索引:

```
索引1: openid_index
  - 字段: _openid (升序)
  - 类型: 普通

索引2: deadline_index
  - 字段: deadline (升序)
  - 类型: 普通

索引3: status_index
  - 字段: status (升序)
  - 类型: 普通

索引4: category_index
  - 字段: category (升序)
  - 类型: 普通
```

### 7.2 云函数部署步骤

1. **创建云函数目录**:
   - 在 `cloudfunctions/` 下创建 `todoFunctions` 文件夹
   - 创建 `index.js`, `package.json`, `config.json`

2. **上传云函数**:
   - 右键 `todoFunctions` 文件夹
   - 选择"上传并部署: 云端安装依赖"
   - 等待上传完成

3. **验证云函数**:
   - 在云开发控制台查看云函数列表
   - 确认 `todoFunctions` 已部署成功

### 7.3 小程序配置步骤

1. **修改 app.js**:
```javascript
App({
  onLaunch: function () {
    this.globalData = {
      env: "cloud1-d3gfffgvt32de1065",  // 填入云环境ID
    }
    if (!wx.cloud) {
      console.error("请使用 2.2.3 或以上的基础库以使用云能力")
    } else {
      wx.cloud.init({
        env: this.globalData.env,
        traceUser: true,
      })
    }
  },
})
```

2. **修改 app.json**:
```json
{
  "pages": [
    "pages/todoList/todoList",
    "pages/addTodo/addTodo",
    "pages/todoDetail/todoDetail",
    "pages/index/index"
  ],
  "window": {
    "backgroundColor": "#F6F6F6",
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#4A90E2",
    "navigationBarTitleText": "校园待办清单",
    "navigationBarTextStyle": "white"
  },
  "sitemapLocation": "sitemap.json",
  "style": "v2",
  "lazyCodeLoading": "requiredComponents"
}
```

---

## 八、核心代码示例

### 8.1 待办列表页 (todoList.js)

```javascript
Page({
  data: {
    todos: [],
    currentStatus: 'all',
    currentCategory: '',
    loading: true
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
        this.setData({ todos: res.result.data })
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
  }
})
```

### 8.2 新增待办页 (addTodo.js)

```javascript
Page({
  data: {
    title: '',
    description: '',
    category: '作业',
    priority: 'medium',
    deadline: '',
    reminder: false,
    reminderTime: '',
    categories: ['作业', '考试', '社团', '其他'],
    priorities: ['高', '中', '低'],
    priorityValues: { '高': 'high', '中': 'medium', '低': 'low' }
  },

  bindDeadlineChange(e) {
    this.setData({ deadline: e.detail.value })
  },

  bindReminderChange(e) {
    this.setData({ reminder: e.detail.value })
  },

  selectCategory(e) {
    this.setData({ category: e.currentTarget.dataset.category })
  },

  selectPriority(e) {
    this.setData({ priority: e.currentTarget.dataset.priority })
  },

  async submitTodo() {
    const { title, description, category, priority, deadline, reminder, reminderTime, priorityValues } = this.data

    if (!title.trim()) {
      return wx.showToast({ title: '请输入标题', icon: 'none' })
    }
    if (!deadline) {
      return wx.showToast({ title: '请选择截止时间', icon: 'none' })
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
          priority: priorityValues[priority],
          deadline: new Date(deadline).toISOString(),
          reminder,
          reminderTime: reminder ? new Date(reminderTime).toISOString() : null
        }
      })
      wx.showToast({ title: '添加成功' })
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    } catch (e) {
      wx.showToast({ title: '添加失败', icon: 'none' })
    } finally {
      wx.hideLoading()
    }
  }
})
```

---

## 九、技术要点总结

### 9.1 核心机制实现

| 要求 | 实现方式 |
|------|----------|
| 输入→处理→输出 | 用户输入表单 → 云函数处理 → 数据库存储 → 页面更新显示 |
| 数据持久化 | 云数据库 `todos` 集合，按 `_openid` 隔离用户数据 |
| 2+功能页面 | 待办列表页 + 新增待办页 + 待办详情页 |
| 增删改查 | addTodo / deleteTodo / updateTodo / getTodoList |

### 9.2 关键技术点

1. **云数据库权限**: 使用 `_openid` 自动隔离用户数据
2. **索引优化**: 为常用查询字段创建索引
3. **时间处理**: 使用 `db.serverDate()` 自动记录时间
4. **错误处理**: 所有云函数调用使用 try-catch
5. **用户体验**: 加载状态、错误提示、成功反馈

---

## 十、扩展功能建议（可选）

1. **数据统计**: 待办完成率统计图表
2. **提醒推送**: 使用小程序订阅消息功能
3. **数据导出**: 导出待办为文本或图片
4. **主题切换**: 深色模式支持
5. **数据备份**: 导出数据到云存储

---

**方案保存位置**: `task_plan.md`

**下一步**: 在新会话中执行此方案，创建完整的小程序代码