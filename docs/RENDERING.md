# Stratégies de rendu

Ce document décrit la stratégie de rendu choisie pour chaque route de l'application et la raison de ce choix.

## Récapitulatif

| Route              | Stratégie          | Justification                                                                  |
| ------------------ | ------------------ | ------------------------------------------------------------------------------ |
| `/` — Accueil      | SSG                | Page statique, générée à l'avance pour optimiser les performances              |
| `/dashboard`       | SSR + Streaming    | Données personnelles actualisées et chargement progressif des statistiques     |
| `/dashboard/editor`| CSR                | Éditeur entièrement interactif, rendu côté client                              |
| `/portfolios`      | SSR                | Afficher la liste actualisée des portfolios disponibles                        |
| `/portfolios/[id]` | ISR + Hydration    | Portfolio public rapide et optimisé pour le SEO, avec des interactions         |
| `/themes`          | SSG                | Catalogue de thèmes prédéfinis, rarement modifié                               |
| `/themes/[theme]`  | SSG + Hydration    | Présentation d'un thème avec une prévisualisation interactive                  |
| `/users`           | SSR                | Afficher la liste actualisée des utilisateurs                                  |
| `/users/[id]`      | ISR                | Profil public mis en cache et régénéré périodiquement                          |

## Rappel des stratégies

- **SSG (Static Site Generation)** : la page est générée au moment du build et servie telle quelle. Idéal pour du contenu qui change rarement.
- **SSR (Server-Side Rendering)** : la page est rendue sur le serveur à chaque requête, garantissant des données toujours à jour.
- **Streaming** : le serveur envoie la page par morceaux (via `Suspense`), ce qui permet d'afficher le contenu principal immédiatement et de charger les parties plus lentes progressivement.
- **ISR (Incremental Static Regeneration)** : la page est générée statiquement puis régénérée périodiquement en arrière-plan, combinant rapidité et fraîcheur des données.
- **Hydration** : le HTML rendu côté serveur est rendu interactif côté client par React (composants clients).
- **CSR (Client-Side Rendering)** : la page est rendue entièrement dans le navigateur. Adapté aux interfaces très interactives qui ne nécessitent pas de SEO.
