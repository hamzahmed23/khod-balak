# Evaluation evidence

Development set: 40 synthetic messages. Initial rules baseline: 8/20 scams not warned, 2/20 legitimate warned. Initial real AI + rules: 35/40 valid replies, 5 errors; 0/18 completed scams not warned, 3/17 completed legitimate warned.

Corrections after development set: tighter advance-fee rule, explicit off-task/language guard, prompt wording clarifying ordinary study messages and educational anti-scam warnings.

Earlier v2 holdout: 24 separately written synthetic messages, 12 scam + 12 legitimate. First pass used the actual Groq production GPT-OSS 20B endpoint through the same Worker handler, run locally with only rate-limit bindings mocked. 23 valid replies, one upstream error on a scam. 0/11 completed scams not warned, 1/12 legitimate warned. This pass preceded the evidence-backed action revision. Mean handler latency 454ms. This is not deployed end-to-end validation, not representative population accuracy, and not independent evaluation. Errors are failures, never correct verdicts.

The example labels are developer judgments on fictional messages. Some real-world situations would need context. API/network errors and model variation remain concerns. Do not claim 100% accuracy or a calibrated safety percentage. Files contain only fictional messages and their outputs, never credentials.


## Latest v3 holdout
`holdout-v3.json` is a new 24-message synthetic set, 12 scam and 12 legitimate. `holdout-v3-ai.json` records its first actual Groq pass through the private local Worker handler, with only rate-limit bindings mocked. 23 valid replies, one invalid model response on a legitimate delivery notice. All 12 scams were warned, and all 11 valid legitimate replies were low-signal. Mean latency 369ms. No tuning on this set after the pass. This small result is not population accuracy, independent evaluation or deployed end-to-end validation. Failed replies are not correct predictions. The generic money_move category was sometimes selected for upfront fees, so action granularity still has limits.
