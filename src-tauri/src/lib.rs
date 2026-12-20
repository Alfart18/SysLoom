use serde::Serialize;
use sha2::{Digest, Sha256};
use std::fs::File;
use std::io::{BufReader, Read};
use std::sync::Mutex;
use sysinfo::System;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, WindowEvent,
};

struct AppState {
    sys: Mutex<System>,
}

#[derive(Serialize)]
struct NativeSystemSnapshot {
    hostname: String,
    os_name: String,
    os_version: String,
    cpu_usage: f32,
    cpu_cores: usize,
    ram_used_gb: f64,
    ram_total_gb: f64,
    ram_percent: f64,
    uptime_hours: f64,
}

#[tauri::command]
fn get_system_snapshot(state: tauri::State<'_, AppState>) -> Result<NativeSystemSnapshot, String> {
    let mut sys = state.sys.lock().map_err(|_| "State lock failed".to_string())?;
    sys.refresh_cpu_usage();
    sys.refresh_memory();

    let total_bytes = sys.total_memory() as f64;
    let used_bytes = sys.used_memory() as f64;
    let total_gb = total_bytes / (1024.0 * 1024.0 * 1024.0);
    let used_gb = used_bytes / (1024.0 * 1024.0 * 1024.0);
    let ram_percent = if total_bytes > 0.0 {
        (used_bytes / total_bytes) * 100.0
    } else {
        0.0
    };

    Ok(NativeSystemSnapshot {
        hostname: System::host_name().unwrap_or_else(|| "UNKNOWN".to_string()),
        os_name: System::name().unwrap_or_else(|| "OS".to_string()),
        os_version: System::os_version().unwrap_or_default(),
        cpu_usage: sys.global_cpu_usage(),
        cpu_cores: sys.cpus().len(),
        ram_used_gb: (used_gb * 100.0).round() / 100.0,
        ram_total_gb: (total_gb * 100.0).round() / 100.0,
        ram_percent: (ram_percent * 10.0).round() / 10.0,
        uptime_hours: ((System::uptime() as f64 / 3600.0) * 100.0).round() / 100.0,
    })
}

#[tauri::command]
fn hash_file_sha256(path: String) -> Result<String, String> {
    let file = File::open(&path).map_err(|e| format!("Failed to open file: {e}"))?;
    let mut reader = BufReader::new(file);
    let mut hasher = Sha256::new();
    let mut buf = [0u8; 65536];
    loop {
        let n = reader.read(&mut buf).map_err(|e| format!("Read error: {e}"))?;
        if n == 0 {
            break;
        }
        hasher.update(&buf[..n]);
    }
    Ok(hex::encode(hasher.finalize()))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let mut initial_sys = System::new_all();
    initial_sys.refresh_all();

    tauri::Builder::default()
        .manage(AppState {
            sys: Mutex::new(initial_sys),
        })
        .setup(|app| {
            let show = MenuItem::with_id(app, "show", "Open SysLoom", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;

            if let Some(icon) = app.default_window_icon().cloned() {
                let _ = TrayIconBuilder::new()
                    .icon(icon)
                    .tooltip("SysLoom Lite (Rust + WebView2)")
                    .menu(&menu)
                    .on_menu_event(|app, event| match event.id.as_ref() {
                        "show" => {
                            if let Some(w) = app.get_webview_window("main") {
                                let _ = w.show();
                                let _ = w.set_focus();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    })
                    .on_tray_icon_event(|tray, event| {
                        if let TrayIconEvent::Click {
                            button: MouseButton::Left,
                            button_state: MouseButtonState::Up,
                            ..
                        } = event
                        {
                            let app = tray.app_handle();
                            if let Some(w) = app.get_webview_window("main") {
                                let _ = w.show();
                                let _ = w.set_focus();
                            }
                        }
                    })
                    .build(app);
            }

            Ok(())
        })
        .on_window_event(|window, event| {
            if let WindowEvent::CloseRequested { api, .. } = event {
                let _ = window.hide();
                api.prevent_close();
            }
        })
        .invoke_handler(tauri::generate_handler![get_system_snapshot, hash_file_sha256])
        .run(tauri::generate_context!())
        .expect("error while running SysLoom Lite");
}
