---
title: "How Does AI Work? Train a Tiny Language Model"
description: "Train a tiny language model on eight lines of text, then see how a chatbot invents a delivery date. Try both AI experiments in your browser."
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

A text generator can repeat the prediction step. It picks a token, adds it to the conversation and predicts another token. A token can be a whole word, part of a word or punctuation. [Count the tokens in a slice of pizza](/blog/what-is-a-token-in-ai/) to see how the split works.

## How can a chatbot invent a delivery date?

A customer asks, “Will my cabinets arrive by Friday?” I gave the little model seven made-up delivery messages. **None says the cabinets will arrive on Friday.** At each step it adds the most frequent next word. Try building the reply, then switch from two words of context to five.

<section id="chat-reply" aria-label="Predict a delivery message">
  <div id="reply-demo" hidden>
    <div class="reply-display" role="status" aria-atomic="true">
      <small id="reply-step"></small>
      <div id="reply-words"></div>
      <div id="reply-reason"></div>
      <div id="reply-outcome"></div>
    </div>
    <div class="reply-actions">
      <button type="button" id="reply-next">Next word</button>
      <button type="button" id="reply-back">Back</button>
    </div>
    <div class="reply-actions">
      <span id="reply-memory"></span>
      <button type="button" id="reply-depth">Use 5 words</button>
    </div>
  </div>
  <details>
    <summary>See all seven training messages</summary>
    <ul>
      <li data-copies="2"><b>2×</b> <span>Your cabinets will arrive on Monday.</span></li>
      <li data-copies="1"><b>1×</b> <span>Your cabinets may arrive on Tuesday.</span></li>
      <li data-copies="4"><b>4×</b> <span>Your tiles will arrive on Friday.</span></li>
    </ul>
    <p>Repeated messages count each time. <span id="reply-key" hidden>Marked messages supplied the last word.</span></p>
  </details>
</section>

With two words of context, the last prediction uses only **arrive on**. Four of the seven matches end in Friday. All four are about tiles. With five words, the model sees **Your cabinets will arrive on**. Both matches end in Monday.

The model learned something about old messages. It has no information about this customer’s order. I’d have the [shop’s chatbot](/blog/ai-chatbot-for-small-business/#how-small-businesses-can-use-chatbots-affordably) check the order record or ask dispatch before giving a date.

## How do large language models work?

During training, a large language model (LLM) makes predictions on examples and adjusts numerical weights to reduce its errors. When you ask a question, the model uses those learned weights to calculate probabilities for the next token. Each token it generates becomes part of the input for the next step.

In a transformer, **attention** helps the model use connections between tokens in its context. A word like “cabinets” can influence a prediction much farther along in the sentence. Our counting model needs an exact match for the last few words. A transformer can generate text for combinations it never saw together in training.

Try the [Moon experiment](#moon-lab) again. Give it the prompt “A comet is made of” with four words of context. It finds no match and shows a question mark. A modern model might produce a fluent explanation. Checking that explanation against a reliable source is a separate step.

## Look inside the code

This is an unsmoothed **n-gram language model**. It lowercases the text and counts each occurrence of the selected context followed by a word, including repetitions on the same line. A newline starts a fresh example. It ignores punctuation except for apostrophes inside words. Unseen endings get no probability. Use the fractions for exact results because the displayed percentages are rounded.

[Read the small JavaScript model](https://github.com/josephfernandez/softwarejoe.com/blob/master/src/lib/tiny-language-model.mjs), [follow the four prediction steps](https://github.com/josephfernandez/softwarejoe.com/blob/master/src/lib/reply.mjs) or [inspect the checks for 4,913 distributions](https://github.com/josephfernandez/softwarejoe.com/blob/master/scripts/check-tiny-model.mjs). For more background, see Jurafsky and Martin’s [chapter on n-gram language models](https://web.stanford.edu/~jurafsky/slp3/3.pdf) and Google’s [illustrated guide to transformers](https://developers.google.com/machine-learning/crash-course/llm/transformers).

## What else can go wrong?

A model can also suggest an action. [Try an AI agent simulation](/blog/what-are-ai-agents/) to see why a missing reply from a movie theater can change which tool to use next.

[A scanner read 36 as 4,136](/blog/invoice-ocr-accuracy/). [A voice assistant heard the wrong day](/blog/ai-voice-agent-testing/). Explore those experiments or [pick another question](/explore/).
