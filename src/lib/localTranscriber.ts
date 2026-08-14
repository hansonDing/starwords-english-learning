/* ------------------------------------------------------------------ */
/*  本地离线语音识别（Whisper tiny + transformers.js）                  */
/*  兜底方案：当浏览器内置语音识别不可用（如 Electron 内嵌浏览器、      */
/*  网络受限）时，用本地 WASM 模型转写已录制的音频，保证评分可用。      */
/* ------------------------------------------------------------------ */

let pipelinePromise: Promise<{
  (audio: Float32Array, options?: Record<string, unknown>): Promise<{ text: string } | string>;
}> | null = null;

async function loadPipeline() {
  const { pipeline, env } = await import('@huggingface/transformers');
  const base = import.meta.env.BASE_URL || '/';
  // 全部资源走本地打包，不依赖外网
  env.allowRemoteModels = false;
  env.allowLocalModels = true;
  env.localModelPath = `${base}models/`;
  // 生产构建：wasm 运行库随包部署在 /onnx-wasm/（离线可用）。
  // 开发环境：Vite 禁止 import public/ 下的 .mjs，此时沿用 ort 默认 CDN 加载
  if (!import.meta.env.DEV) {
    const wasm = env.backends.onnx.wasm ?? {};
    wasm.wasmPaths = `${base}onnx-wasm/`;
    Object.assign(env.backends.onnx, { wasm });
  }
  env.useBrowserCache = true;
  // 使用 uint8（标准 QDQ 量化）变体：onnxruntime-web 1.26 与 MatMulNBits
  // 量化文件存在兼容性 bug（Missing required scale），uint8 可正常运行。
  // 同时关闭图优化，避免 TransposeDQWeightsForMatMulNBits 优化崩溃会话
  try {
    const asr = await pipeline('automatic-speech-recognition', 'Xenova/whisper-tiny', {
      dtype: 'uint8',
      session_options: {
        graphOptimizationLevel: 'disabled', // ORT_DISABLE_ALL
      },
    });
    return asr as {
      (audio: Float32Array, options?: Record<string, unknown>): Promise<{ text: string } | string>;
    };
  } catch (err) {
    pipelinePromise = null; // 失败不缓存，下次可重试
    throw err;
  }
}

/* 把任意音频 blob 解码并重采样为 16kHz 单声道 Float32（Whisper 输入格式） */
async function blobToFloat32(blob: Blob): Promise<Float32Array> {
  const arrayBuffer = await blob.arrayBuffer();
  const audioCtx = new AudioContext();
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuffer);
    const samples = decoded.getChannelData(0);
    const targetRate = 16000;
    if (decoded.sampleRate === targetRate) return samples;
    const ratio = targetRate / decoded.sampleRate;
    const out = new Float32Array(Math.max(1, Math.round(samples.length * ratio)));
    for (let i = 0; i < out.length; i++) {
      const idx = Math.min(Math.floor(i / ratio), samples.length - 1);
      out[i] = samples[idx];
    }
    return out;
  } finally {
    audioCtx.close();
  }
}

/**
 * 离线转写录音。首次调用会加载模型（约 40MB，本地资源，之后走浏览器缓存）。
 * 返回识别文本，失败抛出异常。
 */
export async function transcribeAudioBlob(blob: Blob): Promise<string> {
  if (!pipelinePromise) {
    pipelinePromise = loadPipeline();
  }
  const transcriber = await pipelinePromise;
  const audio = await blobToFloat32(blob);
  const result = await transcriber(audio, {
    language: 'english',
    task: 'transcribe',
    return_timestamps: false,
  });
  const text = typeof result === 'string' ? result : result.text;
  return (text || '').trim();
}

/** 后台预热：提前加载模型，避免孩子跟读完成后才冷启动等待 */
export function preloadTranscriber(): Promise<void> {
  if (!pipelinePromise) {
    pipelinePromise = loadPipeline();
  }
  return pipelinePromise.then(() => undefined);
}
