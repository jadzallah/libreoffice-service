# LibreOffice Service Deployment

This directory contains a complete LibreOffice document conversion service ready for deployment.

## What this service provides:

- **DOCX → PDF**: High-quality conversion preserving formatting
- **DOCX → HTML**: Clean HTML for web editing  
- **PDF → DOCX**: Limited conversion capability
- **Health monitoring**: `/health` endpoint for status checks
- **File size limit**: 25MB maximum per conversion
- **Security**: Non-root container execution

## Quick Deploy Commands:

### Railway
```bash
# From this directory
railway login
railway create libreoffice-service
railway up
```

### Render
1. Upload this directory to GitHub
2. Create new Web Service on Render
3. Set Environment: Docker
4. Deploy

### Fly.io
```bash
# From this directory
fly launch
fly deploy
```

## Environment Variables:

No environment variables required for basic operation.

Optional:
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode

## After deployment:

1. Test health: `curl https://your-service-url.com/health`
2. Add service URL to your FormaDoc project as `VITE_LO_API_BASE`
3. Upload documents to see LibreOffice integration in action

## Service Endpoints:

- `GET /health` - Health check
- `POST /convert/docx-to-pdf` - Convert DOCX to PDF
- `POST /convert/docx-to-html` - Convert DOCX to HTML  
- `POST /convert/pdf-to-docx` - Convert PDF to DOCX (limited)

## Resource Requirements:

- **Memory**: 1GB minimum, 2GB recommended
- **CPU**: 1 core minimum
- **Storage**: 2GB for LibreOffice and temp files