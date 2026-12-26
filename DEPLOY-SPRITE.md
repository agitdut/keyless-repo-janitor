# Deploy ke Sprite — langkah persis (butuh browser user / parent)

Blocker saat build lokal 26 Des 2026: akun Fly.io ada di Chrome user,
tidak ada flyctl/token di VM ini, dan subagent tidak bisa browser.
Langkah di bawah dijalankan parent agent di Chrome user + user approve OAuth.

1. Dashboard Fly (org Personal) → Sprites → buat Sprite baru
   `keyless-repo-janitor`, service web port 3000, URL publik aktif.
   Berhenti bila diminta kartu.
2. Org → Connectors → Add connection → GitHub (OAuth). User membaca
   scope di consent screen GitHub lalu approve. Scope berlebihan = berhenti.
3. Grant connector hanya ke Sprite ini. Allow-list endpoint (via API
   bila dashboard tidak menyediakan): hanya
   `GET/POST/PATCH /repos/agitdut/keyless-repo-janitor-demo/issues*`,
   blokir sisanya (block menang). Verifikasi dengan Gateway Playground:
   `GET /user/keys` harus ditolak.
4. Buat repo demo publik `agitdut/keyless-repo-janitor-demo` + issue contoh:
   dua issue judul mirip (duplikat), satu issue tanpa label, satu PR tanpa
   deskripsi. (Push repo = publikasi, perlu gas user.)
5. Di dalam Sprite: salin folder ini, jalankan
   `sprite-env connectors find github`, lalu
   `GITHUB_GATEWAY_URL=<hasil> JANITOR_REPO=agitdut/keyless-repo-janitor-demo PORT=3000 node server.js`
   sebagai service agar bangun per request.
6. Verifikasi dari URL Sprite: Run brief membaca issue asli, Approve satu
   label + satu tutup-duplikat terlihat di GitHub, tombol steal menampilkan
   env bersih + gateway menolak endpoint terlarang. Rekam ulang video bila perlu.
7. Catat sisa kredit $1. Jangan tambah kartu.
