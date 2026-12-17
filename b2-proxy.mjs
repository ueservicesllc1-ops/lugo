import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fetch from 'node-fetch';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import path, { dirname } from 'path';
import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import ffmpeg from 'fluent-ffmpeg';
import ffmpegStatic from 'ffmpeg-static';
import os from 'os';

ffmpeg.setFfmpegPath(ffmpegStatic);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const distPath = path.join(__dirname, 'dist');
const BUILD_STAMP = new Date().toISOString();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const PORT = process.env.PORT || 3001;

app.use(cors({
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Range'],
    exposedHeaders: ['Content-Length', 'Content-Range', 'Accept-Ranges'],
    credentials: true
}));
app.use(express.json({ limit: '5gb' }));
app.use(express.urlencoded({ limit: '5gb', extended: true }));

const B2_KEY_ID = process.env.B2_KEY_ID;
const B2_APPLICATION_KEY = process.env.B2_APPLICATION_KEY;
const B2_BUCKET_ID = process.env.B2_BUCKET_ID;
const B2_BUCKET_NAME = process.env.B2_BUCKET_NAME;

console.log("🔧 B2 Config:", { 
    hasKeyId: !!B2_KEY_ID, 
    hasAppKey: !!B2_APPLICATION_KEY, 
    bucketId: B2_BUCKET_ID,
    bucketName: B2_BUCKET_NAME 
});

let b2AuthToken = null;
let b2ApiUrl = null;
let b2DownloadUrl = null;
let b2AccountId = null;
let b2ResolvedBucketName = null;
let b2ResolvedBucketId = null;

const REQUIRED_ENV = ['B2_KEY_ID', 'B2_APPLICATION_KEY', 'B2_BUCKET_ID', 'B2_BUCKET_NAME'];
const missingEnv = REQUIRED_ENV.filter((k) => !process.env[k]);
if (missingEnv.length > 0) {
    throw new Error(`[B2 CONFIG] Faltan variables requeridas: ${missingEnv.join(', ')}`);
}

function normalizeB2BucketUrl(rawUrl) {
    try {
        const u = new URL(rawUrl);
        const parts = u.pathname.split('/');
        // Expected: /file/<bucketName>/<filePath...>
        if (parts.length >= 4 && parts[1] === 'file') {
            const currentBucket = parts[2];
            const targetBucket = b2ResolvedBucketName || B2_BUCKET_NAME;
            if (currentBucket && currentBucket !== targetBucket) {
                parts[2] = targetBucket;
                u.pathname = parts.join('/');
                console.warn(`[B2 URL FIX] Bucket corregido: ${currentBucket} -> ${targetBucket}`);
            }
        }
        return u.toString();
    } catch {
        return rawUrl;
    }
}

async function getB2Auth() {
    if (b2AuthToken && b2ApiUrl && b2DownloadUrl && b2AccountId) {
        return { apiUrl: b2ApiUrl, token: b2AuthToken, downloadUrl: b2DownloadUrl, accountId: b2AccountId };
    }
    const credentials = Buffer.from(`${B2_KEY_ID}:${B2_APPLICATION_KEY}`).toString('base64');
    const res = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
        headers: { 'Authorization': `Basic ${credentials}` }
    });
    const data = await res.json();
    b2AuthToken = data.authorizationToken;
    b2ApiUrl = data.apiUrl;
    b2DownloadUrl = data.downloadUrl;
    b2AccountId = data.accountId;
    return { apiUrl: b2ApiUrl, token: b2AuthToken, downloadUrl: b2DownloadUrl, accountId: b2AccountId };
}

async function getEffectiveBucketConfig() {
    if (b2ResolvedBucketName && b2ResolvedBucketId) {
        return { bucketName: b2ResolvedBucketName, bucketId: b2ResolvedBucketId };
    }

    try {
        const { apiUrl, token, accountId } = await getB2Auth();
        const res = await fetch(`${apiUrl}/b2api/v2/b2_list_buckets`, {
            method: 'POST',
            headers: { 'Authorization': token, 'Content-Type': 'application/json' },
            body: JSON.stringify({ accountId })
        });

        if (!res.ok) throw new Error(`b2_list_buckets ${res.status}`);
        const data = await res.json();
        const buckets = Array.isArray(data?.buckets) ? data.buckets : [];
        const byName = buckets.find((b) => b.bucketName === B2_BUCKET_NAME);
        const byId = B2_BUCKET_ID ? buckets.find((b) => b.bucketId === B2_BUCKET_ID) : null;
        const matched = byName || byId;

        if (!matched) {
            throw new Error(`No existe bucket con nombre "${B2_BUCKET_NAME}"${B2_BUCKET_ID ? ` ni con id ${B2_BUCKET_ID}` : ''}.`);
        }

        b2ResolvedBucketName = matched.bucketName;
        b2ResolvedBucketId = matched.bucketId;

        if (byName && byId && byName.bucketId !== byId.bucketId) {
            console.warn(`[B2 CONFIG] bucketId env no coincide con bucketName env. Se prioriza bucketName "${B2_BUCKET_NAME}" (id ${byName.bucketId}).`);
        }
    } catch (e) {
        console.warn(`[B2 CONFIG] No se pudo resolver bucket por API (${e.message}). Se usará configuración env.`);
        b2ResolvedBucketName = B2_BUCKET_NAME;
        b2ResolvedBucketId = B2_BUCKET_ID || null;
    }

    if (!b2ResolvedBucketId) {
        throw new Error('[B2 CONFIG] No se pudo determinar bucketId efectivo para subidas.');
    }
    return { bucketName: b2ResolvedBucketName, bucketId: b2ResolvedBucketId };
}

async function getUploadNode() {
    const { apiUrl, token } = await getB2Auth();
    const { bucketId } = await getEffectiveBucketConfig();
    const res = await fetch(`${apiUrl}/b2api/v2/b2_get_upload_url`, {
        method: 'POST',
        headers: { 'Authorization': token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ bucketId })
    });
    if (!res.ok) {
        b2AuthToken = null;
        throw new Error('Upload URL fail');
    }
    return res.json();
}

app.get('/api/health', (req, res) => res.json({
    status: 'ok',
    service: 'B2 Proxy (PayPal Era)',
    distExists: fs.existsSync(distPath),
    port: PORT,
    bucketName: b2ResolvedBucketName || B2_BUCKET_NAME,
    bucketId: b2ResolvedBucketId || B2_BUCKET_ID || null,
    bucketNameEnv: B2_BUCKET_NAME,
    buildStamp: BUILD_STAMP
}));

app.get('/api/config-check', (req, res) => res.json({
    status: 'ok',
    bucketName: b2ResolvedBucketName || B2_BUCKET_NAME,
    bucketId: b2ResolvedBucketId || B2_BUCKET_ID || null,
    bucketNameEnv: B2_BUCKET_NAME,
    bucketIdSuffix: String(b2ResolvedBucketId || B2_BUCKET_ID || '').slice(-6),
    bucketIdEnvSuffix: String(B2_BUCKET_ID || '').slice(-6),
    hasKeyId: !!B2_KEY_ID,
    hasAppKey: !!B2_APPLICATION_KEY,
    buildStamp: BUILD_STAMP
}));

const handleDownload = async (req, res) => {
    try {
        let { url } = req.query;
        if (!url || url === 'undefined' || url === 'null') {
            return res.status(400).json({ error: 'URL inválida' });
        }
        url = normalizeB2BucketUrl(url.trim());
        console.log(`[PROXY] Descargando audio desde: ${url}`);
        
        const response = await fetch(url);
        if (!response.ok) {
            console.error(`[PROXY] B2 devolvió error ${response.status} para: ${url}`);
            throw new Error(`B2 Error ${response.status}`);
        }

        res.set({
            'Content-Type': response.headers.get('content-type') || 'audio/mpeg',
            'Access-Control-Allow-Origin': '*'
        });

        if (response.body && response.body.pipe) {
            response.body.pipe(res);
        } else if (response.body) {
            Readable.fromWeb(response.body).pipe(res);
        } else {
            throw new Error("Cuerpo de respuesta vacío");
        }
    } catch (error) {
        console.error("🚨 Error detallado en proxy download:", error.message);
        if (!res.headersSent) {
            res.status(500).json({ error: "Fallo al obtener el audio.", details: error.message });
        }
    }
};

app.get('/api/download', handleDownload);
app.get('/download', handleDownload);

app.post('/api/upload', upload.single('audioFile'), async (req, res) => {
    let tempInputPath = '';
    let tempPreviewPath = '';

    const isImageFile = (file) => file.mimetype?.startsWith('image/') || /\.(png|jpe?g|gif|webp)$/i.test(file.originalname || '');
    const isApkFile = (file) => file.mimetype === 'application/vnd.android.package-archive' || /\.apk$/i.test(file.originalname || '');
    const isPdfFile = (file) => file.mimetype === 'application/pdf' || /\.pdf$/i.test(file.originalname || '');
    const isWavFile = (file) => file.mimetype === 'audio/wav' || file.mimetype === 'audio/x-wav' || /\.wav$/i.test(file.originalname || '');
    const isMp3File = (file) => file.mimetype === 'audio/mpeg' || file.mimetype === 'audio/mp3' || /\.mp3$/i.test(file.originalname || '');
    const isVideoFile = (file) => file.mimetype?.startsWith('video/') || /\.(mp4|webm|mov|avi|mkv)$/i.test(file.originalname || '');
    const sha1 = (buffer) => crypto.createHash('sha1').update(buffer).digest('hex');
    const inferContentType = (file) => {
        if (isVideoFile(file)) return file.mimetype || 'video/mp4';
        if (isWavFile(file)) return file.mimetype || 'audio/wav';
        if (isMp3File(file)) return file.mimetype || 'audio/mpeg';
        return 'application/octet-stream';
    };
    const buildPublicUrl = async (fileName) => {
        const { downloadUrl } = await getB2Auth();
        const { bucketName } = await getEffectiveBucketConfig();
        return `${downloadUrl}/file/${bucketName}/${encodeURI(fileName)}`;
    };
    const uploadBufferToB2 = async ({ uploadNode, fileName, buffer, contentType }) => {
        const response = await fetch(uploadNode.uploadUrl, {
            method: 'POST',
            headers: {
                'Authorization': uploadNode.authorizationToken,
                'X-Bz-File-Name': encodeURIComponent(fileName),
                'Content-Type': contentType,
                'X-Bz-Content-Sha1': sha1(buffer),
                'Content-Length': buffer.length
            },
            body: buffer
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(`B2 Upload Error: ${data.message || data.code || response.status}`);
        return data;
    };

    try {
        const file = req.file;
        const b2Filename = String(req.body.fileName || '').trim();
        const fileNameLower = b2Filename.toLowerCase();
        const isTargetWav = fileNameLower.endsWith('.wav');
        const isTargetMp3 = fileNameLower.endsWith('.mp3');
        const generatePreview = req.body.generatePreview === 'true';

        if (!file || !b2Filename) {
            return res.status(400).json({ error: 'Falta archivo o fileName.' });
        }

        const uploadNode = await getUploadNode();
        const tmpId = crypto.randomBytes(8).toString('hex');
        const tmpDir = os.tmpdir();
        tempInputPath = path.join(tmpDir, `in_${tmpId}`);
        tempPreviewPath = path.join(tmpDir, `preview_${tmpId}`);

        // Main upload buffer (strict: keep original format, no transcode)
        let mainBuffer = file.buffer;
        const knownNonAudio = isImageFile(file) || isApkFile(file) || isPdfFile(file) || isVideoFile(file);
        const knownAudio = isMp3File(file) || isWavFile(file) || isTargetMp3 || isTargetWav;
        if (!knownNonAudio && !knownAudio) {
            return res.status(400).json({ error: 'Formato no permitido. Solo WAV, MP3, imagen, video, APK o PDF.' });
        }

        const mainUpload = await uploadBufferToB2({
            uploadNode,
            fileName: b2Filename,
            buffer: mainBuffer,
            contentType: (() => {
                if (isImageFile(file)) return file.mimetype || 'image/jpeg';
                if (isVideoFile(file)) return file.mimetype || 'video/mp4';
                if (isApkFile(file)) return 'application/vnd.android.package-archive';
                if (isPdfFile(file)) return 'application/pdf';
                if (isWavFile(file) || isTargetWav) return 'audio/wav';
                if (isMp3File(file) || isTargetMp3) return 'audio/mpeg';
                return inferContentType(file);
            })()
        });
        const url = await buildPublicUrl(b2Filename);

        let mp3Url = null;
        let previewUrl = null;

        // 20-second preview for audio assets (same source format)
        const canPreview = !isImageFile(file) && !isVideoFile(file) && !isApkFile(file) && !isPdfFile(file) && knownAudio;
        if (generatePreview && canPreview) {
            try {
                fs.writeFileSync(tempInputPath, file.buffer);
                const previewExt = (isWavFile(file) || isTargetWav) ? 'wav' : 'mp3';
                const previewOutputPath = `${tempPreviewPath}.${previewExt}`;
                await new Promise((resolve, reject) => {
                    const cmd = ffmpeg().input(tempInputPath).setStartTime(20).setDuration(60);
                    if (previewExt === 'wav') {
                        cmd.audioCodec('pcm_s16le');
                    } else {
                        cmd.audioCodec('libmp3lame').audioBitrate('64k');
                    }
                    cmd.output(previewOutputPath).on('end', resolve).on('error', reject).run();
                });
                const previewBuffer = fs.readFileSync(previewOutputPath);
                const previewFilename = b2Filename.replace(/\.(mp3|wav)$/i, `_preview.${previewExt}`);
                await uploadBufferToB2({
                    uploadNode,
                    fileName: previewFilename,
                    buffer: previewBuffer,
                    contentType: previewExt === 'wav' ? 'audio/wav' : 'audio/mpeg'
                });
                previewUrl = await buildPublicUrl(previewFilename);
            } catch (previewErr) {
                console.warn('[UPLOAD] Preview generation failed, continuing without preview:', previewErr.message);
            }
        }

        res.json({
            success: true,
            url,
            previewUrl,
            mp3Url,
            fileId: mainUpload.fileId
        });
    } catch (error) {
        console.error('[UPLOAD] Error:', error);
        res.status(500).json({ error: error.message || 'Error interno subiendo archivo.' });
    } finally {
        [tempInputPath, `${tempPreviewPath}.mp3`, `${tempPreviewPath}.wav`].forEach((p) => {
            if (p && fs.existsSync(p)) fs.unlinkSync(p);
        });
    }
});

app.post('/api/delete-file', async (req, res) => {
    try {
        const { fileId, fileName } = req.body;
        const { apiUrl, token } = await getB2Auth();
        const b2Response = await fetch(`${apiUrl}/b2api/v2/b2_delete_file_version`, {
            method: 'POST',
            headers: { 'Authorization': token, 'Content-Type': 'application/json' },
            body: JSON.stringify({ fileId, fileName })
        });
        if (!b2Response.ok) throw new Error('B2 delete fail');
        res.json({ success: true });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/list-files', async (req, res) => {
    try {
        const { apiUrl, token } = await getB2Auth();
        const { bucketId } = await getEffectiveBucketConfig();
        const b2Response = await fetch(`${apiUrl}/b2api/v2/b2_list_file_names`, {
            method: 'POST',
            headers: { 'Authorization': token, 'Content-Type': 'application/json' },
            body: JSON.stringify({ bucketId, maxFileCount: 1000 })
        });
        const data = await b2Response.json();
        res.json(data.files);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// SPA & Static
const CANONICAL_SITE_URL = 'https://juniorlugoproducciones.com';
const ROUTE_META = {
    '/': {
        title: 'Junior Lugo — Producción Musical y Multitracks a Medida',
        description: 'Productor musical y arreglista con más de 20 años de trayectoria. Producción integral, mezcla, mastering y multitracks a medida.',
        image: `${CANONICAL_SITE_URL}/images/og-cover.jpg`,
        url: `${CANONICAL_SITE_URL}/`
    },
    '/servicios/multitracks': {
        title: 'Multitracks a Medida — Junior Lugo Producciones',
        description: 'Creamos secuencias y multitracks personalizados a tu tono y estructura. Stems WAV, click y guía listos para tocar en vivo.',
        image: `${CANONICAL_SITE_URL}/images/og-multitracks.jpg`,
        url: `${CANONICAL_SITE_URL}/servicios/multitracks`
    },
    '/secuencias': {
        title: 'Multitracks a Medida — Junior Lugo Producciones',
        description: 'Creamos secuencias y multitracks personalizados a tu tono y estructura. Stems WAV, click y guía listos para tocar en vivo.',
        image: `${CANONICAL_SITE_URL}/images/og-multitracks.jpg`,
        url: `${CANONICAL_SITE_URL}/servicios/multitracks`
    },
    '/servicios/produccion': {
        title: 'Servicios de Producción Musical — Junior Lugo',
        description: 'Producción integral, arreglos musicales, mezcla y masterización para artistas, bandas y proyectos internacionales.',
        image: `${CANONICAL_SITE_URL}/images/og-produccion.jpg`,
        url: `${CANONICAL_SITE_URL}/servicios/produccion`
    },
    '/produccion': {
        title: 'Servicios de Producción Musical — Junior Lugo',
        description: 'Producción integral, arreglos musicales, mezcla y masterización para artistas, bandas y proyectos internacionales.',
        image: `${CANONICAL_SITE_URL}/images/og-produccion.jpg`,
        url: `${CANONICAL_SITE_URL}/servicios/produccion`
    },
    '/store': {
        title: 'Tienda de Secuencias y Multitracks — Junior Lugo',
        description: 'Explora el catálogo de secuencias, stems y pistas listas para descargar de inmediato.',
        image: `${CANONICAL_SITE_URL}/images/og-multitracks.jpg`,
        url: `${CANONICAL_SITE_URL}/store`
    }
};

const escapeHtmlAttr = (str) => String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const STATIC_EXT_RE = /\.(?:js|mjs|cjs|css|map|png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|eot|json|webmanifest|mp3|wav|ogg|mp4|webm|pdf|txt|xml)$/i;

if (fs.existsSync(distPath)) {
    const assetsPath = path.join(distPath, 'assets');
    if (fs.existsSync(assetsPath)) {
        app.use('/assets', express.static(assetsPath, {
            maxAge: '1y',
            immutable: true
        }));
    }
    app.use(express.static(distPath, {
        index: false,
        maxAge: '1d'
    }));
}

app.use((req, res) => {
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found' });
    if (STATIC_EXT_RE.test(req.path)) return res.status(404).type('text/plain').send('Not found');

    const indexPath = path.join(distPath, 'index.html');
    if (!fs.existsSync(indexPath)) return res.status(404).send('Frontend not found');

    const normalizedPath = req.path.length > 1 ? req.path.replace(/\/+$/, '') : '/';
    const meta = ROUTE_META[normalizedPath];

    res.setHeader('Cache-Control', 'no-cache');
    if (!meta) return res.sendFile(indexPath);

    try {
        let html = fs.readFileSync(indexPath, 'utf8');
        const safeTitle = escapeHtmlAttr(meta.title);
        const safeDesc = escapeHtmlAttr(meta.description);
        const safeUrl = escapeHtmlAttr(meta.url);
        const safeImage = escapeHtmlAttr(meta.image);

        html = html
            .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
            .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/i, `$1${safeDesc}$2`)
            .replace(/(<link\s+rel="canonical"\s+href=")[^"]*(")/i, `$1${safeUrl}$2`)
            .replace(/(<meta\s+property="og:url"\s+content=")[^"]*(")/i, `$1${safeUrl}$2`)
            .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/i, `$1${safeTitle}$2`)
            .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/i, `$1${safeDesc}$2`)
            .replace(/(<meta\s+property="og:image"\s+content=")[^"]*(")/i, `$1${safeImage}$2`)
            .replace(/(<meta\s+name="twitter:url"\s+content=")[^"]*(")/i, `$1${safeUrl}$2`)
            .replace(/(<meta\s+name="twitter:title"\s+content=")[^"]*(")/i, `$1${safeTitle}$2`)
            .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/i, `$1${safeDesc}$2`)
            .replace(/(<meta\s+name="twitter:image"\s+content=")[^"]*(")/i, `$1${safeImage}$2`);

        return res.type('html').send(html);
    } catch {
        return res.sendFile(indexPath);
    }
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Proxy B2 listo en puerto ${PORT} (Soporte PayPal)`);
});
