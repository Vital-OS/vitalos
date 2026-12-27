# VitalOS Shell Analytics

Die Shell initialisiert GA4 und PostHog lazy und nur mit den jeweiligen
`VITE_*`-Keys. `deploy-shell.yml` reicht `VITE_POSTHOG_KEY` aus der Actions-
Variable oder dem Secret an den Firebase-Build durch; ohne Key bleibt PostHog
deaktiviert. Der Host defaultet auf `https://eu.i.posthog.com` und kann über
`VITE_POSTHOG_HOST` überschrieben werden.

Die vorhandene Shell-Instanz wird nach der Initialisierung als
`__vitalos_posthog_instance__` im Browser registriert. Der Fuel-AI-Retry-
Wrapper verwendet diese Instanz für grobe Request-/Retry-Events. Standalone
Fuel initialisiert stattdessen seine eigene cookieless Instanz. Die neuen
AI-Event-Properties enthalten keine Prompts, Mahlzeiteninhalte oder
Error-Messages. Die bereits vorhandene Login-Identifikation der Shell bleibt
unverändert.

Prüfung: Shell-Tests und `pnpm run build:firebase` mit Dummy-Keys; der reale
Browser-/PostHog-Nachweis ist ein separater Deployment-Schritt.
