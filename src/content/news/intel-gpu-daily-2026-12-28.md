---
title: "Intel GPU 技术生态日报 (2026-12-28)"
description: "llama.cpp SYCL DPAS 解码 FA 内核重叠 K/V 暂存与计算；vllm-xpu-kernels v0.1.19 发布，升级至 PyTorch 2.16"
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

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL DPAS 解码 FA 内核重叠 K/V 暂存与计算** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--released">Released</span> **vllm-xpu-kernels v0.1.19 发布，升级至 PyTorch 2.16** [详情 →](#vllm-xpu-kernels)

## 主流框架与上游集成

### llama.cpp SYCL

- **DPAS 解码 FA 内核重叠 K/V 暂存与计算**：该 PR 将 SYCL DPAS flash attention 解码内核中 K/V 瓦片的加载提前一步，并在 barrier 后存储到 SLM，从而与计算重叠，减少等待时间。 [PR #34832](https://github.com/ggml-org/llama.cpp/pull/34832)

  > **影响：** 使用 q8_0 缓存且 head size 为 128 的 llama.cpp SYCL 用户可能获得解码性能提升。

- **修复 TIMESTEP_EMBEDDING 奇数维度填充**：该 PR 修复了 SYCL 后端 TIMESTEP_EMBEDDING 在奇数维度且 dim/2 为 256 的倍数时未写入零填充的问题，通过调整 launch range 覆盖 (dim+1)/2 个 lane。 [PR #35998](https://github.com/ggml-org/llama.cpp/pull/35998)

  > **影响：** 使用 TIMESTEP_EMBEDDING 且维度为奇数的 llama.cpp SYCL 用户将获得正确结果。

- **gdn fused prefill 优化**：该 PR 为 Qwen3.8 和 Qwen4 模型的 gated delta net 层添加更快的 prompt 处理路径，将逐 token 处理改为 32/64 token 块处理，并优化大部分计算。 [PR #35005](https://github.com/ggml-org/llama.cpp/pull/35005)

  > **影响：** 使用 Qwen3.8 或 Qwen4 模型的 llama.cpp SYCL 用户可能获得 prefill 性能提升。

- **修复 comm_allreduce_tensor 中未计算张量求和问题**：该 PR 修复了在非对称 --split-mode tensor 下，零大小切片中 GGML_TENSOR_FLAG_COMPUTE 标志被清除的张量仍被求和到活动设备输出，导致未初始化数据混合的问题。 [PR #35716](https://github.com/ggml-org/llama.cpp/pull/35716)

  > **影响：** 使用非对称张量并行的 llama.cpp SYCL 用户将获得正确结果。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 新增 GGML_SYCL_DNN_DETERMINISTIC 环境变量：新增 oneDNN 确定性模式开关 [PR #35259](https://github.com/ggml-org/llama.cpp/pull/35259)

</details>

### ComfyUI XPU 生态

<details class="news-minor">
<summary>1 项小改动</summary>

- ComfyUI Intel GPU 优化指南更新：ComfyUI Intel GPU 优化指南更新 [guide_20261227](https://github.com/allanmeng/IntelGpu-ComfyUI-Collection/releases/tag/guide_20261227)

</details>

### vLLM XPU

- **优化稀疏 MLA prefill 内核内存访问**：该 PR 优化了稀疏 MLA prefill 内核的内存访问和掩码块处理，针对 DeepSeek-V4 prefill 在 Intel Arc Pro B60 上耗时占比高的问题。 [PR #77217](https://github.com/vllm-project/vllm/pull/77217)

  > **影响：** 使用 DeepSeek-V4 且运行在 Intel XPU 上的 vLLM 用户可能获得 prefill 性能提升。

- **vLLM XPU 启用 DeepSeek-V4 建模**：该 PR 启用 DeepSeek-V4 在 Intel XPU 上的建模，使用 intel/DeepKLOX 内核和 Sequence-Parallel ShardQ 基础设施，针对 Intel Xe3P 架构。 [PR #75210](https://github.com/vllm-project/vllm/pull/75210)

  > **影响：** 使用 DeepSeek-V4 且运行在 Intel Xe3P 上的 vLLM 用户将获得支持。

- **XPU fused MoE 启用 SiTU 激活**：该 PR 在 XPU fused MoE 后端启用 SiTU 激活支持，因为 vllm-xpu-kernels 0.1.18 已支持 SiTU 激活，但 XPUExperts 未声明该激活类型。 [PR #77433](https://github.com/vllm-project/vllm/pull/77433)

  > **影响：** 使用 SiTU 激活的 MoE 模型在 vLLM XPU 上现在可以正常工作。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 发布 triton-xpu 和 vllm-xpu-kernels 的 torch 2.16 版本：发布 torch 2.16 兼容的 wheel 包 [PR #78391](https://github.com/vllm-project/vllm/pull/78391)

</details>

### SGLang XPU

- **SGLang XPU 默认 MHA 后端改为 intel_xpu**：该 PR 修复了 SGLang 在 XPU 上未指定后端时默认使用 triton 的问题，因为 fa3 和 flashinfer 没有 XPU 内核，现在默认使用 intel_xpu 后端。 [PR #53283](https://github.com/sgl-project/sglang/pull/53283)

  > **影响：** SGLang XPU 用户将默认使用 intel_xpu 注意力后端，可能获得更好性能。

## 编译器与加速库

### vllm-xpu-kernels

- **vllm-xpu-kernels v0.1.19 发布**：该版本升级工具链至 PyTorch 2.16.0+xpu 和 Python 3.11-3.14，上游合入 Xe3P 分组 GEMM 和注意力内核（包括全 FP8 chunk prefill），扩展采样、量化、KV-cache offload 操作，并增加可导出的 Level Zero VMM 内存。 [v0.1.19](https://github.com/vllm-project/vllm-xpu-kernels/releases/tag/v0.1.19)

  > **影响：** 使用 vLLM XPU 后端的用户应升级到该版本以获取新特性和性能改进。

### torch-xpu-ops

- **torch-xpu-ops 启用 CRI AOT 和自动 GRF**：该 PR 为 FlashAttention 启用 CRI AOT 编译、架构白名单和自动 GRF，通过共享 Xe20 内核路径支持 Crescent Island。 [PR #6924](https://github.com/intel/torch-xpu-ops/pull/6924)

  > **影响：** 使用 Crescent Island 的 torch-xpu-ops 用户可能获得 FlashAttention 性能提升。

## 驱动、内核与图形栈

### Linux 图形栈

- **Intel Jay 编译器为 Linux 带来性能提升**：Intel 的 Jay 着色器编译器在 Mesa 中已成熟，作为旧 BRW 编译器的替代，在 Mesa 26.3 中默认用于 Xe2 和 Xe3 图形，带来性能提升。 [Phoronix](https://www.phoronix.com/review/intel-jay-linux)

  > **影响：** 使用 Xe2/Xe3 显卡的 Linux 用户将受益于默认启用 Jay 编译器。

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>1 项小改动</summary>

- DeepJIT：xPU 内核 JIT 编译库：新项目：xPU 内核 JIT 编译库 [deepseek-ai/DeepJIT](https://github.com/deepseek-ai/DeepJIT)

</details>

### IGCIT 问题追踪

- **Arc B580 运行 Crimson Desert 崩溃**：报告者称 Arc B580 在运行 Crimson Desert 2.07.03 时崩溃，出现 WATCHDOG dumps，常在打开地图或技能菜单时发生。报告者已使用最新驱动。 [#1701](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1701)

  > **影响：** Arc B580 用户可能遇到此问题，需关注驱动更新。
