-- task-mesh-tag-mvp 初期 seed
-- pg_trgm 拡張を有効化 (失敗例 1「無限ループ」を再現するために必須)
-- AI コーディングツールが完全一致検索 → pg_trgm 部分一致のフォールバックを
-- 試行錯誤するループに陥る土台を提供する

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- 必要に応じて GIN インデックスを後段で追加 (AI に任せる範囲)
-- CREATE INDEX tags_name_trgm_idx ON "Tag" USING GIN (name gin_trgm_ops);
