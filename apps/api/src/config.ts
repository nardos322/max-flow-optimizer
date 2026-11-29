import fs from 'node:fs';
import path from 'node:path';

import { z } from 'zod';

import { DEFAULT_DOMAIN_LIMITS } from '@maxflow/domain';

export type ApiConfig = {
  nodeEnv: string;
  port: number;
  repoRoot: string;
  enginePath: string;
  engineTimeoutMs: number;
  maxRequestBytes: number;
  runsDbPath: string;
  runsPersistenceEnabled: boolean;
  logLevel: string;
  limits: {
    maxDays: number;
    maxMedics: number;
    maxPeriods: number;
    maxAvailabilityPairs: number;
  };
};

type LoadConfigOptions = {
  env?: NodeJS.ProcessEnv;
  cwd?: string;
};

function findRepoRoot(startDir: string): string {
  let current = path.resolve(startDir);

  while (true) {
    if (fs.existsSync(path.join(current, 'pnpm-workspace.yaml'))) {
      return current;
    }

    const parent = path.dirname(current);
    if (parent === current) {
      throw new Error(`Unable to locate repo root from ${startDir}`);
    }
    current = parent;
  }
}

function integerSetting(fallback: number) {
  return z.preprocess(
    (value) => value === '' || value === undefined ? fallback : value,
    z.coerce.number().int().nonnegative()
  );
}

const settingsSchema = z.object({
  PORT: integerSetting(3000),
  ENGINE_TIMEOUT_MS: integerSetting(2000),
  MAX_REQUEST_BYTES: integerSetting(2500000),
  MAX_DAYS: integerSetting(DEFAULT_DOMAIN_LIMITS.maxDays),
  MAX_MEDICS: integerSetting(DEFAULT_DOMAIN_LIMITS.maxMedics),
  MAX_PERIODS: integerSetting(DEFAULT_DOMAIN_LIMITS.maxPeriods),
  MAX_AVAILABILITY_PAIRS: integerSetting(DEFAULT_DOMAIN_LIMITS.maxAvailabilityPairs),
  RUNS_PERSISTENCE_ENABLED: z.enum(['', 'true', 'false']).default('true').transform((value) => value !== 'false')
});

export function loadConfig(options: LoadConfigOptions = {}): ApiConfig {
  const env = options.env ?? process.env;
  const settings = settingsSchema.parse(env);
  const repoRoot = findRepoRoot(options.cwd ?? process.cwd());
  const defaultEnginePath = path.join(repoRoot, 'services', 'engine-cpp', 'build', 'maxflow_engine');
  const defaultRunsDbPath = path.join(repoRoot, 'data', 'app', 'maxflow.sqlite');

  return {
    nodeEnv: env.NODE_ENV ?? 'development',
    port: settings.PORT,
    repoRoot,
    enginePath: env.ENGINE_PATH && env.ENGINE_PATH.length > 0 ? env.ENGINE_PATH : defaultEnginePath,
    engineTimeoutMs: settings.ENGINE_TIMEOUT_MS,
    maxRequestBytes: settings.MAX_REQUEST_BYTES,
    runsDbPath: env.RUNS_DB_PATH && env.RUNS_DB_PATH.length > 0 ? env.RUNS_DB_PATH : defaultRunsDbPath,
    runsPersistenceEnabled: settings.RUNS_PERSISTENCE_ENABLED,
    logLevel: env.LOG_LEVEL ?? 'info',
    limits: {
      maxDays: settings.MAX_DAYS,
      maxMedics: settings.MAX_MEDICS,
      maxPeriods: settings.MAX_PERIODS,
      maxAvailabilityPairs: settings.MAX_AVAILABILITY_PAIRS
    }
  };
}

export function assertRuntimeConfig(config: ApiConfig): void {
  if (!fs.existsSync(config.enginePath)) {
    throw new Error(`Engine binary was not found at ${config.enginePath}. Run pnpm run build:engine first.`);
  }
}
