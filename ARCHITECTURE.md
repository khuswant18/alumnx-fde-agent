# Architecture — Alumnx FDE Agent

```mermaid
flowchart TD
    U[User: WhatsApp-style chat UI] --> R{Intent router}
    R -->|KB question| RET[TF-IDF retrieval over Alumnx KB JSON]
    RET --> G{Score above threshold?}
    G -->|No| DEC[Decline: not in KB, no guessing]
    G -->|Yes| GEN[Gemini grounded generation<br/>or local extractive fallback]
    R -->|Resume upload PDF/text| PARSE[Parse in memory<br/>extract skills + years]
    PARSE --> MCP[Jobs MCP adapter: search_jobs only<br/>NEVER post_job]
    MCP --> RANK[Explainable ranking<br/>70% skills, 20% experience, 10% location]
    DEC --> FB[Feedback: Happy / Neutral / Not happy]
    GEN --> FB
    RANK --> FB
    FB --> LOG[(Analytics store<br/>type, sentiment, feedback)]
    R -. token/cost per stage .-> LOG
    GEN -. usageMetadata .-> LOG
    RANK -. stage tokens .-> LOG
    LOG --> DASH[Analytics dashboard<br/>cost, types, human vs AI sentiment]
```

## Guardrails
- Answer only from KB; decline below retrieval threshold (0.08 cosine).
- Jobs adapter is read-only; `post_job` is never called or exposed.
- Resume parsed in memory, never written to disk; analytics store no resume contents.
- Input capped (2k chars chat, 60k resume text); Gemini temperature 0.2, KB-only prompt.
- Cost: per-stage input/output tokens × env-configured USD/1M pricing; real Gemini `usageMetadata` when key present, length-based estimate otherwise.
