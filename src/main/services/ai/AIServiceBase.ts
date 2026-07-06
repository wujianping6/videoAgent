/**
 * AI 服务基类
 * 所有 AI 提供商的抽象接口
 */

import type {
  IAIService,
  AITextOptions,
  AIImageOptions,
  AIVideoOptions,
} from '../../../shared/types';

interface RequestQueueItem {
  fn: () => Promise<any>;
  resolve: (value: any) => void;
  reject: (error: any) => void;
  retries: number;
}

interface CacheEntry {
  result: any;
  timestamp: number;
  tokensUsed: number;
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCost: number;
}

export abstract class AIServiceBase implements IAIService {
  protected apiKey: string;
  protected baseURL?: string;

  // 请求队列和并发控制
  private requestQueue: RequestQueueItem[] = [];
  private activeRequests = 0;
  private maxConcurrentRequests = 3;

  // Token 统计
  private tokenUsage: Map<string, TokenUsage> = new Map();
  private totalTokensUsed = 0;

  // 缓存
  private cache: Map<string, CacheEntry> = new Map();
  private cacheEnabled = true;
  private cacheTTL = 3600000; // 1小时

  // 重试配置
  private maxRetries = 3;
  private retryDelay = 1000;

  constructor(apiKey: string, baseURL?: string) {
    this.apiKey = apiKey;
    this.baseURL = baseURL;
  }

  /**
   * 生成文本
   */
  abstract generateText(prompt: string, options?: AITextOptions): Promise<string>;

  /**
   * 生成图像
   */
  abstract generateImage(prompt: string, options?: AIImageOptions): Promise<string>;

  /**
   * 生成视频
   */
  abstract generateVideo(prompt: string, options?: AIVideoOptions): Promise<string>;

  /**
   * 分析内容
   */
  abstract analyze(content: unknown, task: string): Promise<unknown>;

  /**
   * 验证 API 密钥
   */
  abstract validateApiKey(): Promise<boolean>;

  /**
   * 获取服务名称
   */
  abstract getName(): string;

  /**
   * 执行带重试的请求
   */
  protected async executeWithRetry<T>(
    fn: () => Promise<T>,
    retries = this.maxRetries
  ): Promise<T> {
    try {
      return await fn();
    } catch (error) {
      if (retries > 0) {
        // 检查是否是可重试的错误
        if (this.isRetryableError(error)) {
          await this.delay(this.retryDelay * (this.maxRetries - retries + 1));
          return this.executeWithRetry(fn, retries - 1);
        }
      }
      throw error;
    }
  }

  /**
   * 判断错误是否可重试
   */
  protected isRetryableError(error: any): boolean {
    // 网络错误、超时、429（速率限制）、5xx 服务器错误
    const retryableCodes = [408, 429, 500, 502, 503, 504];
    const statusCode = error?.response?.status || error?.status;

    return (
      error?.code === 'ECONNRESET' ||
      error?.code === 'ETIMEDOUT' ||
      error?.code === 'ENOTFOUND' ||
      (statusCode && retryableCodes.includes(statusCode))
    );
  }

  /**
   * 添加请求到队列
   */
  protected async queueRequest<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.requestQueue.push({
        fn,
        resolve,
        reject,
        retries: this.maxRetries,
      });

      this.processQueue();
    });
  }

  /**
   * 处理请求队列
   */
  private async processQueue(): Promise<void> {
    if (this.activeRequests >= this.maxConcurrentRequests || this.requestQueue.length === 0) {
      return;
    }

    const item = this.requestQueue.shift();
    if (!item) return;

    this.activeRequests++;

    try {
      const result = await this.executeWithRetry(item.fn, item.retries);
      item.resolve(result);
    } catch (error) {
      item.reject(error);
    } finally {
      this.activeRequests--;
      this.processQueue();
    }
  }

  /**
   * 从缓存获取结果
   */
  protected getCached(key: string): any | null {
    if (!this.cacheEnabled) return null;

    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > this.cacheTTL) {
      this.cache.delete(key);
      return null;
    }

    return entry.result;
  }

  /**
   * 缓存结果
   */
  protected setCached(key: string, result: any, tokensUsed = 0): void {
    if (!this.cacheEnabled) return;

    this.cache.set(key, {
      result,
      timestamp: Date.now(),
      tokensUsed,
    });
  }

  /**
   * 生成缓存键
   */
  protected generateCacheKey(prompt: string, options?: any): string {
    return `${this.getName()}:${prompt}:${JSON.stringify(options || {})}`;
  }

  /**
   * 记录 Token 使用
   */
  protected recordTokenUsage(
    requestId: string,
    promptTokens: number,
    completionTokens: number,
    costPerToken: number
  ): void {
    const totalTokens = promptTokens + completionTokens;
    const estimatedCost = totalTokens * costPerToken;

    this.tokenUsage.set(requestId, {
      promptTokens,
      completionTokens,
      totalTokens,
      estimatedCost,
    });

    this.totalTokensUsed += totalTokens;
  }

  /**
   * 获取 Token 使用统计
   */
  getTokenUsage(requestId?: string): TokenUsage | null {
    if (requestId) {
      return this.tokenUsage.get(requestId) || null;
    }

    // 返回总计
    let total: TokenUsage = {
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimatedCost: 0,
    };

    for (const usage of this.tokenUsage.values()) {
      total.promptTokens += usage.promptTokens;
      total.completionTokens += usage.completionTokens;
      total.totalTokens += usage.totalTokens;
      total.estimatedCost += usage.estimatedCost;
    }

    return total;
  }

  /**
   * 清除缓存
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * 设置缓存配置
   */
  setCacheConfig(enabled: boolean, ttl?: number): void {
    this.cacheEnabled = enabled;
    if (ttl !== undefined) {
      this.cacheTTL = ttl;
    }
  }

  /**
   * 设置并发限制
   */
  setConcurrencyLimit(limit: number): void {
    this.maxConcurrentRequests = Math.max(1, limit);
  }

  /**
   * 延迟函数
   */
  protected delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * 清理资源
   */
  cleanup(): void {
    this.requestQueue = [];
    this.cache.clear();
    this.tokenUsage.clear();
  }
}
