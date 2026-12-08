# Recettes enrichies par IA – TP 3

Starter du **TP 3 – Enrichissement asynchrone** du cours DEVAPI.

Au fil des TP, vous construirez une plateforme de recettes en microservices : une gateway REST, des services en gRPC, puis un enrichissement des recettes par un LLM en arrière-plan. Le TP 1 pose l'authentification ; ce starter ajoute les fondations de l'enrichissement asynchrone.

```sh
pnpm install
pnpm secret   # secret de signature des JWT, écrit dans .env
pnpm infra    # les bases Mongo, Redis et NATS, dans Docker
pnpm dev      # les apps en mode watch, le front sur http://localhost:5173
```

## Ce qui est fourni

| Où                                     | Quoi                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `apps/front`                           | le front React, complet : il ne parle qu'à la gateway                  |
| `apps/gateway`                         | la gateway REST, avec authentification et routes de recettes           |
| `apps/user`                            | le service gRPC des utilisateurs, connecté à sa propre base            |
| `apps/recipe`                          | le service gRPC des recettes, connecté à `recipe-db` sur le port 27019 |
| `apps/enricher`                        | app Nest connectée à NATS JetStream et à la file BullMQ `llm`          |
| `apps/job-runner`                      | worker Nest BullMQ, client OpenAI et publication des résultats         |
| `apps/fake-llm-api`                    | faux fournisseur OpenAI compatible sur le port 4010                    |
| `packages/messaging`                   | publication et consommation d'événements NATS JetStream                |
| `packages/contracts`                   | contrats gRPC, événements et jobs partagés                             |
| `packages/config`                      | la lecture des variables d'environnement                               |
| `packages/eslint`, `packages/tsconfig` | les configurations partagées : ESLint, TypeScript strict               |

L'enricher consomme `recipe.created`, dépose les jobs `llm` dans Redis, puis traduit `text.generated` en `recipe.enriched`. Le recipe service met à jour la recette ; le front l'affiche sans rechargement. Le job-runner traite les jobs avec le fournisseur LLM. Le fake LLM accepte `POST /v1/chat/completions`; `GET /health` vérifie qu'il est disponible.

La base `user-db` est pré-remplie au premier lancement : `alice@example.com`, `bob@example.com` et `chloe@example.com`, mot de passe `password123`. La base `recipe-db` contient cinq recettes de ces utilisateurs.

## Documentation

- [Démarrage](docs/getting-started.md) : commandes, ports, vérifications
- [Fournisseur LLM](docs/llm-provider.md) : configuration du faux ou d'un vrai fournisseur OpenAI-compatible
- [Conventions](docs/conventions.md) : monorepo, TypeScript, lint, commits
