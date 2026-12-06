# Engineering directives
Read README.md, docs/ARCHITECTURE.md and docs/STATUS.md before work. Obelisk is the engineering institution; owner retains executive authority. GitHub is canonical. Keep the product independent of factory runtime. Adopt Factory Core only after compatibility qualification; Foxglove is advisory until qualified.

## Safety
- No production deployment or public customer preview without owner authorization.
- No secrets, customer data, unapproved branding, or minor imagery in source, logs or evidence.
- No paid services without explicit budget authorization.
- No destructive actions or history rewrites without approval.
- No unauthorized writes, credential extraction or provider substitution.

Implement the smallest useful slice. Preserve unrelated changes. Record exact tested SHA, checks, results, limitations and next step; never claim independent review or live acceptance without evidence. Keep status current for handoff. Use mock integrations until approved; never collect real personal or payment information in demos.
