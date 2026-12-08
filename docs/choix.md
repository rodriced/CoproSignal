## Architecture
Choix : monolithe full-stack Next.js, organisé par feature. Chaque feature a une couche métier qui porte l'autorisation ; pages, Server Actions et MCP l'appellent sans réimplémenter de règle.
Tâches de fond (s20, s37, s47, s49, s63) : depuis le même code, par cron ou worker, à trancher par /ztp-architect.
Raison : une seule règle d'autorisation pour le web et le MCP, une transaction par opération, un seul déploiement pour mes agents, /ztp-flow reste utilisable.
Options écartées :
- front + API séparés : deux déploiements, presque chaque story change un contrat d'API ;
- microservices : incompatibles avec un budget nul, isolation à répéter dans chaque service.
Point ouvert : hébergement commercial, gratuit et dans l'UE ; l'offre gratuite de Vercel serait non commerciale (non vérifié).
