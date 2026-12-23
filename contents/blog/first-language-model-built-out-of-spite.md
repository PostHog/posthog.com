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
 
This bothered Andrey Markov, another Russian mathematician, so much, he had to prove Nekrasov wrong. Fueled by spite, Markov, sat at his desk and copied out the first 20,000 letters of a famous poem by hand. He meticulously recorded each character, and came up with a new kind of math, now known as the Markov chain.
 
More than a century later, LLMs answer the same question that Markov chains do: what comes next? The models are new, but the math behind them was first worked out with a pencil and paper. In this post, we'll get into the feud that started it all, how a Markov chain works, and what it has to do with LLMs today.
 
## The feud
 
On paper, Nekrasov and Markov had a lot in common: both were prominent Russian mathematicians working in probability. But they held completely different political and religious views.
 
Before Nekrasov became a math man, he trained at a theological seminary. He taught at Moscow University, and he was a royalist, who backed both the tsar and the church. His circle was full of other mathematicians who were devout members of the Russian Orthodox Church, and a lot of them, Nekrasov included, saw mathematics as a way to support faith.[^1]
 
<div className="flex justify-center gap-4"> <img width="262" alt="Portrait of Pavel Nekrasov" src="https://res.cloudinary.com/dmukukwp6/image/upload/Nekrasov_PA_2_dd22c6b376.jpg" /> <img width="210" alt="Portrait of Andrey Markov" src="https://res.cloudinary.com/dmukukwp6/image/upload/Andrei_Markov_f5df9208b5.jpg" /> </div> <Caption>Pavel Nekrasov (left) & Andrey Markov (right)</Caption>
 
Markov existed on the other end of the spectrum. He was an atheist and a republican from St. Petersburg, where he studied under Pafnuty Chebyshev, the father of Russian probability theory. Markov had a reputation of being combative, abrasive, and slow to forgive a grudge.
 
Markov was also particularly outspoken. He sent so many letters to newspapers that the press nicknamed him "Andrew the Furious."[^1] When the Orthodox church excommunicated Leo Tolstoy, Markov later wrote to the church and asked to be excommunicated too. They wouldn't grant it; apparently they'd determined he had already left on his own and an excommunication "would be too honourable."[^2] And when the government held celebrations for the 300th anniversary of Romanov rule, he threw a rival party to celebrate the 200th birthday of the Law of Large Numbers[^3].
 
So, when a devout, monarchist mathematician from Moscow used probability to argue free will, Markov was, of course, going to fight back.
 
### Nekrasov's argument
 
According to the Law of Large Numbers, if you flip a coin ten times, you might land on "heads" seven times. Flip it ten thousand times and you'll land much closer to 50%. If you repeat an event enough, the results settle into a predictable average.
 
Coin flips are independent events, meaning one flip has no effect on the next. Nekrasov claimed the law only worked on independent events, and he used that to argue for free will:
 
His logic can be broken down like this:
 
- Marriage and crime rates have stable averages, so the decisions behind them (like whether to get married or commit a crime) must be independent.
- If a decision is independent, nothing that came before it caused it. The person chose to do it, and that demonstrates free will.
 
That may seem like a perfectly fine, solid argument. But Markov saw it as an abuse of mathematics – doctrine dressed up as logic. Plenty of events are dependent, meaning what just happened influenced what happens next, e.g. if it rains today, it is more likely to rain tomorrow. But no one had proved that dependent events could settle into a stable average, too.
 
## What is a Markov chain?
 
In 1906, Markov did. He described a sequence of events with one rule: what comes next only depends on what is happening right now, and each event is linked to the one before it (like links in a chain). Today, we call it a "Markov chain."
 
Markov chains need two things:
 
1. **States**: The things that can happen.
2. **Transition probabilities**: The odds of going from one state to the next.
 
Markov's first example had two states of 0 and 1.[^1] At every step the chain either stays on the same number or switches to another. That means there are only four possible moves, each with its own odds (the transition probabilities):
 
- **Switch from 0 to 1**: p
- **Stay on 0**: 1 - p
- **Switch from 1 to 0**: q
- **Stay on 1**: 1 - q
 
The variables p and q stand in for whatever the odds happen to be. The chain has to either stay or switch, so the two options for each number always add up to 1, or 100%.
 
If you're on a 0, there are odds for staying on 0 and odds for switching to 1. If you're on a 1, there's a different set of odds for staying or switching. But whatever came before that doesn't matter.
 
### How this proved Nekrasov wrong
 
These events are considered dependent, because the number you're on changes the odds of the next one. And in his 1906 paper, Markov found that these dependent events could still settle into a stable average. Because he used variables for the odds, Markov's proof worked for any odds as long as no move was impossible.
 
Nekrasov had said that only independent events could do this, so one exception was enough to prove him wrong. Markov ended his paper by claiming that independence "does not constitute a necessary condition for existence of the law of large numbers."[^4]
 
But so far, this was all only theory. There were no real odds and no real world application for this sophisticated math that Markov created. Six years later, Markov found both in a poem.
 
## The birth of the first language model
 
In 1913, Markov turned his chain system on Alexander Pushkin's poem, "Eugene Onegin." He ignored the story, the characters, and the rhythm, and paid attention only to vowels and consonants.
 
He did the whole thing with pencil and paper: he copied down the first 20,000 letters of the poem and dropped every space or punctuation mark to create one long string. He then split that string into 200 blocks. Each block was a 10 x 10 grid of letters, which he counted the vowels and consonants of every row and column from.[^3] In doing this, Markov learned that language is not random. And if you know the letter you're on, you can easily guess whether the next one is a vowel or consonant.
 
He counted 8,638 vowels and 11,362 consonants, which equals about 43% vowels. If letters were independent, like coin flips, the odds of two vowels in a row would just be the odds of one vowel times the odds of another: 0.43 × 0.43, or about 19%. (It's the same math that gives you a 25% chance of flipping two heads in a row: 0.5 × 0.5.) Across 20,000 characters, that would be around 3,700 vowel + vowel pairs, Markov found less than a third of that. After a vowel, another vowel only showed up 13% of the time.
 
He also found that vowels and consonants alternated and each letter depended on the one before it. And across the whole text, the vowel rate held steady. So, there were thousands of events that clearly depended on each other, settling into a stable average.
 
Now Markov had real odds to apply to his chain. In this diagram, each state is a circle, and each arrow is a possible move that's labeled with its odds. Say you start with a consonant. There's a 66.3% chance that you'll get a vowel next. The arrow that loops from vowel back to vowel deigns that, if you're on a vowel, there's a 12.8% chance the next letter is a vowel too.
 
![Markov chain diagram](https://res.cloudinary.com/dmukukwp6/image/upload/Markov_chain_1x_7166bfcefc.png)
 
You can write all of it as a table, or a transition matrix, where each row is where you are now and each column is where you could go next:
 
|  | → Vowel | → Consonant |
| :--- | :---: | :---: |
| **Vowel** | 0.128 | 0.872 |
| **Consonant** | 0.663 | 0.337 |
 
That little table is the entire model. And these events are not independent, since each one depends on which row you're on to start. If you run this chain long enough your chance of landing on a vowel is roughly 43.2% and it stabilizes.
 
This was a real-world application of what Markov's 1906 proof said, and in proving that stable averages don't need independence, Markov was able to bury Nekrasov's argument once and for all. To recap: Nekrasov asserted that crime rates are stable, therefore crime must be an independent decision and humans have free will. Yet the letters in the poem were dependent and achieved a stable average, too. By that logic, a stable crime rate cannot prove that the crimes behind it were independent, therefore it cannot prove free will either.
 
Markov had done more than settle an argument here, though. By measuring how likely each letter was given the one before it, he'd built a model that could look at a piece of text and predict what comes next. At the time, no one knew to call it this, but he created the first language model. And all by hand!
 
### But the feud didn't end there
 
Even after all that work, Markov didn't exactly ease up on Nekrasov. In 1915, Nekrasov attempted to get probability to be taught in high schools *his* way. Naturally, Markov publicly criticized this.
 
Nekrasov got fed up, and he wrote to the Academy of Sciences to complain about the rude correspondences that Markov had written to him since 1898. The Academy responded that they couldn't be directly involved in members' private arguments.[^5] The Academy also approved a commission that Markov proposed to look into how math was taught in schools.
 
The next year, the commission put out a report on Nekrasov's plan, which said that his misuse of math would "irreparably damage education" if it ever made it into schools. Markov was one of its six authors, of course.[^5]
 
## From Markov chains to LLMs
 
In 1948, in his paper that founded information theory, Claude Shannon ran Markov's experiment on English and kept widening how much the model could see before making a guess.[^6] While Markov used odds to study a text, Shannon used them to write.
 
His method might have made Markov proud, to be honest (Shannon did it by hand, too). To pick each new letter, he opened a book to a random page, read until he hit the last letter he'd written, and copied down whatever word came next. For example, if he starts with the letter "t," he would read until he found the next "t," which might be in "the." The next letter in this case would be "h." So he flipped to the next page to find "h" in "who." And so on and so forth. It's a Markov chain, but with a book instead of a table.
 
Picking the letters at random gave him nonsense, but picking each letter based on the one before it gave him word-ish strings. When he moved up to whole words using the same method, he got something that almost read like English:
 
"The head and in frontal attack on an English writer that the character…"
 
The pairs of words kinda work, but the sentence has no idea where it's going because the model can only see the words it's currently on. Shannon found that the more context you give the model, the better the text output is.
 
Researchers spent decades trying to find ways to look back even further to give the model more context, and they eventually swapped Markov chains for neural networks. But long story short, we now have LLMs, which, underneath it all, answer the same question that Markov chains do: What comes next?
 
Folks in the field [still argue](https://news.ycombinator.com/item?id=39217610) about whether LLMs are just giant Markov chains. For Markov, context was a single letter. For an LLM, it's a million tokens, run through a network that has learned which ones matter for the best possible output. Either way, if Markov could see what his pen and paper experiment influenced today in terms of language models, I think he'd be pretty impressed. Or knowing Markov, it'd just start another argument.
 
[^1]: Gely P. Basharin, Amy N. Langville, and Valeriy A. Naumov, "The Life and Work of A. A. Markov," Linear Algebra and its Applications 386 (2004): 3 – 26, https://langvillea.people.charleston.edu/MarkovReprint.pdf.
[^2]: Oscar Sheynin, "Why Markov Had Requested to Be Excommunicated from the Russian Orthodox Church?," https://gtfp.cs.rhul.ac.uk/sheynin/099_excomm_Russ_Engl.pdf.
[^3]: Brian Hayes, "First Links in the Markov Chain," American Scientist 101, no. 2 (March – April 2013): 92 – 97, https://doi.org/10.1511/2013.101.92.
[^4]: E. Seneta, "Andrei Andreevich Markov," Encyclopedia of Mathematics, https://encyclopediaofmath.org/images/4/4d/AndreiAndreevichMARKOV.pdf.
[^5]: P. A. Nekrasov, "Theory of Probability," trans. Oscar Sheynin (Berlin, 2004), PDF pp. 48 – 49 (letter) and 64 – 69 (report), https://gtfp.cs.rhul.ac.uk/sheynin/004_Nekrasov.pdf.
[^6]: C. E. Shannon, "A Mathematical Theory of Communication," Bell System Technical Journal 27, no. 3 (July 1948): 379 – 423, https://people.csail.mit.edu/dmoshkov/courses/codes/shannon1948.pdf.
 