# Translator App

Web aplikacija koja:

1. **sluša govor** preko mikrofona (srpski, `sr-RS`) i upisuje ga u tekstualno polje,
2. **prevodi tekst** na izabrani jezik preko Google Cloud Translation API-ja,
3. **čita prevod naglas** pomoću glasova ugrađenih u browser (Web Speech API).

## Struktura

```
Translator App/
├── api/
│   └── translate.js   # Vercel serverless funkcija – poziva Google Translate API (ovde je API ključ)
├── public/
│   ├── index.html     # UI (Tailwind preko CDN-a)
│   ├── script.js      # prepoznavanje govora, poziv /api/translate, čitanje teksta
│   └── styles.css
├── .env               # GOOGLE_TRANSLATE_API_KEY (nije u gitu!)
└── package.json
```

API ključ se nikad ne šalje u browser: frontend zove `/api/translate`, a tek ta
serverless funkcija zove Google sa ključem iz `.env`.

## Šta je potrebno

- **Node.js** (testirano sa v22)
- **Vercel CLI**: `npm install -g vercel`
- **Google Chrome** – prepoznavanje govora (`SpeechRecognition`) radi samo u Chrome-u
  (i Edge-u). U Firefoxu prevod i čitanje rade, ali diktiranje ne.
- **Google Cloud projekat** sa:
  - uključenim **Cloud Translation API**-jem,
  - **aktivnim billing nalogom** (bez njega API vraća `403 User Rate Limit Exceeded`),
  - API ključem.

## Podešavanje

1. Instaliraj zavisnosti:
   ```
   npm install
   ```
2. Napravi fajl `.env` u korenu projekta:
   ```
   GOOGLE_TRANSLATE_API_KEY=tvoj_api_kljuc
   ```

## Pokretanje (lokalno)

```
vercel dev
```

Otvori adresu koju ispiše (obično `http://localhost:3000`) u **Chrome-u** i dozvoli pristup mikrofonu.

> ⚠️ **Ne pokreći preko Live Server-a.** Live Server prikazuje samo `public/` folder i ne
> pokreće `api/translate.js`, pa prevod neće raditi.

## Korišćenje

1. Pri otvaranju stranice mikrofon se automatski uključuje – pričaj na srpskom i tekst se pojavljuje u polju (može se i kucati ručno).
2. Izaberi jezik prevoda – glas se automatski bira prema jeziku (može se promeniti ručno).
3. Klikni **Play Text** – tekst se prevodi i čita naglas.

Jezik koji se sluša menja se u `public/script.js` (`rec.lang = "sr-RS"`).
Spisak jezika za prevod je niz `languages` u istom fajlu.

## Deploy

```
vercel          # preview
vercel --prod   # produkcija
```

U Vercel dashboard-u (Project → Settings → Environment Variables) dodaj
`GOOGLE_TRANSLATE_API_KEY`, jer se `.env` ne šalje na Vercel.

## Česti problemi

| Problem | Uzrok / rešenje |
|---|---|
| Alert „Failed to translate text“, u konzoli `403 User Rate Limit Exceeded` | Billing u Google Cloud-u nije aktivan ili je kvota 0. |
| Alert „Failed to translate text“, u konzoli `404`/`405` | Aplikacija nije pokrenuta preko `vercel dev`. |
| Tekst se ne pojavljuje kad pričaš | Koristi Chrome, dozvoli mikrofon; prepoznavanje se gasi posle dužeg ćutanja – osveži stranicu. |
| Prevod se čita pogrešnim izgovorom | Za taj jezik nema instaliranog glasa u sistemu/browseru – izaberi drugi glas. |
