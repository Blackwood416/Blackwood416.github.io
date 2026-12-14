---
title: "Intel GPU 技术生态日报 (2026-12-14)"
description: "oneDNN matmul 遵循确定性算法设置，提升可复现性；SYCL GROUP_NORM 修复批处理输入，输出不再未初始化"
pubDate: "2026-12-14T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **oneDNN matmul 遵循确定性算法设置，提升可复现性** [详情 →](#vllm-xpu-kernels)
- <span class="news-badge news-badge--merged">Merged</span> **SYCL GROUP_NORM 修复批处理输入，输出不再未初始化** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL GROUP_NORM 修复批处理输入**：旧内核只处理第一个 batch 元素，导致其余输出未初始化。修复后每个 batch 元素独立执行 GROUP_NORM，确保所有输出正确。 [PR #33797](https://github.com/ggml-org/llama.cpp/pull/33797)

  > **影响：** 使用 SYCL 后端运行批处理 GROUP_NORM 的用户（如 stable-diffusion.cpp）将获得正确结果。

- **ESIMD 分组 GEMM 按 dpas 宽度独立编译**：IGC 为每个翻译单元生成一个设备镜像，导致不同 dpas 宽度的 GEMM 变体被合并，可能影响性能。此改动为每个 dpas 宽度构建独立的设备镜像，优化编译和加载。 [PR #34190](https://github.com/ggml-org/llama.cpp/pull/34190)

  > **影响：** 使用 ESIMD 分组 GEMM 的 SYCL 应用可能获得更好的性能或更小的二进制体积。

## 编译器与加速库

### vllm-xpu-kernels

- **oneDNN matmul 遵循确定性算法设置**：当启用 torch.use_deterministic_algorithms 时，XPU 上的 oneDNN matmul 现在会设置确定性标志，确保结果可复现。这是对之前相关 PR 的跟进，补全了 matmul 原语的确定性支持。 [PR #769](https://github.com/vllm-project/vllm-xpu-kernels/pull/769)

  > **影响：** 使用 vLLM 或 PyTorch 在 Intel XPU 上启用确定性算法的用户将获得一致的 matmul 结果。

### Triton XPU 后端

<details class="news-minor">
<summary>1 项小改动</summary>

- XPU 跳过 AMD 专属测试：XPU 跳过 AMD 专属测试 [commit edcb8e5](https://github.com/intel/intel-xpu-backend-for-triton/commit/edcb8e5433f25f827e08add7099c29763b1e4d1d)

</details>
