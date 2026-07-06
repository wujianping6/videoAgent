/**
 * AI 服务管理器
 * 管理多个 AI 服务提供商
 */

import type { IAIService } from '../../../shared/types';
import { OpenAIProvider } from './OpenAIProvider';
import { ClaudeProvider } from './ClaudeProvider';

export type AIProviderType = 'openai' | 'claude';

export interface AIServiceConfig {
  provider: AIProviderType;
  apiKey: string;
  baseURL?: string;
}

export class AIServiceManager {
  private services: Map<AIProviderType, IAIService> = new Map();
  private activeProvider: AIProviderType | null = null;

  /**
   * 注册 AI 服务
   */
  registerService(config: AIServiceConfig): void {
    let service: IAIService;

    switch (config.provider) {
      case 'openai':
        service = new OpenAIProvider(config.apiKey, config.baseURL);
        break;
      case 'claude':
        service = new ClaudeProvider(config.apiKey, config.baseURL);
        break;
      default:
        throw new Error(`Unknown AI provider: ${config.provider}`);
    }

    this.services.set(config.provider, service);

    // 如果是第一个服务，设为默认
    if (!this.activeProvider) {
      this.activeProvider = config.provider;
    }
  }

  /**
   * 设置活跃的服务提供商
   */
  setActiveProvider(provider: AIProviderType): void {
    if (!this.services.has(provider)) {
      throw new Error(`AI provider not registered: ${provider}`);
    }
    this.activeProvider = provider;
  }

  /**
   * 获取当前活跃的服务
   */
  getActiveService(): IAIService {
    if (!this.activeProvider) {
      throw new Error('No active AI provider');
    }

    const service = this.services.get(this.activeProvider);
    if (!service) {
      throw new Error(`Service not found: ${this.activeProvider}`);
    }

    return service;
  }

  /**
   * 获取指定的服务
   */
  getService(provider: AIProviderType): IAIService | undefined {
    return this.services.get(provider);
  }

  /**
   * 获取所有已注册的服务
   */
  getAllServices(): Map<AIProviderType, IAIService> {
    return this.services;
  }

  /**
   * 验证所有服务的 API 密钥
   */
  async validateAllServices(): Promise<Map<AIProviderType, boolean>> {
    const results = new Map<AIProviderType, boolean>();

    for (const [provider, service] of this.services) {
      try {
        const isValid = await service.validateApiKey();
        results.set(provider, isValid);
      } catch {
        results.set(provider, false);
      }
    }

    return results;
  }
}

// 导出单例实例
export const aiServiceManager = new AIServiceManager();
