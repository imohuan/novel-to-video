import { ref, markRaw, computed, onMounted } from "vue";
import { ImageOutlined, VideocamOutlined } from "@vicons/material";
import { modelService, type GenerationType, type ModelConfig, type ModelParameter } from "@/services/api/model.service";

// 创作类型
export interface CreationType {
  id: string;
  label: string;
  icon: unknown; // Vue component
}

// 模型版本
export interface ModelVersion {
  /** 模型 */
  id: string;
  /** 驱动 */
  driver: string;
  /** 图标组件 */
  icon?: unknown;
  /** HTML图标 */
  iconHtml?: string;
  name: string;
  fullName: string;
  desc: string;
  color: string;
  isNew: boolean;
}

// 比例配置
export interface RatioConfig {
  id: string;
  label: string;
  vw: string;
  vh: string;
}

// 分辨率配置
export interface ResolutionConfig {
  id: string;
  label: string;
  isPremium: boolean;
}

// 视频时长配置
export interface DurationConfig {
  id: string;
  label: string;
  seconds: number;
}

// 生成器配置
export interface GeneratorConfig {
  type: string;
  model: string;
  ratio?: string;
  resolution?: string;
  width?: number;
  height?: number;
  duration?: number;
  [key: string]: any;
}

export function useGeneratorConfig() {
  // 从后台加载的数据
  const generationTypes = ref<GenerationType[]>([]);
  const isLoading = ref(true);

  // 图片模型配置（动态）- 包含完整的模型配置
  const imageModels = ref<(ModelVersion & { config?: ModelConfig })[]>([]);

  // 视频模型配置（动态）- 包含完整的模型配置
  const videoModels = ref<(ModelVersion & { config?: ModelConfig })[]>([]);

  // 创作类型配置v
  const creationTypeConfigs = ref<CreationType[]>([
    {
      id: "image",
      label: "图片生成",
      icon: markRaw(ImageOutlined),
    },
    {
      id: "video",
      label: "视频生成",
      icon: markRaw(VideocamOutlined),
    },
  ]);

  // 当前选择的创作类型
  const currentTypeConfig = ref<CreationType>(creationTypeConfigs.value[0]!);

  // 当前选择的值（使用 Map 存储）
  const currentValues = ref<Map<string, string>>(new Map());

  // 自定义尺寸
  const customWidth = ref(2048);
  const customHeight = ref(2048);

  // 从后台加载配置
  async function loadConfig() {
    try {
      isLoading.value = true;
      const types = await modelService.getAll();
      generationTypes.value = types;

      // 解析图片模型 - 保存完整配置
      const imageType = types.find((t) => t.id === "image");
      if (imageType) {
        imageModels.value = imageType.models.map((m) => ({
          id: m.id,
          driver: m.driver,
          iconHtml: m.iconHtml,
          name: m.name,
          fullName: m.fullName,
          desc: m.desc,
          color: m.color,
          isNew: m.isNew,
          config: m, // 保存完整配置
        }));
      }

      // 解析视频模型 - 保存完整配置
      const videoType = types.find((t) => t.id === "video");
      if (videoType) {
        videoModels.value = videoType.models.map((m) => ({
          id: m.id,
          driver: m.driver,
          iconHtml: m.iconHtml,
          name: m.name,
          fullName: m.fullName,
          desc: m.desc,
          color: m.color,
          isNew: m.isNew,
          config: m, // 保存完整配置
        }));
      }

      // 初始化默认值
      initCurrentValues();
    } catch (error) {
      console.error("Failed to load model config:", error);
    } finally {
      isLoading.value = false;
    }
  }

  // 初始化当前值
  function initCurrentValues() {
    currentValues.value.clear();

    // 根据类型初始化默认值
    if (currentTypeConfig.value.id === "image") {
      const firstModel = imageModels.value[0];
      if (firstModel) {
        currentValues.value.set("model", firstModel.id);
        // 初始化该模型的参数默认值
        initModelParameters(firstModel.config);
      }
    } else if (currentTypeConfig.value.id === "video") {
      const firstModel = videoModels.value[0];
      if (firstModel) {
        currentValues.value.set("model", firstModel.id);
        // 初始化该模型的参数默认值
        initModelParameters(firstModel.config);
      }
    }
  }

  // 初始化模型参数的默认值
  function initModelParameters(modelConfig?: ModelConfig) {
    if (!modelConfig) return;

    modelConfig.parameters.forEach((param: ModelParameter) => {
      if (param.defaultValue) {
        currentValues.value.set(param.id, param.defaultValue);
      } else if (param.options && param.options.length > 0) {
        currentValues.value.set(param.id, param.options[0]!.id);
      }
    });
  }

  // 获取当前选中的项
  function getCurrentItem(key: string, items: any[]) {
    const currentValue = currentValues.value.get(key);
    return items.find((item) => item.id === currentValue);
  }

  // 计算当前模型
  const currentModel = computed(() => {
    if (currentTypeConfig.value.id === "image") {
      return getCurrentItem("model", imageModels.value);
    } else if (currentTypeConfig.value.id === "video") {
      return getCurrentItem("model", videoModels.value);
    }
    return null;
  });

  // 动态计算当前模型的比例配置
  const imageRatios = computed(() => {
    const model = currentModel.value;
    if (!model?.config) return [];
    const ratioParam = model.config.parameters.find((p: ModelParameter) => p.type === "ratio");
    if (!ratioParam?.options) return [];
    return ratioParam.options.map((o: any) => ({
      id: o.id,
      label: o.label,
      vw: o.vw || "12px",
      vh: o.vh || "12px",
    }));
  });

  const videoRatios = computed(() => {
    const model = currentModel.value;
    if (!model?.config) return [];
    const ratioParam = model.config.parameters.find((p: ModelParameter) => p.type === "ratio");
    if (!ratioParam?.options) return [];
    return ratioParam.options.map((o: any) => ({
      id: o.id,
      label: o.label,
      vw: o.vw || "12px",
      vh: o.vh || "12px",
    }));
  });

  // 动态计算当前模型的分辨率配置
  const resolutions = computed(() => {
    const model = currentModel.value;
    if (!model?.config) return [];
    const resParam = model.config.parameters.find((p: ModelParameter) => p.type === "resolution");
    if (!resParam?.options) return [];
    return resParam.options.map((o: any) => ({
      id: o.id,
      label: o.label,
      isPremium: o.isPremium || false,
    }));
  });

  // 动态获取当前模型的所有通用参数（duration 和 custom 类型）
  const customParameters = computed(() => {
    const model = currentModel.value;
    if (!model?.config) return [];

    // 获取 duration 和 custom 类型的参数（排除没有 options 的）
    return model.config.parameters
      .filter(
        (p: ModelParameter) => (p.type === "duration" || p.type === "custom") && p.options && p.options.length > 0,
      )
      .map((param: ModelParameter) => ({
        id: param.id,
        label: param.label,
        type: param.type,
        options: param.options!.map((o: any) => ({
          id: o.id,
          label: o.label,
          value: o.value,
        })),
      }));
  });

  // 计算当前比例
  const currentRatio = computed(() => {
    if (currentTypeConfig.value.id === "image") {
      return getCurrentItem("ratio", imageRatios.value);
    } else if (currentTypeConfig.value.id === "video") {
      return getCurrentItem("ratio", videoRatios.value);
    }
    return null;
  });

  // 计算当前分辨率
  const currentRes = computed(() => getCurrentItem("resolution", resolutions.value));

  // 组件挂载时加载配置
  onMounted(() => {
    loadConfig();
  });

  // 更新尺寸
  function updateDimensions() {
    const ratio = currentRatio.value;
    if (!ratio || ratio.id === "智能") return;
    const parts = ratio.id.split(":");
    if (parts.length !== 2) return;
    const rw = parseInt(parts[0]!);
    const rh = parseInt(parts[1]!);
    const base = 2048;
    if (rw > rh) {
      customWidth.value = base;
      customHeight.value = Math.round(base * (rh / rw));
    } else {
      customHeight.value = base;
      customWidth.value = Math.round(base * (rw / rh));
    }
  }

  // 选择创作类型
  function selectType(typeConfig: CreationType) {
    currentTypeConfig.value = typeConfig;
    initCurrentValues();
    updateDimensions();
  }

  // 选择下拉项
  function selectDropdownItem(key: string, item: any) {
    // 如果选择的是模型，需要重新初始化该模型的参数
    if (key === "model") {
      const model =
        currentTypeConfig.value.id === "image"
          ? imageModels.value.find((m) => m.id === item.id)
          : videoModels.value.find((m) => m.id === item.id);

      if (model?.config) {
        // 创建新的 Map，保留模型 ID，清除其他参数
        const newValues = new Map<string, string>();
        newValues.set("model", item.id);

        // 初始化新模型的参数
        model.config.parameters.forEach((param: ModelParameter) => {
          if (param.defaultValue) {
            newValues.set(param.id, param.defaultValue);
          } else if (param.options && param.options.length > 0) {
            newValues.set(param.id, param.options[0]!.id);
          }
        });

        // 替换整个 Map
        currentValues.value = newValues;
      }
    } else {
      // 非模型选择，直接设置值
      currentValues.value.set(key, item.id);
    }

    if (key === "ratio") {
      updateDimensions();
    }
  }

  function updateWidth(width: number) {
    customWidth.value = width;
  }

  function updateHeight(height: number) {
    customHeight.value = height;
  }

  return {
    // 加载状态
    isLoading,
    loadConfig,

    // 创作类型配置
    creationTypeConfigs,
    currentTypeConfig,
    selectType,

    // 当前选择的值
    currentValues,
    selectDropdownItem,

    // 计算属性
    currentModel,
    currentRatio,
    currentRes,

    // 自定义尺寸
    customWidth,
    customHeight,
    updateWidth,
    updateHeight,

    // 配置数据
    imageModels,
    videoModels,
    imageRatios,
    videoRatios,
    resolutions,
    customParameters,
  };
}
