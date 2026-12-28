[//]: # (# <img height="34" src="https://github.com/user-attachments/assets/b57de719-2720-4056-951e-be4c36a5f73e" /> Szkopuł Utils)

# <div align="center"><img height="34" src="https://github.com/user-attachments/assets/b57de719-2720-4056-951e-be4c36a5f73e" /> Szkopuł Utils</div>

Szkopuł Utils is a browser extension that provides various QOL improvements and additional features for the [Szkopuł.edu.pl](https://szkopul.edu.pl/) website.

![Hackatime Badge](https://hackatime-badge.hackclub.com/U0AAK0EB2LE/szkopul-utils) ![GitHub Release](https://img.shields.io/github/v/release/AdamDuda1/szkopul-utils)


## Installation

**Install from the extension store:**
- <img height="18" alt="image" src="https://github.com/user-attachments/assets/ebb9c716-c5e0-4e2b-9568-9cd72ecb2be1" /> [Chrome Web Store](https://chromewebstore.google.com/detail/szkopu%C5%82-utils/obbgoakgbnjcfojfajlmndhlpnlafbfl)
- <img height="20" alt="image" src="https://github.com/user-attachments/assets/13ac0475-98ac-494b-b9ac-14f3f0182c9f" /> [Firefox Add-ons](https://addons.mozilla.org/pl/firefox/addon/szkopul-utils/)
- Download the latest .zip file from the [Releases](https://github.com/AdamDuda1/szkopul-utils/releases), unpack it and load it in developer mode.

**Load locally:**
- Run `npm install` and then `npm run release` - that compiles all the TS scripts and drops a ready zip in `dist/` (`npm run build` alone just compiles, if you'd rather zip the `src` folder yourself - manifest.json must be directly in the zip's root).
- Load to Chrome with developer mode enabled or to Firefox Developer Edition (you may need to disable signed extensions in about:config (or no if mozilla is nice and approves the extension idk)).

## Full list of features:

- A nice home page dashboard;
- Virtual contests (create and participate in a local virtual contest with set tasks, score hiding, a time limit and a summary at the end);
- Themes (Dracula, Nord, Gruvbox, Everforest, Monokai) and a page background: ready photos or your own image;
- Task TODO list;
- Random task pickers in the task archive (from contests, rounds, categories) and from TODO;
- Inline task statements view and on-the-same-page statement view;
- Solve counts in a contest's problems tab (how many people in the ranking got a full score / have any result), read from the contest ranking and cached for a day;
- Submit form right below the task statement in the problemset;
- Preferred language, set automatically when submitting;
- Score hiding (shows only initial testing reports);
- Notes for tasks (saved in browser's storage);
- Actually searches when you press enter in the search bar;
- Hides the 'Contact' (or 'Send feedback' in english) button in the bottom left corner of the footer. It previously caused bottom part of the website's elements to be non-interactable (because of bad flex-box styling and `z-index: 999`).

 <img width="800" alt="image" src="https://github.com/user-attachments/assets/01f03ce2-b69a-4a44-9ca3-e49ce9c91931" />

- Other misc fixes and improvements, so many I dont even remember!

# Contributing

All PRs are welcome; leave your suggestions, feature requests and bug reports in the [Issues](https://github.com/AdamDuda1/szkopul-utils/issues). Good luck finding your way around that codebase though...

## Note

I originally wanted to make the 'frontend' part of this extension in Angular, but it was a bit hard to start with it and mix it with the extension file structure. Because of that, I started with just standard TS and a template for the extension files from the internet, and Im using libraries that imitate parts of Angular (I mean, do something similar), like `lit` for inserting reactive HTML **duh, the TS files dont even have classes...** (<-- I might have to change that in the very near future). I may make a 2.0 version in the future with full Angular if there is a need for it (and if I have the time). Edit: Im not sure that Angular is a good idea here but I need to reorganize the files and functions... Edit: nah im not gonna do that

## AI usage

Some of this extension is written with the help of AI tools:

- **Heavy AI usage:** themes and backgrounds (`themes.ts`, `backgrounds.ts`), the submit form below the statement (`submit-form.ts`), the virtual contest summary (`virtual-summary.ts`), counting activity from submissions (`submission-history.ts`) as well as displaying the heatmap;
- **Organic code:** everything else - the core of the extension from before 2.0 (popup, virtual contests, TODO, notes, options, score hiding, home page dashboard).

The background photos are real photos - sources in `backgrounds.ts`.

## TODO:

- link  to search task in problemset 

- preferred language is on home page... ??????????????????????????? what did I mean =

- (??) hide the midified tables (like problems in contest) untill thir html is not modified (display: none on init and then flex when loaded)
- **build the menu html on click so it loads faster and is up to date**
- Add the same menu in the problem set to the top of the problem page???
- **Add comments under tasks ?**


<img width="499" alt="image" src="https://github.com/user-attachments/assets/df0fb644-abd7-441a-a00e-62b92e6f298e" />



## License

[MIT](LICENSE) - you can use this code, just keep the copyright notice.
