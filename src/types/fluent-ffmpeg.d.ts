declare module 'fluent-ffmpeg' {
  import { EventEmitter } from 'events';

  interface FfmpegCommand extends EventEmitter {
    input(source: string): FfmpegCommand;
    complexFilter(filter: string | string[] | object, outputs?: string[]): FfmpegCommand;
    outputOptions(options: string[]): FfmpegCommand;
    videoCodec(codec: string): FfmpegCommand;
    videoBitrate(bitrate: string): FfmpegCommand;
    audioCodec(codec: string): FfmpegCommand;
    audioBitrate(bitrate: string): FfmpegCommand;
    output(destination: string): FfmpegCommand;
    run(): void;
    on(event: 'progress', callback: (progress: { percent?: number }) => void): this;
    on(event: 'end', callback: () => void): this;
    on(event: 'error', callback: (err: Error) => void): this;
  }

  interface FfmpegStatic {
    (source?: string): FfmpegCommand;
    setFfmpegPath(path: string): void;
    setFfprobePath(path: string): void;
    ffprobe(filePath: string, callback: (err: Error | null, metadata: {
      streams: Array<{
        codec_type?: string;
        width?: number;
        height?: number;
        r_frame_rate?: string;
      }>;
      format: {
        duration?: number;
      };
    }) => void): void;
  }

  const ffmpeg: FfmpegStatic;
  export default ffmpeg;
}
