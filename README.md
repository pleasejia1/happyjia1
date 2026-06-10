# 校园待办清单

一款面向校园学生的轻量级待办事项管理微信小程序，帮助学生高效管理学习任务、作业提交、考试安排等日常事务。

## 功能特性

- ✅ **待办管理**: 添加、编辑、删除待办事项
- ✅ **分类管理**: 支持作业、考试、社团、其他四类
- ✅ **优先级设置**: 高、中、低三级优先级
- ✅ **截止时间**: 设置截止日期和时间提醒
- ✅ **状态筛选**: 全部、待完成、已完成
- ✅ **数据持久化**: 使用云数据库存储，换设备登录数据不丢失

## 技术栈

- **框架**: 微信小程序原生框架
- **云服务**: 微信云开发（CloudBase）
- **数据库**: 云数据库（NoSQL）
- **云函数**: Node.js 云函数

## 项目结构

```
├── cloudfunctions/          # 云函数目录
│   ├── quickstartFunctions/ # 示例云函数
│   └── todoFunctions/       # 待办清单云函数
├── miniprogram/             # 小程序代码
│   ├── pages/               # 页面目录
│   │   ├── todoList/        # 待办列表页（首页）
│   │   ├── addTodo/         # 新增待办页
│   │   └── todoDetail/      # 待办详情页
│   ├── app.js               # 应用入口
│   └── app.json             # 页面配置
└── task_plan.md             # 设计方案文档
```

## 核心机制

**输入 → 处理 → 输出**

1. 用户在表单中输入待办信息
2. 云函数处理数据并存储到云数据库
3. 页面实时更新显示

## 数据库设计

### 集合: `todos`

| 字段 | 类型 | 说明 |
|------|------|------|
| title | string | 待办标题 |
| description | string | 详细描述 |
| category | string | 分类（作业/考试/社团/其他） |
| priority | string | 优先级（high/medium/low） |
| status | string | 状态（pending/completed） |
| deadline | string | 截止时间 |
| reminder | boolean | 是否开启提醒 |

## 云环境配置

云环境ID: `cloud1-d3gfffgvt32de1065`

## 开发指南

### 1. 配置数据库

1. 打开微信开发者工具
2. 点击"云开发"按钮进入控制台
3. 创建集合 `todos`
4. 设置权限为"仅创建者可读写"
5. 创建索引：`_openid`, `deadline`, `status`, `category`

### 2. 部署云函数

1. 右键 `cloudfunctions/todoFunctions/`
2. 选择"上传并部署：云端安装依赖"

### 3. 预览测试

点击"预览"按钮，扫码打开小程序测试

## 页面说明

| 页面 | 路径 | 功能 |
|------|------|------|
| 待办列表 | `/pages/todoList/todoList` | 展示待办列表，支持筛选和快速标记完成 |
| 新增待办 | `/pages/addTodo/addTodo` | 添加新待办事项 |
| 待办详情 | `/pages/todoDetail/todoDetail` | 查看、编辑、删除待办 |

## 许可证

MIT License