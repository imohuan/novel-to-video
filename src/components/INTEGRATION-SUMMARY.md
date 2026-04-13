# MediaPreview 组件集成总结

## 已完成的集成

### 1. AssetsPage.vue (素材库页面)

- ✅ 图片预览：使用 MediaPreview 包裹图片，支持点击全屏
- ✅ 视频预览：使用 MediaPreview + 插槽，缩略图可播放，全屏自动播放

### 2. ShotCard.vue (镜头卡片)

- ✅ 单个镜头的图片预览，支持全屏查看

### 3. ShotGridItem.vue (镜头网格项)

- ✅ 网格视图中的镜头缩略图，支持全屏预览

### 4. ShotGroupCard.vue (镜头组卡片)

- ✅ 单图模式：支持全屏预览
- ✅ 多图模式：2x2 或 3x3 网格，每个缩略图都支持全屏

### 5. CharactersPage.vue (角色列表页)

- ✅ 角色卡片中的头像预览，支持全屏查看

### 6. CharacterGeneratorPage.vue (角色生成器)

- ✅ 生成的角色图像预览，支持全屏查看

## 功能特性

所有集成的图片和视频现在都支持：

- 🖱️ 点击全屏预览
- 🔎 图片缩放（鼠标滚轮/按钮，10%-1000%）
- 🖐️ 图片拖拽平移
- 📏 以鼠标位置为中心智能缩放
- 🎯 一键适应屏幕大小
- 🔄 重置视图
- 💾 下载图片
- ⌨️ 丰富的键盘快捷键（ESC, +/-, R, F, D）
- 🎬 视频支持缩略图和全屏播放
- 🎨 平滑的过渡动画
- 📱 响应式设计

## 全屏查看器功能

### 界面布局

- **右上角**：关闭按钮
- **底部**：工具栏（缩放控制、重置、适应屏幕、下载）
- **中间**：可缩放、可拖拽的图片

### 工具栏功能

1. **缩小 (-)** - 减小缩放比例
2. **缩放显示** - 实时显示当前缩放百分比
3. **放大 (+)** - 增大缩放比例
4. **重置 (R)** - 恢复默认状态
5. **适应屏幕 (F)** - 自动调整到最佳大小
6. **下载 (D)** - 保存图片到本地

### 交互方式

- **鼠标滚轮**：以鼠标位置为中心进行缩放
- **左键拖拽**：平移查看图片不同区域
- **点击背景**：关闭全屏
- **键盘快捷键**：快速操作

## 使用方式

### 基础图片预览

```vue
<MediaPreview :src="imageUrl" :alt="description" class="h-48 w-48" />
```

### 视频预览

```vue
<MediaPreview class="h-64">
  <video :src="videoUrl" controls class="media-content" @click.stop />
  <template #fullscreen>
    <video :src="videoUrl" controls autoplay class="fullscreen-media" @click.stop />
  </template>
</MediaPreview>
```

### 自定义内容

```vue
<MediaPreview class="aspect-video">
  <div class="relative h-full w-full">
    <!-- 自定义内容 -->
  </div>
</MediaPreview>
```

## 注意事项

1. 视频元素需要添加 `@click.stop` 防止点击控件时触发全屏
2. 使用 `class` 属性控制组件容器的尺寸
3. 全屏内容会自动适应屏幕大小（max 95vw/95vh）
4. 组件会自动处理 body 滚动锁定

## 文件位置

- 组件文件：`src/components/MediaPreview.vue`
- 文档：`src/components/MediaPreview.md`
- 示例：`src/components/MediaPreview.example.vue`
