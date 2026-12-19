// Génère les fichiers qui dépendent de config.json :
//   - firebase/firestore.rules  (à copier dans Firebase › Firestore Database › Règles › Publier)
//   - manifest.webmanifest      (installation du site comme application)
// Lancer : node scripts/generer.mjs
import fs from "node:fs";

const root = new URL("../", import.meta.url);
const cfg = JSON.parse(fs.readFileSync(new URL("config.json", root), "utf8"));
const uid = String(cfg.ownerUid || "");
if (!uid || uid.startsWith("REMPLACER")) { console.error("Erreur : renseigne « ownerUid » dans config.json."); process.exit(1); }
if (!/^[A-Za-z0-9_-]{10,}$/.test(uid)) { console.error("Erreur : « ownerUid » ne ressemble pas à un UID Firebase (lettres et chiffres, sans espace)."); process.exit(1); }

const tpl = fs.readFileSync(new URL("firebase/firestore.rules.template", root), "utf8");
const header = "// FICHIER GÉNÉRÉ par scripts/generer.mjs à partir de firestore.rules.template et config.json : ne pas modifier à la main.\n";
fs.writeFileSync(new URL("firebase/firestore.rules", root), header + tpl.replaceAll("__OWNER_UID__", uid));

const k1 = cfg.site.corps1;
const manifest = {
  name: k1.court + " — " + cfg.site.titre,
  short_name: k1.court,
  description: "Intranet : " + k1.nom,
  lang: "fr",
  id: "./",
  start_url: "./#accueil",
  scope: "./",
  display: "standalone",
  orientation: "portrait",
  background_color: "#070a12",
  theme_color: "#0f1d3b",
  icons: [
    { src: "assets/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "assets/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "assets/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
  ]
};
fs.writeFileSync(new URL("manifest.webmanifest", root), JSON.stringify(manifest, null, 2) + "\n");
console.log("Générés : firebase/firestore.rules et manifest.webmanifest");
