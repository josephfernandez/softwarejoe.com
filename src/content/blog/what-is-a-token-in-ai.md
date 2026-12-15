---
title: "What Is a Token in AI? Free Token Counter"
description: "Count AI tokens in your text with two OpenAI encodings. Estimate monthly API costs and see why the same pizza emoji can take two or three tokens."
focusKeyword: "what is a token in ai"
publishDate: 2026-12-13
updatedDate: 2026-12-15
---

## Why does the pizza take two tokens or three?

I picked 🍕 because you can see one slice with your eyes and still get two different counts. Clear the [token counter](#token-counter) and paste just the pizza emoji, with no spaces. Open **See all token IDs**.

| Encoding | Token IDs for 🍕 | Count |
| --- | --- | ---: |
| o200k_base | 102415, 243 | 2 |
| cl100k_base | 9468, 235, 243 | 3 |

The pizza takes four bytes in UTF-8. In hexadecimal they’re `F0 9F 8D 95`. The first encoding groups the first three bytes together and leaves the last one alone. The other groups the first two and leaves two singles. The counter puts the pieces in one box so you can read the emoji.

Now choose **Pizza** again. In the sentence, the space before the slice joins the first part of the emoji. Its ID changes. The count for that box stays the same.

## How do AI tokens work?

A tokenizer turns text into a list of numbers. Each number is an ID in a vocabulary. The two encodings above use **byte pair encoding**. During training, a tokenizer learns which adjacent pieces occur together frequently. When you enter text, it applies the learned rules to merge pieces in a specific order.

The language model uses those IDs to look up numerical representations of the pieces. It can then use the context to predict the next token. To try the prediction step separately, [teach a tiny model what the Moon is made of](/blog/how-does-ai-work/). That experiment uses whole words so you can trace the counts by hand.

## How many words are in 1,000 tokens?

A rough estimate for English prose is **750 words**. Here are three reasons to count the actual text before setting a limit.

- **One word.** Choose “Word” above. Both encodings split *blueberry* into *blue* and *berry*.
- **Spaces.** Choose “Math”. With spaces, `2 + 2 = 4` takes seven tokens. Delete the spaces and it takes five.
- **Language.** The Japanese example means “Happy birthday.” The same greeting takes eight tokens in one encoding and nine in the other.

Tables behave differently from prose. I sent the same ten rows through the tokenizer in four formats. [Compare CSV and JSON token counts](#format-study) and try changing the number of rows.

## Which count should I use for a prompt?

Use the encoding for the model you plan to call. For example, GPT-4o uses `o200k_base` and GPT-4 uses `cl100k_base`. Other model families can use different vocabularies.

The counter covers the plain text in the box. A chat request can include instructions, previous turns, tool definitions and message formatting. Allow room for the answer too. For billing, check the usage the service reports for the complete request. If a vendor bills by conversation or outcome, [compare the two chatbot pricing models](/blog/ai-chatbot-for-small-business/) instead.

## How much does a follow-up cost?

Take the [bakery promotion](/blog/how-to-use-ai-in-your-business/#ai-marketing). The first prompt takes 41 tokens and my draft takes 28 with `o200k_base`. Then the baker changes the offer in 26 tokens. Send the conversation so far with the correction and the second request takes **95 input tokens** (41 + 28 + 26). The revised post takes 28 output tokens.

That’s **136 input and 56 output tokens** across the two requests. At illustrative rates of $1 per million input and $4 per million output tokens, 1,000 runs cost **$0.36** for the message text. [Try the bakery in the token cost calculator](#cost-marketing) and switch to “First only” to see what the correction adds.

## How to check the result

I compared the IDs from this browser counter with [OpenAI’s tiktoken](https://github.com/openai/tiktoken) on 2,020 inputs per encoding, including text in multiple scripts. To reproduce the pizza result with Python and tiktoken installed, run this code.

```python
import tiktoken

for name in ("o200k_base", "cl100k_base"):
    enc = tiktoken.get_encoding(name)
    ids = enc.encode_ordinary("🍕")
    print(name, ids)
    print([enc.decode_single_token_bytes(i).hex() for i in ids])
```

The browser uses [gpt-tokenizer](https://github.com/niieani/gpt-tokenizer) ([license](/gpt-tokenizer-license.txt)). Your text is processed locally. Special marker strings count as ordinary text. For longer entries the colored preview shows the first 48 tokens, extending to finish a character when needed. The full count and ID lists include the entire entry up to the limit of 20,000 UTF-16 units.

See [OpenAI’s guide to counting tokens](https://developers.openai.com/cookbook/examples/how_to_count_tokens_with_tiktoken) for model mappings and [its English word estimate](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens).
