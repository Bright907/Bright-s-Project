# LoRA Prompt Sets — 5 Characters
_v1 · Bright's Booties · consistency engineering_

The job here is that a fan recognizes her across 200 images. That's it. Every
rule below exists to serve recognition.

---

## How to use this

**Phase 1 — Seed (30–60 images).** Generate with the BASE TOKENS + one SCENE
block. Vary pose and framing, hold identity locked. Cull hard — keep only
images where the face reads as the *same person*. 30 great seeds beat 200
mediocre ones.

**Phase 2 — Train the LoRA.** Caption every training image with the trigger
token first, then what varies. Never caption the invariant traits — if you
caption "green eyes" in every image, the LoRA won't learn green eyes as
identity, it'll learn it as an optional tag.

> Caption: `sdrae woman, sitting on porch steps, denim shorts, morning light, smiling`
> NOT: `sdrae woman, green eyes, freckles, blonde hair, sitting on porch...`

**Phase 3 — Production.** `<lora:name:0.8>` + trigger + scene. If identity
drifts, raise weight to 0.9. If everything looks stiff and same-y, drop to 0.7.

**Universal negative prompt — use on every single generation:**
```
child, kid, teen, teenager, young girl, loli, shota, underage, school uniform,
braces, baby face, childlike, petite child, small child, infantile,
deformed, extra limbs, extra fingers, fused fingers, bad hands, bad anatomy,
watermark, signature, text, logo, blurry, lowres, jpeg artifacts,
cross-eye, asymmetric eyes, plastic skin, airbrushed
```
The age terms lead for a reason. Leave them there even when they feel redundant.

---

## 1 · SADIE RAE — trigger `sdrae`

**BASE TOKENS**
```
sdrae woman, 24 years old, adult woman, honey blonde long wavy hair,
green eyes, light freckles across nose and cheeks, soft natural makeup,
warm friendly face, soft natural figure, gentle smile
```

**STYLE**
```
warm natural lighting, golden hour, soft window light, shallow depth of field,
35mm film look, subtle grain, lifted blacks, warm color grade, candid
```

**SCENE BLOCKS**
| Block | Prompt fragment |
|---|---|
| Porch | `sitting on wooden porch steps, denim shorts, oversized flannel, bare feet, morning light, coffee mug` |
| Kitchen | `standing in cozy farmhouse kitchen, white tank top, messy braid, morning sun through window` |
| Field | `standing in tall grass field, white sundress, golden hour backlight, wind in hair, sunflowers` |
| Truck | `sitting in bed of pickup truck, jeans and crop top, dusk, string lights` |
| Bedroom | `sitting on bed with white linens, oversized t-shirt, soft morning window light, relaxed` |
| Nursery | `in plant nursery greenhouse, green apron, holding potted plant, dappled light` |

**NEGATIVE (add to universal)**
```
studio lighting, hard flash, neon, heavy makeup, dark moody, urban, luxury,
tattoos, piercings
```
Those last two matter — cross-contamination from Nyx's LoRA is the most
common multi-character failure.

**Hold constant:** freckles, green eyes, honey blonde, no tattoos, no visible piercings beyond simple earrings, soft natural build.

---

## 2 · NYX CORVID — trigger `nyxcvd`

**BASE TOKENS**
```
nyxcvd woman, 26 years old, adult woman, jet black straight hair with blunt
bangs, pale skin, dark smoky eye makeup, dark lipstick, septum ring,
multiple ear piercings, blackwork and traditional tattoos on forearms,
sharp features, unimpressed expression
```

⚠️ **Tattoo placement is the #1 continuity failure across every alt-character
LoRA.** Before you train, write down exactly which tattoo sits where — left
forearm, right forearm, right thigh, left ribs — and enforce it in every seed
image. If the seeds disagree, the LoRA learns "tattoos, somewhere" and every
production image will move them around. Fans notice immediately.

**STYLE**
```
low key lighting, hard shadows, red and purple neon accents, dim interior,
high contrast, crushed blacks, desaturated with saturated color accents,
moody, cinematic
```

**SCENE BLOCKS**
| Block | Prompt fragment |
|---|---|
| Apartment | `dim apartment, black band tee, fishnets, sitting on floor against wall, purple neon` |
| Mirror | `bathroom mirror selfie, black lingerie, harsh overhead light, deadpan expression` |
| Studio | `dark studio, black leather jacket, platform boots, single hard key light` |
| Bass | `holding bass guitar, cramped practice space, string lights, black corset` |
| Bed | `on unmade bed with black sheets, oversized black hoodie, red neon glow` |
| Cat | `holding black cat, dim room, faint smile, soft purple light` |

**NEGATIVE (add to universal)**
```
golden hour, warm lighting, sunny, natural daylight, pastel, cheerful,
wholesome, blonde, freckles, bright smile
```

**Hold constant:** blunt bangs, septum ring, tattoo placement map, pale skin, no warm light ever.

---

## 3 · VIVIENNE KANE — trigger `vvkane`

**BASE TOKENS**
```
vvkane woman, 31 years old, adult woman, dark brown sleek straight hair,
sharp cheekbones, defined eyebrows, immaculate makeup, red lipstick,
tall lean elegant figure, precise posture, cold confident expression,
gold jewelry, red manicured nails
```

**STYLE**
```
editorial fashion photography, controlled dramatic side lighting,
high contrast, cool color grade, rich blacks, gold and red accents,
luxury, magazine quality, medium format look
```

**SCENE BLOCKS**
| Block | Prompt fragment |
|---|---|
| Penthouse | `penthouse floor-to-ceiling windows, black silk slip dress, city skyline at night` |
| Marble | `marble bathroom, white silk robe, gold fixtures, dramatic side light` |
| Hotel | `luxury hotel suite, tailored black blazer, seated, legs crossed, evening` |
| Car | `back seat of black car, fur coat, city lights through window, night` |
| Mirror | `full length gilded mirror, black lingerie, heels, cold expression` |
| Detail | `close-up jewelry and silk fabric detail, hands, red nails, gold rings` |

**NEGATIVE (add to universal)**
```
casual, messy, cluttered, warm cozy, cheap, smiling widely, girl next door,
denim, casual wear, bright cheerful
```

**Hold constant:** sleek hair (never messy), red nails, sharp brow, cold expression, always expensive setting. She never looks casual. Ever.

---

## 4 · JUNO VEX — trigger `jnvex`

**BASE TOKENS**
```
jnvex woman, 23 years old, adult woman, vibrant teal and pink dyed hair
in twin tails, bright expressive eyes, light freckles, playful makeup,
petite athletic figure, energetic grin
```

**STYLE**
```
RGB accent lighting, purple and teal and pink glow, ring light on face,
screen glow, saturated punchy colors, high energy, slight bloom, sharp
```

**SCENE BLOCKS**
| Block | Prompt fragment |
|---|---|
| Setup | `gaming setup, RGB keyboard, headset around neck, oversized hoodie, monitor glow` |
| Bed | `sitting on bed with plushies, thigh-high socks, crop top, fairy lights, teal glow` |
| Stream | `streaming setup, ring light, mic arm, waving at camera, big grin` |
| Cosplay A | `original fantasy cosplay, invented elf ranger design, green and leather, studio` |
| Cosplay B | `original sci-fi cosplay, invented cyber-medic design, white and teal, neon` |
| Cosplay C | `original cosplay, invented void witch design, black and violet, dramatic` |

⚠️ **Cosplay must be original designs only.** Never prompt a named character
from any game, anime, or film. Adult content on copyrighted characters is a
DMCA takedown plus a Fanvue violation — and one warning on any linked account
blocks you from creating the other four. Invent the costume, name the concept
yourself, describe it by its parts.

**NEGATIVE (add to universal)**
```
natural lighting, muted colors, serious, elegant, luxury, mature, sophisticated,
dark moody, copyrighted character, branded logo
```

**Hold constant:** freckles, twin tails (hair *color* may change between sets — that's a feature, it gives you set variety off one LoRA), bright energy, RGB always present.

---

## 5 · DELILAH MARSH — trigger `dlmarsh`

**BASE TOKENS**
```
dlmarsh woman, 39 years old, mature adult woman, dark auburn shoulder length
wavy hair, warm brown eyes, visible laugh lines around eyes and mouth,
mature facial features, confident relaxed posture, curvy figure, genuine warm smile
```

🛑 **This is your highest-risk character and it's the same thing that makes
her valuable.** Every image model drifts young. You must actively fight it:

- Keep `39 years old`, `mature adult woman`, `visible laugh lines`, and
  `mature facial features` in **every** prompt. Never trim them for brevity.
- Add these to the negative prompt on top of the universal set:
  ```
  young, youthful, 20s, twenties, smooth skin, poreless, wrinkle-free,
  baby face, teen, college age
  ```
- **Reject any output that reads under 30.** No exceptions, no "close enough."
- When captioning training images, do NOT caption the age markers — same rule
  as everything else. Age must live in identity, not in an optional tag.

Her entire market position is that she unmistakably reads 35–45. An
ambiguous-age output on this account is the one that ends the whole operation,
not just this character.

**STYLE**
```
warm lamp light, evening interior, soft window light, rich warm color grade,
slightly muted, natural skin texture, film look, intimate, grown-up
```

**SCENE BLOCKS**
| Block | Prompt fragment |
|---|---|
| Kitchen | `well-appointed kitchen, silk robe, glass of whiskey, evening lamp light` |
| Bedroom | `own bedroom, quality lingerie, seated on edge of bed, warm lamp light` |
| Living | `living room armchair, cashmere sweater, book, afternoon window light` |
| Bath | `soaking in clawfoot tub, candles, warm dim light, relaxed` |
| Patio | `back patio evening, wine glass, cardigan, string lights, easy smile` |
| Getting ready | `at vanity mirror, robe, putting on earring, warm light, confident` |

**Hold constant:** laugh lines (never smooth them), auburn hair, warm light, her own well-decorated home, comfortable confidence.

---

## Cross-character hygiene

1. **One LoRA per character.** Never merge. Never stack two character LoRAs.
2. **Distinct trigger tokens** — `sdrae`, `nyxcvd`, `vvkane`, `jnvex`, `dlmarsh`.
   Nonsense strings on purpose, so they don't collide with base-model concepts.
3. **Separate seed folders.** One stray Nyx image in Sadie's training set puts
   tattoos on the girl next door forever.
4. **Log every generation** — model, LoRA version, prompt, seed — into
   `ContentAsset.genModel / genPrompt / genSeed`. That's your compliance
   record and your reproducibility. When an image works, you want the seed.
5. **Version your LoRAs** (`sadie-v1`, `sadie-v2`). Never overwrite a trained
   file. When v2 drifts, you need v1 back.
