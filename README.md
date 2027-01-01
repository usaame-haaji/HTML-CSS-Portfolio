# Usaame Haaji: portfolio

My personal website, and the home of everything I have made. Plain HTML, CSS and JavaScript.

**[Open the website](https://usaamehaaji.pages.dev/)**

![The top of the portfolio, with my name, my photo and the icons of my projects](docs/screenshot.png)

## The projects

| | Project | What it does |
| --- | --- | --- |
| <img src="assets/icons/galmaal.svg" width="36" alt=""> | [Galmaal](https://galmaal-xafiis.usaamehaji10.workers.dev/) | The website where a law firm registers clients, starts cases and prints the invoice |
| <img src="assets/icons/tixraac.svg" width="36" alt=""> | [Tixraac](https://usaamehaaji.pages.dev/tixraac/) | OSCOLA 5 footnotes and bibliographies |
| <img src="assets/icons/galmaal.svg" width="36" alt=""> | [Galmaal mini](https://usaamehaaji.pages.dev/galmaal/) | Cases and court dates in one browser |
| <img src="assets/icons/heshiis.svg" width="36" alt=""> | [Heshiis](https://usaamehaaji.pages.dev/heshiis/) | Contracts in Somali and English |
| <img src="assets/icons/erey-sharci.svg" width="36" alt=""> | [Erey Sharci](https://usaamehaaji.pages.dev/erey-sharci/) | Legal words with flashcards |
| <img src="assets/icons/garaad-play.svg" width="36" alt=""> | [Garaad Play](https://garaadplay.usaamehaji10.workers.dev/) | Seventeen party games in English and Somali |
| <img src="assets/icons/garaad-bot.svg" width="36" alt=""> | [Garaad Bot](https://usaamehaaji.pages.dev/garaad-bot/) | A Somali quiz bot for Discord |
| <img src="assets/icons/hi-message.svg" width="36" alt=""> | [HiMessage](https://usaamehaaji.pages.dev/hi-message/) | Discord messages without a name |
| <img src="assets/icons/somali-tech-night.svg" width="36" alt=""> | [Somali Tech Night](https://usaamehaaji.pages.dev/somali-tech-night/) | An event website |

## Run it

There is nothing to install or build.

```bash
git clone https://github.com/usaame-haaji/HTML-CSS-Portfolio.git
cd HTML-CSS-Portfolio
python3 -m http.server 8080   # http://localhost:8080
```

## How it is organised

```
index.html            The page
css/style.css         The styles
js/main.js            The menu, moving text and contact form
assets/               My photo, fonts, icons and project pictures
scripts/sync.sh       Copies the newest version of each project here
tixraac/ galmaal/ …   The projects. Change them in their own repositories
```

Fonts and icons are kept here, so the page asks no other website for anything. The contact form opens the visitor's own email app, so no data is collected.

Cloudflare and GitHub Pages publish the `main` branch after every push.

## Contact

[LinkedIn](https://www.linkedin.com/in/usaamehaaji) and [X](https://x.com/usaamehaajidev)

## License

The code is under the [MIT License](LICENSE). My photo and the text about me are not. The interface icons are from [Font Awesome Free](https://fontawesome.com), CC BY 4.0.
