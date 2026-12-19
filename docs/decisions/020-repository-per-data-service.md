# ADR 020 — Un repository pour tout service qui lit ou écrit

- Status: accepted
- Date: 2026-12-19
- Scope: framing

## Context
L'ADR 014 rendait le repository facultatif et faisait tourner les tests de service sur le Postgres local, avec un argument : la règle « Qui le voit » passe par le filtre SQL produit par CASL, elle vit dans la requête, donc un test de service avec un repository mocké resterait vert même si elle cassait.

Cet argument tient tant que le service porte le SQL. Il ne tient plus si l'on sépare les deux : le filtre de visibilité est couvert par le test de la politique d'accès (`src/server/auth/access-policy.test.ts`, intégration sur Postgres, P01–P27 de `.claude/rules/04-tests/strategie.md`), qui exerce la traduction `rulesToAST` → `@ucast/sql` ; les clauses propres à chaque requête (tenant, propriété, idempotence, agrégats) le sont par les tests de repository, eux aussi sur Postgres. Si le service ne contient plus aucune requête, rien de SQL n'échappe à ces deux couches, et la règle métier du service peut se tester repository mocké, sans base — ce que demande la doctrine de test (une règle métier au service, une intégration justifiée par du SQL, jamais par commodité).

## Decision
- Tout service qui lit ou écrit en base passe par `<feature>.repository.ts`. Le repository expose des fonctions qui reçoivent le `tx` du service et s'exécutent dessus ; il n'ouvre jamais de transaction et ne porte aucune règle métier.
- Le service orchestre : validation Zod, contrôle CASL, `withAgency(ctx.db, ctx.actor.agencyId, tx => …)`, appels au repository sur ce `tx`. Il n'écrit aucune requête Drizzle.
- Tests : le service se teste repository mocké (et intégrations par leurs faux) ; seuls le repository et la politique d'accès se testent sur le Postgres local, rôle `coprosignal_app`.
- Les adaptateurs ne changent pas (ADR 019) : ils appellent le service, jamais un repository.

Remplace l'ADR 014.

## Considered options
- Garder l'ADR 014 — rejeté : sans repository, le service ne se teste que sur la base, soit une intégration par commodité pour chaque règle métier, soit un repository mocké impossible faute de repository.
- Mocker `ctx.db` / Drizzle dans les tests de service — rejeté : le double rejoue la requête au lieu de l'évaluer (forme n° 6 de la doctrine de test) et reste vert quand la clause casse.

## Consequences
- Un fichier de plus par feature, même simple (s13, s45).
- Tests de service rapides, sans base ; tests de repository ciblés sur les clauses SQL ; la matrice des rôles reste dans le seul test de politique.
- Pas de repository générique ni de classe de base (`.claude/rules/00-general/patterns.md` reste vrai) : chaque repository expose les fonctions dont ses services ont besoin.
- À surveiller en revue : une règle métier glissée dans un repository, ou une requête restée dans un service.
