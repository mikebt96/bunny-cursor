import Foundation

let root = URL(fileURLWithPath: "Resources", isDirectory: true)
var script = try String(contentsOf: root.appendingPathComponent("animation.js"), encoding: .utf8)
let sprites = root.appendingPathComponent("sprites")
for file in try FileManager.default.contentsOfDirectory(at: sprites, includingPropertiesForKeys: nil)
where file.pathExtension == "png" {
    let encoded = try Data(contentsOf: file).base64EncodedString()
    script = script.replacingOccurrences(of: "sprites/" + file.lastPathComponent, with: "data:image/png;base64," + encoded)
}
let template = try String(contentsOf: root.appendingPathComponent("Desktop.html"), encoding: .utf8)
let html = template.replacingOccurrences(of: "<script src=\"animation.js\"></script>", with: "<script>" + script + "</script>")
try html.write(toFile: CommandLine.arguments[1], atomically: true, encoding: .utf8)
