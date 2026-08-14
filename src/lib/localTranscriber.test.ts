import { beforeEach, describe, expect, test, vi } from 'vitest';

/* 拦截 transformers.js：只验证 pipeline 的模型变体与兼容性配置 */
const mocks = vi.hoisted(() => ({ pipeline: vi.fn() }));

vi.mock('@huggingface/transformers', () => ({
  pipeline: mocks.pipeline,
  env: {
    allowRemoteModels: true,
    allowLocalModels: false,
    localModelPath: '',
    useBrowserCache: false,
    backends: { onnx: { wasm: {} } },
  },
}));

/* jsdom 没有 AudioContext：返回固定 16kHz 单声道样本（Whisper 输入格式） */
class MockAudioContext {
  async decodeAudioData() {
    return {
      sampleRate: 16000,
      getChannelData: () => new Float32Array([0, 0.5, 0]),
    } as unknown as AudioBuffer;
  }
  close() {}
}

beforeEach(() => {
  // 模块级 pipelinePromise 缓存需要重置，才能验证失败重试与预热复用
  vi.resetModules();
  mocks.pipeline.mockReset();
  mocks.pipeline.mockImplementation(() => Promise.resolve(() => Promise.resolve({ text: ' cat ' })));
  (globalThis as Record<string, unknown>).AudioContext = MockAudioContext;
});

describe('localTranscriber', () => {
  test('锁定 whisper-tiny uint8 变体与关闭图优化的兼容配置', async () => {
    const { env } = await import('@huggingface/transformers');
    const { transcribeAudioBlob } = await import('./localTranscriber');

    const text = await transcribeAudioBlob(new Blob(['audio']));

    expect(text).toBe('cat');
    // uint8 变体 + 关闭图优化：规避 onnxruntime-web 1.26 的
    // MatMulNBits 量化 bug 与 TransposeDQWeightsForMatMulNBits 优化崩溃
    expect(mocks.pipeline).toHaveBeenCalledWith(
      'automatic-speech-recognition',
      'Xenova/whisper-tiny',
      expect.objectContaining({
        dtype: 'uint8',
        session_options: { graphOptimizationLevel: 'disabled' },
      })
    );
    expect(env.allowRemoteModels).toBe(false);
    expect(env.allowLocalModels).toBe(true);
    expect(env.localModelPath).toContain('models/');
  });

  test('pipeline 加载失败不缓存，下次调用可重试', async () => {
    const { transcribeAudioBlob } = await import('./localTranscriber');

    mocks.pipeline.mockRejectedValueOnce(new Error('load failed'));
    await expect(transcribeAudioBlob(new Blob(['audio']))).rejects.toThrow('load failed');

    const text = await transcribeAudioBlob(new Blob(['audio']));
    expect(text).toBe('cat');
    expect(mocks.pipeline).toHaveBeenCalledTimes(2);
  });

  test('preloadTranscriber 复用同一次 pipeline 加载', async () => {
    const { preloadTranscriber } = await import('./localTranscriber');

    await preloadTranscriber();
    await preloadTranscriber();

    expect(mocks.pipeline).toHaveBeenCalledTimes(1);
  });
});
