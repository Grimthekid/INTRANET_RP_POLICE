// Lit config.json (à la racine du dépôt) pour tous les scripts GitHub Actions.
import fs from "node:fs";

const cfg = JSON.parse(fs.readFileSync(new URL("../config.json", import.meta.url), "utf8"));
if (!cfg.ownerUid || String(cfg.ownerUid).startsWith("REMPLACER")) {
  console.error("Erreur : renseigne « ownerUid » dans config.json.");
  process.exit(1);
}
// même formule que dans js/app.js (nom du site, utilisé aussi pour reconnaître les sauvegardes)
export const BOT_NAME = cfg.site.corps1.court + " — " + cfg.site.titre;
export default cfg;
