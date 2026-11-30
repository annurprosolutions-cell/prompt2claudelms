# Prompt2Claude : LMS

Webinar Ahad 6/12/2026, 9.00 pagi hingga 12.00 tengah hari (Google Meet).

- `index.html` : nota digital (satu langkah satu skrin)
- `slaid/index.html` : slaid 3 jam (Enter atau anak panah untuk navigasi)
- `skills/` : `lms-percuma.zip`, `vibe-coding-6-docs.zip`, `lms.zip` (bonus). Pautan muat turun dalam nota.
- `sijil-apps-script.gs` : Apps Script untuk hantar sijil ke emel. Run `setupSistem()` dahulu, deploy sebagai Web app, kemudian tampal URL dalam `GAS_URL` di `index.html`.

## Tetapan dalam index.html
- Kunci tab: `KEYS = { b: "VIBE6DOC", c: "LMS6DIS" }` (kawal aliran webinar, bukan keselamatan)
- `GAS_URL` : kosong sehingga Apps Script di-deploy. Muat turun PDF sijil berfungsi tanpa ini.
