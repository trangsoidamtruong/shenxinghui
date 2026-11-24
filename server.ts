import compression from 'compression';
import express from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const server = http.createServer(app);

  app.use(compression());
  app.use(express.json());

  app.post('/api/feedback', async (req, res) => {
    try {
      const { message, email, source } = req.body || {};
      const trimmedMessage = typeof message === 'string' ? message.trim() : '';
      const trimmedEmail = typeof email === 'string' ? email.trim() : '';

      if (!trimmedMessage) {
        return res.status(400).json({ ok: false, error: 'Nội dung góp ý không được để trống.' });
      }

      const payload: Record<string, string> = {
        message: trimmedMessage,
        sender_email: trimmedEmail || 'Không cung cấp (Người dùng ẩn danh)',
        source: source || 'Hòm thư trạm Moonstride (TSDT)',
        time: new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }),
        _subject: `[TSDT Moonstride] Thư góp ý mới từ ${trimmedEmail || 'Độc giả ẩn danh'}`,
        _captcha: 'false',
        _template: 'table',
      };

      if (trimmedEmail) {
        payload.email = trimmedEmail;
        payload._replyto = trimmedEmail;
      }

      const response = await fetch('https://formsubmit.co/ajax/cuoironghaisao@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Origin': 'https://formsubmit.co',
          'Referer': 'https://formsubmit.co/',
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json().catch(() => ({}))) as { success?: string | boolean; message?: string };
      const isSuccess = data?.success === 'true' || data?.success === true;
      const isActivation = typeof data?.message === 'string' && data.message.includes('Activate Form');

      if (response.ok || isSuccess || isActivation) {
        return res.json({
          ok: true,
          message: 'Tín hiệu đã được gửi tới hòm thư!',
          needsActivation: isActivation,
        });
      }

      return res.status(502).json({
        ok: false,
        error: data?.message || 'Không thể chuyển tiếp thư tới máy chủ mail.',
      });
    } catch (err: unknown) {
      const errMessage = err instanceof Error ? err.message : String(err);
      console.error('Feedback forward error:', errMessage);
      return res.status(500).json({ ok: false, error: 'Lỗi hệ thống khi gửi thư góp ý.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use((req, _res, next) => {
      if (req.url && req.url.startsWith('/src/')) {
        vite.moduleGraph.invalidateAll();
      }
      next();
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(import.meta.dirname, 'dist');
    app.use(
      express.static(distPath, {
        etag: true,
        setHeaders(res, filePath) {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.endsWith('/index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (
            normalized.includes('/assets/') &&
            !normalized.includes('/assets/aistudio/')
          ) {
            // Content-hashed Vite JS/CSS bundles can be cached immutably for 1 year
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else {
            // Images, media, and JSON archives cached for 1 day
            res.setHeader('Cache-Control', 'public, max-age=86400');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`Port ${PORT} is busy, retrying in 500ms...`);
      setTimeout(() => {
        server.close();
        server.listen(PORT, '0.0.0.0');
      }, 500);
    } else {
      console.error('Server error:', err);
    }
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 200);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
