import browser from 'webextension-polyfill';

/*

all photos are CC0 (public domain)

- mountains.jpg: [Sky Stars](https://stocksnap.io/photo/sky-stars-QKLA2F9TKK), eberhard grossgasteiger (stocksnap)
- forest.jpg: [Dirt road misty forest](https://www.rawpixel.com/image/3283831/free-photo-image-jungle-background-landscape-pathway-forest) (rawpixel)
- city.jpg: [Night Dark](https://stocksnap.io/photo/night-dark-H01L2BILXC), Joey Kyber (stocksnap)
- aurora.jpg: [Aurora boreali, Thórsmörk, Iceland](https://www.rawpixel.com/image/3299202/free-photo-image-aurora-borealis-northern-lights) (rawpixel)

scaled down

 */

export type backgroundName = '' | 'mountains' | 'forest' | 'city' | 'aurora' | 'own';

const KEY_BACKGROUND_IMAGE = 'backgroundImage';
const MAX_IMAGE_SIZE = 1920;

export async function applyBackground(name: backgroundName) {
	if (!name) return;

	const image = name === 'own' ? await getOwnImage() : browser.runtime.getURL(`backgrounds/${ name }.jpg`);
	if (!image) return;

	const pageColor = 'var(--darkreader-background-ffffff, white)';
	const style = document.createElement('style');
	style.className = 'stylus'; // for dark reader
	style.textContent = `
		body:has(#oioioi-navbar) {
			background: linear-gradient(color-mix(in srgb, ${ pageColor } 80%, transparent) 0 0), url("${ image }") center / cover fixed ${ pageColor } !important;
		}
		.table {
			--bs-table-bg: color-mix(in srgb, ${ pageColor } 85%, transparent) !important;
			--darkreader-bg--bs-table-bg: var(--bs-table-bg) !important;
		}
	`;
	document.documentElement.appendChild(style);
}

async function getOwnImage() {
	const image = (await browser.storage.local.get(KEY_BACKGROUND_IMAGE))[KEY_BACKGROUND_IMAGE];
	return typeof image === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(image) ? image : '';
}

export async function saveOwnImage(file: File) {
	const image = await createImageBitmap(file);
	const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(image.width, image.height));

	const canvas = document.createElement('canvas');
	canvas.width = image.width * scale;
	canvas.height = image.height * scale;
	canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);

	await browser.storage.local.set({[KEY_BACKGROUND_IMAGE]: canvas.toDataURL('image/jpeg', 0.8)});
}
