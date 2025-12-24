# 📝 个人简历生成器 - 用户指南

## 🚀 项目简介

这是一个基于 Vue3 + Vite 开发的个人简历生成器，支持 Markdown 编写、实时预览和 PDF 导出。项目支持动态模板加载，您可以轻松扩展新的简历模板。

## 📁 项目结构

```
src/
├── templates/           # 简历模板文件夹
│   ├── index.js        # 模板索引和工具函数
│   ├── frontend.js     # 前端开发工程师
│   ├── backend.js      # 后端开发工程师
│   ├── mobile.js       # 移动端开发工程师
│   ├── crawling.js     # 爬虫逆向工程师
│   ├── ai.js           # AI算法工程师
│   ├── product.js      # 产品经理
│   ├── design.js       # UI/UX设计师
│   ├── test.js         # 测试工程师
│   ├── data.js         # 数据分析师
│   ├── operations.js   # 运营专员
│   └── marketing.js    # 市场营销
├── App.vue             # 主应用组件
├── main.js             # 入口文件
└── index.html          # HTML模板
```

## 🎯 现有模板

项目已包含 **11个行业模板**：

### 技术类
- 🎨 **前端开发工程师** - Vue/React框架，工程化建设
- ⚙️ **后端开发工程师** - Go/Java架构，微服务设计
- 📱 **移动端开发工程师** - iOS/Android，跨平台方案
- 🕷️ **爬虫逆向工程师** - 爬虫技术，反爬策略（含法律声明）
- 🤖 **AI算法工程师** - 深度学习，CV/NLP算法

### 产品设计类
- 📊 **产品经理** - 用户研究，产品规划
- 🎨 **UI/UX设计师** - 界面设计，用户体验

### 数据运营类
- 📈 **数据分析师** - 数据挖掘，商业智能
- 🎯 **运营专员** - 用户增长，活动运营

### 市场营销类
- 📢 **市场营销** - 品牌建设，数字营销

## 🔧 使用方法

### 1. 启动项目

```bash
npm install
npm run dev
```

访问：http://localhost:3001

### 2. 使用现有模板

1. 点击 **"📄 加载示例简历"** 按钮
2. 在弹窗中选择需要的行业模板
3. 模板会自动加载到编辑器中
4. 根据个人情况修改内容
5. 点击 **"📥 导出PDF"** 下载简历

### 3. 上传自定义简历

1. 准备 `.md` 或 `.txt` 格式的简历文件
2. 点击 **"📁 上传MD文件"** 按钮
3. 选择文件后自动加载
4. 可在线编辑后导出PDF

## ➕ 添加新模板（重要！）

### 方式一：快速添加（推荐）

在 `src/templates/` 文件夹中创建新文件：

```javascript
// src/templates/新模板.js
export const 新模板Template = {
  name: '模板名称',
  content: `# 你的简历内容
## 技能栈
- 技能1
- 技能2
## 工作经历
...`
}
```

### 方式二：完全自动化（高级）

如果按照方式一创建文件后，**无需修改任何其他代码**，系统会自动：

1. 通过 `index.js` 中的导入语句加载新模板
2. 在 `industryTemplates` 对象中自动可用
3. 在UI中自动显示（需要刷新页面）

### 方式三：手动注册

如果不想使用import，可以修改 `src/templates/index.js`：

```javascript
// 1. 添加导入
import { 新模板Template } from './新模板.js'

// 2. 添加到industryTemplates对象
export const industryTemplates = {
  // ...现有模板
  'new_template': 新模板Template
}

// 3. 添加图标映射
export const getTemplateIcon = (key) => {
  const icons = {
    // ...现有图标
    'new_template': '🎯'  // 添加新图标
  }
  return icons[key] || '📄'
}

// 4. 添加描述映射
export const getTemplateDesc = (key) => {
  const desc = {
    // ...现有描述
    'new_template': '新模板描述文本'
  }
  return desc[key] || '专业简历模板'
}
```

## 📝 模板格式要求

每个模板文件必须包含：

```javascript
export const 模板名称 = {
  name: '显示名称',  // 如：前端开发工程师
  content: `# Markdown格式的完整简历内容
## 章节标题
- 列表内容
**粗体文本**
...`
}
```

## 🎨 Markdown 语法支持

支持标准Markdown语法：

```markdown
# 一级标题（姓名）
## 二级标题（模块）

**粗体**、*斜体*、`代码`

- 无序列表
1. 有序列表

[链接文本](链接地址)

> 引用文本
```

## 🔍 常见问题

### Q: 模板添加后不显示？
A: 请检查：
1. 文件是否正确导出
2. `index.js` 中是否正确导入
3. 浏览器是否刷新（开发环境HMR可能需要手动刷新）

### Q: PDF生成失败？
A: 请确保：
1. 预览区域有内容
2. 浏览器未阻止弹出窗口
3. 内容长度足够

### Q: 如何修改PDF样式？
A: 在 `exportToPDF` 函数中修改：
- `margin`: 边距
- `fontSize`: 字体大小
- `lineHeight`: 行高

## 📋 简历编写建议

1. **内容真实**: 确保所有信息准确无误
2. **突出重点**: 技能和项目经验放在显眼位置
3. **量化成果**: 使用数据说明成就（如：提升50%效率）
4. **格式统一**: 保持一致的格式和风格
5. **简洁明了**: 避免过长，突出重点

## 🛠️ 技术栈

- **Vue 3.3** - 渐进式框架
- **Vite 4.0** - 构建工具
- **markdown-it** - Markdown解析
- **html2pdf.js** - PDF生成

## 📄 许可证

MIT License

---

**最后更新**: 2024年12月  
**版本**: 1.0.0
