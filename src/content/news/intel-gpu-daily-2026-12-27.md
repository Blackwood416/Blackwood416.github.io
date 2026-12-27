---
title: "Intel GPU 技术生态日报 (2026-12-27)"
description: "llama.cpp SYCL 为 Xe2 引入 DPAS F16 KV 解码内核；SGLang XPU 支持 Paged Experts 服务 MoE 模型"
pubDate: "2026-12-27T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 为 Xe2 引入 DPAS F16 KV 解码内核** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--merged">Merged</span> **SGLang XPU 支持 Paged Experts 服务 MoE 模型** [详情 →](#sglang-xpu)

## 主流框架与上游集成

### llama.cpp SYCL

- **Xe2 上 F16 KV 解码改用 DPAS 内核**：在 Xe2 GPU 上，针对 F16 KV 缓存和 head size 128 的单 token 解码，新增 DPAS 内核。原 tile 内核为每组最多 8 个 query head 重新加载键值，新内核将每次加载共享给最多 16 个 query head，减少内存带宽消耗。 [PR #35447](https://github.com/ggml-org/llama.cpp/pull/35447)

  > **影响：** 使用 Xe2 GPU（如 Arc Battlemage）运行 llama.cpp 且 KV 缓存为 F16、head size 128 的用户，解码性能可能提升。

- **Panther Lake 和 Wildcat Lake 启用 XMX ESIMD 内核**：将 intel_gpu_ptl_h、intel_gpu_ptl_u 和 intel_gpu_wcl 加入 ggml_sycl_xmx_supports_arch()，使这些新架构能够使用 XMX ESIMD 内核。此前该函数仅列出 Battlemage 系列，导致新平台无法利用 XMX 加速。 [PR #35073](https://github.com/ggml-org/llama.cpp/pull/35073)

  > **影响：** 使用 Panther Lake 或 Wildcat Lake 集显运行 llama.cpp 的用户，可获得 XMX 加速。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 移除 SYCL 缓冲区重置钩子：简化 SYCL 缓冲区管理 [PR #35122](https://github.com/ggml-org/llama.cpp/pull/35122)

</details>

### SGLang XPU

- **SGLang XPU 支持 Paged Experts**：为 Intel XPU 移植 Paged Experts 功能，使 MoE 模型在专家超出显存时仍可服务。该功能通过 --enable-paged-experts 启用，是 #46520 计划的一部分。 [PR #55740](https://github.com/sgl-project/sglang/pull/55740)

  > **影响：** 在 Intel XPU 上运行 MoE 模型且专家超出显存的用户，可使用 Paged Experts 功能。

### vLLM XPU

<details class="news-minor">
<summary>1 项小改动</summary>

- 跳过 Intel CI 中失败的 Mamba 前缀缓存测试：跳过 Mamba 前缀缓存测试 [PR #77844](https://github.com/vllm-project/vllm/pull/77844)

</details>

## 编译器与加速库

### arcint

<details class="news-minor">
<summary>1 项小改动</summary>

- arcint 2.0.0 发布，基于 llama.cpp 74e7f44：arcint 2.0.0 发布 [v2.0.0](https://github.com/marfrit/arcint/releases/tag/v2.0.0) · [qfndev-history](https://github.com/marfrit/arcint/releases/tag/qfndev-history)

</details>

## 社区反馈

### IGCIT 问题追踪

- **Control 游戏光追回退 SSR 导致性能下降**：报告者称在 Control 游戏中启用 RT 反射时回退到 SSR，导致性能下降，且开启时可能崩溃。报告者已确认使用最新驱动，但未提供更多细节。 [#1693](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1693)

### 开源新项目雷达

<details class="news-minor">
<summary>2 项小改动</summary>

- Xenithium：面向 Intel Arc Battlemage 的推理引擎：新项目：Arc Battlemage 推理引擎 [Niluthon/Xenithium](https://github.com/Niluthon/Xenithium)
- battlemage-unified：Arc Battlemage 兼容层：新项目：Arc Battlemage 兼容层 [fuadaljami/battlemage-unified](https://github.com/fuadaljami/battlemage-unified)

</details>
