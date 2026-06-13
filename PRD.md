# Wooservis – PRD

## Problem statement (original, FR)
> Arranger la partie admin je devrais pouvoir me connecter avec le mail
> stlouisedouard32@gmail.com / Edouard1234@ pour voir le partie dashboard.
>
> Au lieu d'utiliser un URL pour mettre les images je peux les choisir avoir
> deux options une pour URL et l'autre pour le choisir dans mes fichiers.

## Goal
1. Connexion admin opérationnelle avec les identifiants demandés.
2. Pouvoir définir une image (logo produit / logo site) **soit via une URL,
   soit via un upload de fichier** depuis l'ordinateur.

## Stack
- Backend : FastAPI + Motor (MongoDB) + JWT auth, StaticFiles pour uploads
- Frontend : React (CRA + craco) + Tailwind + shadcn/ui
- Routes admin : `/admin`, `/admin/users`, `/admin/orders`, `/admin/topups`,
  `/admin/products`, `/admin/categories`, `/admin/finance`, `/admin/settings`

## What's been implemented
- 2026-06-13: `bootstrap_admin()` idempotent → garantit l'admin
  `stlouisedouard32@gmail.com` / `Edouard1234@` à chaque démarrage.
- 2026-06-13: Endpoint `POST /api/admin/upload` (admin protégé) qui sauvegarde
  les images dans `/app/backend/uploads/` et retourne l'URL publique
  `/api/uploads/<file>`. Limite 5 Mo, formats : png/jpg/jpeg/gif/webp/svg.
  Servi via `StaticFiles` monté sur l'app à `/api/uploads`.
- 2026-06-13: Composant `ImagePicker.jsx` réutilisable (2 onglets :
  URL / Depuis mes fichiers, aperçu intégré). Intégré dans :
  - `AdminProducts.jsx` (champ "Logo du produit").
  - `AdminSettings.jsx` (champ "Logo du site").
- 2026-06-13: Méthodes de paiement (recharge) configurables depuis l'admin :
  - Backend : `SettingsIn.payment_methods` (liste `PaymentMethodIn`) +
    `DEFAULT_SETTINGS["payment_methods"]` (NatCash / MonCash), merge intelligent
    dans `GET /api/settings` pour ne jamais perdre les méthodes par défaut.
  - Frontend `AdminTopups.jsx` : nouvelle section "Configuration des méthodes
    de paiement" en haut de la page, avec champs Numéro, Titulaire, QR code
    (`ImagePicker` URL/Upload), bouton "Enregistrer".
  - `TopUp.jsx` lit `settings.payment_methods` (fallback mock) et utilise
    `qr_url` si défini, sinon QR auto-généré.
- 2026-06-13: Affichage produits & devise admin-pilotés :
  - Backend : `products_view_mode` (grid/list) et `htg_rate` ajoutés à
    `SettingsIn` + `DEFAULT_SETTINGS`.
  - Frontend `AdminSettings.jsx` : nouvelle card "Affichage & Devise"
    (sélecteur Grille / Liste + champ Taux HTG).
  - Nouveau composant `ProductRow.jsx` (style ligne horizontale, image +
    badges En Stock / catégorie + prix + quantité +/- + bouton Acheter bleu).
  - `Products.jsx` bascule entre grid (`ProductCard`) et list (`ProductRow`)
    selon `settings.products_view_mode`.
  - `CURRENCIES` étendu avec HTG (taux dynamique depuis `settings.htg_rate`,
    formatage `1 325,00 G HTG` à la française).
- 2026-06-13: Notation produit par les clients :
  - Backend : `POST /api/products/{id}/rate` (auth, exige commande livrée),
    `GET /api/products/{id}/can-rate`, `GET /api/products/{id}/reviews`.
    Collection `reviews`, recalcul auto de `product.rating` et `product.reviews`
    (la moyenne affichée sur les fiches produit s'actualise donc à chaque note).
  - Frontend : composant `RateProductModal` (5 étoiles + commentaire 1000 car.)
    + boutons "Noter" sur les commandes livrées dans `OrderHistory.jsx`.
- 2026-06-13: Fiche produit avec 2 modes d'affichage (admin choisit par produit) :
  - Backend : champs `detail_view_mode` ("single" | "tiers") et `tiers`
    (liste `{label, price, image}`) ajoutés au modèle Produit + endpoints
    create/update.
  - Admin (`AdminProducts.jsx`) : nouveau sélecteur "Style de la fiche produit"
    + éditeur dynamique "Paliers / Packs disponibles" (ajout/suppression,
    libellé/prix/image par palier) — visible uniquement en mode "tiers".
  - Public (`ProductDetail.jsx`) : composant `ProductTierRow` affiche chaque
    palier en ligne horizontale (image, badges En Stock + catégorie, prix,
    quantité ±, bouton bleu "Acheter"). Ajout au panier avec montant du palier.
- 2026-06-13: Adresses crypto modifiables par l'admin :
  - Backend : `crypto_wallets` (liste `CryptoWalletIn` avec id/name/symbol/
    address/network) ajouté à `SettingsIn` + `DEFAULT_SETTINGS` (6 cryptos :
    BTC, ETH, USDT, USDC, LTC, BNB). Merge intelligent dans `GET /api/settings`.
  - Admin (`AdminTopups.jsx`) : nouvelle section "Adresses Crypto (paiement
    panier)" avec une carte par crypto (champ Adresse + champ "Réseau / Chain"
    libre, ex : TRC20, ERC20, BEP20).
  - Public (`Cart.jsx`) : affiche l'adresse configurée + badge violet
    "Réseau : XXX" à côté du label. Si non configurée, affiche un message
    invitant le client à choisir une autre méthode.
- Login admin + upload + édition recharge + view-mode + HTG + notation
  + paliers + adresses crypto testés via API + UI (Playwright).

## Backlog / future improvements
- Galerie d'images réutilisable (réutiliser les uploads précédents).
- Compression/redimensionnement automatique côté backend.
- Suppression depuis l'admin des fichiers uploadés inutilisés.
- Page "Mot de passe oublié" pour les utilisateurs.
- Audit log UI plus détaillé.
- 2FA email pour l'admin.
