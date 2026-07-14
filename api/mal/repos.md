# The three public GitHub repos — technical detail Mal may state

<!-- Hand-curated from the repos' READMEs (github.com/NickZivkovic1993). -->

## invoice-processing-pipeline — "LedgerFlow" (.NET 8)

An automated accounts-payable pipeline on Azure. Invoices are captured to blob storage, read with
Azure AI Document Intelligence, and reconciled by a **three-way match** — invoice against purchase
order against goods receipts — with configurable tolerances (price bands, quantity vs received,
extraction-confidence threshold) and per-supplier overrides. Clean invoices post to the ERP
automatically; everything else lands in a review queue served by a minimal API and a React UI.
Architecture: LedgerFlow.Core holds the pure matcher (no I/O, fully unit-tested); every Azure
boundary (Document Intelligence, Service Bus, EF Core/Azure SQL, ERP client) sits behind an
interface; an isolated-worker Azure Functions app runs the pipeline. Also ships Bicep infra, a
docker-compose for local SQL Server + Azurite, an analytics endpoint (straight-through rate,
exception reasons, supplier volumes), and GitHub Actions CI — about 25 tests, green badge.

## atlas-knowledge-agent — "Atlas" (Python + ASP.NET Core)

An internal knowledge agent on Microsoft Foundry. The Python core does permission-aware RAG:
hybrid vector + keyword retrieval over Azure AI Search, **trimmed by the caller's Entra ID groups
both in the index filter and again in-process** — a user can never receive a document they
couldn't open. A citation enforcer drops any sentence without a valid [n] citation; if nothing
survives, the agent refuses. One read-only tool (a project registry) answers factual lookups
instead of guessing. The signature piece is a **120-question offline evaluation harness that
gates CI**: answer accuracy, groundedness, citation accuracy, refusal accuracy, and
permission-leak count (the gate is zero leaks). Also includes a heading-aware document chunker
with an `atlas-ingest` CLI (ACLs travel with each chunk), a follow-up query rewriter, and
coverage-gap analytics that turn refusal logs into a documentation to-do list. A thin ASP.NET
Core API reads the user's Entra group claims and forwards to the agent; the front-end is a React
chat with inline citations. ruff + strict mypy + 40 tests.

## azure-access-baseline — "Bastion" (.NET 8 + Bicep)

A scanner and infrastructure baseline for access governance across a multi-subscription Azure
estate. Seven pure rules (BAS-001…007) evaluate an estate snapshot: credentials in app settings,
long-lived or expired service-principal secrets, Owner/Contributor granted directly at
subscription scope, compute without managed identities, Key Vault on access policies instead of
RBAC, storage accounts allowing shared-key access, too many subscription Owners. The CLI walks
subscriptions read-only via the Azure Resource Manager SDK and emits JSON, SARIF, or a markdown
"one-page access review"; `analyze` runs the rules offline against a saved snapshot (a sample
estate ships in the repo), `diff` reports drift between two scans, and expiring suppressions make
accepted risk explicit (rule, target, reason, approver, expiry). Bicep modules encode the
remediations: managed identities, workload identity federation for GitHub OIDC deploys, RBAC-mode
Key Vault, group-based RBAC. 29 tests; a weekly scheduled scan publishes the access review.
