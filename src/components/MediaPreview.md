# MediaPreview 组件

全局媒体预览组件，支持图片和视频的预览以及全屏查看功能，包含完整的图片查看器功能。

## 功能特性

- 🖼️ 默认支持图片预览
- 🎬 通过插槽支持视频预览
- 🔍 点击全屏预览
- 🔎 图片缩放（鼠标滚轮/按钮）
- 🖱️ 图片拖拽平移
- 📏 以鼠标位置为中心缩放
- 🎯 适应屏幕大小
- 🔄 重置视图
- 💾 下载图片
- ⌨️ 键盘快捷键支持
- 🎨 平滑过渡动画
- 📱 响应式设计

## 键盘快捷键

| 快捷键 | 功能     |
| ------ | -------- |
| ESC    | 关闭全屏 |
| + / =  | 放大     |
| - / \_ | 缩小     |
| R      | 重置视图 |
| F      | 适应屏幕 |
| D      | 下载图片 |

## 鼠标操作

- **滚轮**：以鼠标位置为中心缩放
- **左键拖拽**：平移图片
- **点击背景**：关闭全屏

## 基础用法

### 图片预览（默认）

```vue
<template>
  <MediaPreview src="/path/to/image.jpg" alt="图片描述" />
</template>

<script setup>
import MediaPreview from "@/components/MediaPreview.vue";
</script>
```

### 视频预览（使用插槽）

```vue
<template>
  <MediaPreview>
    <video src="/path/to/video.mp4" controls class="media-content" />
  </MediaPreview>
</template>

<script setup>
import MediaPreview from "@/components/MediaPreview.vue";
</script>
```

### 自定义全屏内容

```vue
<template>
  <MediaPreview>
    <!-- 缩略图 -->
    <template #default>
      <img src="/thumbnail.jpg" alt="缩略图" />
    </template>

    <!-- 全屏显示高清图 -->
    <template #fullscreen>
      <img src="/high-resolution.jpg" alt="高清图" />
    </template>
  </MediaPreview>
</template>
```

### 视频预览完整示例

```vue
<template>
  <MediaPreview>
    <video ref="videoRef" :src="videoUrl" controls class="media-content" @click.stop />

    <template #fullscreen>
      <video :src="videoUrl" controls autoplay class="fullscreen-media" @click.stop />
    </template>
  </MediaPreview>
</template>

<script setup>
import { ref } from "vue";
import MediaPreview from "@/components/MediaPreview.vue";

const videoUrl = ref("/path/to/video.mp4");
const videoRef = ref();
</script>
```

## Props

| 属性 | 类型   | 默认值     | 说明                           |
| ---- | ------ | ---------- | ------------------------------ |
| src  | string | -          | 媒体资源地址（使用默认插槽时） |
| alt  | string | '媒体预览' | 替代文本                       |

## 插槽

| 名称       | 说明                                 |
| ---------- | ------------------------------------ |
| default    | 默认插槽，显示缩略图或预览内容       |
| fullscreen | 全屏插槽，自定义全屏显示内容（可选） |

## 全屏查看器功能

### 工具栏按钮

全屏模式下，底部工具栏提供以下功能：

1. **缩小** (-) - 减小图片缩放比例
2. **缩放比例** - 显示当前缩放百分比
3. **放大** (+) - 增大图片缩放比例
4. **重置** (R) - 重置缩放和位置
5. **适应屏幕** (F) - 自动调整图片适应屏幕
6. **下载** (D) - 下载当前图片

### 缩放功能

- 缩放范围：10% - 1000%
- 每次缩放步进：20%
- 支持鼠标滚轮以鼠标位置为中心缩放
- 支持工具栏按钮缩放

### 平移功能

- 在缩放状态下，可以拖拽图片查看不同区域
- 鼠标指针会显示抓手图标
- 拖拽时显示抓取状态

## 样式定制

组件提供了以下 CSS 类名供自定义样式：

- `.media-preview-wrapper` - 最外层容器
- `.media-container` - 媒体容器
- `.media-content` - 媒体内容
- `.fullscreen-overlay` - 全屏遮罩
- `.image-container` - 图片容器
- `.fullscreen-media` - 全屏媒体
- `.close-button` - 关闭按钮
- `.toolbar` - 工具栏
- `.toolbar-button` - 工具栏按钮
- `.scale-display` - 缩放比例显示

## 注意事项

1. 使用视频时，建议在 `<video>` 标签上添加 `@click.stop` 防止点击视频控件时触发全屏
2. 组件会自动处理 body 滚动锁定
3. 支持 ESC 键和多种键盘快捷键
4. 全屏内容使用 Teleport 渲染到 body，避免 z-index 问题
5. 图片缩放和平移功能仅在全屏模式下可用
6. 下载功能仅对图片有效，视频需要自定义实现

## 高级用法

### 禁用某些功能

如果需要自定义全屏行为，可以使用 `fullscreen` 插槽完全控制全屏内容：

```vue
<template>
  <MediaPreview>
    <img src="/image.jpg" />

    <template #fullscreen>
      <!-- 完全自定义的全屏内容 -->
      <div class="custom-fullscreen">
        <!-- 你的自定义内容 -->
      </div>
    </template>
  </MediaPreview>
</template>
```

### 与其他组件集成

```vue
<template>
  <div class="image-gallery">
    <MediaPreview v-for="image in images" :key="image.id" :src="image.url" :alt="image.title" class="gallery-item" />
  </div>
</template>
```
