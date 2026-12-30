---
title: "Intel GPU 技术生态日报 (2026-12-30)"
description: "vLLM 为 Intel XPU 启用 DeepSeek-V4.1 Flash 建模；Triton XPU 修复 GRF 溢出重建与掩码优化问题"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM 为 Intel XPU 启用 DeepSeek-V4.1 Flash 建模** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 修复 GRF 溢出重建与掩码优化问题** [详情 →](#triton-xpu-后端)

## 主流框架与上游集成

### vLLM XPU

- **启用 DeepSeek-V4.1 Flash 建模**：为 Intel XPU 启用 DeepSeek-V4.1 Flash 建模，使用 DeepKLOX 内核、SP-fused ShardQ、Engram 和 DSpark 推测解码，支持 Xe3P (CRI)。 [PR #75211](https://github.com/vllm-project/vllm/pull/75211)

  > **影响：** 在 Intel Xe3P 上运行 DeepSeek-V4.1 的用户可以使用 Flash 建模获得性能提升。

- **暴露 MXFP8 输入量化键**：修复 MXFP8 线性方法未调用 expose_input_quant_key 导致 get_input_quant_key 始终返回默认值的问题，现在正确暴露动态量化键。 [PR #78645](https://github.com/vllm-project/vllm/pull/78645)

  > **影响：** 使用 MXFP8 量化的 vLLM XPU 用户可以获得正确的输入量化键。

- **支持 FlashAttention 双向掩码**：为 XPU FlashAttention varlen 内核添加 bidir_range 和 bidir_clamp 支持，避免回退到 TRITON_FLASH_ATTN。 [PR #72369](https://github.com/vllm-project/vllm/pull/72369)

  > **影响：** 使用 mm_prefix 双向掩码的 vLLM XPU 用户可以获得更好的性能。

- **修复 int4 线性内核 group_size=-1 问题**：修复 per-channel int4 W4A16 检查点在 XPU 上因 group_size=-1 导致 scales 属性设置失败的问题，现在正确解析分区输入大小。 [PR #78416](https://github.com/vllm-project/vllm/pull/78416)

  > **影响：** 使用 per-channel int4 量化的 vLLM XPU 用户不再遇到运行时错误。

- **支持 Inkling 2 文本模型与视觉**：为 Intel XPU 添加 Inkling 2 模型支持，包括文本模型、DSpark 和视觉部分，解决此前回退到 nvidia 包导致失败的问题。 [PR #71263](https://github.com/vllm-project/vllm/pull/71263)

  > **影响：** 在 Intel XPU 上运行 Inkling 2 的用户现在可以正常加载和推理。

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- 修复多个 CI 失败：修复多个 CI 失败 [PR #36186](https://github.com/ggml-org/llama.cpp/pull/36186)

</details>

### SGLang XPU

- **支持长上下文流水线并行**：为 Intel XPU 验证并支持长上下文流水线并行，在八张 Arc Pro B60 上测试通过。 [PR #51202](https://github.com/sgl-project/sglang/pull/51202)

  > **影响：** 使用 SGLang 且需要长上下文流水线并行的 Intel XPU 用户现在可以启用该功能。

## 编译器与加速库

### xe-serve

- **修复单 GPU 回归的 hotfix**：修复 v0.20.0 中 --devices all --pp auto 在非 KroQ 检查点上错误折叠到 1 GPU 的问题，根因是 --pp auto 同时设置了 pp_auto 和 pp_set。 [v0.20.1](https://github.com/SergiioB/xe-serve/releases/tag/v0.20.1)

  > **影响：** 使用 xe-serve 且依赖自动流水线并行的用户应升级到 v0.20.1。

- **发布原生 KroQ 量化支持**：xe-serve v0.20.0 引入原生 KroQ 量化，支持所有 12 个引擎，提供 37 个分数 bpw 档位，并兼容旧版 XEV4/XEZ4。 [v0.20.0](https://github.com/SergiioB/xe-serve/releases/tag/v0.20.0)

  > **影响：** 使用 xe-serve 的用户可以尝试 KroQ 量化模型，获得更低的比特率。

### Triton XPU 后端

- **修复向量广播掩码收窄问题**：修复 narrowMasksByUse 错误地将 select 条件与 rank-1 load 的掩码进行 AND 操作，导致 SGLang Mamba2 内核中掩码被错误收窄的问题。 [commit 76c03bd](https://github.com/intel/intel-xpu-backend-for-triton/commit/76c03bd9d221c8bdb40cb321787a4057d1e021f2)

  > **影响：** 使用 SGLang Mamba2 且依赖 Triton XPU 后端的用户可能受益于正确性修复。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 跳过 IGC 已选 GRF 模式的重建：跳过 IGC 已选 GRF 模式的重建 [commit e120d5e](https://github.com/intel/intel-xpu-backend-for-triton/commit/e120d5e1aaccb00bba88572a39df9dcc749eb194)
- 支持外部 triton-intel 扩展基准测试：支持外部 triton-intel 扩展基准测试 [commit 42f6d85](https://github.com/intel/intel-xpu-backend-for-triton/commit/42f6d855c292fdc78f768f243edcf6ccb061db96)

</details>
