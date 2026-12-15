#![windows_subsystem = "windows"]
use tao::{
    dpi::LogicalSize,
    event::{Event, WindowEvent},
    event_loop::{ControlFlow, EventLoop},
    window::WindowBuilder,
};
fn main() {
    let event_loop = EventLoop::new();
    let window = WindowBuilder::new()
        .with_title("Sela 3D")
        .with_inner_size(LogicalSize::new(1280., 800.))
        .with_min_inner_size(LogicalSize::new(720., 420.))
        .build(&event_loop)
        .unwrap();
    let path = std::path::PathBuf::from(std::env::var_os("LOCALAPPDATA").unwrap()).join("Sela3D");
    std::fs::create_dir_all(&path).unwrap();
    let page = path.join("editor.html");
    std::fs::write(&page, include_bytes!("../../dist/index.html")).unwrap();
    let url = url::Url::from_file_path(&page).unwrap();
    let mut context = wry::WebContext::new(Some(path.join("profile")));
    let _view = wry::WebViewBuilder::new_with_web_context(&mut context)
        .with_url(url.as_str())
        .with_ipc_handler(|req| {
            let code = req.body();
            if code.len() == 64 && code.bytes().all(|ch| ch.is_ascii_hexdigit()) {
                let _ = open::that_detached(format!("https://sela3d.vercel.app/login.html#{code}"));
            }
        })
        .with_navigation_handler(|uri| uri.starts_with("file:") || uri.starts_with("blob:"))
        .build(&window)
        .unwrap();
    event_loop.run(move |event, _, flow| {
        *flow = ControlFlow::Wait;
        if let Event::WindowEvent {
            event: WindowEvent::CloseRequested,
            ..
        } = event
        {
            *flow = ControlFlow::Exit
        }
    });
}
