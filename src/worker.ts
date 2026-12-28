import { attachSubmitFormFixesAndListeners, inlineStatements, languageSelectorFix, makeEnterSearchThings, mandatoryFixesAfterDOMLoad, mandatoryFixesOnStart, statementsOnSamePage } from './misc-fixes';
import browser from 'webextension-polyfill';
import { initNotes } from './notes';
import { appendHomeDashboardSummary, appendProblemSetMenu, appendProblemTitleQuickButtons, appendVirtualContestPanel, pinContestButtonInContest, pinContestButtons, prependHomeProblemSearch, prependPinnedContestsDashboardCard, reserveProblemSetMenuColumn, taskArchive } from './ui-elements';
import { hideInitReportBadges, hidePageContents, hideRulesTab, hideScores } from './ui-hiders';
import { addToTODOAction } from './todo';
import { setLang } from './globals';
import { finishVirtualContest, getVirtualOptions, getVirtualTasks } from './virtual';
import { getOptions, optionsTemplate } from './options';
import { appendContestProblemSolveCounts } from './problem-stats';
import { appendSubmitFormToStatement } from './submit-form';
import { showVirtualContestSummary } from './virtual-summary';
import { applySavedTheme, applyTheme } from './themes';
import { applyBackground } from './backgrounds';

const manifestVersion = browser.runtime.getManifest().version;
console.log(`Thank you for using Szkopuł Utils (v${manifestVersion}), Dzięki! :)`);

let optionsObject: optionsTemplate;

const isCustomPage = window.location.pathname.startsWith('/wrapped');
if (!isCustomPage) applySavedTheme();

const onStart = () => {
	setLang(optionsObject.lang);

	mandatoryFixesOnStart();
	reserveProblemSetMenuColumn();
	if (!isCustomPage) {
		applyTheme(optionsObject.theme);
		void applyBackground(optionsObject.background);
	}

	void applyVirtualContestPageOptions();
	if (optionsObject.hideScores) void hideScores();
	if (optionsObject.hideRulesTab) void hideRulesTab();
	if (optionsObject.hideInitReportBadges) void hideInitReportBadges();
};

const onLoad = () => {
	mandatoryFixesAfterDOMLoad();

	languageSelectorFix(optionsObject.preferredLanguage);

	void appendProblemSetMenu(addToTODOAction);
	void appendProblemTitleQuickButtons(addToTODOAction);
	void appendVirtualContestPanel().then(() => showVirtualContestSummary(optionsObject.hideScores));
	void makeEnterSearchThings();
	void initNotes();

	void urlSpecificFixes();

	if (window.location.href.includes('submit')) attachSubmitFormFixesAndListeners();
	if (optionsObject.submitFormOnStatement) void appendSubmitFormToStatement(optionsObject.preferredLanguage);

	if (optionsObject.statementsOnSamePage) void statementsOnSamePage();
	if (optionsObject.inlineProblemStatements) void inlineStatements();
};

getOptions().then((ans) => {
	optionsObject = ans;
	onStart();
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onLoad, {once: true});
	else onLoad();
});

function urlSpecificFixes() {
	if (window.location.hostname !== 'szkopul.edu.pl') return;
	if (!(window.location.pathname !== '/')) {
		void prependHomeProblemSearch();
		void prependPinnedContestsDashboardCard();
		void appendHomeDashboardSummary();
		void pinContestButtons();
	}

	if (window.location.pathname.includes('/contest')) void pinContestButtons();
	if (window.location.href.includes('/c/') && window.location.href.includes('/dashboard/')) void pinContestButtonInContest();
	if (window.location.href.includes('task_archive')) void taskArchive();
	if (optionsObject?.showProblemSolveCounts) void appendContestProblemSolveCounts();
}

async function applyVirtualContestPageOptions() {
	const options = await getVirtualOptions();
	if (!options.isRunning) return;

	const isExpired = options.startTime <= 0 || options.duration <= 0 || options.startTime + options.duration <= Date.now();
	if (isExpired) {
		await finishVirtualContest(options.startTime);
		return;
	}


	if (options.hideScores) hideScores();

	if (options.blockOtherSubpages) {
		const path = window.location.pathname;
		const match = path.match(/^\/problemset\/problem\/([^/]+)\/site\//);
		const currentTaskId = match?.[1];
		const virtualTasks = await getVirtualTasks();
		const isVirtualTaskPage = !!currentTaskId && virtualTasks.some((task) => task.id === currentTaskId);

		if (!isVirtualTaskPage) hidePageContents();
	}
}