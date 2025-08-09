# LibreOffice Document Conversion Service

A Docker-based service that provides LibreOffice document conversion capabilities via REST API.

## Features

- Convert DOCX to PDF with high fidelity
- Convert DOCX to HTML for web display
- Convert PDF to DOCX (limited capability)
- Health check endpoint
- Proper error handling and logging

## API Endpoints

### Health Check
```
GET /health
```
Returns service status and timestamp.

### DOCX to PDF
```
POST /convert/docx-to-pdf
Content-Type: multipart/form-data
Body: file (DOCX file)
```
Returns PDF file as binary data.

### DOCX to HTML
```
POST /convert/docx-to-html
Content-Type: multipart/form-data
Body: file (DOCX file)
```
Returns HTML content as text.

### PDF to DOCX
```
POST /convert/pdf-to-docx
Content-Type: multipart/form-data
Body: file (PDF file)
```
Returns DOCX file as binary data (limited capability).

## Deployment Options

### Option 1: Railway
1. Create a new Railway project
2. Connect your GitHub repository
3. Railway will automatically detect the Dockerfile
4. Set any required environment variables
5. Deploy

### Option 2: Render
1. Create a new Web Service on Render
2. Connect your repository
3. Set the following:
   - Environment: Docker
   - Dockerfile path: `libreoffice-service/Dockerfile`
   - Port: 3000
4. Deploy

### Option 3: Fly.io
1. Install flyctl CLI
2. Run `fly launch` in the libreoffice-service directory
3. Configure fly.toml as needed
4. Run `fly deploy`

### Option 4: Local Development
```bash
cd libreoffice-service
npm install
node server.js
```

## Usage in FormaDoc

Set the `VITE_LO_API_BASE` environment variable in your Replit project to point to your deployed service:

```
VITE_LO_API_BASE=https://your-service-url.com
```

Then use the LibreOffice integration in your frontend:

```typescript
import { docxToPdf, docxToHtml } from '@/lib/libreoffice';

// Convert DOCX to PDF
const pdfBlob = await docxToPdf(docxFile);

// Convert DOCX to HTML for editing
const htmlContent = await docxToHtml(docxFile);
```

## Resource Requirements

- Memory: 1GB minimum, 2GB recommended
- CPU: 1 core minimum
- Disk: 2GB for LibreOffice and temporary files
- Network: HTTP/HTTPS access required

## Security Notes

- CORS is currently set to allow all origins (`*`) - configure for production
- File size limit is set to 25MB
- Temporary files are cleaned up after conversion
- Service runs as non-root user inside container