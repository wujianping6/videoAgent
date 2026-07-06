/**
 * Claude (Anthropic) 服务提供商
 */

import Anthropic from '@anthropic-ai/sdk';
import { AIServiceBase } from './AIServiceBase';
import type { AITextOptions, AIImageOptions, AIVideoOptions } from '../../../shared/types';

export class ClaudeProvider extends AIServiceBase {
  private client: Anthropic;

  // Claude 定价（美元/1M tokens）
  private readonly pricing = {
    'claude-3-5-sonnet-20241022': { prompt: 3.0, completion: 15.0 },
    'claude-3-opus-20240229': { prompt: 15.0, completion: 75.0 },
    'claude-3-haiku-20240307': { prompt: 0.25, completion: 1.25 },
  };

  constructor(apiKey: string, baseURL?: string) {
    super(apiKey, baseURL);
    this.client = new Anthropic({
      apiKey: this.apiKey,
      baseURL: this.baseURL,
    });
  }

  getName(): string {
    return 'Claude';
  }

  async validateApiKey(): Promise<boolean> {
    try {
      // 尝试发送一个简单的请求来验证 API key
      await this.client.messages.create({
        model: 'claude-3-haiku-20240307',
        max_tokens: 10,
        messages: [{ role: 'user', content: 'test' }],
      });
      return true;
    } catch {
      return false;
    }
  }

  async generateText(prompt: string, options?: AITextOptions): Promise<string> {
    const cacheKey = this.generateCacheKey(prompt, options);
    const cached = this.getCached(cacheKey);
    if (cached) {
      return cached;
    }

    const model = options?.model || 'claude-3-5-sonnet-20241022';

    const result = await this.queueRequest(async () => {
      return this.executeWithRetry(async () => {
        const response = await this.client.messages.create({
          model,
          max_tokens: options?.maxTokens || 4096,
          temperature: options?.temperature || 0.7,
          system: options?.systemPrompt,
          messages: [{ role: 'user', content: prompt }],
        });

        // 记录 Token 使用
        const usage = response.usage;
        if (usage) {
          const pricing =
            this.pricing[model as keyof typeof this.pricing] ||
            this.pricing['claude-3-5-sonnet-20241022'];
          const cost =
            (usage.input_tokens * pricing.prompt + usage.output_tokens * pricing.completion) /
            1000000;

          this.recordTokenUsage(
            response.id,
            usage.input_tokens,
            usage.output_tokens,
            cost / (usage.input_tokens + usage.output_tokens)
          );
        }

        const textContent = response.content.find((block) => block.type === 'text');
        return textContent && textContent.type === 'text' ? textContent.text : '';
      });
    });

    // 缓存结果
    this.setCached(cacheKey, result);

    return result;
  }

  async generateImage(_prompt: string, _options?: AIImageOptions): Promise<string> {
    throw new Error('Claude does not support image generation');
  }

  async generateVideo(_prompt: string, _options?: AIVideoOptions): Promise<string> {
    throw new Error('Claude does not support video generation');
  }

  async analyze(content: unknown, task: string): Promise<unknown> {
    const prompt = `请分析以下内容并完成任务: ${task}\n\n内容:\n${JSON.stringify(content, null, 2)}`;
    const result = await this.generateText(prompt, {
      systemPrompt: '你是一个专业的数据分析助手，请用 JSON 格式返回分析结果。',
    });

    try {
      return JSON.parse(result);
    } catch {
      return result;
    }
  }
}
