export interface D1PreparedStmt {
  bind(...values: unknown[]): D1PreparedStmt;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run(): Promise<{ success: boolean; meta?: Record<string, unknown> }>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStmt;
}

export interface CfEnv {
  DB?: D1Database;
  OPERATOR_PIN?: string;
  SESSION_SECRET?: string;
}

export type Env = CfEnv;

export interface CfContext<E = CfEnv> {
  request: Request;
  env: E;
  params: Record<string, string>;
}

export type PagesHandler<E = CfEnv> = (context: CfContext<E>) => Promise<Response> | Response;
