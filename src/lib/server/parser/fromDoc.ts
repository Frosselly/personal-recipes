import * as cheerio from 'cheerio';
import { docToHTML } from './docParser';
import type { CreateRecipeModel } from '$lib/schemas/models';

type ParsedDocRecipe = Omit<
	Partial<Omit<CreateRecipeModel, 'userId'>>,
	'image'
> & {
	image?: string;
};

export async function docToRecipe(file: File) {
	const html = await docToHTML(file);
	if (!html) return { image: false };
	const recipe = extractRecipe2(html);
	return { ...recipe, image: !!recipe.image };
}

function extractRecipe2(html: string): ParsedDocRecipe {
	const $ = cheerio.load(html);

	const clean = (s = '') =>
		s
			.replace(/\u00a0/g, ' ')
			.replace(/\s+/g, ' ')
			.trim();

	const title = clean($('p').first().text());

	const image =
		$('img').first().attr('src') ||
		$('a[href$=".jpg"], a[href$=".png"]').first().attr('href') ||
		undefined;

	const text = clean($.text());

	const servings =
		text.match(/porcij(?:ų|u)\s*skai[čČ]ius\s*:?\s*(\d+)/i)?.[1] ?? null;

	const prepRaw = $('p')
		.toArray()
		.map((el) => clean($(el).text()))
		.find((t) => /paruo[šŠ]imo\s*laikas/i.test(t));

	const prepTime = parseTimeToMinutes(prepRaw) ?? undefined;

	const ingredients: { amount: number; unit: string; name: string }[] = [];

	$('ul li, table tr').each((_, el) => {
		const row = clean($(el).text());

		// skip metadata rows
		if (/paruo[Šš]imo|porcij/i.test(row)) return;

		// table style: "150 gramų Sūris"
		const tableMatch = row.match(/^(\d+(?:[.,]\d+)?)\s*(\p{L}+)?\s*(.+)$/u);

		if (tableMatch) {
			ingredients.push({
				amount: Number(tableMatch[1].replace(',', '.')) || 0,
				unit: tableMatch[2] || '',
				name: tableMatch[3]
			});
		} else if (row) {
			ingredients.push({
				amount: 0,
				unit: '',
				name: row
			});
		}
	});

	const steps: { description: string; stepImages: File[] }[] = [];
	let inSteps = false;

	$('p').each((_, el) => {
		const t = clean($(el).text());

		if (/gaminimo eiga/i.test(t)) {
			inSteps = true;
			return;
		}

		if (!inSteps) return;

		for (const p of t.split(/<br\s*\/?>|\n/gi)) {
			const step = clean(p);
			if (step) steps.push({ description: step, stepImages: [] });
		}
	});

	return {
		title,
		image,
		servings: servings ? Number(servings) : undefined,
		prepTime,
		cookTime: undefined,
		ingredients,
		steps
	};
}

function parseTimeToMinutes(text: string | undefined = ''): number | null {
	const t = text
		.toLowerCase()
		.replace(/\u00a0/g, ' ')
		.replace(',', '.');

	const numMatch = t.match(/(\d+(?:\.\d+)?)/);
	if (!numMatch) return null;

	const value = parseFloat(numMatch[1]);

	if (t.includes('val')) return Math.round(value * 60);
	if (t.includes('min')) return Math.round(value);

	return null;
}
