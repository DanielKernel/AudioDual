# 全双工语音对话系统 Demo

一个基于 Web 技术的全双工语音对话系统，支持实时语音交互、语义理解和语音回复。

## 功能特性

1. **语音输入识别**：使用 Web Speech API 进行实时语音识别（STT）
2. **语义理解与回复**：集成 OpenAI API 进行智能对话生成
3. **语音输出合成**：使用 Web Speech Synthesis API 进行文字转语音（TTS）
4. **全双工通信**：支持连续的语音交互，无需手动触发
5. **交互界面**：美观的用户界面，包含实时音频可视化
6. **对话历史**：保存并显示完整的对话记录

## 技术栈

- **前端框架**：原生 HTML/CSS/JavaScript
- **语音识别**：Web Speech API（浏览器内置）
- **大模型 API**：OpenAI GPT 系列（gpt-4o-mini, gpt-4o, gpt-3.5-turbo）
- **语音合成**：Web Speech Synthesis API（浏览器内置）

## 使用说明

### 前置要求

1. **浏览器要求**：Chrome、Edge 或其他基于 Chromium 的浏览器（推荐 Chrome 90+）
   - 语音识别功能需要 Chrome/Edge 浏览器
   - Firefox 和 Safari 对语音识别支持有限

2. **OpenAI API Key**：需要一个有效的 OpenAI API 密钥
   - 访问 [OpenAI Platform](https://platform.openai.com/) 获取 API Key
   - 确保账户有足够的额度

### 快速开始

1. **克隆或下载项目**

```bash
git clone <repository-url>
cd AudioDual
```

2. **打开项目**

直接使用浏览器打开 `index.html` 文件，或使用本地服务器：

```bash
# 使用 Python 3
python -m http.server 8000

# 使用 Node.js (需要安装 http-server)
npx http-server -p 8000
```

3. **配置 API Key**

   - 在页面底部的设置区域输入你的 OpenAI API Key
   - 点击"保存"按钮
   - API Key 会自动保存到浏览器本地存储

4. **开始对话**

   - 点击"开始对话"按钮
   - 允许浏览器访问麦克风权限
   - 开始说话，系统会自动识别并回复

## 使用流程

1. **启动对话**：点击"开始对话"按钮
2. **语音输入**：对着麦克风说话，系统会实时识别
3. **处理回复**：系统将语音转换为文字，调用大模型生成回复
4. **语音输出**：系统将回复转换为语音播放
5. **持续对话**：系统会自动进入下一轮监听，实现全双工交互

## 界面说明

- **对话历史区**：显示用户和AI的对话记录
- **音频可视化区**：实时显示麦克风音频波形
- **控制按钮**：
  - "开始对话"：启动语音识别和对话系统
  - "停止对话"：停止当前对话
- **状态指示器**：显示当前系统状态（聆听/处理/回答）
- **设置面板**：
  - API Key 输入框
  - 模型选择下拉框

## 注意事项

1. **浏览器兼容性**：
   - 语音识别功能主要在 Chrome/Edge 浏览器中可用
   - 建议使用最新版本的 Chrome 浏览器

2. **网络要求**：
   - 需要稳定的网络连接以调用 OpenAI API
   - 首次使用可能需要一些加载时间

3. **麦克风权限**：
   - 浏览器会请求麦克风权限，需要允许才能使用

4. **API 费用**：
   - 使用 OpenAI API 会产生费用
   - 建议设置 API 使用限额以避免意外费用

5. **隐私安全**：
   - API Key 存储在浏览器本地存储中
   - 语音识别和对话内容会发送到 OpenAI 服务器
   - 请注意保护个人隐私和敏感信息

## 故障排除

### 语音识别无法启动
- 检查浏览器是否支持 Web Speech API（Chrome/Edge）
- 确认已授予麦克风权限
- 检查麦克风设备是否正常工作

### API 调用失败
- 确认 API Key 正确且有效
- 检查网络连接
- 查看浏览器控制台错误信息

### 语音合成无声音
- 检查系统音量设置
- 确认浏览器允许自动播放音频
- 尝试刷新页面重试

## 项目结构

```
AudioDual/
├── index.html      # 主页面文件
├── styles.css      # 样式表文件
├── app.js          # 核心 JavaScript 逻辑
└── README.md       # 项目说明文档
```

## 开发说明

### 核心类：VoiceChatSystem

主要方法：
- `init()`: 初始化系统
- `startConversation()`: 开始对话
- `stopConversation()`: 停止对话
- `handleUserSpeech()`: 处理用户语音输入
- `callLLM()`: 调用 OpenAI API 获取回复
- `speak()`: 语音合成并播放

### 自定义配置

可以在 `app.js` 中修改以下配置：

- 系统提示词（`callLLM` 方法中的 system message）
- 对话历史长度限制
- 语音识别语言设置
- 语音合成参数（语速、音调等）

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 更新日志

### v1.0.0 (2024)
- 初始版本发布
- 实现基础全双工语音对话功能
- 集成 OpenAI API
- 添加用户交互界面