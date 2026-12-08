# Fournisseur LLM

Par défaut, le job runner appelle le faux fournisseur OpenAI-compatible :

| Variable       | Valeur par défaut                                                               |
| -------------- | ------------------------------------------------------------------------------- |
| `LLM_BASE_URL` | `http://localhost:4010/v1` en local, `http://fake-llm-api:4010/v1` dans Compose |
| `LLM_API_KEY`  | `local-fake-key`                                                                |
| `LLM_MODEL`    | `fake-llm`                                                                      |

Le faux fournisseur attend entre une et trois secondes avant de répondre.
`FAKE_FAILURE_RATE` règle sa probabilité d'échec entre `0` et `1` ; utilisez
`FAKE_FAILURE_RATE=1 pnpm dev` pour tester les échecs et les retries. Chaque job
est tenté trois fois au maximum, avec un délai exponentiel de 1 puis 2 secondes.
Après le dernier échec, la recette reçoit le statut `failed`.

Pour utiliser un vrai fournisseur compatible avec l'API Chat Completions,
définissez ces variables dans le `.env` à la racine :

```dotenv
LLM_BASE_URL=https://api.openai.com/v1
LLM_API_KEY=replace-with-your-key
LLM_MODEL=your-model
```

Le fichier `.env` est ignoré par Git : ne commitez jamais de clé API. Le client
lève une erreur si l'appel échoue ou si le fournisseur renvoie un texte vide ;
BullMQ réessaie alors le job et, après le dernier échec, l'enricher signale
l'échec au service recipe.
