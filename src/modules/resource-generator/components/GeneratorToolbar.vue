<template>
  <div v-if="isLoading" class="flex items-center justify-center py-4">
    <div class="text-sm text-slate-500">加载配置中...</div>
  </div>
  <div v-else class="flex items-center justify-between">
    <div class="flex items-center gap-2">
      <!-- 创作类型切换 -->
      <TypeDropdown
        :types="creationTypeConfigs"
        :current-type="currentTypeConfig"
        :is-open="activeDropdown === 'type'"
        @toggle="toggleDropdown('type')"
        @select="selectType"
      />

      <!-- 图片生成的配置 -->
      <template v-if="currentTypeConfig.id === 'image'">
        <!-- 模型选择 -->
        <ConfigDropdown
          :items="imageModels as any"
          :current-value="currentValues.get('model') || ''"
          title="模型选择"
          :content-class="'w-90 p-2'"
          @select="(item) => selectDropdownItem('model', item)"
        />

        <!-- 比例和分辨率 - 只在有比例或分辨率参数时显示 -->
        <RatioDropdown
          v-if="imageRatios.length > 0 || resolutions.length > 0"
          :ratios="imageRatios"
          :current-ratio="currentRatio || {}"
          :resolutions="resolutions"
          :current-res="currentRes"
          :custom-width="customWidth"
          :custom-height="customHeight"
          :is-open="activeDropdown === 'ratio'"
          :show-resolution="resolutions.length > 0"
          :show-size="imageRatios.length > 0"
          @toggle="toggleDropdown('ratio')"
          @select-ratio="(ratio) => selectDropdownItem('ratio', ratio)"
          @select-res="(res) => selectDropdownItem('resolution', res)"
          @update-width="updateWidth"
          @update-height="updateHeight"
        />

        <!-- 动态渲染所有自定义参数 -->
        <ConfigDropdown
          v-for="param in customParameters"
          :key="param.id"
          :items="param.options"
          :current-value="currentValues.get(param.id) || ''"
          :title="param.label"
          :content-class="'w-48 p-2'"
          @select="(item) => selectDropdownItem(param.id, item)"
        />
      </template>

      <!-- 视频生成的配置 -->
      <template v-else-if="currentTypeConfig.id === 'video'">
        <!-- 模型选择 -->
        <ConfigDropdown
          :items="videoModels as any"
          :current-value="currentValues.get('model') || ''"
          title="模型选择"
          :content-class="'w-90 p-2'"
          @select="(item) => selectDropdownItem('model', item)"
        />

        <!-- 画面比例 - 只在有比例或分辨率参数时显示 -->
        <RatioDropdown
          v-if="videoRatios.length > 0 || resolutions.length > 0"
          :ratios="videoRatios"
          :current-ratio="currentRatio || {}"
          :resolutions="resolutions"
          :current-res="currentRes"
          :is-open="activeDropdown === 'videoRatio'"
          :show-resolution="resolutions.length > 0"
          :show-size="false"
          @toggle="toggleDropdown('videoRatio')"
          @select-ratio="(ratio) => selectDropdownItem('ratio', ratio)"
          @select-res="(res) => selectDropdownItem('resolution', res)"
        />

        <!-- 动态渲染所有自定义参数 -->
        <ConfigDropdown
          v-for="param in customParameters"
          :key="param.id"
          :items="param.options"
          :current-value="currentValues.get(param.id) || ''"
          :title="param.label"
          :icon="param.type === 'duration' ? AccessTimeOutlined : undefined"
          :content-class="'w-48 p-2'"
          @select="(item) => selectDropdownItem(param.id, item)"
        />
      </template>

      <!-- 提词器 -->
      <button
        class="flex size-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
        @click="handleInsertQuotes"
      >
        <SpellcheckOutlined class="size-5" />
      </button>
    </div>

    <div class="flex items-center gap-4">
      <div class="flex items-center gap-1 text-sm text-slate-700">
        <ArrowDropUpOutlined class="size-4" />
        <span>1 / {{ currentTypeConfig.id === "image" ? "张" : "个" }}</span>
      </div>
      <button
        :disabled="disabled"
        class="flex size-10 items-center justify-center rounded-full bg-slate-900 text-white shadow-lg transition-all hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-slate-900"
        @click="handleSubmit"
      >
        <ArrowUpwardOutlined class="size-5" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import TypeDropdown from "./TypeDropdown.vue";
import ConfigDropdown from "@/components/ConfigDropdown.vue";
import RatioDropdown from "./RatioDropdown.vue";
import { SpellcheckOutlined, ArrowDropUpOutlined, ArrowUpwardOutlined, AccessTimeOutlined } from "@vicons/material";
import { useDropdown } from "../composables/useDropdown";
import { useGeneratorConfig, type GeneratorConfig } from "../composables/useGeneratorConfig";

interface Props {
  disabled?: boolean;
}

interface Emits {
  (e: "submit", config: GeneratorConfig): void;
  (e: "insert-quotes"): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

const { activeDropdown, toggleDropdown } = useDropdown();
const {
  isLoading,
  creationTypeConfigs,
  currentTypeConfig,
  selectType,
  currentValues,
  selectDropdownItem,
  currentModel,
  currentRatio,
  currentRes,
  customWidth,
  customHeight,
  updateWidth,
  updateHeight,
  imageModels,
  videoModels,
  imageRatios,
  videoRatios,
  resolutions,
  customParameters,
} = useGeneratorConfig();

function handleSubmit() {
  const config: GeneratorConfig = {
    type: currentTypeConfig.value.id,
    model: currentModel.value ? `${currentModel.value.driver}:${currentModel.value.id}` : "",
  };

  // 动态添加所有当前选中的参数值
  currentValues.value.forEach((value, key) => {
    if (key === "model") return; // 跳过 model，已经处理过了

    // 特殊处理某些参数
    if (key === "ratio" || key === "resolution") {
      config[key] = value;
    } else {
      // 其他参数，查找其 value（如果有的话）
      const param = customParameters.value.find((p: any) => p.id === key);
      if (param) {
        const option = param.options.find((o: any) => o.id === value);
        config[key] = option?.value !== undefined ? option.value : value;
      } else {
        config[key] = value;
      }
    }
  });

  // 添加自定义尺寸（如果适用）
  if (currentTypeConfig.value.id === "image") {
    config.width = customWidth.value;
    config.height = customHeight.value;
  }

  emit("submit", config);
}

function handleInsertQuotes() {
  emit("insert-quotes");
}

function getConfig(): GeneratorConfig {
  const config: GeneratorConfig = {
    type: currentTypeConfig.value.id,
    model: currentModel.value ? `${currentModel.value.driver}:${currentModel.value.id}` : "",
  };

  // 动态添加所有当前选中的参数值
  currentValues.value.forEach((value, key) => {
    if (key === "model") return; // 跳过 model，已经处理过了

    // 特殊处理某些参数
    if (key === "ratio" || key === "resolution") {
      config[key] = value;
    } else {
      // 其他参数，查找其 value（如果有的话）
      const param = customParameters.value.find((p: any) => p.id === key);
      if (param) {
        const option = param.options.find((o: any) => o.id === value);
        config[key] = option?.value !== undefined ? option.value : value;
      } else {
        config[key] = value;
      }
    }
  });

  // 添加自定义尺寸（如果适用）
  if (currentTypeConfig.value.id === "image") {
    config.width = customWidth.value;
    config.height = customHeight.value;
  }

  return config;
}

function setConfig(config: GeneratorConfig) {
  // 设置创作类型
  const typeConfig = creationTypeConfigs.value.find((t) => t.id === config.type);
  if (typeConfig) {
    selectType(typeConfig);
  }

  // 解析模型
  if (config.model) {
    const [driver, modelId] = config.model.split(":");
    const models = config.type === "image" ? imageModels.value : videoModels.value;
    const model = models.find((m) => m.driver === driver && m.id === modelId);
    if (model) {
      selectDropdownItem("model", model);
    }
  }

  // 设置比例
  if (config.ratio) {
    const ratios = config.type === "image" ? imageRatios.value : videoRatios.value;
    const ratio = ratios.find((r: any) => r.id === config.ratio);
    if (ratio) {
      selectDropdownItem("ratio", ratio);
    }
  }

  // 设置分辨率
  if (config.resolution) {
    const resolution = resolutions.value.find((r: any) => r.id === config.resolution);
    if (resolution) {
      selectDropdownItem("resolution", resolution);
    }
  }

  // 设置自定义尺寸
  if (config.width) {
    updateWidth(config.width);
  }
  if (config.height) {
    updateHeight(config.height);
  }

  // 动态设置其他参数
  Object.keys(config).forEach((key) => {
    if (["type", "model", "ratio", "resolution", "width", "height"].includes(key)) {
      return; // 跳过已处理的参数
    }

    const param = customParameters.value.find((p: any) => p.id === key);
    if (param) {
      const option = param.options.find((o: any) => o.value === config[key]);
      if (option) {
        selectDropdownItem(key, option);
      }
    }
  });
}

defineExpose({
  setConfig,
  getConfig,
});
</script>
