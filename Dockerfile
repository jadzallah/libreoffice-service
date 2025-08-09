FROM debian:bookworm

# Install LibreOffice and required dependencies
RUN apt-get update && \
    apt-get install -y \
    libreoffice \
    libreoffice-writer \
    libreoffice-calc \
    libreoffice-impress \
    fonts-dejavu \
    fonts-liberation \
    fonts-noto \
    curl \
    nodejs \
    npm && \
    apt-get clean && \
    rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /srv

# Copy package.json and install dependencies
COPY package.json /srv/package.json
RUN npm install

# Copy server file
COPY server.js /srv/server.js

# Create non-root user for security
RUN useradd -m app && chown -R app:app /srv
USER app

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Start the server
CMD ["node", "server.js"]