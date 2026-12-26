import browser from 'webextension-polyfill';

const KEY_SUBMISSION_HISTORY = 'submissionHistory';
const FULL_REFRESH_MS = 7 * 24 * 60 * 60 * 1000;

type submission = {
	task: string,
	day: string,
	solved: boolean,
};

export type submissionsById = Record<string, submission>;

type submissionHistory = {
	user: string,
	panelState: string,
	fullRefreshAt: number,
	nextPage: number,
	submissions: submissionsById,
};

function parseSubmissions(doc: Document) {
	const submissions: submissionsById = {};

	doc.querySelectorAll<HTMLTableRowElement>('table.submission tbody tr[id^="report"]').forEach((row) => {
		const id = row.id.match(/\d+/)?.[0];
		const day = row.querySelector(`[id="submission${ id }-link"]`)?.textContent?.match(/\d{4}-\d{2}-\d{2}/)?.[0];
		const task = row.querySelector(`[id="submission${ id }-problem-instance"]`)?.textContent?.trim().replace(/\s*\([^()]*\)$/, '');
		if (!id || !day || !task) return;

		const solved = !!row.querySelector(`[id="submission${ id }-status"]`)?.classList.contains('submission--OK100');
		submissions[id] = {task, day, solved};
	});

	return submissions;
}

function getPanelState() {
	const cells = document.querySelector('.dashboard-panel table.submission')?.querySelectorAll('[id$="-status"]') ?? [];
	return Array.from(cells).map((cell) => `${ cell.id } ${ cell.className.trim() }`).join('|');
}

async function readHistory(user: string): Promise<submissionHistory> {
	const history = (await browser.storage.local.get(KEY_SUBMISSION_HISTORY))[KEY_SUBMISSION_HISTORY] as submissionHistory | undefined;
	if (history?.user === user && history.submissions) return history;
	return {user, panelState: '', fullRefreshAt: 0, nextPage: 1, submissions: {}};
}

export async function syncSubmissionHistory(onUpdate: (submissions: submissionsById) => void) {
	const user = document.querySelector('.username')?.textContent?.trim() ?? '';
	const history = await readHistory(user);
	onUpdate(history.submissions);

	const panelState = getPanelState();
	if (history.nextPage === 0 && Date.now() - history.fullRefreshAt > FULL_REFRESH_MS) history.nextPage = 1;

	const onlyNew = history.nextPage === 0;
	if (onlyNew && history.panelState === panelState) return;
	if (onlyNew || history.nextPage === 1) history.panelState = panelState;

	for (let page = history.nextPage || 1; ; page++) {
		const response = await fetch(`https://szkopul.edu.pl/submissions/?page=${ page }`, {credentials: 'same-origin'});
		if (!response.ok) return;

		const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
		if (!doc.querySelector('table.submission')) return;

		const submissions = parseSubmissions(doc);
		const reachedKnown = Object.keys(submissions).some((id) => id in history.submissions);
		const hasNextPage = !!doc.querySelector('.pagination .page-item:last-child:not(.disabled) a');
		const done = !hasNextPage || (onlyNew && reachedKnown);

		Object.assign(history.submissions, submissions);
		onUpdate(history.submissions);

		if (!onlyNew) {
			history.nextPage = done ? 0 : page + 1;
			if (done) history.fullRefreshAt = Date.now();
		}
		if (done || !onlyNew) await browser.storage.local.set({[KEY_SUBMISSION_HISTORY]: history});
		if (done) return;
	}
}
