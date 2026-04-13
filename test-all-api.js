/**
 * 完整的 API 接口测试脚本
 * 测试所有已配置的接口
 */

const API_BASE_URL = "http://localhost:3000/api";

const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
  magenta: "\x1b[35m",
};

function log(message, color = colors.reset) {
  console.log(`${color}${message}${colors.reset}`);
}

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  skipped: 0,
  errors: [],
};

// 存储创建的资源ID，用于后续测试
const testData = {
  projectName: null,
  characterId: null,
  assetId: null,
  videoTaskId: null,
  imageTaskId: null,
};

const testSuites = [
  {
    name: "系统接口",
    tests: [
      {
        name: "健康检查",
        method: "GET",
        path: "/health",
        expectedStatus: 200,
      },
    ],
  },
  {
    name: "项目管理",
    tests: [
      {
        name: "获取项目列表",
        method: "GET",
        path: "/projects",
        expectedStatus: 200,
      },
      {
        name: "创建项目",
        method: "POST",
        path: "/projects",
        body: {
          name: "TestProject_" + Date.now(),
          description: "自动化测试项目",
          storyText: "这是一个测试故事...",
        },
        expectedStatus: [200, 201],
        saveResponse: (data) => {
          testData.projectName = data.data?.name || data.data?.project_name;
        },
      },
      {
        name: "获取项目详情",
        method: "GET",
        path: () => `/projects/${testData.projectName || "001_仙侠奇缘_20260128"}`,
        expectedStatus: 200,
      },
      {
        name: "更新项目",
        method: "PUT",
        path: () => `/projects/${testData.projectName || "TestProject_20260129"}`,
        body: {
          description: "更新后的描述",
        },
        expectedStatus: [200, 404],
      },
    ],
  },
  {
    name: "角色管理",
    tests: [
      {
        name: "获取角色列表",
        method: "GET",
        path: "/characters",
        expectedStatus: 200,
      },
      {
        name: "创建角色",
        method: "POST",
        path: "/characters",
        body: {
          name: "测试角色_" + Date.now(),
          description: "自动化测试角色",
        },
        expectedStatus: [200, 201],
        saveResponse: (data) => {
          testData.characterId = data.data?.id;
        },
      },
      {
        name: "获取角色详情",
        method: "GET",
        path: () => `/characters/${testData.characterId || "character_test"}`,
        expectedStatus: [200, 404],
      },
      {
        name: "更新角色",
        method: "PUT",
        path: () => `/characters/${testData.characterId || "character_test"}`,
        body: {
          description: "更新后的角色描述",
        },
        expectedStatus: [200, 404],
      },
    ],
  },
  {
    name: "分镜管理",
    tests: [
      {
        name: "获取分镜列表",
        method: "GET",
        path: () => `/projects/${testData.projectName || "001_仙侠奇缘_20260128"}/parts/part_001/storyboard`,
        expectedStatus: [200, 404],
      },
      {
        name: "添加分镜",
        method: "POST",
        path: () => `/projects/${testData.projectName || "TestProject_20260129"}/parts/part_001/storyboard`,
        body: {
          shot_number: "999",
          camera_direction: "远景",
          story_content: "测试镜头",
          image_prompt: "test prompt",
          video_prompt: "test video prompt",
          narration_dialogue: "测试旁白",
          audio_music: "test.mp3",
        },
        expectedStatus: [200, 201, 404],
      },
      {
        name: "更新分镜",
        method: "PUT",
        path: () => `/projects/${testData.projectName || "TestProject_20260129"}/parts/part_001/storyboard/999`,
        body: {
          story_content: "更新后的内容",
        },
        expectedStatus: [200, 404],
      },
      {
        name: "重新生成分镜字段",
        method: "POST",
        path: () =>
          `/projects/${testData.projectName || "TestProject_20260129"}/parts/part_001/storyboard/999/regenerate`,
        body: {
          field: "visualPrompts",
        },
        expectedStatus: [200, 404, 501],
      },
    ],
  },
  {
    name: "素材管理",
    tests: [
      {
        name: "获取素材列表",
        method: "GET",
        path: "/assets",
        expectedStatus: 200,
        saveResponse: (data) => {
          if (data.data?.assets?.length > 0) {
            testData.assetId = data.data.assets[0].id;
          }
        },
      },
      {
        name: "获取素材详情",
        method: "GET",
        path: () => `/assets/${testData.assetId || "asset_test"}`,
        expectedStatus: [200, 404],
      },
      {
        name: "更新素材",
        method: "PUT",
        path: () => `/assets/${testData.assetId || "asset_test"}`,
        body: {
          name: "更新后的素材名称",
          tags: "测试,自动化",
        },
        expectedStatus: [200, 404],
      },
    ],
  },
  {
    name: "视频生成",
    tests: [
      {
        name: "创建视频生成任务",
        method: "POST",
        path: "/videos/generate",
        body: {
          projectName: "TestProject",
          partName: "part_001",
          shotNumber: "001",
          videoPrompt: "测试视频提示词",
          duration: "5",
        },
        expectedStatus: [200, 201],
        saveResponse: (data) => {
          testData.videoTaskId = data.data?.id;
        },
      },
      {
        name: "获取视频任务列表",
        method: "GET",
        path: "/videos/tasks",
        expectedStatus: 200,
      },
      {
        name: "查询视频任务状态",
        method: "GET",
        path: () => `/videos/generate/${testData.videoTaskId || "video_task_test"}`,
        expectedStatus: [200, 404],
      },
    ],
  },
  {
    name: "图片生成",
    tests: [
      {
        name: "创建图片生成任务",
        method: "POST",
        path: "/images/generate",
        body: {
          prompt: "测试图片提示词",
          size: "1024x1024",
        },
        expectedStatus: [200, 201],
        saveResponse: (data) => {
          testData.imageTaskId = data.data?.id;
        },
      },
      {
        name: "查询图片任务状态",
        method: "GET",
        path: () => `/images/generate/${testData.imageTaskId || "img_task_test"}`,
        expectedStatus: [200, 404],
      },
    ],
  },
  {
    name: "AI 工具",
    tests: [
      {
        name: "生成提示词",
        method: "POST",
        path: "/ai/prompts/generate",
        body: {
          type: "image",
          context: "一个年轻的剑客站在山顶",
          requirements: "写实风格",
        },
        expectedStatus: 200,
      },
      {
        name: "优化提示词",
        method: "POST",
        path: "/ai/prompts/optimize",
        body: {
          prompt: "一个拿剑的人",
          type: "image",
        },
        expectedStatus: 200,
      },
    ],
  },
  {
    name: "系统配置",
    tests: [
      {
        name: "获取系统配置",
        method: "GET",
        path: "/settings",
        expectedStatus: 200,
      },
      {
        name: "更新系统配置",
        method: "PUT",
        path: "/settings",
        body: {
          "openai.baseUrl": "https://api.openai.com/v1",
        },
        expectedStatus: [200, 400],
      },
      {
        name: "测试连接",
        method: "POST",
        path: "/settings/test-connection",
        body: {
          baseUrl: "https://api.openai.com/v1",
          apiKey: "sk-test",
        },
        expectedStatus: [200, 400, 401],
      },
    ],
  },
];

async function runTest(test) {
  results.total++;

  try {
    const path = typeof test.path === "function" ? test.path() : test.path;
    const url = `${API_BASE_URL}${path}`;

    const options = {
      method: test.method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (test.body) {
      options.body = JSON.stringify(test.body);
    }

    log(`  测试: ${test.name}`, colors.cyan);
    log(`    ${test.method} ${path}`, colors.blue);

    const startTime = Date.now();
    const response = await fetch(url, options);
    const duration = Date.now() - startTime;

    const contentType = response.headers.get("content-type");
    let data;
    try {
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        data = await response.text();
      }
    } catch (e) {
      data = null;
    }

    const expectedStatuses = Array.isArray(test.expectedStatus) ? test.expectedStatus : [test.expectedStatus];

    const statusMatch = expectedStatuses.includes(response.status);

    if (statusMatch) {
      results.passed++;
      log(`    ✓ 通过 (${response.status}) - ${duration}ms`, colors.green);

      // 保存响应数据
      if (test.saveResponse && data) {
        test.saveResponse(data);
      }
    } else {
      results.failed++;
      results.errors.push({
        test: test.name,
        expected: expectedStatuses,
        actual: response.status,
        url: url,
        response: data,
      });
      log(`    ✗ 失败 (期望: ${expectedStatuses.join(" 或 ")}, 实际: ${response.status})`, colors.red);
      if (data && typeof data === "object") {
        log(`    响应: ${JSON.stringify(data).substring(0, 100)}...`, colors.yellow);
      }
    }
  } catch (error) {
    results.failed++;
    results.errors.push({
      test: test.name,
      error: error.message,
    });
    log(`    ✗ 错误: ${error.message}`, colors.red);
  }
}

async function runTestSuite(suite) {
  log(`\n${"=".repeat(60)}`, colors.magenta);
  log(`测试套件: ${suite.name}`, colors.magenta);
  log("=".repeat(60), colors.magenta);

  for (const test of suite.tests) {
    await runTest(test);
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

async function checkServer() {
  try {
    log("检查服务器状态...", colors.cyan);
    const response = await fetch(`${API_BASE_URL}/health`);
    if (response.ok) {
      log("✓ 服务器运行正常\n", colors.green);
      return true;
    }
  } catch (error) {
    log(`✗ 无法连接到服务器: ${error.message}`, colors.red);
    log(`请确保服务器运行在 ${API_BASE_URL}`, colors.yellow);
    return false;
  }
}

async function main() {
  const serverOk = await checkServer();
  if (!serverOk) {
    process.exit(1);
  }

  log("\n" + "=".repeat(60), colors.cyan);
  log("开始完整 API 测试", colors.cyan);
  log("=".repeat(60), colors.cyan);

  for (const suite of testSuites) {
    await runTestSuite(suite);
  }

  // 测试报告
  log("\n" + "=".repeat(60), colors.cyan);
  log("测试报告", colors.cyan);
  log("=".repeat(60), colors.cyan);
  log(`总计: ${results.total}`, colors.blue);
  log(`通过: ${results.passed}`, colors.green);
  log(`失败: ${results.failed}`, colors.red);
  log(`成功率: ${((results.passed / results.total) * 100).toFixed(2)}%`, colors.yellow);

  if (results.errors.length > 0) {
    log(`\n失败的测试 (${results.errors.length})`, colors.red);
    results.errors.forEach((error, index) => {
      log(`\n${index + 1}. ${error.test}`, colors.red);
      if (error.url) log(`   URL: ${error.url}`, colors.yellow);
      if (error.expected) log(`   期望: ${error.expected.join(" 或 ")}`, colors.yellow);
      if (error.actual) log(`   实际: ${error.actual}`, colors.yellow);
      if (error.error) log(`   错误: ${error.error}`, colors.yellow);
    });
  }

  log("\n" + "=".repeat(60), colors.cyan);

  process.exit(results.failed > 0 ? 1 : 0);
}

main();
