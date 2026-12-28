# Requirements and acceptance

1. The website serves only the platform administrator. A merchant credential cannot authorize admin operations.
2. All merchant workflows run in the phone app. The Node API derives tenant and branch access from active sessions.
3. A proposed transaction cannot write until explicit approval. Lost replies can be retried with the same key. Negative stock and overpayment are rejected.
4. Reversals preserve history. Each journal posting has equal debit and credit. Customer, supplier and branch balances remain scoped.
5. Guidance must remain usable with text when a speech provider is unavailable. Manual payment records carry an unverified label.

See STATUS.md for boundaries and TESTING.md for release gates.
