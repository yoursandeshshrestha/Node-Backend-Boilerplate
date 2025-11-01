import { HealthStatus } from './common';

/**
 * Health check related type definitions
 */

// Individual service health check result
export interface HealthCheckResult {
  status: HealthStatus;
  responseTime: number;
  lastChecked: string;
  details?: Record<string, unknown>;
}

// Service health status
export interface ServiceHealth {
  database: HealthCheckResult;
  redis?: HealthCheckResult;
  external?: HealthCheckResult;
  storage?: HealthCheckResult;
}

// Basic health check response
export interface BasicHealthResponse {
  status: 'OK' | 'ERROR';
}

// Detailed health check response
export interface DetailedHealthResponse {
  status: HealthStatus;
  timestamp: string;
  uptime: number;
  version: string;
  services: ServiceHealth;
  memory: NodeJS.MemoryUsage;
  cpu: NodeJS.CpuUsage;
  environment: string;
  nodeVersion: string;
}

// Health check configuration
export interface HealthCheckConfig {
  timeout: number;
  retries: number;
  interval: number;
  enabledServices: string[];
}

// Service dependency
export interface ServiceDependency {
  name: string;
  type: 'database' | 'cache' | 'external' | 'storage';
  url?: string;
  timeout: number;
  critical: boolean;
}

// Health check metrics
export interface HealthMetrics {
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  averageResponseTime: number;
  lastCheckTime: string;
}
