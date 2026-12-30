---
title: "Intel GPU 技术生态日报 (2026-12-30)"
description: "Intel Triton 后端修复 GRF 溢出重建与掩码优化问题；SGLang 在 Intel XPU 上支持长上下文流水线并行"
pubDate: "2026-12-30T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Intel Triton 后端修复 GRF 溢出重建与掩码优化问题** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **SGLang 在 Intel XPU 上支持长上下文流水线并行** [详情 →](#sglang-xpu)

## 主流框架与上游集成

### SGLang XPU

- **支持 Intel XPU 长上下文流水线并行**：SGLang 在 Intel XPU 上验证并支持长上下文流水线并行路径，此前该路径未在 XPU 上验证。在八张 Arc Pro B60 上测试通过，扩展了 XPU 的流水线并行能力。 [PR #51202](https://github.com/sgl-project/sglang/pull/51202)

  > **影响：** 使用 Intel Arc Pro B60 的 SGLang 用户可启用长上下文流水线并行。

### vLLM XPU

<details class="news-minor">
<summary>1 项小改动</summary>

- vLLM XPU 升级至 torch 2.16：vLLM XPU 升级至 torch 2.16 [PR #72317](https://github.com/vllm-project/vllm/pull/72317)

</details>

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- 修复 llama.cpp 多个 CI 失败：修复 llama.cpp 多个 CI 失败 [PR #36186](https://github.com/ggml-org/llama.cpp/pull/36186)

</details>

## 编译器与加速库

### Triton XPU 后端

- **修复向量广播掩码收窄问题**：修复 OptimizeLoadMasks 中错误地将向量广播的掩码收窄为 tile 掩码的问题，该问题影响 SGLang Mamba2 内核的正确性。通过避免对向量广播进行掩码收窄，确保加载操作的正确性。 [commit 76c03bd](https://github.com/intel/intel-xpu-backend-for-triton/commit/76c03bd9d221c8bdb40cb321787a4057d1e021f2)

  > **影响：** 使用 SGLang Mamba2 的 Intel GPU 用户将获得正确性修复。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 跳过 IGC 已选 GRF 模式的重建：跳过 IGC 已选 GRF 模式的重建 [commit e120d5e](https://github.com/intel/intel-xpu-backend-for-triton/commit/e120d5e1aaccb00bba88572a39df9dcc749eb194)
- 基准测试支持外部 triton-intel 扩展：基准测试支持外部 triton-intel 扩展 [commit 42f6d85](https://github.com/intel/intel-xpu-backend-for-triton/commit/42f6d855c292fdc78f768f243edcf6ccb061db96)

</details>

### xe-serve

- **xe-serve 发布 v0.20.1 修复单 GPU 回归**：xe-serve v0.20.1 修复了 v0.20.0 中 --devices all --pp auto 在非 KroQ 检查点上导致单 GPU 回归的问题。v0.20.0 引入了原生 KroQ 量化支持，但该回归影响多 GPU 自动流水线并行。 [v0.20.1](https://github.com/SergiioB/xe-serve/releases/tag/v0.20.1) · [v0.20.0](https://github.com/SergiioB/xe-serve/releases/tag/v0.20.0)

  > **影响：** 使用 xe-serve 且依赖 --pp auto 的用户应升级到 v0.20.1。
