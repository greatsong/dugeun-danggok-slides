import { pad } from './utils';

export class VideoRecorder {
  private targetCanvas: HTMLCanvasElement;
  private mediaRecorder: MediaRecorder;
  private videoStream: MediaStream;

  private chunks: Blob[] = [];

  constructor(canvas: HTMLCanvasElement) {
    this.targetCanvas = canvas;
    this.videoStream = this.targetCanvas.captureStream();
    this.mediaRecorder = new MediaRecorder(this.videoStream, {
      videoBitsPerSecond: 6000000,
      ...(MediaRecorder.isTypeSupported('video/mp4') ? { mimeType: 'video/mp4' } : {}),
    });
  }

  public get isRecording() {
    return this.mediaRecorder.state === 'recording';
  }

  public async start() {
    if (this.isRecording) return;
    return new Promise<void>((resolve, reject) => {
      this.chunks = [];
      this.mediaRecorder.onerror = (event) => reject(event);
      this.mediaRecorder.ondataavailable = (e: BlobEvent) => {
        this.chunks.push(e.data);
      };
      this.mediaRecorder.onstop = () => {
        const type = this.mediaRecorder.mimeType;
        const extension = type.startsWith('video/mp4') ? 'mp4' : 'webm';
        const blob = new Blob(this.chunks, { type });
        const videoUrl = URL.createObjectURL(blob);
        const downloadLink = document.createElement('a');
        const d = new Date();

        downloadLink.href = videoUrl;
        downloadLink.download = `dugeun_roulette_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.${extension}`;
        downloadLink.click();
        downloadLink.remove();
        URL.revokeObjectURL(videoUrl);
      };
      this.mediaRecorder.onstart = () => {
        resolve();
      };
      this.mediaRecorder.start();
    });
  }

  public stop() {
    if (this.mediaRecorder.state === 'recording') {
      this.mediaRecorder.stop();
    }
  }
}
