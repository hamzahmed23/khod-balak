CREATE TABLE IF NOT EXISTS app_metadata (key TEXT PRIMARY KEY CHECK(key IN ('schema_version','playbook_version','privacy_version')), value TEXT NOT NULL CHECK(length(value)<=80));
INSERT OR IGNORE INTO app_metadata(key,value) VALUES ('schema_version','1'),('playbook_version','reviewed-v3'),('privacy_version','2026-11-29');
CREATE TABLE IF NOT EXISTS releases (version TEXT PRIMARY KEY, platform TEXT NOT NULL CHECK(platform='android'), status TEXT NOT NULL CHECK(status IN ('draft','approved')), download_url TEXT CHECK(download_url IS NULL OR download_url LIKE 'https://%' OR download_url='/khod-balak-preview.apk'), sha256 TEXT CHECK(sha256 IS NULL OR length(sha256)=64), CHECK(status!='approved' OR (download_url IS NOT NULL AND sha256 IS NOT NULL)));
INSERT OR IGNORE INTO releases(version,platform,status,download_url,sha256) VALUES ('0.8.0','android','draft',NULL,NULL);
SELECT key,value FROM app_metadata ORDER BY key;
SELECT version,platform,status,download_url,sha256 FROM releases;

CREATE TABLE IF NOT EXISTS quota_buckets (bucket TEXT PRIMARY KEY CHECK(length(bucket)<=20), used INTEGER NOT NULL CHECK(used>=0));
