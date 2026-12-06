# Contenu à fournir

Ce fichier centralise **toutes** les informations manquantes du site (marquées `TODO(contenu)` ou
`[<…>]` dans le code). Remplace chaque ligne `Réponse :` par la vraie valeur, puis dis-moi que c'est prêt :
je reporterai chaque réponse dans le bon fichier de code (`src/config/site.ts`, `src/content/home.ts`,
`.env` du serveur).

Ne remplis que ce que tu as réellement — une ligne laissée vide reste un `TODO(contenu)` visible
sur le site plutôt qu'une information inventée (règle du projet, aucune exception).

---

## 1. Identité légale de l'entreprise

Utilisé dans le pied de page, les pages légales et les données structurées (référencement local Google).

- **Raison sociale** (nom légal, peut différer de "Nova Chauffage")
  Réponse :
- **Numéro SIRET**
  Réponse :
- **Adresse — numéro et nom de rue**
  Réponse :
- **Adresse — code postal**
  Réponse :
  (la ville "Montauroux" est déjà confirmée sur la fiche Google, pas besoin de la redonner)

## 2. Nom de domaine

Utilisé pour les liens canoniques, le sitemap et les données structurées. Sans cette valeur, le
site ne publie pas certaines informations aux moteurs de recherche (sécurité anti-invention).

- **Nom de domaine définitif** (ex. `nova-chauffage.fr`)
  Réponse :

## 3. Page d'accueil (exemples FICTIFS affichés entre `[<…>]`)

Refonte « installation, entretien, dépannage ». **Chaque texte entre `[<…>]` est inventé pour la maquette** : il faut le
remplacer par la vérité ou le retirer avant la mise en ligne. Textes : `src/content/home.ts` et `src/content/faq.ts`.
Aucune promesse sur les prix n'est faite (« prix annoncé avant travaux » : faux, retiré).

- **Présentation de l'entreprise** en une phrase (sous le titre), puis **histoire et marques installées** en deux phrases
  Réponse :
- **Années d'expérience** et année de début
  Réponse :
- **Qualifications** (RGE, QualiPAC, attestation fluides frigorigènes, autre)
  Réponse :
- **Assurances** (responsabilité civile professionnelle, décennale)
  Réponse :
- **Devis** : gratuit ? établi après visite ?
  Réponse :
- **Fonction et parcours de Baron Behnam**
  Réponse :
- **Chauffage** : radiateurs, pompe à chaleur, contrat d'entretien proposés ?
  Réponse :
- **Climatisation** : types de systèmes posés, contenu et périodicité de l'entretien
  Réponse :
- **Plomberie** : adoucisseur d'eau, entretien de chauffe-eau proposés ?
  Réponse :
- **Déroulement réel** : comment le besoin est évalué, comment se passe l'intervention
  Réponse :
- **Zones réelles** : l'entreprise est à Montauroux, le site annonce Cannes, Antibes et Nice
  Réponse :
- **Photos** : la photo de l'en-tête est-elle une vraie photo de l'entreprise ? Fournir aussi une **photo de l'artisan
  avec son véhicule**
  Réponse :
- **Chiffres clés** : années d'expérience, interventions par an, clients (réels, sinon la carte est retirée)
  Réponse :
- **Certifications** détenues, avec leurs logos officiels (seulement si le droit de les afficher est acquis)
  Réponse :
- **Marques** installées et dépannées
  Réponse :
- **Communes desservies**
  Réponse :

## 4. Pages légales (mentions légales et politique de confidentialité)

Affichées entre `[<…>]` sur les deux pages. Pour une ligne qui ne s'applique pas, écrire « non concerné » (elle sera
retirée ou reformulée). Textes à faire relire avant la mise en ligne.

- **Forme juridique** (EI, SARL, SAS…). Pour une EI, la raison sociale est le nom et le prénom suivis de « EI »
  Réponse :
- **Capital social** (sociétés seulement)
  Réponse :
- **Numéro RNE**
  Réponse :
- **Numéro RCS et ville du greffe** (le cas échéant)
  Réponse :
- **Numéro de TVA intracommunautaire** (le cas échéant)
  Réponse :
- **Directeur de la publication** (nom et prénom)
  Réponse :
- **Assurance professionnelle** : assureur, adresse, numéro de contrat, zone couverte
  Réponse :
- **Hébergeur** : nom, adresse, téléphone, pays d'hébergement
  Réponse :
- **Médiateur de la consommation** (obligatoire avec des clients particuliers) : nom, adresse, site internet
  Réponse :
- **Prestataire de maintenance du site** (le cas échéant)
  Réponse :
- **Transferts hors Union européenne liés à la messagerie** et garanties appliquées (à vérifier chez le fournisseur)
  Réponse :
- **Durée de conservation des demandes et pièces jointes** (proposition : 12 mois après le dernier contact)
  Réponse :
- **Durée de conservation des sauvegardes**
  Réponse :
- **Journaux du serveur** : données enregistrées et durée de conservation (selon la configuration de l'hébergement)
  Réponse :
- **Date de mise à jour** des deux pages
  Réponse :

---

## Pour information (déjà fournis, pas besoin de les redonner)

- Téléphone : 07 68 66 34 33
- E-mail : novachauffage@gmail.com
- Contact : Baron Behnam
- Zones d'intervention : Cannes, Antibes, Nice
- Avis Google : 3 avis réels déjà repris sur le site (5,0/5)

Si de nouveaux avis Google apparaissent sur la fiche de l'entreprise, ou si une info ci-dessus
change, dis-le-moi directement en conversation — pas besoin de repasser par ce fichier pour ça.
