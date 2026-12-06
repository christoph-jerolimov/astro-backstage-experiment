# Runbook

## The API answers with 500

1. Look at the dashboard of the orders database. A full disk is the usual reason.
2. Roll back the last [deployment](deploy.md#rollbacks).
3. Ask **team-backend** in the channel of the shop backend.

## Orders have no invoice

The invoice worker reads the orders from a queue. Check that it runs, and start it again.
