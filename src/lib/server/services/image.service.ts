// services/image.service.ts
import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const RELATIVE_IMAGE_STORAGE_PATH = '/uploads/recipes';

export async function saveImage(file: File, folderId: string): Promise<string> {
	if (!ALLOWED_TYPES.has(file.type)) {
		throw new Error(`Unsupported image type: ${file.type}`);
	}
	if (file.size > MAX_SIZE) {
		throw new Error('Image too large');
	}

	const buffer = Buffer.from(await file.arrayBuffer());

	// re-encode: strips EXIF/metadata, normalizes format, catches spoofed mime types
	// (sharp will throw if the actual bytes aren't a real image)
	const processed = await sharp(buffer)
		.rotate() // auto-orient from EXIF before stripping it
		.resize({ width: 1600, withoutEnlargement: true })
		.webp({ quality: 82 })
		.toBuffer();

	const filename = `${crypto.randomUUID()}.webp`;
	const relPath = path.join(
		RELATIVE_IMAGE_STORAGE_PATH,
		`/${folderId}/${filename}`
	);
	const absPath = path.join('static', relPath);

	await fs.mkdir(path.dirname(absPath), { recursive: true });
	await fs.writeFile(absPath, processed);

	return relPath;
}

export async function deleteImageFile(relPath: string) {
	if (!relPath) return;
	const absPath = path.join('static', relPath);
	await fs.unlink(absPath).catch((err) => {
		if (err.code !== 'ENOENT') throw err;
	});
}

export async function saveImageBatch(
	files: File[],
	folderId: string
): Promise<string[]> {
	return Promise.all(files.map((file) => saveImage(file, folderId)));
}

export async function deleteImageBatch(urls: string[]): Promise<void> {
	const results = await Promise.allSettled(
		urls.filter(Boolean).map((url) => deleteImageFile(url))
	);

	results.forEach((res, idx) => {
		if (res.status === 'rejected') {
			console.error(`Failed to delete orphaned file: ${urls[idx]}`, res.reason);
		}
	});
}

export async function deleteImageFolder(folderId: string): Promise<void> {
	if (
		!folderId ||
		folderId.includes('..') ||
		folderId.includes('/') ||
		folderId.includes('\\')
	) {
		throw new Error(`Invalid folderId: ${folderId}`);
	}

	const baseDir = path.resolve('static', RELATIVE_IMAGE_STORAGE_PATH);
	const targetDir = path.resolve(baseDir, folderId);

	if (!targetDir.startsWith(baseDir + path.sep)) {
		throw new Error('Path traversal attempt blocked');
	}

	await fs.rm(targetDir, { recursive: true, force: true });
}
