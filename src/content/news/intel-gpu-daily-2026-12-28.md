---
title: "Intel GPU 技术生态日报 (2026-12-28)"
description: "llama.cpp SYCL DPAS 解码内核重叠 K/V 暂存与计算，提升性能；IntelGpu-ComfyUI 指南更新，适配 torch 2.16 与 B 系列/A770"
pubDate: "2026-12-28T08:30:00.000Z"
tags:
  - Intel
  - GPU
  - Arc
  - oneAPI
  - XPU
  - 日报
categories:
  - 技术日报
  - 显卡
draft: false
---

## 核心速览

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL DPAS 解码内核重叠 K/V 暂存与计算，提升性能** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--released">Released</span> **IntelGpu-ComfyUI 指南更新，适配 torch 2.16 与 B 系列/A770** [详情 →](#comfyui-xpu-生态)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL DPAS 解码内核重叠 K/V 暂存与计算**：该 PR 修改了 SYCL DPAS flash attention 解码内核（q8_0 缓存，head size 128），将每个 K/V tile 提前一个步骤加载到寄存器，并在 barrier 之后存储到 SLM，从而与计算重叠，减少等待时间。 [PR #34832](https://github.com/ggml-org/llama.cpp/pull/34832)

  > **影响：** 使用 SYCL 后端且启用 DPAS 解码的 llama.cpp 用户可能获得性能提升。

### ComfyUI XPU 生态

- **IntelGpu-ComfyUI 指南更新，适配 torch 2.16**：该指南更新适配了 aimdo 官方包 0.6.2 和 provider 0.6.2，并切换到 torch 2.16 版本，同时针对 B 系列和 A770 提供了不同的 XPU 构建。 [guide_20261227](https://github.com/allanmeng/IntelGpu-ComfyUI-Collection/releases/tag/guide_20261227)

  > **影响：** 使用 Intel GPU 运行 ComfyUI 的用户需要按照新指南更新依赖版本。

## 驱动、内核与图形栈

### Linux 图形栈

- **Mesa Jay 编译器为 Xe2/Xe3 带来性能提升**：Intel 的 Jay 着色器编译器在 Mesa 26.3 中默认用于 Xe2 和 Xe3 图形，相比旧 BRW 编译器带来性能提升。 [Phoronix](https://www.phoronix.com/review/intel-jay-linux)

  > **影响：** 使用 Xe2/Xe3 集成显卡的 Linux 用户可受益于 Mesa 26.3 的默认编译器。

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>1 项小改动</summary>

- jav-sub 项目支持 Intel Arc 实验性 Vulkan：开源字幕工具，Intel Arc 实验性支持 [jaykwok/jav-sub](https://github.com/jaykwok/jav-sub)

</details>

### IGCIT 问题追踪

- **Arc B580 运行 Crimson Desert 崩溃，报告看门狗转储**：报告者称在 Arc B580 上运行 Crimson Desert 2.07.03 时，打开地图或技能菜单经常崩溃并产生 WATCHDOG 转储。报告者认为这是驱动问题，但尚未得到维护者确认。 [#1701](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1701)

  > **影响：** Arc B580 用户可能遇到游戏崩溃，需关注驱动更新。
