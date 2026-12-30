# FAH-Net

**Can one partial charge reveal battery health?** A 75-second film about the Fragment-Aware Hilbert Network and a hands-on guide to how it reads incomplete charging records.

[Watch the film](https://zhenwang-bit.github.io/FAH-Net/) · [Explore the layouts](https://zhenwang-bit.github.io/FAH-Net/#explore) · [Read the paper](https://www.sciencedirect.com/science/article/pii/S0306261926023263) · [BibTeX](citation.bib)

[![A glass tube folds a partial charge into a Hilbert grid. Play the full film on the project page.](assets/fold.webp)](https://zhenwang-bit.github.io/FAH-Net/)

*Capillary* · Silent film with English titles and optional [English](captions/en.vtt) and [Chinese](captions/zh.vtt) subtitles. [Download the 1080p web edition](https://zhenwang-bit.github.io/FAH-Net/assets/capillary.mp4).

## What the film shows

A driver plugs in at 35% state of charge and leaves at 68%. Where the glass is empty, the battery's behaviour is unknown. The model uses a coverage mask to distinguish these gaps from genuine zero values.

The film follows one synthetic charge through three layouts. Each one puts different parts of the same signal next to each other. In the model, two branches read the Hilbert layout, one reads the serpentine layout and one reads the raster layout. A learned gate combines four estimates using their values and the pattern of coverage. The model then applies a final correction. The valves and final liquid level are illustrative.

## What the paper measured

The study included 305 electric vehicles across three fleets. On the main fleet's 26 held-out vehicles, FAH-Net achieved a root mean square error of **1.196 percentage points** of state of health, compared with 1.250 for the best baseline, a CNN. The reference was an offline estimate built from vehicle records. Independent capacity measurements would be needed to establish absolute capacity accuracy.

This repository contains the project website, film and synthetic illustration. It includes no vehicle records, model weights or training pipeline.

## Paper

[Battery state-of-health estimation from fragmented real-world charging records using state-of-charge-aligned Hilbert curve representations](https://doi.org/10.1016/j.apenergy.2026.129670)

Zhen Wang, Yiding Li, Jiayi Sun, Yuening Zhang, Di Wu, Fengwei Liang, Peiwen Yu, Jiuchun Jiang and Wenwei Wang

*Applied Energy*, **431** (2027), 129670 · [DOI](https://doi.org/10.1016/j.apenergy.2026.129670) · [BibTeX](citation.bib)

The site uses [Instrument Sans](assets/InstrumentSans-OFL.txt) under the SIL Open Font License.
