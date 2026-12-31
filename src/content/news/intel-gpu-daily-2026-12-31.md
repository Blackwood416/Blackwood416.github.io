---
title: "Intel GPU 技术生态日报 (2026-12-31)"
description: "vLLM 在 XPU 上启用 DFlash2 Triton 内核；llama.cpp OpenVINO 后端修复并增强 NPU 支持"
pubDate: "2026-12-31T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM 在 XPU 上启用 DFlash2 Triton 内核** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp OpenVINO 后端修复并增强 NPU 支持** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### vLLM XPU

- **XPU 启用 DFlash2 Triton 内核**：vLLM 的 DFlash2 模型中，_grouped_conv 和 _score_edges 原本仅在 CUDA 上使用 Triton 内核，XPU 回退到 Python 实现。此改动将条件扩展为同时支持 XPU，使 XPU 也能利用 Triton 内核加速。 [PR #72147](https://github.com/vllm-project/vllm/pull/72147)

  > **影响：** 使用 vLLM 在 Intel XPU 上运行 Qwen3-DFlash2 模型的用户将获得性能提升。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- vLLM XPU 升级至 torch 2.16：vLLM XPU 升级至 torch 2.16 [PR #72317](https://github.com/vllm-project/vllm/pull/72317)

</details>

### llama.cpp SYCL

- **OpenVINO 后端修复与 NPU 支持增强**：llama.cpp 的 OpenVINO 后端进行了多项修复和性能改进，包括修复 Gemma 4 E2B 和 Qwen3-VL 4B 在 NPU 上的图像输入，修复 DFlash、DSpark 和 EAGLE3 草稿模型在 CPU 和 GPU 上的推理，以及修复 Ministral 3 的注意力缩放、POOL_2D 和 IM2COL 问题。 [PR #36281](https://github.com/ggml-org/llama.cpp/pull/36281)

  > **影响：** 使用 llama.cpp 在 Intel CPU/GPU/NPU 上运行相关模型的用户将获得正确性和性能提升。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- SYCL 后端合并 FP32 与 FP16 构建路径：SYCL 后端合并 FP32/FP16 构建 [PR #35351](https://github.com/ggml-org/llama.cpp/pull/35351)
- SYCL 后端将 block_q4_0 加入 fg_reorder_layout：SYCL 后端支持 block_q4_0 重排 [PR #35569](https://github.com/ggml-org/llama.cpp/pull/35569)

</details>

### SGLang XPU

- **更新 sglang-kernel-xpu 至 0.9.0**：SGLang 的 XPU 内核包更新到 0.9.0，包含多项改进和修复。测试套件已运行通过。 [PR #62355](https://github.com/sgl-project/sglang/pull/62355)

  > **影响：** 使用 SGLang 在 Intel XPU 上的用户将获得内核性能提升和修复。

## 编译器与加速库

### Triton XPU 后端

- **修复 XPU GDN chunk 内核缺失屏障**：SGLang 的 XPU GDN chunk 内核在每个 chunk 结束时将 h 存储到全局内存，并在下一个 chunk 开始时重新加载，但行在 warp 之间的分配不同且缺少屏障，可能导致数据竞争。此改动添加了缺失的屏障。 [commit 6349128](https://github.com/intel/intel-xpu-backend-for-triton/commit/6349128373118aa1ae5e9c71aa9211063e4ea6df)

  > **影响：** 使用 SGLang 在 Intel XPU 上运行 GDN 模型的用户将获得正确性修复。

### inferzero

<details class="news-minor">
<summary>1 项小改动</summary>

- inferzero 更新：启动更快，Gemma 4 暂不支持：inferzero 更新，Gemma 4 暂不支持 [2026.12.30.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.30.01)

</details>

### IntelLabs/X-Forge

<details class="news-minor">
<summary>2 项小改动</summary>

- X-Forge 阶段循环改进：X-Forge 阶段循环改进 [commit 9826eac](https://github.com/IntelLabs/X-Forge/commit/9826eacda087781619b7087f6dcb7e93080037e4)
- X-Forge 捕获解析改进：X-Forge 捕获解析改进 [commit a6d4d43](https://github.com/IntelLabs/X-Forge/commit/a6d4d43ca58ca09eecbee76ee1cd28cbc75e55b5)

</details>

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>1 项小改动</summary>

- 新项目 XeMaya：Intel Arc 原生推理：XeMaya：Intel Arc 原生推理 [Jumbomuffin777/XeMaya](https://github.com/Jumbomuffin777/XeMaya)

</details>
