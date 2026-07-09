import Foundation
import Vision
import AppKit

func ocrImage(atPath path: String) -> String {
    guard let nsImage = NSImage(contentsOfFile: path) else { return "" }
    guard let tiff = nsImage.tiffRepresentation else { return "" }
    guard let bitmap = NSBitmapImageRep(data: tiff) else { return "" }
    guard let cgImage = bitmap.cgImage else { return "" }

    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .fast
    request.usesLanguageCorrection = true

    let handler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    do {
        try handler.perform([request])
    } catch {
        return ""
    }

    guard let results = request.results else { return "" }
    let lines = results.compactMap { $0.topCandidates(1).first?.string }
    return lines.joined(separator: "\n")
}

if CommandLine.arguments.count < 2 {
    print("")
    exit(0)
}

let path = CommandLine.arguments[1]
print(ocrImage(atPath: path))swiftc ocr.swift -o ocr