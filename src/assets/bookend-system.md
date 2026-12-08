# The Bookend System
*A method for encoding three-digit numbers as words or phrases*

---

## Overview

The Bookend System converts three-digit numbers into memorable words or phrases. Each digit encodes a single phonetic feature: the first consonant sound, the first vowel sound after the first consonant, and the final consonant sound. These two consonants are the **bookends** — they bracket the vowels. Any sounds in between are unconstrained, giving you latitude to find a vivid, natural word or phrase for any number.

The system's output — a concrete word or phrase — can then be used as raw material for any mnemonic technique.

---

## The Mappings

### First Digit — Opening Consonant

| Digit | Sound |
|-------|-------|
| 0 | s / z |
| 1 | t / d |
| 2 | n |
| 3 | m |
| 4 | r |
| 5 | l |
| 6 | sh / ch / j |
| 7 | k / g |
| 8 | f / v |
| 9 | p / b |

### Second Digit — First Vowel

| Digit | Sound | As in… |
|-------|-------|--------|
| 0 | oh | *go*, *boat* |
| 1 | uh | *cup*, *love* |
| 2 | ooh | *moon*, *blue* |
| 3 | ee | *feet*, *key* |
| 4 | short a | *cat*, *hand* |
| 5 | eye | *ride*, *high* |
| 6 | short i | *sit*, *gift* |
| 7 | short e | *bed*, *head* |
| 8 | ay | *rain*, *cake* |
| 9 | short o | *hot*, *stop* |

### Third Digit — Closing Consonant

The closing consonant uses the same mapping as the opening consonant:

| Digit | Sound |
|-------|-------|
| 0 | s / z |
| 1 | t / d |
| 2 | n |
| 3 | m |
| 4 | r |
| 5 | l |
| 6 | sh / ch / j |
| 7 | k / g |
| 8 | f / v |
| 9 | p / b |

---

## How to Decode a Number

Given a three-digit number, read each digit in order:

1. **Digit 1** tells you the first consonant sound the word or phrase must have (after any leading H or W — see below).
2. **Digit 2** tells you the first vowel sound after the above consonant sound that must appear in the word or phrase.
3. **Digit 3** tells you the consonant sound the word or phrase must end on.

Any sounds between the first vowel and the final consonant are unconstrained. You can add syllables, extra consonants, or an entire second word, as long as the three anchor features are satisfied.

Note: It's okay to start a word with a vowel. The main constraint is on the first consonant sound.

**Example:** `601`

- 6 → sh / ch / j (opening)
- 0 → oh (first vowel)
- 1 → t / d (closing)

A word starting with *ch*, containing an *oh* vowel, and ending in *t* or *d*: **chokehold**. The *ch* opens, the *oh* is the first vowel, the *d* closes. The *k* and *h* in the middle are unconstrained fillers.

---

## The H and W Exception

H and W are not treated as consonants in this system. A word that opens with H or W is acceptable for any opening-consonant digit — the first *consonant* is whatever comes after the H or W.

- **"honeycomb"** → h is transparent; first consonant is *n* (2), first vowel is a long *e* (3) → opens a 23_ encoding
- **"wren"** → w is transparent; first consonant is *r* (4), first vowel is short *e* (7) → opens a 47_ encoding

This exception exists so that H- and W-initial words remain available as candidates. Without it, a large class of common English words would be unreachable.

---

## Date Mode

Date mode encodes a month and day (such as a birthday) instead of a three-digit number. The month is the opening consonant, and the day, written as two digits (05, 31), gives the first vowel and the closing consonant.

| Month | Opening consonant |
|---|---|
| 1–9 | the same as digits 1–9 |
| 10 | the same as digit 0 (s / z) |
| 11 | h |
| 12 | w |

Because H and W now stand for months 11 and 12, the H and W exception does not apply in date mode: a word that opens with H or W only encodes a date in November or December.

- **"hotel"** → h (11), oh (0), l (5) → 11/05
- **"wheat"** → w (12), ee (3), t (1) → 12/31
- **"habit"** → normally 911, but in date mode it opens on h, so it is not a September date

---

## Ambiguous Vowels

If there is ambiguity between a short i and unstressed e, as in the word "habit", then don't use the word.

---

## Encoding a Number: Worked Examples

**`442`** — r + short a + n

Candidates: *ran*, *rattan*

**`955`** — p/b + eye + l

Candidates: *bile*, *pile*, *Bible*, *bicycle*

**`387`** — m + ay + k/g

Candidates: *make*

**`153`** — t/d + eye + m

Candidates: *dime*, *time*

---

## Choosing Good Words

The system gives you a phonetic target, not a unique answer. Your goal is to find the most vivid, concrete, and personally memorable word or phrase that satisfies the three constraints.

Prefer words that are:
- **Concrete and imageable** — *tomb* beats *doom*; *moonlight* beats *impunity*
- **Emotionally charged or strange** — an image you'll remember is better than a technically correct but forgettable word
- **Short enough to image quickly** — one or two syllables is ideal; longer phrases are fine if the image is strong

When a single word proves hard to find, phrases are fully valid. A two-word phrase like *showboat* (601) or *time bomb* (153) can be easier to encode than a forced single word, and often produces more vivid imagery. The entire phrase is the encoding for the number — what matters is that the first consonant, first vowel, and final consonant of the phrase as a whole satisfy the digits.

For a phrase, read the phonetic features across the whole phrase as if it were spoken continuously: the first consonant of the first word, the first vowel of the first word, and the final consonant of the last word.

### Plurals and Past Tenses

Avoid plurals for numbers ending in 0. A plural adds an *s* or *z* sound to the singular, so *cats* (740) is easily recalled as *cat* (741), and the final digit is lost. Prefer a word whose closing *s* or *z* belongs to the word itself, such as *compass* (710).

For the same reason, avoid past tenses for numbers ending in 1. The *-ed* ending adds a *t* or *d* sound, so *jumped* (611) is easily recalled as *jump* (619). Avoid past tenses even more strictly than plurals. A past tense is usually an action, not an object, so it is both harder to picture and easier to misremember.

---

## On Lexicons

The Bookend System has 1,000 possible numbers (000–999). You do not need to pre-encode all of them. In fact, for memorizing longer sequences, it's helpful to stay flexible.

---

## Using the Bookend System with the Quest System

The Bookend System produces concrete images; the Quest System sequences them. A natural workflow:

1. Convert each number in a sequence to a Bookend word or phrase.
2. Use each word as the **item** at a stop in your Quest route.
3. Build blockers and cell assignments around the images in the usual way.

Because Bookend words are already concrete and imageable, the encoding step for the Quest System collapses — you arrive at the item already formed.

---

## Notes & Open Questions

*This section is for feedback and development of the system.*

- The mapping table for digits 0–9 is the same for the first and third positions. Whether a single unified table or two separate tables aids memorization is an open question — unified is more compact; separated may make position-specific lookup faster.
- Vowel digits 0 and 9 (oh / short o) are close enough in some accents that they may blur. Regional variation in vowel inventories could affect which candidate words feel natural.
- Words ending in a vowel sound (e.g., *so*, *free*, *blue*) do not terminate on a consonant and cannot satisfy the third digit. Such words are only valid as the non-final component of a multi-word phrase.
