/**
 * OpenAI 服务提供商
 */

import OpenAI from 'openai';
import { AIServiceBase } from './AIServiceBase';
import type { AITextOptions, AIImageOptions, AIVideoOptions } from '../../../shared/types';

export class OpenAIProvider extends AIServiceBase {
  private client: OpenAI;

  // OpenAI 定价（美元/1K tokens）
  private readonly pricing = {
    'gpt-4': { prompt: 0.03, completion: 0.06 },
    'gpt-4-turbo': { prompt: 0.01, completion: 0.03 },
    'gpt-3.5-turbo': { prompt: 0.0005, completion: 0.0015 },
  };

  constructor(apiKey: string, baseURL?: string) {
    super(apiKey, baseURL);
    this.client = new OpenAI({
      apiKey: this.apiKey,
      baseURL: this.baseURL,
    });
  }

  getName(): string {
    return 'OpenAI';
  }

  async validateApiKey(): Promise<boolean> {
    try {
      await this.client.models.list();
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

    const model = options?.model || 'gpt-4';

    const result = await this.queueRequest(async () => {
      return this.executeWithRetry(async () => {
        const response = await this.client.chat.completions.create({
          model,
          messages: [
            ...(options?.systemPrompt
              ? [{ role: 'system' as const, content: options.systemPrompt }]
              : []),
            { role: 'user' as const, content: prompt },
          ],
          max_tokens: options?.maxTokens || 2000,
          temperature: options?.temperature || 0.7,
        });

        // 记录 Token 使用
        const usage = response.usage;
        if (usage) {
          const pricing = this.pricing[model as keyof typeof this.pricing] || this.pricing['gpt-4'];
          const cost =
            (usage.prompt_tokens * pricing.prompt +
              usage.completion_tokens * pricing.completion) /
            1000;

          this.recordTokenUsage(
            response.id,
            usage.prompt_tokens,
            usage.completion_tokens,
            cost / usage.total_tokens
          );
        }

        return response.choices[0]?.message?.content || '';
      });
    });

    // 缓存结果
    this.setCached(cacheKey, result);

    return result;
  }

  async generateImage(prompt: string, options?: AIImageOptions): Promise<string> {
    const cacheKey = this.generateCacheKey(prompt, options);
    const cached = this.getCached(cacheKey);
    if (cached) {
      return cached;
    }

    const result = await this.queueRequest(async () => {
      return this.executeWithRetry(async () => {
        const response = await this.client.images.generate({
          model: options?.model || 'dall-e-3',
          prompt: prompt,
          size: (options?.size as '1024x1024' | '1792x1024' | '1024x1792') || '1024x1024',
          quality: 'standard',
          n: 1,
        });

        return response.data?.[0]?.url || '';
      });
    });

    this.setCached(cacheKey, result);
    return result;
  }

  async generateVideo(_prompt: string, _options?: AIVideoOptions): Promise<string> {
    throw new Error('OpenAI does not support video generation yet');
  }

  async analyze(content: unknown, task: string): Promise<unknown> {
    const prompt = `请分析以下内容并完成任务: ${task}\n\n内容:\n${JSON.stringify(content, null, 2)}`;
    const result = await this.generateText(prompt);

    try {
      return JSON.parse(result);
    } catch {
      return result;
    }
  }
}
