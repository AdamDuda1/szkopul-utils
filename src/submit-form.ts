import { attachSubmitFormFixesAndListeners } from './misc-fixes';
import { programmingLanguage } from './options';

async function fetchSubmitForm(url: string, preferredLanguage: programmingLanguage) {
	const response = await fetch(url, {credentials: 'same-origin'});
	if (!response.ok) return null;

	const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
	const code = doc.querySelector<HTMLTextAreaElement>('form textarea[name="code"]');
	const form = code?.form;
	const file = form?.querySelector<HTMLInputElement>('input[name="file"]');
	const language = form?.querySelector<HTMLSelectElement>('select[name^="prog_lang_"]');
	if (!code || !form || !file || !language) return null;

	form.querySelectorAll('script, style, #editor').forEach((element) => element.remove());
	form.querySelector('[name="toggle_editor"]')?.closest('.oioioi-form-field')?.remove();
	form.querySelector('[name="problem_instance_id"]')?.closest('.oioioi-form-field')?.classList.add('d-none');
	form.action = url;

	language.required = true;
	if (Array.from(language.options).some((option) => option.value === preferredLanguage)) language.value = preferredLanguage;

	const clearFile = form.querySelector<HTMLElement>('.file_cancel_button');
	const update = () => {
		const hasFile = file.value !== '';
		code.disabled = hasFile;
		language.disabled = hasFile;
		if (clearFile) clearFile.style.display = hasFile ? '' : 'none';
	};
	file.addEventListener('change', update);
	clearFile?.addEventListener('click', () => {
		file.value = '';
		update();
	});
	update();

	const warnBeforeLeaving = (event: BeforeUnloadEvent) => {
		if (code.value.trim() !== '') event.preventDefault();
	};
	window.addEventListener('beforeunload', warnBeforeLeaving);
	form.addEventListener('submit', () => window.removeEventListener('beforeunload', warnBeforeLeaving));

	return document.adoptNode(form);
}

export async function appendSubmitFormToStatement(preferredLanguage: programmingLanguage) {
	const site = window.location.pathname.match(/^\/problemset\/problem\/[^/]+\/site\//)?.[0];
	const tab = new URLSearchParams(window.location.search).get('key') ?? 'statement';
	const content = document.querySelector<HTMLElement>('.nav-content');
	if (!site || tab !== 'statement' || !content) return;

	const form = await fetchSubmitForm(`${ window.location.origin }${ site }?key=submit`, preferredLanguage).catch(() => null);
	if (!form) return;

	form.id = 'szkopul-utils-submit-form';
	form.style.margin = '12px 0';

	const statementLink = content.querySelector('.text-center.bottom-text');
	if (statementLink) statementLink.insertAdjacentElement('afterend', form);
	else content.appendChild(form);

	attachSubmitFormFixesAndListeners();
}
