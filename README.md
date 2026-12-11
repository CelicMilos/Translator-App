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

1. Klikni **🎤 Start Microphone** i pričaj na srpskom – tekst se pojavljuje u polju (može se i kucati ručno).
   Mikrofon ostaje uključen dok ne klikneš **⏹ Stop Microphone**; ponovno uključivanje nastavlja na postojeći tekst.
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
| Tekst se ne pojavljuje kad pričaš | Koristi Chrome, uključi mikrofon dugmetom i dozvoli pristup mikrofonu (ikonica u adresnoj traci). |
| Prevod se čita pogrešnim izgovorom | Za taj jezik nema instaliranog glasa u sistemu/browseru. Glasovi dolaze iz Windows-a: *Settings → Time & Language → Speech → Add voices* (npr. češki), pa restartuj Chrome. |

## Moguća poboljšanja

### Ćirilica → latinica u Edge-u

**Problem:** u Edge-u se izgovoreni tekst upisuje **ćirilicom**, a u Chrome-u latinicom.

**Zašto:** aplikacija zadaje samo jezik (`rec.lang = "sr-RS"`), a pismo bira servis
za prepoznavanje govora u koji browser šalje zvuk. Chrome koristi Google-ov servis
(latinica), a Edge Microsoft-ov (Azure Speech), koji za `sr-RS` vraća ćirilicu.
Pismo ne može da se izabere preko `rec.lang` – `sr-Latn-RS` servisi uglavnom ne
podržavaju (greška `language-not-supported`).

**Rešenje (ako zatreba):** u `rec.onresult` u `public/script.js`, pre upisa u polje,
prebaciti ćirilicu u latinicu slovo po slovo (`ж → ž`, `љ → lj`, `њ → nj`, `џ → dž`, …).
Latinični tekst ostaje nepromenjen, pa radi isto u svim browserima. Prevod ne strada –
Google Translate razume srpski na oba pisma.

> Napomena: kad se prevodi **na** srpski, Google Translate vraća ćirilicu. Taj tekst se
> samo čita naglas, pa tu pismo ne smeta.
