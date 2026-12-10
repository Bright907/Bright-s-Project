# Generation Stack — the machine that makes the content
_2026-09-12 · closes gap #1_

The LoRA doc says what to type. This says what runs it.

---

## The decision: SDXL-family, not FLUX

| | SDXL 1.0 family | FLUX.1 [dev] | FLUX.1 [schnell] |
|---|---|---|---|
| Photorealism | very good with a good checkpoint | best in class | very good |
| VRAM | **6–8 GB** | ~12 GB | ~12 GB |
| LoRA ecosystem | **largest by far** | still thin | thin |
| Training cost | cheapest | heavier | heavier |
| Commercial license | ✔ OpenRAIL++-M | 🛑 **non-commercial** | ✔ Apache 2.0 |

🛑 **FLUX.1 [dev] is not licensed for commercial use.** ✔ ~85% You are selling this content. That rules it out no matter how good it looks. If you want FLUX, it's **schnell** (Apache 2.0) or FLUX.2 [klein].

**Go with a photoreal SDXL checkpoint.** Reasons that actually matter here:

1. Commercially licensed, no ambiguity.
2. 6–8 GB VRAM means the **$0.27/hr A5000** handles it — the cheapest pod on the board.
3. The community LoRA ecosystem is enormous, so skin texture, lighting and camera-look LoRAs already exist and stack on top of your character LoRA.
4. Training is fast and cheap, and you're training five of these.

FLUX's edge is prompt adherence on complicated scenes. You're making one woman on a porch in good light. SDXL does that.

---

## The pod

**RunPod → Community Cloud → RTX A5000 24GB (~$0.27/hr)** or **RTX 4090 (~$0.34/hr)** if A5000s are scarce.

**Template:** a ComfyUI template from RunPod's library. Search "ComfyUI" and take a maintained one with a recent update date. It ships ComfyUI, a model folder structure, and JupyterLab.

**Persistent volume: 50 GB.** Checkpoints are 6–7 GB each and you'll want two or three plus your trained LoRAs. At $0.10/GB/month on a running volume that's ~$5/mo — the one recurring line worth paying.

⚠️ **Stop the pod when you're not in it.** Billing is per second, but an idle running pod bills like a working one. This is the only way this gets expensive.

---

## Software, in the order you'll use it

| Job | Tool | Notes |
|---|---|---|
| Generate | **ComfyUI** | node graph, runs in browser from the pod |
| Train LoRAs | **kohya_ss** | the standard, best docs, most tutorials |
| Alt trainer | ai-toolkit (Ostris) | cleaner for FLUX if you go that way |

Install kohya_ss into the same pod. It shares the checkpoint folder with ComfyUI so you're not storing models twice.

---

## LoRA training settings — the actual numbers

These are the working defaults for character identity ✔ ~80%. Start here, only change one thing at a time.

```
Dataset:          30 images (15–50 works; 30 curated is the sweet spot)
Resolution:       1024 (SDXL's native — don't train at 512 for SDXL)
Network dim:      32
Network alpha:    16
Learning rate:    1e-4
Batch size:       2
Total steps:      1500–2500
Optimizer:        AdamW8bit
Scheduler:        cosine
Save every:       250 steps
```

**Save checkpoints every 250 steps and test several.** The final one is frequently overtrained — it locks the face but kills pose and expression variety. Often step 1500 beats step 2500. You cannot tell without looking.

**Dataset composition** — this decides everything:
- 40% frontal face, clear, well-lit
- 30% three-quarter angle
- 20% profile and further back
- 10% full body
- Vary expression, lighting and background **hard**. Same face, different everything else.
- Zero images where she looks like a different person. One bad frame poisons the identity.

**Captioning, the rule people get wrong:** trigger token first, then only what *varies*.
```
✔  sdrae woman, sitting on porch steps, denim shorts, morning light, smiling
✗  sdrae woman, green eyes, freckles, blonde hair, sitting on porch steps
```
Caption her freckles in all 30 images and the model learns freckles are an *option*, not part of who she is.

---

## Production generation

Load in ComfyUI: `<lora:sadie-v1:0.8>` + trigger + scene block from the LoRA doc.

- Identity drifting? Raise to 0.9.
- Everything stiff and same-y? Drop to 0.7.
- Batch 4 per prompt, 20–30 steps, DPM++ 2M Karras.
- **Fix the seed when something works.** That's how you get variations of a good frame instead of rerolling from scratch.

Expect to keep one in five. That is normal and not a sign anything is wrong.

---

## Cost, end to end, for one character

| Step | GPU time | Cost |
|---|---|---|
| Pod setup, model downloads | 1 hr | $0.27 |
| Seed generation (40–60 frames) | 2 hr | $0.54 |
| LoRA training | 2 hr | $0.54 |
| Test + pick the checkpoint | 1 hr | $0.27 |
| Production batch (~400 frames) | 8 hr | $2.16 |
| **Total** | **14 hr** | **~$4** |

Plus ~$5/mo for the persistent volume.

Four dollars. The GPU was never the expensive part — the culling is, and that's your time, not your money.

---

## Order of operations

1. Spin up the pod, install ComfyUI + kohya_ss
2. Pull a photoreal SDXL checkpoint
3. Generate 40–60 Sadie seeds from the LoRA doc's base tokens
4. **Cull to 30.** Ruthlessly. Same-person test only.
5. Caption all 30 — trigger first, variables only
6. Train, saving every 250 steps
7. Test 3 checkpoints against the same 5 prompts, pick the best
8. Generate production in batches by scene block
9. Cull to 80, run the 6-point review
10. **Stop the pod**
