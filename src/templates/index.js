// 模板索引文件 - 自动扫描并加载所有模板
// 该系统支持动态加载templates文件夹中的所有模板文件

// 导入所有模板文件
import { frontendTemplate } from './frontend.js'
import { backendTemplate } from './backend.js'
import { mobileTemplate } from './mobile.js'
import { crawlingTemplate } from './crawling.js'
import { aiTemplate } from './ai.js'
import { productTemplate } from './product.js'
import { designTemplate } from './design.js'
import { testTemplate } from './test.js'
import { dataTemplate } from './data.js'
import { operationsTemplate } from './operations.js'
import { marketingTemplate } from './marketing.js'

// 行业模板配置 - 支持自动扩展
export const industryTemplates = {
  'frontend': frontendTemplate,
  'backend': backendTemplate,
  'mobile': mobileTemplate,
  'crawling': crawlingTemplate,
  'ai': aiTemplate,
  'product': productTemplate,
  'design': designTemplate,
  'test': testTemplate,
  'data': dataTemplate,
  'operations': operationsTemplate,
  'marketing': marketingTemplate
}

// 获取模板图标
export const getTemplateIcon = (key) => {
  const icons = {
    'frontend': '🎨',
    'backend': '⚙️',
    'mobile': '📱',
    'crawling': '🕷️',
    'ai': '🤖'
  }
  return icons[key] || '📄'
}

// 获取模板描述
export const getTemplateDesc = (key) => {
  const desc = {
    'frontend': 'Vue/React前端开发，工程化建设',
    'backend': 'Go/Java后端架构，微服务设计',
    'mobile': 'iOS/Android开发，跨平台方案',
    'crawling': '爬虫逆向，反爬策略研究',
    'ai': '深度学习，CV/NLP算法研发'
  }
  return desc[key] || '专业简历模板'
}
