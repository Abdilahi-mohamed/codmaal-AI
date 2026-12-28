# Storage

Set MONGODB_URI to a dedicated Atlas database such as codmaal. Use a scoped read/write database user and permit only known backend network sources. Keep a tested backup before connecting an existing database.

The workspaces collection uses one document per tenant. Its string _id scopes the owner, login identifiers, password hashes and salts, employees, sessions, primary data, other branch snapshots, usage, plan, notices, admin audit and tickets. A sparse unique multikey index enforces unique login identifiers. At initialization older documents without logins receive their existing email as the first login. Existing branch records remain embedded. Old sales and expenses contribute to totals but do not reconstruct a historical double-entry ledger.

All branch records inherit tenant and branch scope from their containing document. Prices use two decimal places. Journal amounts and moving stock values are integer minor units. Full reversals create separate movements and opposite entries. Amounts are recorded in one currency per business.

Watch the BSON document size and version conflicts before onboarding high-volume users. Migrate to indexed collections and multi-document transactions before scaling. The current single-document design has a 16 MiB ceiling and no automatic archival.
