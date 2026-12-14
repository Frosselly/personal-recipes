import mammoth from 'mammoth';

export async function docToHTML(file: File): Promise<string | undefined> {
	try {
		const arrayBuffer = await file.arrayBuffer();
		const mammothResult = await mammoth.convertToHtml({
			buffer: Buffer.from(arrayBuffer)
		});
		if (!mammothResult) return;
		for (const message of mammothResult.messages) {
			console.warn(message.message);
		}
		return mammothResult.value;
	} catch (e) {
		console.error(e);
	}
}
