use axum::{
    body::Body,
    http::StatusCode,
    response::{IntoResponse, Response},
};
use std::{collections::HashMap, path::Path};
use tokio::{fs::File, io::AsyncReadExt};
use tokio_util::io::ReaderStream;

pub async fn send(uri: &str, accept: &str, closed: bool) -> Result<Response, StatusCode> {
    let name = if uri == "/" {
        "index.html"
    } else {
        uri.strip_prefix('/').ok_or(StatusCode::NOT_FOUND)?
    };
    if name
        .split('/')
        .any(|s| s.is_empty() || s == "." || s == ".." || s.contains(['\\', ':', '%']))
    {
        return Err(StatusCode::NOT_FOUND);
    }
    let mime = match name.rsplit('.').next().unwrap() {
        "html" => "text/html",
        "js" | "mjs" => "text/javascript",
        "css" => "text/css",
        "json" => "application/json",
        "flac" => "audio/flac",
        "wav" => "audio/wav",
        "ogg" => "audio/ogg",
        "wasm" => "application/wasm",
        "bin" => "application/octet-stream",
        "svg" => "image/svg+xml",
        "jpg" => "image/jpeg",
        "png" => "image/png",
        "webp" => "image/webp",
        "webm" => "video/webm",
        "woff" => "font/woff",
        "woff2" => "font/woff2",
        "glb" => "model/gltf-binary",
        _ => return Err(StatusCode::NOT_FOUND),
    };
    let missing = if uri == "/" {
        StatusCode::SERVICE_UNAVAILABLE
    } else {
        StatusCode::NOT_FOUND
    };
    let root = Path::new("dist").canonicalize().map_err(|_| missing)?;
    let path = root.join(name);
    if !path
        .canonicalize()
        .is_ok_and(|p| p.starts_with(&root) && p.is_file())
    {
        return Err(missing);
    }
    let header = accept.to_ascii_lowercase();
    let weights: HashMap<_, _> = header
        .split(',')
        .map(|s| {
            let (name, q) = s.split_once(';').unwrap_or((s, "q=1"));
            (
                name.trim(),
                q.trim()
                    .strip_prefix("q=")
                    .and_then(|v| v.parse::<f32>().ok())
                    .unwrap_or(0.),
            )
        })
        .collect();
    let mut best = 0.;
    let mut selected = None;
    for (encoding, suffix) in [("br", ".br"), ("gzip", ".gz"), ("identity", "")] {
        let wildcard = weights.get("*").copied();
        let fallback = if encoding == "identity" && wildcard != Some(0.) {
            1.
        } else {
            wildcard.unwrap_or(0.)
        };
        let weight = weights.get(encoding).copied().unwrap_or(fallback);
        if weight > best && weight <= 1. {
            let candidate = root.join(format!("{name}{suffix}"));
            if let Ok(p) = candidate.canonicalize()
                && p.starts_with(&root)
                && p.is_file()
            {
                best = weight;
                selected = Some((encoding, p));
            }
        }
    }
    let (encoding, path) = selected.ok_or(StatusCode::NOT_ACCEPTABLE)?;
    let file = File::open(path).await.map_err(|_| missing)?;
    let len = file.metadata().await.map_err(|_| missing)?.len();
    let mut resp = Body::from_stream(ReaderStream::new(file.take(len))).into_response();
    let h = resp.headers_mut();
    h.insert("content-length", len.into());
    h.insert("content-type", mime.parse().unwrap());
    h.insert("vary", "Accept-Encoding".parse().unwrap());
    if encoding != "identity" {
        h.insert("content-encoding", encoding.parse().unwrap());
    }
    if !closed
        && name.starts_with("assets/")
        && name.rsplit_once('.').is_some_and(|(stem, _)| {
            stem.split_once('-')
                .is_some_and(|(_, hash)| hash.len() >= 8)
        })
    {
        h.insert(
            "cache-control",
            "private, max-age=31536000, immutable".parse().unwrap(),
        );
    }
    Ok(resp)
}
