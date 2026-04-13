# 资源生成模块

AI 图片生成功能模块，提供智能化的图片创作工具。

## 功能特性

- 🎨 多种创作类型（图片生成、视频生成、数字人、动作模仿）
- 🤖 多版本 AI 模型选择
- 📐 灵活的比例和分辨率配置
- 🖼️ 智能参考图上传（支持堆叠展开交互）
- ⚡ 快捷提词器

## 目录结构

```
resource-generator/
├── components/
│   ├── AssistantCards.vue          # 辅助功能卡片
│   ├── GeneratorInputPanel.vue     # 主输入面板
│   ├── GeneratorToolbar.vue        # 工具栏
│   ├── ImageUploadPreview.vue      # 图片上传预览
│   ├── TypeDropdown.vue            # 创作类型下拉框
│   ├── ModelDropdown.vue           # 模型选择下拉框
│   └── RatioDropdown.vue           # 比例/分辨率下拉框
├── composables/
│   ├── useDropdown.ts              # 下拉框状态管理
│   ├── useGeneratorConfig.ts       # 生成器配置管理
│   └── useImageStack.ts            # 图片堆叠交互逻辑
├── pages/
│   └── ResourceGeneratorPage.vue   # 资源生成主页面
└── index.ts
```

## 路由配置

路由路径：`/studio/resource-generator`

已在 StudioHeader 中添加导航入口。
