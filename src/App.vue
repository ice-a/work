<template>
  <div class="resume-container">
    <!-- 头部工具栏 -->
    <header class="header">
      <div class="header-content">
        <h1>📝 个人简历生成器</h1>
        <div class="actions">
          <button class="btn btn-primary" @click="loadSampleResume">
            📄 加载示例简历
          </button>
          <label class="file-input-label">
            <input 
              type="file" 
              accept=".md,.txt" 
              @change="handleFileUpload"
              class="file-input"
            >
            📁 上传MD文件
          </label>
          <button class="btn btn-success" @click="exportToPDF" :disabled="!markdownContent">
            📥 导出PDF
          </button>
        </div>
      </div>
    </header>

    <!-- 主要内容区 -->
    <main class="main-content">
      <!-- 编辑区 -->
      <div class="editor-section" :class="{ 'full-width': !showPreview }">
        <div class="section-header">
          <h3>📝 Markdown 编辑器</h3>
          <button class="btn-toggle" @click="showPreview = !showPreview">
            {{ showPreview ? '隐藏预览' : '全屏编辑' }}
          </button>
        </div>
        <textarea
          v-model="markdownContent"
          placeholder="请在此输入Markdown格式的简历内容，或点击右上角的'加载示例简历'查看效果..."
          class="markdown-editor"
        ></textarea>
        <div class="tips">
          💡 提示：支持标准Markdown语法，包括标题、列表、链接、粗体、斜体等
        </div>
      </div>

      <!-- 预览区 -->
      <div class="preview-section" v-if="showPreview">
        <div class="section-header">
          <h3>👁️ 简历预览</h3>
          <span class="char-count" v-if="markdownContent">
            字符数: {{ markdownContent.length }}
          </span>
        </div>
        <div 
          class="preview-content" 
          ref="resumePreview"
          v-html="renderedContent"
        ></div>
      </div>
    </main>

    <!-- 模板选择器弹窗 -->
    <div v-if="showTemplateSelector" class="modal-overlay" @click="cancelTemplateSelection">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>📄 选择简历模板</h3>
          <button class="close-btn" @click="cancelTemplateSelection">×</button>
        </div>
        <div class="template-grid">
          <div 
            v-for="(template, key) in industryTemplates" 
            :key="key"
            class="template-card"
            @click="selectTemplate(key)"
          >
            <div class="template-icon">{{ getTemplateIcon(key) }}</div>
            <div class="template-name">{{ template.name }}</div>
            <div class="template-desc">{{ getTemplateDesc(key) }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 通知提示 -->
    <div v-if="notification" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import MarkdownIt from 'markdown-it'
import html2pdf from 'html2pdf.js'
import { industryTemplates, getTemplateIcon, getTemplateDesc } from './templates/index.js'

// 响应式数据
const markdownContent = ref('')
const showPreview = ref(true)
const notification = ref(null)
const resumePreview = ref(null)
const showTemplateSelector = ref(false)
const selectedIndustry = ref('')

// Markdown解析器实例
const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: true
})

// 计算属性：渲染Markdown内容
const renderedContent = computed(() => {
  if (!markdownContent.value) {
    return '<div style="text-align: center; color: #999; padding: 40px;">暂无内容，请输入或上传Markdown简历</div>'
  }
  return md.render(markdownContent.value)
})

// 显示通知
const showNotification = (message, type = 'info') => {
  notification.value = { message, type }
  setTimeout(() => {
    notification.value = null
  }, 3000)
}

// 处理文件上传
const handleFileUpload = (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (!file.name.match(/\.(md|txt)$/)) {
    showNotification('请上传 .md 或 .txt 格式的文件', 'error')
    return
  }

  const reader = new FileReader()
  reader.onload = (e) => {
    markdownContent.value = e.target.result
    showNotification('文件加载成功！', 'success')
  }
  reader.onerror = () => {
    showNotification('文件读取失败', 'error')
  }
  reader.readAsText(file)
}

// 加载示例简历
const loadSampleResume = () => {
  showTemplateSelector.value = true
}

// 选择模板
const selectTemplate = (industry) => {
  if (industryTemplates[industry]) {
    markdownContent.value = industryTemplates[industry].content
    showTemplateSelector.value = false
    selectedIndustry.value = industry
    showNotification(`已加载${industryTemplates[industry].name}模板！`, 'success')
  }
}

// 取消选择
const cancelTemplateSelection = () => {
  showTemplateSelector.value = false
  selectedIndustry.value = ''
}

// 导出PDF - 优化分页，避免文字截断
const exportToPDF = async () => {
  if (!markdownContent.value) {
    showNotification('请先输入简历内容', 'error')
    return
  }

  try {
    showNotification('正在准备PDF生成...', 'info')
    
    // 等待DOM更新和预览渲染
    await nextTick()
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const element = resumePreview.value
    if (!element) {
      showNotification('预览区域未找到，请先查看预览', 'error')
      return
    }

    // 检查预览内容是否为空
    if (element.innerHTML.trim() === '' || element.textContent.trim() === '') {
      showNotification('预览内容为空，请检查Markdown内容', 'error')
      return
    }

    showNotification('正在生成PDF，请稍候...', 'info')

    // 为预览元素添加临时样式以确保PDF生成效果，并优化分页
    const previewElement = element
    const originalStyle = previewElement.getAttribute('style')
    
    // 设置更适合PDF的样式
    previewElement.style.padding = '15px'
    previewElement.style.background = '#ffffff'
    previewElement.style.maxWidth = '210mm'
    previewElement.style.margin = '0 auto'
    previewElement.style.fontSize = '12px'
    previewElement.style.lineHeight = '1.5'
    
    // 为所有内容块添加分页控制
    const contentBlocks = previewElement.querySelectorAll('h1, h2, h3, p, ul, ol, div')
    contentBlocks.forEach(block => {
      block.style.pageBreakInside = 'avoid'
      block.style.breakInside = 'avoid'
      block.style.marginBottom = '8px'
      block.style.paddingBottom = '4px'
    })

    // 配置PDF选项 - 优化分页和边距
    const opt = {
      margin: [10, 10, 10, 10], // 上右下左
      filename: '个人简历.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 800 // 设置合适的窗口宽度
      },
      jsPDF: { 
        unit: 'mm', 
        format: 'a4', 
        orientation: 'portrait' 
      },
      pagebreak: { 
        mode: ['avoid-all', 'css', 'legacy'],
        before: '.page-break-before',
        after: '.page-break-after',
        avoid: 'h1, h2, h3, p, ul, ol, tr'
      }
    }

    // 使用 html2pdf 生成并下载
    await html2pdf()
      .set(opt)
      .from(previewElement)
      .save()
    
    showNotification('PDF下载成功！', 'success')
    
    // 恢复原始样式
    if (originalStyle !== null) {
      previewElement.setAttribute('style', originalStyle)
    } else {
      previewElement.removeAttribute('style')
    }
    
    // 清除临时样式
    contentBlocks.forEach(block => {
      block.style.pageBreakInside = ''
      block.style.breakInside = ''
      block.style.marginBottom = ''
      block.style.paddingBottom = ''
    })
    
  } catch (error) {
    console.error('PDF生成异常:', error)
    showNotification('PDF生成失败: ' + error.message, 'error')
    
    // 确保即使出错也恢复样式
    if (resumePreview.value) {
      const element = resumePreview.value
      const originalStyle = element.getAttribute('data-original-style')
      if (originalStyle !== null) {
        element.setAttribute('style', originalStyle)
      } else {
        element.removeAttribute('style')
      }
    }
  }
}

// 监听内容变化，自动保存到本地存储
watch(markdownContent, (newVal) => {
  if (newVal) {
    localStorage.setItem('resume_draft', newVal)
  }
})

// 组件挂载时检查本地存储
const init = () => {
  const draft = localStorage.getItem('resume_draft')
  if (draft && !markdownContent.value) {
    markdownContent.value = draft
  }
}

init()
</script>

<style scoped>
/* 容器样式 */
.resume-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f5f7fa;
}

/* 头部样式 */
.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 16px 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 1400px;
  margin: 0 auto;
}

.header h1 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
}

.actions {
  display: flex;
  gap: 12px;
  align-items: center;
}

/* 按钮样式 */
.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.btn:active {
  transform: translateY(0);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

.btn-primary {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.btn-primary:hover {
  background: rgba(255, 255, 255, 0.3);
}

.btn-success {
  background: #10b981;
  color: white;
}

.btn-success:hover {
  background: #059669;
}

/* 文件上传样式 */
.file-input-label {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
}

.file-input-label:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-1px);
}

.file-input {
  display: none;
}

/* 主要内容区 */
.main-content {
  flex: 1;
  display: flex;
  overflow: hidden;
  background: #f5f7fa;
}

/* 区块样式 */
.editor-section,
.preview-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: white;
  border-right: 1px solid #e5e7eb;
}

.editor-section.full-width {
  border-right: none;
}

.preview-section {
  border-right: none;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.btn-toggle {
  padding: 6px 12px;
  background: #e5e7eb;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-toggle:hover {
  background: #d1d5db;
}

.char-count {
  font-size: 12px;
  color: #6b7280;
  background: #f3f4f6;
  padding: 4px 8px;
  border-radius: 4px;
}

/* 编辑器样式 */
.markdown-editor {
  flex: 1;
  padding: 20px;
  border: none;
  outline: none;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  background: #fafafa;
  color: #1f2937;
}

.markdown-editor::placeholder {
  color: #9ca3af;
}

.tips {
  padding: 12px 20px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 12px;
  border-top: 1px solid #dbeafe;
}

/* 预览区域样式 */
.preview-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  background: white;
  line-height: 1.8;
}

/* 通知样式 */
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 20px;
  border-radius: 8px;
  color: white;
  font-weight: 500;
  z-index: 1000;
  animation: slideIn 0.3s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.notification.info {
  background: #3b82f6;
}

.notification.success {
  background: #10b981;
}

.notification.error {
  background: #ef4444;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .header h1 {
    font-size: 20px;
    text-align: center;
  }
  
  .actions {
    flex-wrap: wrap;
    justify-content: center;
  }
  
  .main-content {
    flex-direction: column;
  }
  
  .editor-section,
  .preview-section {
    border-right: none;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .btn {
    font-size: 12px;
    padding: 6px 12px;
  }
}

/* 滚动条样式 */
.preview-content::-webkit-scrollbar {
  width: 8px;
}

.preview-content::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.preview-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 4px;
}

.preview-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 模态框样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  animation: fadeIn 0.3s ease;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 800px;
  max-height: 80vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  animation: slideUp 0.3s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #6b7280;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #f3f4f6;
  color: #1f2937;
}

.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  padding: 24px;
  overflow-y: auto;
}

.template-card {
  background: #f9fafb;
  border: 2px solid #e5e7eb;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.template-card:hover {
  border-color: #667eea;
  background: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.template-card:active {
  transform: translateY(0);
}

.template-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.template-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.template-desc {
  font-size: 12px;
  color: #6b7280;
  line-height: 1.4;
}

/* 动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* 响应式调整 */
@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    max-height: 90vh;
  }
  
  .template-grid {
    grid-template-columns: 1fr;
    padding: 16px;
  }
  
  .modal-header {
    padding: 16px 20px;
  }
  
  .modal-header h3 {
    font-size: 16px;
  }
}
</style>
