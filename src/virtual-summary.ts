import { html, render } from 'lit';
import { t, task } from './globals';
import { fetchDocument, mapWithConcurrency, parseScore } from './problem-stats';
import { formatRemaining } from './ui-elements';
import { getVirtualOptions, getVirtualTasks, saveVirtualOptions } from './virtual';

type taskResult = {
	task: task,
	score: number | null,
	attempts: number,
	time: number | null,
};

async function fetchTaskResult(task: task, startTime: number, endTime: number): Promise<taskResult> {
	const doc = await fetchDocument(`https://szkopul.edu.pl/problemset/problem/${ encodeURIComponent(task.id) }/site/?key=submissions`);
	if (!doc) throw new Error(`Failed to read the submissions of ${ task.id }`);

	const result: taskResult = {task, score: null, attempts: 0, time: null};
	doc.querySelectorAll<HTMLTableRowElement>('table.submission tbody tr[id^="report"]').forEach((row) => {
		const date = row.querySelector('[id^="submission"][id$="-link"]')?.textContent?.match(/(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2})/);
		if (!date) return;

		const time = new Date(`${ date[1] }T${ date[2] }`).getTime();
		if (time < startTime || time > endTime) return;

		result.attempts++;
		const score = parseScore(row.querySelector('[id^="submission"][id$="-score"]')?.textContent ?? '');
		if (score === null || score < (result.score ?? 0)) return;

		result.score = score;
		result.time = time - startTime;
	});

	return result;
}

export async function showVirtualContestSummary(scoresHidden: boolean) {
	const options = await getVirtualOptions();
	const loggedIn = !document.getElementById('navbar-login');
	if (options.isRunning || !options.showSummary || !loggedIn) return;

	const tasks = await getVirtualTasks();
	if (tasks.length === 0) return;

	const startTime = Math.floor(options.startTime / 1000) * 1000;
	const endTime = options.startTime + options.duration;
	const results = await mapWithConcurrency(tasks, 4, (task) => fetchTaskResult(task, startTime, endTime)).catch(() => null);
	if (!results) return;

	const solved = results.filter(({score}) => score !== null && score >= 100).length;
	const total = results.reduce((sum, {score}) => sum + (score ?? 0), 0);
	const dark = localStorage.getItem('dark-mode') === 'enabled';

	const host = document.createElement('div');
	host.id = 'szkopul-utils-virtual-summary';
	document.body.appendChild(host);

	const close = async () => {
		host.remove();
		document.removeEventListener('keydown', onKeyDown);
		await saveVirtualOptions({...await getVirtualOptions(), showSummary: false});
	};
	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Escape') void close();
	};
	document.addEventListener('keydown', onKeyDown);

	render(html`
        <div style="position: fixed; inset: 0; z-index: 2147483647; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,0.24);"
             @click=${ close }>
            <div @click=${ (event: Event) => event.stopPropagation() }
                 style="background: ${ dark ? '#181a1b' : 'white' }; color: ${ dark ? '#f8f9fa' : '#212529' }; padding: 16px; border-radius: 12px; width: min(620px, 92vw); max-height: 85vh; overflow-y: auto; box-shadow: 0 8px 32px rgba(0,0,0,0.28);">
                <h4>${ t('virtual_summary_title') }</h4>
                <p>
                    ${ t('virtual_summary_time') }: <b>${ formatRemaining(options.duration) }</b>
                    ${ scoresHidden ? '' : html`
                        · ${ t('virtual_summary_solved') }: <b>${ solved } / ${ results.length }</b>
                        · ${ t('virtual_summary_points') }: <b>${ total }</b>
                    ` }
                </p>
                <table class="table table-sm">
                    <thead>
                        <tr>
                            <th>${ t('popup_virtual_table_tr_task') }</th>
                            <th class="text-end">${ t('virtual_summary_score') }</th>
                            <th class="text-end">${ t('virtual_summary_attempts') }</th>
                            <th class="text-end" title="${ t('virtual_summary_bestAtTooltip') }">${ t('virtual_summary_bestAt') }</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${ results.map(({task, score, attempts, time}) => html`
                            <tr>
                                <td><a href="https://szkopul.edu.pl/problemset/problem/${ encodeURIComponent(task.id) }/site/?key=submissions">${ task.name }</a></td>
                                <td class="text-end">${ scoresHidden && attempts > 0 ? '???' : score ?? '–' }</td>
                                <td class="text-end">${ attempts }</td>
                                <td class="text-end">${ scoresHidden || time === null ? '–' : formatRemaining(time) }</td>
                            </tr>
                        `) }
                    </tbody>
                </table>
                <div style="display: flex; justify-content: flex-end;">
                    <button type="button" class="btn btn-secondary" id="szkopul-utils-virtual-summary-close" @click=${ close }>${ t('misc_inline_close') }</button>
                </div>
            </div>
        </div>
	`, host);
}
