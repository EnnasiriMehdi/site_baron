#!/usr/bin/env bash
# Exécuté SUR LE SERVEUR par le workflow GitHub (.github/workflows/deploy.yml), en tant qu'utilisateur « deploy ».
# Entrée standard : le contenu du .env, puis éventuellement "---ADMIN---" suivi de {"email","password"} en JSON.
#
# Pourquoi on construit ici et pas sur GitHub : les pages publiques sont préparées au build à partir de la base
# lue à ce moment-là (réalisations, articles, listes du formulaire). Il faut donc la vraie base, migrations faites.

# -e : s'arrêter à la première erreur ; -u : variable inconnue = erreur ; pipefail : un échec dans un pipe compte.
set -euo pipefail

# Tout fichier créé ci-dessous (le .env surtout) n'est lisible que par son propriétaire.
umask 077

APP_DIR=/srv/nova/app
BACKUP_DIR=/srv/nova/backups
MARKER=$'\n---ADMIN---\n'

cd "$APP_DIR"

# --- 1. Lire les secrets reçus (en mémoire, jamais affichés) ----------------------------------------------------
payload="$(cat)"

# Sans marqueur, tout le contenu est le .env et il n'y a pas d'admin à créer.
if [[ "$payload" == *"$MARKER"* ]]; then
  env_content="${payload%%"$MARKER"*}"
  admin_json="${payload#*"$MARKER"}"
else
  env_content="$payload"
  admin_json=""
fi

# Garde-fous : un secret ENV_FILE vide ou incomplet casserait le site en production. On vérifie les NOMS seulement.
grep -q '^SESSION_SECRET=' <<<"$env_content" || { echo "ENV_FILE sans SESSION_SECRET : déploiement annulé." >&2; exit 1; }
grep -q '^NODE_ENV=production' <<<"$env_content" || { echo "ENV_FILE sans NODE_ENV=production : déploiement annulé." >&2; exit 1; }

# Écriture dans un fichier temporaire puis renommage : le .env n'est jamais lu à moitié écrit.
printf '%s\n' "$env_content" > .env.tmp
mv .env.tmp .env

# --- 2. Sauvegarder la base avant de la migrer ------------------------------------------------------------------
mkdir -p "$BACKUP_DIR"
for db in data/*.db; do
  # Le motif data/*.db reste littéral s'il n'y a aucun fichier (premier déploiement) : on le saute.
  [ -f "$db" ] || continue
  # .backup d'sqlite3 est cohérent même si le site écrit en même temps, contrairement à une simple copie.
  sqlite3 "$db" ".backup '$BACKUP_DIR/avant-deploiement-$(date +%Y%m%d-%H%M%S).db'"
done
# On ne garde que les 5 dernières : ces copies sont un filet de sécurité, pas l'archive.
# « || true » : au premier déploiement il n'y a aucune sauvegarde, ls échoue, et pipefail arrêterait le script.
ls -1t "$BACKUP_DIR"/avant-deploiement-*.db 2>/dev/null | tail -n +6 | xargs -r rm -- || true

# --- 3. Dépendances, migrations, administrateur initial ---------------------------------------------------------
# npm ci : installation exacte du package-lock.json. Les devDependencies sont nécessaires (build, migrations).
npm ci --no-audit --no-fund
npm run db:migrate

# Le JSON passe par l'entrée standard (pas par un argument). Sans compte à créer, la commande ne fait rien.
printf '%s' "$admin_json" | npm run admin:seed

# --- 4. Construire puis redémarrer ------------------------------------------------------------------------------
npm run build
# Seule commande sudo autorisée à « deploy » (voir /etc/sudoers.d/deploy créé par le script de sécurisation).
sudo -n /usr/bin/systemctl restart nova-site

# --- 5. Vérifier que le site répond -----------------------------------------------------------------------------
# Le démarrage de Next prend quelques secondes : on réessaie avant de conclure à un échec.
for attempt in $(seq 1 20); do
  if curl -fsS -o /dev/null http://127.0.0.1:3000/; then
    echo "Site en ligne (tentative $attempt)."
    exit 0
  fi
  sleep 2
done

# Échec visible dans GitHub Actions : le déploiement n'est pas annoncé comme réussi si le site ne répond pas.
echo "Le site ne répond pas après le redémarrage. Sur le serveur : journalctl -u nova-site -n 50" >&2
exit 1
