---
title: "Intel GPU 技术生态日报 (2026-12-29)"
description: "Triton XPU 保留旧 dp4a 降级以兼容旧 IGC 驱动；SGLang 在 Intel XPU 上禁用 FP8 wo_a GEMM 避免崩溃"
pubDate: "2026-12-29T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 保留旧 dp4a 降级以兼容旧 IGC 驱动** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **SGLang 在 Intel XPU 上禁用 FP8 wo_a GEMM 避免崩溃** [详情 →](#sglang-xpu)

## 主流框架与上游集成

### vLLM XPU

- **更新 DeepSeek-V4 SP ShardQ 以适配新 API**：上游 PR #71466 将 ShardQSplit 替换为 ShardQMetadata，并重命名了 sequence_parallel 为 q_proj_pcp 等，此改动同步更新 XPU 路径以匹配新 API。 [PR #78397](https://github.com/vllm-project/vllm/pull/78397)

  > **影响：** 使用 DeepSeek-V4 序列并行推理的 vLLM XPU 用户，需更新到包含此修复的版本。

### SGLang XPU

- **禁用 FP8 wo_a GEMM 避免 XPU 崩溃**：DeepSeek-V4-Flash 在 Intel XPU 上启动崩溃，因为 FP8 wo_a 路径调用 deep_gemm.fp8_einsum，而 DeepGEMM 无 XPU 构建。此改动在 XPU 上默认关闭该标志，与 CUDA/ROCm/NPU 行为一致。 [PR #62437](https://github.com/sgl-project/sglang/pull/62437)

  > **影响：** SGLang XPU 用户运行 DeepSeek-V4 时避免崩溃，但可能损失 FP8 性能。

- **Intel XPU 支持 MLA 长上下文解码并行**：此前 XPU 上 --dcp-size > 1 仅支持 MHA/GQA，但 MLA 的单一潜在 KV 头在 TP 上复制，TP 无法增加 KV 容量。此改动允许密集 MLA 和稀疏 DSA 在 XPU 上使用 DCP。 [PR #54971](https://github.com/sgl-project/sglang/pull/54971)

  > **影响：** SGLang XPU 用户运行 MLA 模型（如 DeepSeek）时，可通过 DCP 扩展长上下文解码。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 更新 XPU Docker 版本至 v1.0.1：更新 XPU Docker 版本至 v1.0.1 [PR #62399](https://github.com/sgl-project/sglang/pull/62399)

</details>

### llama.cpp SYCL

- **SYCL 量化非连续 src1 以匹配 MMVQ 布局**：当 src1 非连续时，ggml_sycl_op_mul_mat 复制到稠密缓冲区并用硬编码 quantize_q8_1 量化，但 MMVQ 内核期望 quantize_and_reorder_q8_1_soa 布局，导致错误。此改动修复布局不匹配。 [PR #34070](https://github.com/ggml-org/llama.cpp/pull/34070)

  > **影响：** 使用 llama.cpp SYCL 后端且涉及非连续权重的用户，推理结果正确性得到修复。

- **SYCL 支持非连续输入的多类算子**：修复 #35537 中 SYCL 算子对非连续输入的处理：ARGMAX、CROSS_ENTROPY_LOSS 等之前会中止，LEAKY_RELU 等返回错误值。此改动使这些算子正确处理非连续输入。 [PR #35770](https://github.com/ggml-org/llama.cpp/pull/35770)

  > **影响：** 使用 llama.cpp SYCL 后端且输入非连续的推理场景，相关算子不再出错。

## 编译器与加速库

### Triton XPU 后端

- **保留旧 dp4a 降级以兼容旧 IGC**：针对 compute-runtime 26.40.40196 之前驱动所带的 IGC 2.42 以下版本，缺少 dp4a fold 修复，因此保留 #7854 的降级路径，避免在这些旧驱动上产生错误结果。 [commit 3eba62f](https://github.com/intel/intel-xpu-backend-for-triton/commit/3eba62f39336be91538150f1354d2c33d04ab4f9)

  > **影响：** 使用旧驱动（IGC < 2.42）的 Triton XPU 用户，确保继续使用旧降级路径。

- **仅将 libtorch 链接到 spirv_utils**：修复 #9372，当 INJECT_PYTORCH=True 时，所有辅助模块都链接了 libtorch，但只有 spirv_utils 需要，导致 JIT 探针失效。此改动限制链接范围。 [commit 0555233](https://github.com/intel/intel-xpu-backend-for-triton/commit/0555233a01fa2e54cced534b6889ceaf7c41b4ea)

  > **影响：** 使用 INJECT_PYTORCH 的 Triton XPU 开发者，JIT 探针功能恢复正常。

- **保留 Intel barrier 内存域**：改进 Intel TargetInfo 的 barrier 降级，使 Triton 同步作用域和内存域精确映射到 triton_gen.barrier 及相应内存栅栏，确保内存语义正确。 [commit 61da805](https://github.com/intel/intel-xpu-backend-for-triton/commit/61da8059ce03453470bea8ca60c74aadc28ec355)

  > **影响：** 使用 Triton XPU 编写涉及 barrier 同步的内核，内存一致性得到保证。

### inferzero

- **inferzero 提升 Arc 长提示性能**：inferzero 发布新版本，针对 Arc 显卡和笔记本优化长提示处理，支持多会话并发，并为 DeepSeek 和 Gemma 4 分离 Engram 文件。Gemma 4 暂不支持，需等待重写。 [2026.12.28.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.28.01)

  > **影响：** 使用 inferzero 的 Arc 用户可体验长提示加速，但 Gemma 4 用户需停留在旧版。

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>3 项小改动</summary>

- DFT-FE 支持 SYCL 后端：DFT-FE 支持 SYCL 后端 [dftfeDevelopers/dftfe](https://github.com/dftfeDevelopers/dftfe)
- arc-llama 提供即插即用 llama.cpp 运行时：arc-llama 提供即插即用 llama.cpp 运行时 [offbyonebit/arc-llama](https://github.com/offbyonebit/arc-llama)
- Arc-Power 提供 Intel Arc 调优工具：Arc-Power 提供 Intel Arc 调优工具 [YamsSE/Arc-Power](https://github.com/YamsSE/Arc-Power)

</details>
