export interface Env {
  AI: Ai;
  DB: D1Database;
  PRIVATE: R2Bucket; // drugs.csv and raw source files. Never exposed publicly.
  TILES: R2Bucket;   // India PMTiles
  CACHE: KVNamespace; // weather cache
  ADMIN_TOKEN?: string;
  TURNSTILE_SECRET?: string;
}

