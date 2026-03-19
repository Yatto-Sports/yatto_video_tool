# Yatto 视频水印工具

一个基于 Electron + React + TypeScript 开发的桌面应用，用于给视频添加水印。

## 功能特性

- 拖拽或点击选择视频文件
- 支持多种视频格式（MP4、AVI、MOV、MKV、FLV、WMV、WebM）
- 上传水印图片（支持 PNG、JPG、JPEG、GIF、BMP、WebP）
- 实时预览水印位置和效果
- 调整水印位置（9个预设位置）
- 调整水印透明度（10% - 100%）
- 调整水印大小（5% - 50%）
- 批量处理多个视频
- 显示处理进度
- 设置页面可配置视频压制选项
- 处理后的视频保存在原视频目录，文件名添加 `_watermark` 后缀

## 系统要求

- Windows 10/11、macOS 或 Linux
- 已安装 FFmpeg（必需）
- Node.js 18+ 和 npm

## 安装 FFmpeg

### Windows
1. 访问 https://ffmpeg.org/download.html 下载 Windows 版本
2. 解压到 `C:\ffmpeg` 目录
3. 将 `C:\ffmpeg\bin` 添加到系统环境变量 PATH

### macOS
```bash
brew install ffmpeg
```

### Linux (Ubuntu/Debian)
```bash
sudo apt update
sudo apt install ffmpeg
```

## 安装和运行

```bash
# 克隆项目
git clone <repository-url>
cd yatto_video_tool

# 安装依赖
npm install

# 开发模式运行
npm run dev

# 构建应用
npm run build

# 打包成安装程序
npm run dist:win  # Windows
npm run dist      # 所有平台
```

## 使用说明

1. **添加视频**：拖拽视频文件到软件中，或点击选择视频按钮
2. **选择水印**：在设置面板中点击选择水印图片
3. **调整水印**：
   - 使用位置选择器选择水印位置（左上、右上、中心等9个位置）
   - 调整透明度滑块控制水印透明度
   - 调整大小滑块控制水印尺寸
4. **预览效果**：在中间预览区域查看水印效果
5. **开始处理**：点击"开始处理"按钮，等待处理完成
6. **查看结果**：处理后的视频保存在原视频目录，文件名带有 `_watermark` 后缀

## 设置说明

在设置页面可以配置：
- **启用视频压制**：开启后会压缩视频文件大小，使用 H.264 编码，视频码率 2000kbps
- **高质量模式**（默认）：保持较高视频质量，CRF 18

## 项目结构

```
yatto_video_tool/
├── src/
│   ├── main/           # Electron 主进程
│   │   ├── main.ts     # 主进程入口
│   │   ├── preload.ts  # 预加载脚本
│   │   ├── videoProcessor.ts  # 视频处理逻辑
│   │   └── settingsManager.ts # 设置管理
│   ├── renderer/       # 渲染进程 (React)
│   │   ├── main.tsx    # React 入口
│   │   ├── App.tsx     # 主应用组件
│   │   ├── styles.css  # 样式文件
│   │   └── components/ # React 组件
│   │       ├── VideoProcessor.tsx   # 视频处理界面
│   │       ├── WatermarkPreview.tsx # 水印预览
│   │       ├── PositionSelector.tsx # 位置选择器
│   │       └── Settings.tsx         # 设置页面
│   └── types/          # 类型定义
├── dist/               # 编译输出
├── release/            # 打包输出
├── package.json
├── tsconfig.json
├── tsconfig.electron.json
└── vite.config.ts
```

## 技术栈

- **Electron**: 桌面应用框架
- **React 18**: UI 框架
- **TypeScript**: 类型安全
- **Vite**: 构建工具
- **Ant Design**: UI 组件库
- **fluent-ffmpeg**: FFmpeg Node.js 封装

## 许可证

MIT
