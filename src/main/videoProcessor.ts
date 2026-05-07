import ffmpeg from 'fluent-ffmpeg';
import path from 'path';
import fs from 'fs';
import { app } from 'electron';

export interface WatermarkOptions {
  videoPath: string;
  watermarkPath: string;
  position: { x: number; y: number };
  opacity: number;
  scale: number;
  outputSuffix: string;
  enableCompression: boolean;
  onProgress?: (progress: number) => void;
}

export class VideoProcessor {
  constructor() {
    // 设置 FFmpeg 路径
    this.setupFfmpegPath();
  }

  private setupFfmpegPath(): void {
    // 首先检查应用目录下的 ffmpeg 文件夹
    const appPath = app.getAppPath();
    const resourcesPath = path.dirname(appPath);
    
    // 可能的 FFmpeg 路径（相对于应用目录）
    const localPaths = [
      path.join(resourcesPath, 'ffmpeg', 'ffmpeg.exe'),
      path.join(resourcesPath, 'ffmpeg', 'ffprobe.exe'),
      path.join(appPath, 'ffmpeg', 'ffmpeg.exe'),
      path.join(appPath, 'ffmpeg', 'ffprobe.exe'),
      path.join(process.cwd(), 'ffmpeg', 'ffmpeg.exe'),
      path.join(process.cwd(), 'ffmpeg', 'ffprobe.exe'),
    ];

    let ffmpegPath = '';
    let ffprobePath = '';

    // 查找 ffmpeg
    for (const p of localPaths) {
      if (fs.existsSync(p) && p.includes('ffmpeg.exe')) {
        ffmpegPath = p;
        console.log('FFmpeg found at:', p);
        ffmpeg.setFfmpegPath(p);
        break;
      }
    }

    // 查找 ffprobe
    for (const p of localPaths) {
      if (fs.existsSync(p) && p.includes('ffprobe.exe')) {
        ffprobePath = p;
        console.log('FFprobe found at:', p);
        ffmpeg.setFfprobePath(p);
        break;
      }
    }

    // 如果没有找到本地版本，尝试系统路径
    if (!ffmpegPath || !ffprobePath) {
      const systemPaths = [
        'C:\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files (x86)\\ffmpeg\\bin\\ffmpeg.exe',
        '/usr/bin/ffmpeg',
        '/usr/local/bin/ffmpeg',
        '/opt/homebrew/bin/ffmpeg',
      ];

      for (const p of systemPaths) {
        if (fs.existsSync(p)) {
          if (p.includes('ffmpeg') && !ffmpegPath) {
            ffmpegPath = p;
            ffmpeg.setFfmpegPath(p);
            console.log('FFmpeg found at:', p);
          }
          const probePath = p.replace('ffmpeg', 'ffprobe');
          if (fs.existsSync(probePath) && !ffprobePath) {
            ffprobePath = probePath;
            ffmpeg.setFfprobePath(probePath);
            console.log('FFprobe found at:', probePath);
          }
        }
      }
    }

    if (!ffmpegPath) {
      console.warn('FFmpeg not found, will try to use from PATH');
    }
    if (!ffprobePath) {
      console.warn('FFprobe not found, will try to use from PATH');
    }
  }

  public async addWatermark(options: WatermarkOptions): Promise<string> {
    const { videoPath, watermarkPath, position, opacity, scale, outputSuffix, enableCompression, onProgress } = options;

    // 生成输出文件路径
    const parsedPath = path.parse(videoPath);
    const outputPath = path.join(
      parsedPath.dir,
      `${parsedPath.name}_${outputSuffix}${parsedPath.ext}`
    );

    // 如果输出文件已存在，先删除
    if (fs.existsSync(outputPath)) {
      fs.unlinkSync(outputPath);
    }

    return new Promise((resolve, reject) => {
      // 获取视频尺寸以计算相对位置
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          reject(new Error(`无法读取视频信息: ${err.message}`));
          return;
        }

        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        if (!videoStream) {
          reject(new Error('无法找到视频流'));
          return;
        }

        const videoWidth = videoStream.width || 1920;
        const videoHeight = videoStream.height || 1080;

        // 计算水印位置和大小
        const overlayX = Math.round((position.x / 100) * videoWidth);
        const overlayY = Math.round((position.y / 100) * videoHeight);
        const watermarkScale = scale;

        // 构建 filter complex
        // 参考格式: [1:v]scale=100:100,format=argb,colorchannelmixer=aa=0.75[logo];[0:v][logo]overlay=10:10
        const filterComplex = [
          `[1:v]scale=iw*${watermarkScale}:-1,format=rgba,colorchannelmixer=aa=${opacity}[logo]`,
          `[0:v][logo]overlay=${overlayX}:${overlayY}`
        ].join(';');

        // 构建 FFmpeg 命令
        // 参考命令: ffmpeg -y -i input -i logo -filter_complex "..." -c:v libx264 -crf 24 -preset veryslow -c:a aac -b:a 128k output
        const outputOptions: string[] = ['-y'];

        if (enableCompression) {
          // 压制模式
          outputOptions.push(
            '-c:v', 'libx264',
            '-crf', '24',
            '-preset', 'veryslow',
            '-c:a', 'aac',
            '-b:a', '128k'
          );
        } else {
          // 不压制：只添加水印，尽量保持原视频属性
          outputOptions.push(
            '-c:v', 'libx264',
            '-crf', '18',
            '-preset', 'ultrafast',
            '-c:a', 'copy'
          );
        }

        // 构建命令并打印参数
        const command = ffmpeg(videoPath)
          .input(watermarkPath)
          .complexFilter(filterComplex)
          .outputOptions(outputOptions)
          .output(outputPath);

        // 打印 FFmpeg 命令参数
        console.log('FFmpeg 命令参数:');
        console.log('  输入视频:', videoPath);
        console.log('  水印图片:', watermarkPath);
        console.log('  滤镜:', filterComplex);
        console.log('  输出选项:', outputOptions.join(' '));
        console.log('  输出路径:', outputPath);
        console.log('  压制模式:', enableCompression ? '开启' : '关闭');

        // 进度处理
        command.on('progress', (progress) => {
          if (progress.percent && onProgress) {
            onProgress(Math.round(progress.percent));
          }
        });

        command.on('end', () => {
          if (onProgress) {
            onProgress(100);
          }
          resolve(outputPath);
        });

        command.on('error', (err) => {
          reject(new Error(`处理视频失败: ${err.message}`));
        });

        command.run();
      });
    });
  }

  public async getVideoInfo(videoPath: string): Promise<{
    duration: number;
    width: number;
    height: number;
    fps: number;
  }> {
    return new Promise((resolve, reject) => {
      ffmpeg.ffprobe(videoPath, (err, metadata) => {
        if (err) {
          reject(err);
          return;
        }

        const videoStream = metadata.streams.find(s => s.codec_type === 'video');
        if (!videoStream) {
          reject(new Error('无法找到视频流'));
          return;
        }

        const duration = metadata.format.duration || 0;
        const width = videoStream.width || 0;
        const height = videoStream.height || 0;
        
        // 计算 FPS
        let fps = 30;
        if (videoStream.r_frame_rate) {
          const [num, den] = videoStream.r_frame_rate.split('/').map(Number);
          fps = den ? num / den : num;
        }

        resolve({ duration, width, height, fps });
      });
    });
  }
}
