# Miss Nails & Spa

Website voor Miss Nails & Spa, nagelstudio in Winkelcentrum Woensel, Eindhoven.

## Bestanden

- `index.html` – alle secties van de pagina
- `styles.css` – opmaak; kleuren en lettertypes staan als variabelen bovenaan
- `script.js` – interactie en animaties; WhatsApp-nummer en kaartlocatie staan in `CONFIG` bovenaan
- `gellak/`, `biab/`, `acrylnagels/`, `nail-art/`, `manicure/`, `pedicure/` – een eigen pagina per behandeling (goed voor Google)
- `vendor/` en `fonts/` – libraries en lettertypes, lokaal opgeslagen
- `sitemap.xml`, `robots.txt`, `404.html`, `.htaccess` – voor Google en de webserver
- `images/` – logo (`logo.svg` voor de header, `logo-footer.svg` voor de footer)

## Lokaal bekijken

Start een simpele webserver in deze map, bijvoorbeeld:

```
python -m http.server 5500
```

en open http://localhost:5500.

## Iets aanpassen

- **Prijzen** staan op twee plekken: in `index.html` en op de pagina van de behandeling. Daar staan ze ook in het blok `application/ld+json` en soms in de titel en beschrijving. Pas ze overal aan.
- **Adres, telefoon of openingstijden**: pas ze aan in `index.html`, op alle behandelpagina's en in het Google Bedrijfsprofiel. Ze moeten overal gelijk zijn.
- **Nieuwe pagina**: voeg hem ook toe aan `sitemap.xml`.

## Online zetten

Upload alles naar `public_html`, ook het verborgen bestand `.htaccess`. De map `.git` hoeft niet mee.
