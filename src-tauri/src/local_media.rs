use std::collections::{HashMap, HashSet};
use std::fs::{self, File};
use std::io::{Read, Seek, SeekFrom, Write};
use std::path::{Path, PathBuf};
use std::time::{Instant, UNIX_EPOCH};

use base64::engine::general_purpose::STANDARD as BASE64;
use base64::Engine;
use dashmap::DashMap;
use futures_util::StreamExt;
use lofty::config::WriteOptions;
use lofty::picture::{MimeType, Picture, PictureType};
use lofty::prelude::*;
use lofty::probe::Probe;
use lofty::tag::{ItemKey, Tag, TagItem, TagType};
use reqwest::header::{HeaderMap, HeaderName, HeaderValue};
use serde::{Deserialize, Serialize};
use md5::Md5;
use sha2::{Digest, Sha256};
use tauri::{AppHandle, Emitter, Manager, State};
use tauri_plugin_dialog::DialogExt;
use tokio_util::sync::CancellationToken;
use walkdir::WalkDir;

use crate::http::HttpState;

const AUDIO_EXTENSIONS: [&str; 11] = [
    "flac", "mp3", "wav", "m4a", "aac", "ogg", "opus", "alac", "dsf", "dff", "dsd",
];

const CLOUD_UPLOAD_EXTENSIONS: [&str; 9] = [
    "mp3", "flac", "wav", "m4a", "aac", "ogg", "ape", "wma", "opus",
];

pub const MAX_CLOUD_UPLOAD_BYTES: u64 = 100 * 1024 * 1024;
const MAX_UPLOAD_SLICE_BYTES: usize = 4 * 1024 * 1024;

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UploadAudioProbeResult {
    pub path: String,
    pub file_name: String,
    pub ext: String,
    pub size_bytes: u64,
    pub md5: String,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration_ms: u64,
    pub bitrate_kbps: u32,
    pub too_large: bool,
    pub supported: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FileSliceBase64Result {
    pub base64: String,
    pub bytes_read: usize,
    pub eof: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ScanUploadFolderResult {
    pub paths: Vec<String>,
    pub skipped_too_large: usize,
    pub skipped_unsupported: usize,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalAudioScanOptions {
    pub min_duration_sec: Option<u64>,
    pub limit: Option<usize>,
    pub include_folders: Option<Vec<String>>,
    pub exclude_folders: Option<Vec<String>>,
    pub exclude_recordings: Option<bool>,
    pub saf_tree_uris: Option<Vec<String>>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalAudioTrackInfo {
    pub id: String,
    pub content_uri: String,
    pub title: String,
    pub artist: String,
    pub album: String,
    pub duration: u64,
    pub size_bytes: u64,
    pub file_name: String,
    pub folder: String,
    pub relative_path: String,
    pub mime_type: String,
    pub format: String,
    pub date_added: u64,
    pub cover_file_path: Option<String>,
    pub cover_data_url: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalAudioFolderInfo {
    pub name: String,
    pub path: String,
    pub count: usize,
    pub is_recording_like: bool,
    pub is_recommended_music: bool,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct LocalAudioScanResult {
    pub granted: bool,
    pub tracks: Vec<LocalAudioTrackInfo>,
    pub total: usize,
    pub folders: Vec<LocalAudioFolderInfo>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PickedLocalFolderResult {
    pub cancelled: bool,
    pub tree_uri: Option<String>,
    pub path: Option<String>,
    pub label: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PickedLocalFilesResult {
    pub cancelled: bool,
    pub paths: Vec<String>,
}

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadAudioFileOptions {
    pub task_id: String,
    pub url: String,
    pub headers: Option<HashMap<String, String>>,
    pub base_file_name: String,
    pub ext: String,
    pub subfolder: Option<String>,
    pub saf_tree_uri: Option<String>,
    pub skip_existing: Option<bool>,
    pub embed_tags: Option<bool>,
    pub title: Option<String>,
    pub artist: Option<String>,
    pub album: Option<String>,
    pub cover_url: Option<String>,
    pub lyrics_text: Option<String>,
    pub write_lrc: Option<bool>,
    pub lrc_content: Option<String>,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DownloadAudioFileResult {
    pub skipped: bool,
    pub saved_path: String,
    pub content_uri: String,
    pub bytes_written: u64,
    pub tagged: bool,
    pub lrc_written: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AudioDownloadProgressEvent {
    pub task_id: String,
    pub received_bytes: u64,
    pub total_bytes: u64,
    pub speed_bytes_per_sec: u64,
    pub stage: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CancelResult {
    pub cancelled: bool,
}

pub struct DownloadState {
    tasks: DashMap<String, CancellationToken>,
}

impl DownloadState {
    pub fn new() -> Self {
        Self {
            tasks: DashMap::new(),
        }
    }

    pub fn cancel(&self, task_id: &str) -> bool {
        if let Some((_, token)) = self.tasks.remove(task_id) {
            token.cancel();
            true
        } else {
            false
        }
    }
}

pub fn sanitize_file_name(input: &str) -> String {
    let invalid = ['<', '>', ':', '"', '/', '\\', '|', '?', '*'];
    let cleaned: String = input
        .chars()
        .map(|c| if invalid.contains(&c) || c.is_control() { '_' } else { c })
        .collect();
    let trimmed = cleaned.trim().trim_matches('.');
    if trimmed.is_empty() {
        "MELUNE_Track".to_string()
    } else {
        trimmed.chars().take(120).collect()
    }
}

fn mime_for_ext(ext: &str) -> &'static str {
    match ext {
        "flac" => "audio/flac",
        "mp3" => "audio/mpeg",
        "wav" => "audio/wav",
        "m4a" | "alac" => "audio/mp4",
        "aac" => "audio/aac",
        "ogg" => "audio/ogg",
        "opus" => "audio/opus",
        "dsf" | "dsd" => "audio/dsf",
        "dff" => "audio/dff",
        _ => "application/octet-stream",
    }
}

fn is_recording_folder(name: &str) -> bool {
    let lower = name.to_lowercase();
    lower.contains("record")
        || lower.contains("录音")
        || lower.contains("voice")
        || lower.contains("wechat")
        || lower.contains("callrec")
}

fn sha256_short(input: &[u8]) -> String {
    let mut hasher = Sha256::new();
    hasher.update(input);
    let out = hasher.finalize();
    hex::encode(&out[..12])
}

fn resolve_scan_roots(options: &LocalAudioScanOptions) -> Vec<PathBuf> {
    let mut roots = Vec::new();
    let mut seen = HashSet::new();

    if let Some(uris) = &options.saf_tree_uris {
        for raw in uris {
            let trimmed = raw.trim();
            if trimmed.is_empty() {
                continue;
            }
            let p = PathBuf::from(trimmed);
            if p.exists() && seen.insert(p.clone()) {
                roots.push(p);
            }
        }
    }

    if roots.is_empty() {
        if let Some(music_dir) = dirs::audio_dir() {
            if music_dir.exists() && seen.insert(music_dir.clone()) {
                roots.push(music_dir);
            }
        }
    }
    roots
}

const MAX_INLINE_COVER_BYTES: usize = 220 * 1024;
const MAX_READ_COVER_BYTES: usize = 4 * 1024 * 1024;

fn image_mime_for_ext(ext: &str) -> Option<&'static str> {
    match ext.to_lowercase().as_str() {
        "jpg" | "jpeg" => Some("image/jpeg"),
        "png" => Some("image/png"),
        "webp" => Some("image/webp"),
        _ => None,
    }
}

fn encode_cover_data_url(bytes: &[u8], mime: &str) -> Option<String> {
    if bytes.is_empty() || bytes.len() > MAX_READ_COVER_BYTES {
        return None;
    }
    Some(format!("data:{mime};base64,{}", BASE64.encode(bytes)))
}

pub fn read_cover_file_as_data_url(path: &Path) -> Option<String> {
    if !path.is_file() {
        return None;
    }
    let ext = path.extension().and_then(|e| e.to_str())?;
    let mime = image_mime_for_ext(ext)?;
    let meta = fs::metadata(path).ok()?;
    if meta.len() == 0 || meta.len() as usize > MAX_READ_COVER_BYTES {
        return None;
    }
    let bytes = fs::read(path).ok()?;
    encode_cover_data_url(&bytes, mime)
}

fn extract_embedded_cover_all_tags(
    tagged: &lofty::file::TaggedFile,
    cover_cache_dir: &Path,
) -> (Option<String>, Option<String>) {
    // Prioritize CoverFront across ALL tags (VorbisComments, ID3v2, MP4, APE, etc.)
    let mut chosen: Option<&Picture> = None;
    for tag in tagged.tags() {
        for pic in tag.pictures() {
            if pic.data().is_empty() {
                continue;
            }
            if pic.pic_type() == PictureType::CoverFront {
                chosen = Some(pic);
                break;
            }
            if chosen.is_none() {
                chosen = Some(pic);
            }
        }
        if chosen.map(|p| p.pic_type() == PictureType::CoverFront).unwrap_or(false) {
            break;
        }
    }

    let Some(pic) = chosen else {
        return (None, None);
    };

    let (ext, mime) = match pic.mime_type() {
        Some(MimeType::Png) => ("png", "image/png"),
        Some(MimeType::Unknown(s)) if s.to_lowercase().contains("webp") => ("webp", "image/webp"),
        _ => ("jpg", "image/jpeg"),
    };
    let hash = sha256_short(pic.data());
    let out_path = cover_cache_dir.join(format!("{hash}.{ext}"));
    if !out_path.exists() {
        let _ = fs::create_dir_all(cover_cache_dir);
        let _ = fs::write(&out_path, pic.data());
    }
    let inline = if pic.data().len() <= MAX_INLINE_COVER_BYTES {
        encode_cover_data_url(pic.data(), mime)
    } else {
        None
    };
    (Some(out_path.to_string_lossy().to_string()), inline)
}

fn find_sidecar_cover(audio_path: &Path) -> (Option<String>, Option<String>) {
    let Some(parent) = audio_path.parent() else {
        return (None, None);
    };
    let stem = audio_path
        .file_stem()
        .and_then(|s| s.to_str())
        .unwrap_or_default();

    let mut base_names: Vec<String> = Vec::with_capacity(6);
    if !stem.is_empty() {
        base_names.push(stem.to_string());
    }
    for name in ["cover", "folder", "front", "album", "artwork"] {
        base_names.push(name.to_string());
    }

    for base in &base_names {
        for ext in ["jpg", "jpeg", "png", "webp"] {
            let candidate = parent.join(format!("{base}.{ext}"));
            if candidate.is_file() {
                if let Ok(meta) = fs::metadata(&candidate) {
                    if meta.len() > 0 && meta.len() as usize <= MAX_READ_COVER_BYTES {
                        let inline = if meta.len() as usize <= MAX_INLINE_COVER_BYTES {
                            read_cover_file_as_data_url(&candidate)
                        } else {
                            None
                        };
                        return (Some(candidate.to_string_lossy().to_string()), inline);
                    }
                }
            }
        }
    }
    (None, None)
}

fn probe_single_audio_file(path: &Path, cover_cache_dir: &Path) -> Option<LocalAudioTrackInfo> {
    if !path.is_file() {
        return None;
    }
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_lowercase())
        .unwrap_or_default();
    if !AUDIO_EXTENSIONS.contains(&ext.as_str()) {
        return None;
    }
    let meta = fs::metadata(path).ok()?;
    let size_bytes = meta.len();
    let date_added = meta
        .modified()
        .ok()
        .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
        .map(|d| d.as_secs())
        .unwrap_or(0);

    let file_name = path
        .file_name()
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_default();
    let stem = path
        .file_stem()
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_else(|| file_name.clone());
    let folder_name = path
        .parent()
        .and_then(|p| p.file_name())
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_else(|| "Local".to_string());

    let mut title = stem;
    let mut artist = String::new();
    let mut album = String::new();
    let mut duration = 0u64;
    let mut cover_file_path = None;
    let mut cover_data_url = None;

    if crate::audio::dsd::is_dsd_extension(&ext) {
        if let Some(dsd_meta) = crate::audio::dsd::probe_dsd_metadata(path) {
            duration = dsd_meta.duration_sec;
            if let Some(t) = dsd_meta.title {
                title = t;
            }
            if let Some(a) = dsd_meta.artist {
                artist = a;
            }
            if let Some(al) = dsd_meta.album {
                album = al;
            }
            if let Some(pic_bytes) = dsd_meta.cover_bytes {
                let mime = dsd_meta.cover_mime.as_deref().unwrap_or("image/jpeg");
                let h = sha256_short(&pic_bytes);
                cover_file_path = crate::audio::dsd::write_dsd_cover_to_cache(
                    &pic_bytes,
                    mime,
                    &cover_cache_dir,
                    &h,
                );
                if pic_bytes.len() <= MAX_INLINE_COVER_BYTES {
                    cover_data_url = encode_cover_data_url(&pic_bytes, mime);
                }
            }
        }
    } else if let Ok(tagged) = Probe::open(path).and_then(|p| p.read()) {
        duration = tagged.properties().duration().as_secs();
        if let Some(tag) = tagged.primary_tag().or_else(|| tagged.first_tag()) {
            if let Some(t) = tag.title() {
                if !t.trim().is_empty() {
                    title = t.trim().to_string();
                }
            }
            if let Some(a) = tag.artist() {
                artist = a.trim().to_string();
            }
            if let Some(al) = tag.album() {
                album = al.trim().to_string();
            }
        }
        let (embedded_path, embedded_data) = extract_embedded_cover_all_tags(&tagged, cover_cache_dir);
        cover_file_path = embedded_path;
        cover_data_url = embedded_data;
    }

    if cover_file_path.is_none() {
        let (sidecar_path, sidecar_data) = find_sidecar_cover(path);
        cover_file_path = sidecar_path;
        cover_data_url = sidecar_data;
    }

    let full_path = path.to_string_lossy().to_string();
    let uri = format!("file://{}", full_path.replace('\\', "/"));
    let id = format!("local_{}", sha256_short(full_path.as_bytes()));

    Some(LocalAudioTrackInfo {
        id,
        content_uri: uri,
        title,
        artist,
        album,
        duration,
        size_bytes,
        file_name,
        folder: folder_name,
        relative_path: full_path,
        mime_type: mime_for_ext(&ext).to_string(),
        format: if crate::audio::dsd::is_dsd_extension(&ext) {
            "DSD".to_string()
        } else {
            ext.to_uppercase()
        },
        date_added,
        cover_file_path,
        cover_data_url,
    })
}

#[tauri::command]
pub fn echo_sys_read_cover_data_url(path: String) -> Option<String> {
    let trimmed = path.trim();
    if trimmed.is_empty() {
        return None;
    }
    read_cover_file_as_data_url(Path::new(trimmed))
}

#[tauri::command]
pub async fn echo_sys_pick_audio_folder(app: AppHandle) -> Result<PickedLocalFolderResult, String> {
    let (tx, rx) = tokio::sync::oneshot::channel();
    app.dialog().file().pick_folder(move |folder| {
        let _ = tx.send(folder);
    });
    let picked = rx.await.map_err(|_| "Folder dialog closed".to_string())?;
    match picked {
        Some(path) => {
            let full = path.to_string();
            let label = Path::new(&full)
                .file_name()
                .map(|s| s.to_string_lossy().to_string())
                .unwrap_or_else(|| full.clone());
            Ok(PickedLocalFolderResult {
                cancelled: false,
                tree_uri: Some(full.clone()),
                path: Some(full),
                label: Some(label),
            })
        }
        None => Ok(PickedLocalFolderResult {
            cancelled: true,
            tree_uri: None,
            path: None,
            label: None,
        }),
    }
}

#[tauri::command]
pub async fn echo_sys_pick_audio_files(app: AppHandle) -> Result<PickedLocalFilesResult, String> {
    let (tx, rx) = tokio::sync::oneshot::channel();
    app.dialog()
        .file()
        .add_filter("音频文件", &AUDIO_EXTENSIONS)
        .pick_files(move |files| {
            let _ = tx.send(files);
        });
    let picked = rx.await.map_err(|_| "File dialog closed".to_string())?;
    match picked {
        Some(files) if !files.is_empty() => Ok(PickedLocalFilesResult {
            cancelled: false,
            paths: files.into_iter().map(|p| p.to_string()).collect(),
        }),
        _ => Ok(PickedLocalFilesResult {
            cancelled: true,
            paths: Vec::new(),
        }),
    }
}

#[tauri::command]
pub async fn echo_sys_probe_local_audio_paths(
    app: AppHandle,
    paths: Vec<String>,
) -> Result<Vec<LocalAudioTrackInfo>, String> {
    let cover_cache_dir = app
        .path()
        .app_cache_dir()
        .unwrap_or_else(|_| std::env::temp_dir().join("melune"))
        .join("local_covers");

    tokio::task::spawn_blocking(move || {
        let mut tracks = Vec::new();
        let mut seen = HashSet::new();
        for raw in paths {
            let trimmed = raw.trim();
            if trimmed.is_empty() {
                continue;
            }
            let p = PathBuf::from(trimmed);
            if p.is_dir() {
                for entry in WalkDir::new(&p).follow_links(false).into_iter().flatten() {
                    if tracks.len() >= 1000 {
                        break;
                    }
                    let ep = entry.path();
                    if !ep.is_file() {
                        continue;
                    }
                    let key = ep.to_string_lossy().to_lowercase();
                    if !seen.insert(key) {
                        continue;
                    }
                    if let Some(info) = probe_single_audio_file(ep, &cover_cache_dir) {
                        tracks.push(info);
                    }
                }
            } else if p.is_file() {
                let key = p.to_string_lossy().to_lowercase();
                if seen.insert(key) {
                    if let Some(info) = probe_single_audio_file(&p, &cover_cache_dir) {
                        tracks.push(info);
                    }
                }
            }
        }
        Ok(tracks)
    })
    .await
    .map_err(|e| format!("Probe local audio failed: {e}"))?
}

#[tauri::command]
pub async fn echo_sys_import_dropped_audio(
    app: AppHandle,
    file_name: String,
    data_base64: String,
) -> Result<LocalAudioTrackInfo, String> {
    let ext = Path::new(&file_name)
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_lowercase())
        .unwrap_or_default();
    if !AUDIO_EXTENSIONS.contains(&ext.as_str()) {
        return Err(format!("不支持的音频格式: .{ext}"));
    }

    let cache_root = app
        .path()
        .app_cache_dir()
        .unwrap_or_else(|_| std::env::temp_dir().join("melune"));
    let drop_dir = cache_root.join("dropped_audio");
    let cover_cache_dir = cache_root.join("local_covers");

    tokio::task::spawn_blocking(move || {
        let bytes = BASE64
            .decode(data_base64.trim())
            .map_err(|e| format!("音频数据解码失败: {e}"))?;
        if bytes.is_empty() {
            return Err("音频文件为空".to_string());
        }
        fs::create_dir_all(&drop_dir).map_err(|e| format!("创建临时音频目录失败: {e}"))?;
        let hash = sha256_short(&bytes);
        let safe_name = sanitize_file_name(&file_name);
        let target_path = drop_dir.join(format!("{hash}_{safe_name}"));
        if !target_path.exists() {
            fs::write(&target_path, &bytes).map_err(|e| format!("写入拖拽音频失败: {e}"))?;
        }
        let mut info = probe_single_audio_file(&target_path, &cover_cache_dir)
            .ok_or_else(|| "无法解析该音频文件的元数据".to_string())?;
        // Preserve original file name / clean stem when tags are missing
        let orig_stem = Path::new(&file_name)
            .file_stem()
            .map(|s| s.to_string_lossy().to_string())
            .unwrap_or_default();
        if info.title.starts_with(&format!("{hash}_")) && !orig_stem.is_empty() {
            info.title = orig_stem;
        }
        info.file_name = file_name;
        info.folder = "拖入播放".to_string();
        Ok(info)
    })
    .await
    .map_err(|e| format!("导入拖拽音频失败: {e}"))?
}

#[tauri::command]
pub async fn echo_sys_scan_local_audio(
    app: AppHandle,
    options: Option<LocalAudioScanOptions>,
) -> Result<LocalAudioScanResult, String> {
    let opts = options.unwrap_or(LocalAudioScanOptions {
        min_duration_sec: Some(15),
        limit: Some(2500),
        include_folders: None,
        exclude_folders: None,
        exclude_recordings: Some(true),
        saf_tree_uris: None,
    });

    let cover_cache_dir = app
        .path()
        .app_cache_dir()
        .unwrap_or_else(|_| std::env::temp_dir().join("melune"))
        .join("local_covers");

    tokio::task::spawn_blocking(move || {
        let roots = resolve_scan_roots(&opts);
        let min_dur = opts.min_duration_sec.unwrap_or(10);
        let limit = opts.limit.unwrap_or(2500).clamp(50, 10_000);
        let exclude_rec = opts.exclude_recordings.unwrap_or(true);

        let include_set: HashSet<String> = opts
            .include_folders
            .unwrap_or_default()
            .into_iter()
            .map(|s| s.to_lowercase())
            .collect();
        let exclude_set: HashSet<String> = opts
            .exclude_folders
            .unwrap_or_default()
            .into_iter()
            .map(|s| s.to_lowercase())
            .collect();

        let mut tracks = Vec::new();
        let mut folder_counts: HashMap<String, (String, usize)> = HashMap::new();

        for root in roots {
            for entry in WalkDir::new(&root).follow_links(false).into_iter().flatten() {
                if tracks.len() >= limit {
                    break;
                }
                if !entry.file_type().is_file() {
                    continue;
                }
                let path = entry.path();
                let ext = path
                    .extension()
                    .and_then(|e| e.to_str())
                    .map(|e| e.to_lowercase())
                    .unwrap_or_default();
                if !AUDIO_EXTENSIONS.contains(&ext.as_str()) {
                    continue;
                }

                let parent = path.parent().unwrap_or(&root);
                let folder_name = parent
                    .file_name()
                    .map(|s| s.to_string_lossy().to_string())
                    .unwrap_or_else(|| "Music".to_string());
                let folder_path = parent.to_string_lossy().to_string();
                let folder_lower = folder_name.to_lowercase();

                if exclude_rec && is_recording_folder(&folder_name) {
                    continue;
                }
                if !exclude_set.is_empty()
                    && (exclude_set.contains(&folder_lower)
                        || exclude_set.contains(&folder_path.to_lowercase()))
                {
                    continue;
                }
                if !include_set.is_empty()
                    && !include_set.contains(&folder_lower)
                    && !include_set.contains(&folder_path.to_lowercase())
                {
                    continue;
                }

                let meta = match fs::metadata(path) {
                    Ok(m) => m,
                    Err(_) => continue,
                };
                let size_bytes = meta.len();
                let date_added = meta
                    .modified()
                    .ok()
                    .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                    .map(|d| d.as_secs())
                    .unwrap_or(0);

                let file_name = path
                    .file_name()
                    .map(|s| s.to_string_lossy().to_string())
                    .unwrap_or_default();
                let stem = path
                    .file_stem()
                    .map(|s| s.to_string_lossy().to_string())
                    .unwrap_or_else(|| file_name.clone());

                let mut title = stem;
                let mut artist = String::new();
                let mut album = String::new();
                let mut duration = 0u64;
                let mut cover_file_path = None;
                let mut cover_data_url = None;

                if crate::audio::dsd::is_dsd_extension(&ext) {
        if let Some(dsd_meta) = crate::audio::dsd::probe_dsd_metadata(path) {
            duration = dsd_meta.duration_sec;
            if let Some(t) = dsd_meta.title {
                title = t;
            }
            if let Some(a) = dsd_meta.artist {
                artist = a;
            }
            if let Some(al) = dsd_meta.album {
                album = al;
            }
            if let Some(pic_bytes) = dsd_meta.cover_bytes {
                let mime = dsd_meta.cover_mime.as_deref().unwrap_or("image/jpeg");
                let h = sha256_short(&pic_bytes);
                cover_file_path = crate::audio::dsd::write_dsd_cover_to_cache(
                    &pic_bytes,
                    mime,
                    &cover_cache_dir,
                    &h,
                );
                if pic_bytes.len() <= MAX_INLINE_COVER_BYTES {
                    cover_data_url = encode_cover_data_url(&pic_bytes, mime);
                }
            }
        }
    } else if let Ok(tagged) = Probe::open(path).and_then(|p| p.read()) {
                    duration = tagged.properties().duration().as_secs();
                    if let Some(tag) = tagged.primary_tag().or_else(|| tagged.first_tag()) {
                        if let Some(t) = tag.title() {
                            if !t.trim().is_empty() {
                                title = t.trim().to_string();
                            }
                        }
                        if let Some(a) = tag.artist() {
                            artist = a.trim().to_string();
                        }
                        if let Some(al) = tag.album() {
                            album = al.trim().to_string();
                        }
                    }
                    let (embedded_path, embedded_data) =
                        extract_embedded_cover_all_tags(&tagged, &cover_cache_dir);
                    cover_file_path = embedded_path;
                    cover_data_url = embedded_data;
                }

                if cover_file_path.is_none() {
                    let (sidecar_path, sidecar_data) = find_sidecar_cover(path);
                    cover_file_path = sidecar_path;
                    cover_data_url = sidecar_data;
                }

                if duration > 0 && duration < min_dur {
                    continue;
                }

                let full_path = path.to_string_lossy().to_string();
                let uri = format!("file://{}", full_path.replace('\\', "/"));
                let id = format!("local_{}", sha256_short(full_path.as_bytes()));

                let entry_count = folder_counts
                    .entry(folder_path.clone())
                    .or_insert_with(|| (folder_name.clone(), 0));
                entry_count.1 += 1;

                tracks.push(LocalAudioTrackInfo {
                    id,
                    content_uri: uri,
                    title,
                    artist,
                    album,
                    duration,
                    size_bytes,
                    file_name,
                    folder: folder_name,
                    relative_path: full_path,
                    mime_type: mime_for_ext(&ext).to_string(),
                    format: ext.to_uppercase(),
                    date_added,
                    cover_file_path,
                    cover_data_url,
                });
            }
        }

        let mut folders: Vec<LocalAudioFolderInfo> = folder_counts
            .into_iter()
            .map(|(path, (name, count))| LocalAudioFolderInfo {
                is_recording_like: is_recording_folder(&name),
                is_recommended_music: name.to_lowercase().contains("music")
                    || name.to_lowercase().contains("melune")
                    || name.contains("音乐"),
                name,
                path,
                count,
            })
            .collect();
        folders.sort_by(|a, b| b.count.cmp(&a.count));

        let total = tracks.len();
        Ok(LocalAudioScanResult {
            granted: true,
            tracks,
            total,
            folders,
        })
    })
    .await
    .map_err(|e| format!("Local audio scan failed: {e}"))?
}

fn write_audio_tags(
    file_path: &Path,
    title: Option<&str>,
    artist: Option<&str>,
    album: Option<&str>,
    cover_bytes: Option<&[u8]>,
    lyrics_text: Option<&str>,
) -> bool {
    let Ok(mut tagged) = Probe::open(file_path).and_then(|p| p.read()) else {
        return false;
    };
    let tag_type = tagged.primary_tag_type();
    if tagged.tag(tag_type).is_none() {
        tagged.insert_tag(Tag::new(tag_type));
    }
    let Some(tag) = tagged.tag_mut(tag_type) else {
        return false;
    };

    if let Some(t) = title.filter(|s| !s.trim().is_empty()) {
        tag.set_title(t.trim().to_string());
    }
    if let Some(a) = artist.filter(|s| !s.trim().is_empty()) {
        tag.set_artist(a.trim().to_string());
    }
    if let Some(al) = album.filter(|s| !s.trim().is_empty()) {
        tag.set_album(al.trim().to_string());
    }
    if let Some(lyr) = lyrics_text.filter(|s| !s.trim().is_empty()) {
        tag.insert(TagItem::new(
            ItemKey::Lyrics,
            lofty::tag::ItemValue::Text(lyr.to_string()),
        ));
    }
    if let Some(bytes) = cover_bytes.filter(|b| !b.is_empty()) {
        let mime = if bytes.starts_with(&[0x89, 0x50, 0x4E, 0x47]) {
            MimeType::Png
        } else {
            MimeType::Jpeg
        };
        let pic = Picture::new_unchecked(PictureType::CoverFront, Some(mime), None, bytes.to_vec());
        tag.remove_picture_type(PictureType::CoverFront);
        tag.push_picture(pic);
    }

    let write_opts = if tag_type == TagType::Id3v2 {
        WriteOptions::default().use_id3v23(true)
    } else {
        WriteOptions::default()
    };

    tagged.save_to_path(file_path, write_opts).is_ok()
}

#[tauri::command]
pub async fn echo_sys_download_audio(
    app: AppHandle,
    http: State<'_, HttpState>,
    downloads: State<'_, DownloadState>,
    options: DownloadAudioFileOptions,
) -> Result<DownloadAudioFileResult, String> {
    let base_dir = if let Some(custom) = options
        .saf_tree_uri
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        PathBuf::from(custom)
    } else {
        dirs::audio_dir()
            .or_else(dirs::download_dir)
            .unwrap_or_else(std::env::temp_dir)
            .join("MELUNE")
    };

    let target_dir = match options
        .subfolder
        .as_deref()
        .map(str::trim)
        .filter(|s| !s.is_empty())
    {
        Some(sub) => base_dir.join(sanitize_file_name(sub)),
        None => base_dir,
    };

    fs::create_dir_all(&target_dir)
        .map_err(|e| format!("无法创建下载目录 {}: {e}", target_dir.display()))?;

    let clean_name = sanitize_file_name(&options.base_file_name);
    let clean_ext = options
        .ext
        .trim()
        .trim_start_matches('.')
        .to_lowercase();
    let ext = if clean_ext.is_empty() {
        "mp3".to_string()
    } else {
        clean_ext
    };
    let final_path = target_dir.join(format!("{clean_name}.{ext}"));

    if options.skip_existing.unwrap_or(true) && final_path.exists() {
        let len = fs::metadata(&final_path).map(|m| m.len()).unwrap_or(0);
        let uri = format!("file://{}", final_path.to_string_lossy().replace('\\', "/"));
        return Ok(DownloadAudioFileResult {
            skipped: true,
            saved_path: final_path.to_string_lossy().to_string(),
            content_uri: uri,
            bytes_written: len,
            tagged: false,
            lrc_written: false,
        });
    }

    let token = CancellationToken::new();
    downloads
        .tasks
        .insert(options.task_id.clone(), token.clone());

    let client = http.client_for_downloads();
    let mut headers = HeaderMap::new();
    if let Some(hmap) = &options.headers {
        for (k, v) in hmap {
            if let (Ok(name), Ok(val)) = (
                HeaderName::from_bytes(k.trim().as_bytes()),
                HeaderValue::from_str(v),
            ) {
                headers.append(name, val);
            }
        }
    }

    let tmp_path = target_dir.join(format!(".{clean_name}.{ext}.part"));
    let download_res: Result<(u64, bool, bool), String> = async {
        let resp = client
            .get(&options.url)
            .headers(headers)
            .send()
            .await
            .map_err(|e| format!("下载请求失败: {e}"))?;
        if !resp.status().is_success() {
            return Err(format!("音频下载失败 (HTTP {})", resp.status().as_u16()));
        }
        let total_bytes = resp.content_length().unwrap_or(0);
        let mut file = File::create(&tmp_path)
            .map_err(|e| format!("无法创建临时文件: {e}"))?;

        let mut stream = resp.bytes_stream();
        let mut received: u64 = 0;
        let started = Instant::now();
        let mut last_emit = Instant::now();

        while let Some(chunk_res) = tokio::select! {
            _ = token.cancelled() => return Err("下载已取消".to_string()),
            next = stream.next() => next,
        } {
            let chunk = chunk_res.map_err(|e| format!("下载流读取失败: {e}"))?;
            file.write_all(&chunk)
                .map_err(|e| format!("写入本地文件失败: {e}"))?;
            received = received.saturating_add(chunk.len() as u64);

            if last_emit.elapsed().as_millis() >= 180 {
                let elapsed = started.elapsed().as_secs_f64().max(0.05);
                let speed = (received as f64 / elapsed) as u64;
                let _ = app.emit(
                    "echo-sys://audio-download-progress",
                    AudioDownloadProgressEvent {
                        task_id: options.task_id.clone(),
                        received_bytes: received,
                        total_bytes,
                        speed_bytes_per_sec: speed,
                        stage: "downloading".to_string(),
                    },
                );
                last_emit = Instant::now();
            }
        }
        file.flush().map_err(|e| format!("刷新文件失败: {e}"))?;
        drop(file);
        fs::rename(&tmp_path, &final_path).map_err(|e| format!("保存目标文件失败: {e}"))?;

        let mut tagged = false;
        if options.embed_tags.unwrap_or(true) {
            let _ = app.emit(
                "echo-sys://audio-download-progress",
                AudioDownloadProgressEvent {
                    task_id: options.task_id.clone(),
                    received_bytes: received,
                    total_bytes: total_bytes.max(received),
                    speed_bytes_per_sec: 0,
                    stage: "tagging".to_string(),
                },
            );

            let cover_bytes = if let Some(cover_url) = options
                .cover_url
                .as_deref()
                .map(str::trim)
                .filter(|u| u.starts_with("http"))
            {
                client
                    .get(cover_url)
                    .send()
                    .await
                    .ok()
                    .and_then(|r| if r.status().is_success() { Some(r) } else { None })
                    .map(|r| async move { r.bytes().await.ok().map(|b| b.to_vec()) })
            } else {
                None
            };
            let resolved_cover = match cover_bytes {
                Some(fut) => fut.await,
                None => None,
            };

            let fp = final_path.clone();
            let title = options.title.clone();
            let artist = options.artist.clone();
            let album = options.album.clone();
            let lyrics = options.lyrics_text.clone();
            tagged = tokio::task::spawn_blocking(move || {
                write_audio_tags(
                    &fp,
                    title.as_deref(),
                    artist.as_deref(),
                    album.as_deref(),
                    resolved_cover.as_deref(),
                    lyrics.as_deref(),
                )
            })
            .await
            .unwrap_or(false);
        }

        let mut lrc_written = false;
        if options.write_lrc.unwrap_or(false) {
            if let Some(lrc) = options
                .lrc_content
                .as_deref()
                .filter(|s| !s.trim().is_empty())
            {
                let lrc_path = target_dir.join(format!("{clean_name}.lrc"));
                if fs::write(&lrc_path, lrc.as_bytes()).is_ok() {
                    lrc_written = true;
                }
            }
        }

        Ok((received, tagged, lrc_written))
    }
    .await;

    downloads.tasks.remove(&options.task_id);
    if download_res.is_err() {
        let _ = fs::remove_file(&tmp_path);
    }

    let (bytes_written, tagged, lrc_written) = download_res?;
    let uri = format!("file://{}", final_path.to_string_lossy().replace('\\', "/"));

    Ok(DownloadAudioFileResult {
        skipped: false,
        saved_path: final_path.to_string_lossy().to_string(),
        content_uri: uri,
        bytes_written,
        tagged,
        lrc_written,
    })
}

#[tauri::command]
pub fn echo_sys_cancel_download(
    downloads: State<'_, DownloadState>,
    task_id: String,
) -> CancelResult {
    CancelResult {
        cancelled: downloads.cancel(&task_id),
    }
}

pub fn probe_upload_file_sync(path: &Path) -> Result<UploadAudioProbeResult, String> {
    if !path.is_file() {
        return Err("文件不存在或无法读取".to_string());
    }
    let meta = fs::metadata(path).map_err(|e| format!("读取文件信息失败: {e}"))?;
    let size_bytes = meta.len();
    let file_name = path
        .file_name()
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_else(|| "audio.mp3".to_string());
    let ext = path
        .extension()
        .and_then(|e| e.to_str())
        .map(|e| e.to_lowercase())
        .unwrap_or_default();
    let stem = path
        .file_stem()
        .map(|s| s.to_string_lossy().to_string())
        .unwrap_or_else(|| file_name.clone());

    let supported = CLOUD_UPLOAD_EXTENSIONS.contains(&ext.as_str());
    let too_large = size_bytes == 0 || size_bytes > MAX_CLOUD_UPLOAD_BYTES;

    let mut title = stem;
    let mut artist = String::new();
    let mut album = String::new();
    let mut duration_ms = 0u64;
    let mut bitrate_kbps = 0u32;

    if supported && !too_large {
        if let Ok(tagged) = Probe::open(path).and_then(|p| p.read()) {
            duration_ms = tagged.properties().duration().as_millis() as u64;
            bitrate_kbps = tagged.properties().audio_bitrate().unwrap_or(0);
            if let Some(tag) = tagged.primary_tag().or_else(|| tagged.first_tag()) {
                if let Some(t) = tag.title().filter(|v| !v.trim().is_empty()) {
                    title = t.trim().to_string();
                }
                if let Some(a) = tag.artist().filter(|v| !v.trim().is_empty()) {
                    artist = a.trim().to_string();
                }
                if let Some(al) = tag.album().filter(|v| !v.trim().is_empty()) {
                    album = al.trim().to_string();
                }
            }
        }
    }

    let md5 = if supported && !too_large {
        let mut f = File::open(path).map_err(|e| format!("打开文件计算 MD5 失败: {e}"))?;
        let mut hasher = Md5::new();
        let mut buf = vec![0u8; 64 * 1024];
        loop {
            let n = f.read(&mut buf).map_err(|e| format!("读取文件失败: {e}"))?;
            if n == 0 {
                break;
            }
            hasher.update(&buf[..n]);
        }
        hex::encode(hasher.finalize())
    } else {
        String::new()
    };

    Ok(UploadAudioProbeResult {
        path: path.to_string_lossy().to_string(),
        file_name,
        ext,
        size_bytes,
        md5,
        title,
        artist,
        album,
        duration_ms,
        bitrate_kbps,
        too_large,
        supported,
    })
}

pub fn read_file_slice_base64_sync(
    path: &Path,
    offset: u64,
    length: usize,
) -> Result<FileSliceBase64Result, String> {
    if !path.is_file() {
        return Err("文件不存在".to_string());
    }
    let meta = fs::metadata(path).map_err(|e| format!("读取文件大小失败: {e}"))?;
    let total = meta.len();
    if offset >= total || length == 0 {
        return Ok(FileSliceBase64Result {
            base64: String::new(),
            bytes_read: 0,
            eof: true,
        });
    }
    let want = length.min(MAX_UPLOAD_SLICE_BYTES).min((total - offset) as usize);
    let mut file = File::open(path).map_err(|e| format!("打开文件失败: {e}"))?;
    file.seek(SeekFrom::Start(offset))
        .map_err(|e| format!("定位文件切片失败: {e}"))?;
    let mut buf = vec![0u8; want];
    let mut total_read = 0usize;
    while total_read < want {
        let n = file
            .read(&mut buf[total_read..])
            .map_err(|e| format!("读取文件切片失败: {e}"))?;
        if n == 0 {
            break;
        }
        total_read += n;
    }
    buf.truncate(total_read);
    let eof = offset + (total_read as u64) >= total;
    Ok(FileSliceBase64Result {
        base64: BASE64.encode(&buf),
        bytes_read: total_read,
        eof,
    })
}

pub fn scan_folder_upload_paths_sync(folder: &Path) -> Result<ScanUploadFolderResult, String> {
    if !folder.is_dir() {
        return Err("所选路径不是有效文件夹".to_string());
    }
    let mut paths = Vec::new();
    let mut skipped_too_large = 0usize;
    let mut skipped_unsupported = 0usize;
    for entry in WalkDir::new(folder).follow_links(false).into_iter().flatten() {
        if paths.len() >= 500 {
            break;
        }
        if !entry.file_type().is_file() {
            continue;
        }
        let p = entry.path();
        let ext = p
            .extension()
            .and_then(|e| e.to_str())
            .map(|e| e.to_lowercase())
            .unwrap_or_default();
        if !CLOUD_UPLOAD_EXTENSIONS.contains(&ext.as_str()) {
            skipped_unsupported += 1;
            continue;
        }
        let len = fs::metadata(p).map(|m| m.len()).unwrap_or(0);
        if len == 0 || len > MAX_CLOUD_UPLOAD_BYTES {
            skipped_too_large += 1;
            continue;
        }
        paths.push(p.to_string_lossy().to_string());
    }
    Ok(ScanUploadFolderResult {
        paths,
        skipped_too_large,
        skipped_unsupported,
    })
}

#[tauri::command]
pub async fn echo_sys_probe_upload_file(path: String) -> Result<UploadAudioProbeResult, String> {
    let clean = normalize_local_fs_path_basic(&path);
    tokio::task::spawn_blocking(move || probe_upload_file_sync(Path::new(&clean)))
        .await
        .map_err(|e| format!("探针任务失败: {e}"))?
}

#[tauri::command]
pub async fn echo_sys_read_file_slice_base64(
    path: String,
    offset: u64,
    length: usize,
) -> Result<FileSliceBase64Result, String> {
    let clean = normalize_local_fs_path_basic(&path);
    tokio::task::spawn_blocking(move || read_file_slice_base64_sync(Path::new(&clean), offset, length))
        .await
        .map_err(|e| format!("读取分片任务失败: {e}"))?
}

#[tauri::command]
pub async fn echo_sys_scan_folder_upload_paths(
    folder_path: String,
) -> Result<ScanUploadFolderResult, String> {
    let clean = normalize_local_fs_path_basic(&folder_path);
    tokio::task::spawn_blocking(move || scan_folder_upload_paths_sync(Path::new(&clean)))
        .await
        .map_err(|e| format!("扫描文件夹任务失败: {e}"))?
}

fn normalize_local_fs_path_basic(raw: &str) -> String {
    let trimmed = raw.trim();
    if let Some(stripped) = trimmed.strip_prefix("file:///") {
        if stripped.len() >= 2 && stripped.as_bytes()[1] == b':' {
            return stripped.replace('/', "\\");
        }
        return format!("/{stripped}");
    }
    if let Some(stripped) = trimmed.strip_prefix("file://") {
        if stripped.len() >= 2 && stripped.as_bytes()[1] == b':' {
            return stripped.replace('/', "\\");
        }
        return stripped.to_string();
    }
    trimmed.to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sanitizes_windows_forbidden_filename_chars() {
        assert_eq!(sanitize_file_name("周杰伦 - 晴天: Live*?.flac"), "周杰伦 - 晴天_ Live__.flac");
        assert_eq!(sanitize_file_name("   ...  "), "MELUNE_Track");
    }

    #[test]
    fn discovers_sidecar_cover_and_generates_inline_data_url() {
        let dir = std::env::temp_dir().join(format!("melune_cover_test_{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        let audio = dir.join("song.flac");
        let cover = dir.join("cover.png");
        fs::write(&audio, b"fake").unwrap();
        fs::write(&cover, [0x89u8, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]).unwrap();

        let (found_path, inline_url) = find_sidecar_cover(&audio);
        assert!(found_path.unwrap().ends_with("cover.png"));
        assert!(inline_url.unwrap().starts_with("data:image/png;base64,"));

        // Non-image files are safely rejected by read_cover_file_as_data_url
        assert!(read_cover_file_as_data_url(&audio).is_none());

        let _ = fs::remove_dir_all(&dir);
    }

    #[test]
    fn streams_upload_md5_and_exact_slices() {
        let dir = std::env::temp_dir().join(format!("melune_upload_slice_test_{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        let sample = dir.join("demo_track.mp3");
        let payload = b"hello melune cloud streaming upload!";
        fs::write(&sample, payload).unwrap();

        let probe = probe_upload_file_sync(&sample).unwrap();
        assert!(probe.supported);
        assert!(!probe.too_large);
        assert_eq!(probe.size_bytes, payload.len() as u64);
        assert_eq!(probe.md5.len(), 32);
        // Verify MD5 against direct digest
        let mut h = Md5::new();
        h.update(payload);
        assert_eq!(probe.md5, hex::encode(h.finalize()));

        let s1 = read_file_slice_base64_sync(&sample, 0, 12).unwrap();
        assert_eq!(s1.bytes_read, 12);
        assert!(!s1.eof);
        assert_eq!(BASE64.decode(&s1.base64).unwrap(), &payload[..12]);

        let s2 = read_file_slice_base64_sync(&sample, 12, 1024).unwrap();
        assert_eq!(s2.bytes_read, payload.len() - 12);
        assert!(s2.eof);
        assert_eq!(BASE64.decode(&s2.base64).unwrap(), &payload[12..]);

        let scanned = scan_folder_upload_paths_sync(&dir).unwrap();
        assert_eq!(scanned.paths.len(), 1);
        assert_eq!(scanned.skipped_too_large, 0);

        let _ = fs::remove_dir_all(&dir);
    }
}
