# Institutional approval metadata security review

## Findings
The Administration workspace inserts approval requests and decides them through the guarded `decide_institution_setting_approval` RPC. However, the live table has permissive authenticated UPDATE and DELETE policy paths. The INSERT policy does not itself enforce that review metadata remains pending and unreviewed.

## Proposed correction
The proposed migration forces authenticated requests to `pending`, binds requester identity to `auth.uid()`, clears forged reviewer fields, removes direct UPDATE/DELETE policies, and revokes direct table mutation grants. The existing guarded decision RPC remains the only authenticated decision path.

## Release gate
The SQL is staged under `supabase/proposed`, not the active migrations directory, because the repository and live migration ledger currently differ. Reconcile migrations before applying any DDL. Run the companion SQL assertions and then test submission and decision using owner, admin and non-admin accounts. No live database records or policies were changed by this proposal.
