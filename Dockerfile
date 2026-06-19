# Stage 1: Build the Vite frontend application
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend

# Install dependencies
COPY frontend/package*.json ./
RUN npm install

# Build the frontend with relative API path
# Because both frontend and backend run on the same server/port,
# the frontend can simply fetch from /api/chat.
ENV VITE_API_URL=/api/chat
COPY frontend/ .
RUN npm run build

# Stage 2: Setup backend and serve frontend
FROM node:20-alpine
WORKDIR /app

# Set environment to production and use HuggingFace default port
ENV NODE_ENV=production
ENV PORT=7860

# Install backend dependencies
COPY backend/package*.json ./backend/
RUN cd backend && npm install --production

# Copy backend source code
COPY backend/ ./backend/

# Copy built frontend from Stage 1 into the location expected by backend
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist

# Expose the HuggingFace Spaces port
EXPOSE 7860

# Run the server
CMD ["node", "backend/server.js"]
