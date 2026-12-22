---
title: The first language model was built out of spite
date: 2026-12-22
author:
  - sara-verdi 
featuredImage: >-
  https://res.cloudinary.com/dmukukwp6/image/upload/how_a_feud_led_to_the_first_language_model_83b73947e0.png
featuredImageType: full
ogImage: generated
tags:
  - Engineering
  - AI
seo:
    metaTitle: "How a feud led to the first language model"
    metaDescription: "This post explains how we got from two feuding mathematicians to LLMs as we know them."
crosspost:
  - Blog
---

Can mathematics prove that humans have free will? In a paper published in 1902, Pavel Nekrasov claimed that the [Law of Large Numbers](https://www.britannica.com/science/law-of-large-numbers) could. 

This bothered Andrey Markov, another Russian mathematician, so much, he had to prove Nekrasov wrong. Fueled by the spite, Markov, sat at his desk and copied out the first 20,000 letters of a famous poem by hand. He meticulously recorded each character, and came up with a new kind of math, now known as the Markov chain.

More than a century later, LLMs answer the same question that Markov chains do: what comes next? In this post, we’ll explore how we got from two feuding mathematicians to LLMs as we know them. First, let’s get into the argument that set it all off.

## The feud

On paper, Nekrasov and Markov had a lot in common: both were prominent Russian mathematicians working in probability. But they held completely different political and religious views.

Before Nekrasov became a math man, he trained at a theological seminary. He taught at Moscow University, and he was a royalist, who backed both the tsar and the church. He saw mathematics as a way to support faith.

<div className="flex justify-center gap-4"> <img width="262" alt="Portrait of Pavel Nekrasov" src="https://res.cloudinary.com/dmukukwp6/image/upload/Nekrasov_PA_2_dd22c6b376.jpg" /> <img width="210" alt="Portrait of Andrey Markov" src="https://res.cloudinary.com/dmukukwp6/image/upload/Andrei_Markov_f5df9208b5.jpg" /> </div> <Caption>Pavel Nekrasov (left) & Andrey Markov (right)</Caption>

Markov existed on the other end of the spectrum. He was a republican with a reputation of being combative, abrasive, and slow to forgive a grudge. He studied in St. Petersburg under Pafnuty Chebyshev, the father of Russian probability theory, so he was mentored heavily in this area.

Markov was also particularly outspoken. When the Orthodox church excommunicated Leo Tolstoy, Markov later wrote to the church and asked to be excommunicated too. They wouldn’t grant it; apparently they’d determined he had already left on his own and an excommunication "would be too honourable.[^1]" And when the government held celebrations for the 300th anniversary of Romanov rule, he threw a rival party to celebrate the 200th birthday of the Law of Large Numbers[^2].

So, when a devout, monarchist mathematician from Moscow used probability to argue free will, Markov was, of course, going to fight back.

### Nekrasov’s argument

According to the Law of Large Numbers, if you flip a coin ten times, you might land on "heads" seven times. Flip it ten thousand times and you'll land much closer to 50%. In short, if you repeat an event enough, the results settle into a predictable average. Nekrasov took that idea and applied it to human behavior to argue for free will.

His logic can be broken down like this:

- Voluntary acts, or expressions of free will, are the human equivalent of independent events in probability. Nothing causes them.
- The Law of Large Numbers only works on independent events.
- Societal stats, like marriage and crime rates, show stable averages.
- If the averages are stable, the acts behind them must be independent, and therefore voluntary. Humans have free will.

That may seem like a perfectly fine, solid argument. But Markov saw it as an abuse of mathematics – doctrine dressed up as logic – and he went straight for the second claim.

Every proof of the Law of Large Numbers so far had assumed the events were independent. But no one had proved independence was the only way to get stable averages. Markov just needed to show that dependent events could settle down too.

## What is a Markov chain?

In 1906, he did. Markov built a probability-powered guessing game with one rule: to figure out what comes next, you must look only at where you are now and ignore everything else before it. Today, we call it a Markov chain.

Markov chains need two things:

1. **States**: The things that can happen.
2. **Transition probabilities**: The odds of going from one state to the next.

In this diagram, each state is a circle, and each arrow is a possible move that’s labeled with its odds.

![Markov chain diagram](https://res.cloudinary.com/dmukukwp6/image/upload/Markov_chain_1x_7166bfcefc.png)

You can write all of it as a table, or a transition matrix, where each row is where you are now and each column is where you could go next:

|  | → Vowel | → Consonant |
| :--- | :---: | :---: |
| **Vowel** | 0.128 | 0.872 |
| **Consonant** | 0.663 | 0.337 |

Say you start with a consonant. There’s a 66.3% chance that you’ll get a vowel next. You roll the dice and it lands on vowel, so you switch to the vowel row, where there’s an 87.2% chance of a consonant coming next. Roll again, rinse, repeat.

That little table is the entire model. These rolls are not independent, since each one depends on which row you’re on to start. If you run this chain long enough (about ten rolls in) your chance of landing on a vowel is roughly 43.2%, and it stabilizes.

While he could prove dependent events could fall into stable averages, he had created a particularly sophisticated piece of math with next to no practical use. More than six years later, he gave it one.

### The birth of the first language model

In 1913, Markov turned his system on Alexander Pushkin's poem, "Eugene Onegin." He ignored the story, the characters, and the rhythm, and paid attention only to vowels and consonants. By writing down and analyzing the first 20,000 characters of the poem, Markov learned that language is not random. And if you know the letter you’re on, you can easily guess the next one.

He counted 8,638 vowels and 11,362 consonants, which equals about 43% vowels. If letters were independent, like coin flips, the odds of two vowels in a row would just be the odds of one vowel times the odds of another: 0.43 × 0.43, or about 19%. (It's the same math that gives you a 25% chance of flipping two heads in a row: 0.5 × 0.5.) Across 20,000 characters, that would be around 3,700 vowel + vowel pairs, Markov found less than a third of that. After a vowel, another vowel only showed up 13% of the time.

He also found that vowels and consonants alternated and each letter depended on the one before it. And across the whole text, the vowel rate held steady. So, here were thousands of events that clearly depended on each other, settling into a stable average. Now there was a real-world application of what Markov's 1906 proof said – stable averages don't need independence, and thus stable crime rates don't prove free will.

Markov had done more than settle an argument here, though. By measuring how likely each letter was given the one before it, he'd built a model that could look at a piece of text and predict what comes next.

At the time, no one knew to call it this, but he created the first language model. But this one had a terrible memory.

## What if it could remember more?

In 1948, in his paper that founded information theory, Claude Shannon ran Markov's experiment on English[^3] and kept widening the context window. While Markov used odds to study a text, Shannon used them to write.

His method might have made Markov proud, to be honest. To pick each new letter, he opened a book to a random page, read until he hit the last letter he'd written, and copied down whatever word came next. Picking the letters at random gave him nonsense, but picking each letter based on the one before it gave him word-ish strings. When he moved up to whole words using the same method, he got something that almost read like English:

"The head and in frontal attack on an English writer that the character…"

The pairs of words kinda work, but the sentence has no idea where it’s going because the model can only see the words it’s currently on. Shannon found that the more context you give the model, the better the text output is. These models became known as n-grams[^4], where “n” represents how many words the model looks at in a row. For example, a bigram looks back one word, a trigram looks back two words, and so on and so forth.

Researchers returned to n-grams to help power dictation, translation, and even autocomplete features like the one on your phone. You can try it for yourself by filling in the blank: "The keys to the cabinet in the hallway ___…" You probably said "are." A bigram wouldn’t, because all it sees is "hallway," so it would likely say, "is." A trigram sees "the hallway." It would still probably say "is" because the word that matters is six words back.

## From n-grams to transformers

In the early 2000s, researchers like [Yoshua Bengio](https://yoshuabengio.org/en) began replacing the n-gram’s lookup tables with [neural networks](https://www.ibm.com/think/topics/neural-networks). Neural networks are a system of nodes, loosely inspired by the human brain, that learn patterns from data through connections.

It learned to represent words as lists of numbers called a vector or an embedding. And it positioned them so that similar words end up close together. That meant whatever it learned about "hedgehog" could carry over to "porcupine," even in sentences it had never seen. But it could still only look back a few words.

[Recurrent neural networks](https://www.ibm.com/think/topics/recurrent-neural-networks) (RNNs) really took a swing at fixing the short memory problem. In 2010, RNNs were being used as language models that could read one word at a time and carry a running memory forward. Finally, models could look back further than a few words. But the problem was that memory faded. It was almost like a game of telephone – by the end of a long paragraph, the beginning was mostly gone. For example, an RNN reads "keys" and carries it forward. Then it reads "cabinet," then "hallway," and each new word blurs the old ones a bit. By the time it reaches the blank, "keys" could be a smudge.

Then, in 2017, Google researchers published the groundbreaking paper, "Attention Is All You Need," which introduced the transformer[^5]. Transformers totally changed the game. They can take in every previous word of a text at once and learn which words matter the most for the next prediction. A transformer doesn't have to carry "keys" anywhere. At the blank, it can look back at every word at once and weigh how much each one matters. "Hallway" gets a little weight and "keys" gets more, so the answer must be "are." This is the backbone of basically every LLM you’ve used.

## Now, the models talk back

Early transformers were good at finishing sentences and very bad at answering questions. And if you'd “talked” to one of these models in 2020, it wouldn't have talked back. It was still playing Markov's game (look at the text, then guess what comes next). For example, when researchers asked GPT-3 for a story about a frog who time-travels to ancient Greece, it guessed that what came next was more story prompts[^6].

OpenAI changed what counted as a good guess. They hired people to write examples of helpful answers for the model to learn from. Then they evaluated the model's own attempts and trained it to aim for the ones they liked. ChatGPT, which debuted November 2022, was trained in much the same way, but on conversations.

Underneath it all, the model was still simply guessing the next word. It had just gotten a lot better at guessing the next best word for a useful answer.

## So, are LLMs just giant Markov chains?

This is [another argument](https://news.ycombinator.com/item?id=39217610) amongst folks in the field. You can sort of describe an LLM that way, because it still only looks at where it is now. But Markov’s “now” was a single letter. An LLM’s “now” can be a million tokens, run through a network that has learned which ones matter for the best possible output.

Either way, it runs on the very thing that he and Nekrasov were fighting about. Nekrasov's argument only held up if events were independent. Markov showed that they could depend on what came before and still settle into a pattern. Every word an LLM writes depends on the words before it, so it's sort of a nod to Markov. If he could see it now, I think he'd be pretty impressed. Or, knowing Markov, it’d just start another argument.

Footnotes:
[^1] Oscar Sheynin, "Why Markov Had Requested to Be Excommunicated from the Russian Orthodox Church?," https://gtfp.cs.rhul.ac.uk/sheynin/099_excomm_Russ_Engl.pdf.
[^2] Brian Hayes, "First Links in the Markov Chain," American Scientist 101, no. 2 (March–April 2013): 92–97, https://doi.org/10.1511/2013.101.92
[^3] C. E. Shannon, "A Mathematical Theory of Communication," Bell System Technical Journal 27, no. 3 (July 1948): 379–423, https://people.csail.mit.edu/dmoshkov/courses/codes/shannon1948.pdf.
[^4] C. E. Shannon, "A Mathematical Theory of Communication," Bell System Technical Journal 27, no. 3 (July 1948): 379–423, https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf.
[^5] Ashish Vaswani et al., "Attention Is All You Need," preprint, arXiv, June 12, 2017, https://doi.org/10.48550/arXiv.1706.03762.
[^6] Long Ouyang et al., "Training Language Models to Follow Instructions with Human Feedback," preprint, arXiv, March 4, 2022, https://doi.org/10.48550/arXiv.2203.02155.