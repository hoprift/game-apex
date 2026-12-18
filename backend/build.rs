use std::{path::Path, process::Command};

fn main() {
    // The Docker Rust stage receives the bundles from the Node build stage.
    if Path::new("bundle.mjs").exists() {
        println!("cargo:rerun-if-changed=bundle.mjs");
        let output = Command::new("node")
            .arg("bundle.mjs")
            .arg("--dependencies")
            .output()
            .expect("Node.js is required to bundle the game rules");
        assert!(
            output.status.success(),
            "Run npm ci in racing before building. {}",
            String::from_utf8_lossy(&output.stderr)
        );
        for path in String::from_utf8(output.stdout).unwrap().lines() {
            if Path::new(path).is_file() {
                println!("cargo:rerun-if-changed={path}");
            }
        }
    }
    for file in ["target/lobby.js", "target/simulation.js"] {
        assert!(Path::new(file).exists(), "Missing game bundle {file}");
        println!("cargo:rerun-if-changed={file}");
    }
}
