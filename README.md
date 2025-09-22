# Moss 前端

一个现代化、极简风格的 Vue 3 前端应用，用于 Moss (MontageCore OSS Service) 文件管理系统。

## 功能特性

- 🎨 **极简设计** - 简洁的黑白灰配色方案
- 📁 **拖拽上传** - 直观的文件上传，支持进度跟踪
- 🔍 **高级搜索** - 按类型、名称和创建者搜索和筛选文件
- 📊 **统计仪表板** - 全面的系统分析和文件统计
- 📱 **响应式设计** - 在桌面、平板和移动设备上无缝运行
- ⚡ **现代技术栈** - Vue 3、Vite、Pinia 状态管理
- 🎭 **流畅动画** - 流畅的过渡效果和微交互

## 项目结构

```
src/
├── components/          # 可复用的 Vue 组件
│   ├── AppHeader.vue   # 导航头部
│   ├── FileIcon.vue    # 文件类型图标
│   └── FileUploadZone.vue # 拖拽上传组件
├── views/              # 页面组件
│   ├── Dashboard.vue   # 主仪表板，包含快速统计
│   ├── FileManager.vue # 文件管理界面
│   └── Statistics.vue  # 分析和统计页面
├── styles/             # CSS 样式表
│   ├── main.css       # 全局样式和设计系统
│   ├── app.css        # 应用布局
│   ├── dashboard.css  # 仪表板专用样式
│   ├── upload.css     # 上传组件样式
│   ├── file-manager.css # 文件管理器样式
│   └── statistics.css # 统计页面样式
├── stores/             # Pinia 状态管理
│   └── index.js       # 应用、文件和统计存储
├── utils/              # 工具函数
│   └── api.js         # API 服务层
└── router/             # Vue Router 配置
    └── index.js       # 路由定义
```

## 设计系统

### 色彩调色板
- **主要背景**: `#ffffff` (白色)
- **次要背景**: `#f8f9fa` (浅灰色)
- **主要文本**: `#202124` (深灰色)
- **次要文本**: `#5f6368` (中灰色)
- **强调色**: `#1a73e8` (蓝色)
- **成功色**: `#137333` (绿色)
- **警告色**: `#ea8600` (橙色)
- **错误色**: `#d93025` (红色)

### 字体排版
- **字体族**: Segoe UI, Tahoma, Geneva, Verdana, sans-serif
- **字体大小**: 12px - 32px，一致的缩放比例
- **字体粗细**: 400 (正常), 500 (中等), 600 (半粗体)

### 间距系统
- **XS**: 4px
- **SM**: 8px
- **MD**: 16px
- **LG**: 24px
- **XL**: 32px
- **2XL**: 48px

## API 集成

前端设计用于与 Moss API 端点配合使用：

### OSS 操作
- `POST /api/v1/oss/upload` - 文件上传
- `GET /api/v1/oss/download/{moss_id}` - 文件下载
- `GET /api/v1/oss/url/{moss_id}` - 生成预签名 URL
- `DELETE /api/v1/oss/{moss_id}` - 删除文件
- `GET /api/v1/oss/list` - 列出文件夹中的文件
- `GET /api/v1/oss/exists` - 检查文件是否存在
- `GET /api/v1/oss/health` - OSS 健康检查

### 文件管理
- `GET /api/v1/files/` - 分页列出文件
- `POST /api/v1/files/` - 创建文件映射
- `GET /api/v1/files/{moss_id}` - 获取文件信息
- `PUT /api/v1/files/{moss_id}` - 更新文件信息
- `DELETE /api/v1/files/{moss_id}` - 删除文件映射
- `GET /api/v1/files/search/` - 搜索文件
- `GET /api/v1/files/statistics/` - 获取文件统计

### 系统操作
- `GET /` - 系统信息
- `GET /health` - 健康检查
- `GET /metrics` - Prometheus 指标

## 组件

### FileUploadZone
拖拽文件上传组件，具有以下功能：
- 多文件选择
- 拖拽支持
- 上传进度跟踪
- 文件类型验证
- 文件夹路径指定

### FileIcon
基于文件扩展名的动态文件类型图标：
- 图片 (jpg, png, gif 等)
- 视频 (mp4, avi, mov 等)
- 音频 (mp3, wav, flac 等)
- 文档 (pdf, doc, txt 等)
- 压缩包 (zip, rar, 7z 等)

### AppHeader
导航头部组件，包含：
- Logo 和品牌标识
- 导航菜单
- 系统状态指示器
- 响应式设计

## 状态管理

### App Store
- 系统信息和健康状态
- 错误处理和通知
- 加载状态

### File Store
- 文件列表管理
- 上传/下载操作
- 搜索和筛选
- 选择管理
- 分页

### Statistics Store
- 系统统计
- 文件类型分布
- 最近活动
- 顶级用户
- 存储使用情况

## 开发

### 前置要求
- Node.js 16+
- npm 或 yarn

### 安装
```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview
```

### 开发服务器
开发服务器运行在 `http://localhost:3000`，具有以下功能：
- 热模块替换
- API 代理到 `http://192.168.31.7:8000`
- 调试用的源映射

## 功能详情

### 仪表板
- 快速统计概览
- 最近文件显示
- 快速上传区域
- 系统健康状态

### 文件管理器
- 列表和网格视图模式
- 高级搜索和筛选
- 批量操作（选择、下载、删除）
- 大文件集的分页
- 文件预览和下载

### 统计
- 系统概览指标
- 文件类型分布图表
- 存储使用情况可视化
- 最近活动时间线
- 顶级用户排名
- 系统健康监控

## 响应式设计

界面适应不同的屏幕尺寸：
- **桌面端** (1200px+): 完整功能集，多列布局
- **平板端** (768px-1199px): 适配布局，触摸友好的控件
- **移动端** (320px-767px): 单列布局，优化的导航

## 浏览器支持

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 性能

- 大文件列表的懒加载
- 虚拟滚动以提升性能
- 通过 tree shaking 优化包大小
- 渐进式图片加载
- 使用 Pinia 的高效状态管理

## 无障碍访问

- 语义化 HTML 结构
- ARIA 标签和角色
- 键盘导航支持
- 高对比度颜色比例
- 屏幕阅读器兼容性

## 贡献

1. 遵循现有的代码风格和约定
2. 使用既定的设计系统
3. 编写有意义的提交消息
4. 在不同屏幕尺寸下测试
5. 确保无障碍访问合规性

## 许可证

此项目是 MontageCore 生态系统的一部分。 