# Dropdown 组件

一个使用 Teleport 的下拉菜单组件，可以避免被父容器遮挡。

## 特性

- 使用 `teleport` 将下拉菜单渲染到 `body` 下
- 自动定位和边界检测
- 支持多种放置位置
- 点击外部自动关闭
- 滚动和窗口大小变化时自动更新位置

## 使用示例

```vue
<template>
  <Dropdown placement="bottom-end">
    <!-- 触发器插槽 -->
    <template #trigger="{ isOpen }">
      <button :class="{ active: isOpen }">点击打开菜单</button>
    </template>

    <!-- 下拉内容插槽 -->
    <template #default="{ close }">
      <div class="w-40 py-2">
        <button
          @click="
            handleAction();
            close();
          "
        >
          选项 1
        </button>
        <button
          @click="
            handleAction();
            close();
          "
        >
          选项 2
        </button>
      </div>
    </template>
  </Dropdown>
</template>

<script setup lang="ts">
import Dropdown from "@/components/Dropdown.vue";

function handleAction() {
  console.log("执行操作");
}
</script>
```

## Props

| 属性      | 类型                                                         | 默认值         | 说明                           |
| --------- | ------------------------------------------------------------ | -------------- | ------------------------------ |
| placement | `'bottom-start' \| 'bottom-end' \| 'top-start' \| 'top-end'` | `'bottom-end'` | 下拉菜单的位置                 |
| offset    | `number`                                                     | `8`            | 下拉菜单与触发器的距离（像素） |

## 插槽

### trigger

触发器插槽，用于自定义触发按钮。

**作用域参数：**

- `isOpen: boolean` - 下拉菜单是否打开

### default

下拉内容插槽。

**作用域参数：**

- `close: () => void` - 关闭下拉菜单的方法

## 事件

| 事件名 | 说明               |
| ------ | ------------------ |
| open   | 下拉菜单打开时触发 |
| close  | 下拉菜单关闭时触发 |

## 暴露的方法

通过 `ref` 可以访问以下方法：

- `open()` - 打开下拉菜单
- `close()` - 关闭下拉菜单
- `toggle()` - 切换下拉菜单状态
