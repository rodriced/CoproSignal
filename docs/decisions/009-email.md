# ADR 009 — E-mails transactionnels : Brevo en SMTP, React Email, Mailpit en local

- Status: accepted
- Date: 2026-12-10
- Scope: framing

## Context
Emails transactionnels uniquement (comptes, invitations, statuts, relances) ; pas de marketing. Choix posé dans `docs/choix.md`.

## Decision
Nodemailer vers le relais SMTP Brevo (`smtp-relay.brevo.com:587`, clé SMTP dans `.env.local`), gabarits React Email rendus en HTML et en texte, envoi asynchrone par une queue pg-boss (ADR 008) avec réessai. En local et dans les tests : Mailpit (`compose.yaml`), sans aucun envoi réel ; les tests lisent les emails capturés. Les paquets sont installés par la première story qui envoie un email (s08, s64 ou s63, selon l'ordre de livraison).

## Considered options
- API HTTP de Brevo — rejeté pour l'instant (choix.md) ; c'est pourtant elle qui offre l'anti-doublon (voir les conséquences).
- Autre fournisseur (Resend, Postmark, SES) — rejeté (choix.md) : Brevo est une société française, avec une offre gratuite.

## Consequences
Quota gratuit de 300 emails par jour. Points ouverts : domaine d'envoi `mail.<domaine>` (domaine à choisir ; SPF, DKIM et DMARC à configurer) ; en SMTP, Brevo ne documente pas de protection anti-doublon, donc une confirmation perdue suivie d'un réessai peut envoyer deux fois le même email.
