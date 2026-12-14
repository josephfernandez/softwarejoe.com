---
title: "How Does AI Work? Train a Tiny Language Model"
description: "Make a computer predict what the Moon is made of. Change eight lines of text, draw the next word and see how an unlikely answer becomes the favorite."
focusKeyword: "how does AI work"
publishDate: 2026-12-13
---

## How does AI learn from examples?

Many AI systems learn patterns from examples and use those patterns to make predictions. A language model can learn which piece of text is likely to come next. The Moon experiment uses a particularly simple way to learn. **It counts.**

I gave it three lines where the words “Moon is made of” are followed by another word. Two end in “rock” and one ends in “cheese.” Divide two by three and you get about **67% for rock**.

Now [add two cheese lines](#moon-lab). Three out of five endings say cheese. That gives cheese **60%**. You’ve changed the most likely answer without changing a single thing about the Moon.

Those percentages describe this little model’s next word. For a question about the actual Moon, I’d look at [what NASA has measured](https://science.nasa.gov/moon/facts/).

## What happens when you take away context?

Reset the experiment. Switch from four words to two. All the model sees now is **made of**.

Four of the eight examples end in ice. One mentions a glacier. Another mentions an iceberg. The model counts both because the part that tells you *what* is made of ice has fallen out of view. Ice becomes the favorite at 50%.

Switch back to four words and the Moon comes back into view. Try changing the start of the phrase to “A window is made of”. There's only one match in the original text. Glass gets 100% on the strength of that one example. That’s a good reason to ask **how much evidence sits behind a percentage**.

## Why does the answer sometimes change?

Press **Draw a word** a few times. Imagine each matching line has a ticket in a bowl. Two rock tickets and one cheese ticket give rock twice the chance on each draw. You could still draw cheese twice in a row. Each draw puts the ticket back.

The ordinary display picks the most frequent answer, breaking ties in favor of the first one seen. Drawing a word samples from the same counts. Neither action changes the training text.

## How does generative AI work beyond this example?

A text generator can repeat the prediction step. It picks a token, adds it to the conversation and predicts another token. A token can be a whole word, a piece of a word or punctuation. [Count the tokens in a slice of pizza](/blog/what-is-a-token-in-ai/) to see how the split works. This experiment stops after one word so you can inspect the choice.

Modern language models learn large sets of numerical parameters during training. A mechanism called **attention** lets a model weigh connections between tokens in its context. That helps it use clues much farther back than the four words in this demo. It can also produce continuations for phrases it never saw together in training.

Here’s where the comparison breaks down. Give this model the prompt “A comet is made of” with four words of context. It finds no match and shows a question mark. A modern model might produce a fluent explanation. Checking that explanation against a reliable source is a separate step.

## Look inside the code

This is an unsmoothed **n-gram language model**. It lowercases the text and counts each occurrence of the selected context followed by a word, including repetitions on the same line. A newline starts a fresh example. It ignores punctuation except for apostrophes inside words. Unseen endings get no probability. Use the fractions for exact results because the displayed percentages are rounded.

[Read the small JavaScript model](https://github.com/josephfernandez/softwarejoe.com/blob/master/src/lib/tiny-language-model.mjs) or [inspect the checks for 4,913 distributions](https://github.com/josephfernandez/softwarejoe.com/blob/master/scripts/check-tiny-model.mjs). For more background, see Jurafsky and Martin’s [chapter on n-gram language models](https://web.stanford.edu/~jurafsky/slp3/3.pdf) and Google’s [illustrated guide to transformers](https://developers.google.com/machine-learning/crash-course/llm/transformers).

## What else can go wrong?

[A scanner read 36 as 4,136](/blog/invoice-ocr-accuracy/). [A voice assistant heard the wrong day](/blog/ai-voice-agent-testing/). Explore those experiments or [pick another question](/explore/).
