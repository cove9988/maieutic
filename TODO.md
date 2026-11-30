# TODO

## 公账：类似比特币的公开账本 · Public ledger, Bitcoin-style

> 所以众人的钱财要公开记账，每一笔都可以被看见。——[《阵痛书》第六章 10](maieutic_zh.html#volume-3-chapter-6-v10)

**Idea:** Build a public, tamper-evident ledger for the community's money, similar to Bitcoin, so every transaction can be seen and verified.

**Requirements from the scripture:**

- [ ] Every income and expense is public, including the amount, purpose, and handler. See [律书 7:2](maieutic_zh.html#volume-5-chapter-7-v2) and [共同体书 5:1](maieutic_zh.html#volume-12-chapter-5-v1).
- [ ] Donors' money is recorded publicly, like everyone else's. See [律书 2:9](maieutic_zh.html#volume-5-chapter-2-v9).
- [ ] Donation records stay separate from voice records, so neither can be used to infer the other. See [共同体书 5:2](maieutic_zh.html#volume-12-chapter-5-v2).
- [ ] Reports are published regularly in plain language that anyone can understand. See [共同体书 5:3](maieutic_zh.html#volume-12-chapter-5-v3).
- [ ] Anyone can question an entry, and the handler must answer. See [共同体书 5:4](maieutic_zh.html#volume-12-chapter-5-v4).
- [ ] Bookkeepers rotate, and a separate group audits the books. This could map to multi-signature approval. See [共同体书 5:5](maieutic_zh.html#volume-12-chapter-5-v5).
- [ ] Errors are corrected publicly by adding correcting entries, never by erasing history. See [共同体书 5:6](maieutic_zh.html#volume-12-chapter-5-v6).

**Open questions:**

- [ ] Choose an approach. One option is a full blockchain, which would mean proof-of-work and heavy energy use. Another is a lightweight append-only, hash-chained ledger that is periodically anchored to a public chain. The second fits 第七律「公开与节制」 and 先租后建 better.
- [ ] Decide whether funds will be fiat, crypto, or both.
- [ ] Decide whether donor identities are public, pseudonymous, or anonymous. This needs to be reconciled with 第六律 and 12:5:2.
