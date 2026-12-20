# Sebastian ID Care — Website

Static site (plain HTML, one CSS file, one JS file). No build step. Hosts on GitHub Pages like the LIBRE site.

```
index.html          Home page: hero, about, services, team, patients, insurance, reviews, news, contact form, FAQ
privacy.html        Privacy Policy (needed for A2P)
terms.html          SMS Terms (needed for A2P)
css/style.css       All styles (mobile-first; breakpoints 600 / 820 / 1024 / 1280 / 1600)
js/config.js        ← EDIT THIS: phone, booking + telehealth links, self-pay rates, GHL webhook, packet link, socials
js/main.js          Loader, scroll reveals, header, slider, form → GHL webhook
assets/img/         Photos, logo files, favicon, social preview image
assets/docs/        Put the new-patient packet PDF here if not using a GHL form
GHL-Setup-Guide.md  Full sub-account, A2P and automation guide (not part of the website)
```

Before launch: set `webhookUrl` in `js/config.js` (see guide, WF1). Until then the form asks visitors to call.
Prepared by Jonathan Mendoza.
