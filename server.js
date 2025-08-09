import express from "express";
import fileUpload from "express-fileupload";
import cors from "cors";
import { execFile } from "child_process";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "fs";
import os from "os";
import path from "path";

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({ 
  origin: "*", // Configure for production
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"]
}));

app.use(fileUpload({ 
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB
  abortOnLimit: true,
  responseOnLimit: "File size limit exceeded (25MB max)"
}));

// Utility function to run LibreOffice commands
function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    console.log(`Running: ${cmd} ${args.join(' ')}`);
    execFile(cmd, args, { ...opts, timeout: 90000 }, (err, stdout, stderr) => {
      if (err) {
        console.error('Command failed:', err);
        console.error('Stderr:', stderr);
        return reject(new Error(`Command failed: ${stderr || err.message}`));
      }
      resolve({ stdout, stderr });
    });
  });
}

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "healthy", 
    service: "LibreOffice Converter",
    timestamp: new Date().toISOString()
  });
});

// Convert DOCX to PDF
app.post("/convert/docx-to-pdf", async (req, res) => {
  let tmpDir = null;
  try {
    if (!req.files?.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const file = req.files.file;
    console.log(`Converting DOCX to PDF: ${file.name} (${file.size} bytes)`);

    // Create temporary directory
    tmpDir = mkdtempSync(path.join(os.tmpdir(), "lo-docx-pdf-"));
    const inPath = path.join(tmpDir, file.name);
    
    // Write uploaded file
    writeFileSync(inPath, file.data);

    // Convert using LibreOffice
    await run("soffice", [
      "--headless",
      "--nologo",
      "--norestore",
      "--convert-to", "pdf:writer_pdf_Export",
      "--outdir", tmpDir,
      inPath
    ]);

    // Read converted PDF
    const outPath = inPath.replace(/\.[^.]+$/, ".pdf");
    const pdfData = readFileSync(outPath);

    res.type("application/pdf");
    res.setHeader('Content-Disposition', `attachment; filename="${file.name.replace(/\.[^.]+$/, '.pdf')}"`);
    res.send(pdfData);

    console.log(`Conversion completed: ${file.name} -> PDF`);
  } catch (error) {
    console.error('DOCX to PDF conversion error:', error);
    res.status(500).json({ error: error.message });
  } finally {
    if (tmpDir) {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});

// Convert DOCX to HTML
app.post("/convert/docx-to-html", async (req, res) => {
  let tmpDir = null;
  try {
    if (!req.files?.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const file = req.files.file;
    console.log(`Converting DOCX to HTML: ${file.name} (${file.size} bytes)`);

    // Create temporary directory
    tmpDir = mkdtempSync(path.join(os.tmpdir(), "lo-docx-html-"));
    const inPath = path.join(tmpDir, file.name);
    
    // Write uploaded file
    writeFileSync(inPath, file.data);

    // Convert using LibreOffice
    await run("soffice", [
      "--headless",
      "--nologo",
      "--norestore",
      "--convert-to", "html:XHTML Writer File",
      "--outdir", tmpDir,
      inPath
    ]);

    // Read converted HTML
    const outPath = inPath.replace(/\.[^.]+$/, ".html");
    const htmlData = readFileSync(outPath, 'utf-8');

    res.type("text/html; charset=utf-8");
    res.send(htmlData);

    console.log(`Conversion completed: ${file.name} -> HTML`);
  } catch (error) {
    console.error('DOCX to HTML conversion error:', error);
    res.status(500).json({ error: error.message });
  } finally {
    if (tmpDir) {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});

// Convert PDF to DOCX (if possible with LibreOffice)
app.post("/convert/pdf-to-docx", async (req, res) => {
  let tmpDir = null;
  try {
    if (!req.files?.file) {
      return res.status(400).json({ error: "No file provided" });
    }

    const file = req.files.file;
    console.log(`Converting PDF to DOCX: ${file.name} (${file.size} bytes)`);

    // Create temporary directory
    tmpDir = mkdtempSync(path.join(os.tmpdir(), "lo-pdf-docx-"));
    const inPath = path.join(tmpDir, file.name);
    
    // Write uploaded file
    writeFileSync(inPath, file.data);

    // Try to convert using LibreOffice Draw (limited PDF import)
    await run("soffice", [
      "--headless",
      "--nologo",
      "--norestore",
      "--convert-to", "docx:Office Open XML Text",
      "--outdir", tmpDir,
      inPath
    ]);

    // Read converted DOCX
    const outPath = inPath.replace(/\.[^.]+$/, ".docx");
    const docxData = readFileSync(outPath);

    res.type("application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.setHeader('Content-Disposition', `attachment; filename="${file.name.replace(/\.[^.]+$/, '.docx')}"`);
    res.send(docxData);

    console.log(`Conversion completed: ${file.name} -> DOCX`);
  } catch (error) {
    console.error('PDF to DOCX conversion error:', error);
    res.status(500).json({ 
      error: "PDF to DOCX conversion failed. LibreOffice has limited PDF import capabilities.",
      details: error.message 
    });
  } finally {
    if (tmpDir) {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`LibreOffice converter service running on port ${PORT}`);
  console.log(`Health check available at: http://localhost:${PORT}/health`);
});