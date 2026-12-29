---
title: "Intel GPU 技术生态日报 (2026-12-29)"
description: "SGLang 为 Intel XPU 启用 MLA 长上下文 DCP 解码；llama.cpp SYCL 修复非连续输入量化与算子错误"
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

- <span class="news-badge news-badge--merged">Merged</span> **SGLang 为 Intel XPU 启用 MLA 长上下文 DCP 解码** [详情 →](#sglang-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 修复非连续输入量化与算子错误** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### SGLang XPU

- **为 Intel XPU 启用 MLA 长上下文 DCP 解码**：此前 Intel XPU 上 --dcp-size > 1 仅支持 MHA/GQA 模型，但 MLA 因单 latent KV 头在 TP 各 rank 复制，TP 无法增加 KV 容量，最需要 DCP。此改动在 Intel XPU 上允许 dense MLA 和稀疏 DSA 使用 DCP，提升长上下文解码能力。 [PR #54971](https://github.com/sgl-project/sglang/pull/54971)

  > **影响：** 使用 SGLang 在 Intel XPU 上运行 MLA 模型（如 DeepSeek）的用户可启用 DCP 以扩展上下文长度。

- **XPU 上禁用 FP8 wo_a GEMM**：DeepSeek-V4-Flash 在 Intel XPU 启动崩溃，因 FP8 wo_a 路径调用 deep_gemm.fp8_einsum，而 DeepGEMM 无 XPU 构建。此改动在 XPU 上禁用该 flag，与 CUDA/ROCm/NPU 一致。 [PR #62437](https://github.com/sgl-project/sglang/pull/62437)

  > **影响：** SGLang 在 Intel XPU 上运行 DeepSeek-V4-Flash 不再崩溃。

- **修复 CPU/NPU/XPU 镜像 /v1/responses 500**：openai==2.6.1 缺少 ResponseFunctionShellToolCall，导致 CPU/NPU/XPU 安装上 /v1/responses 返回 500。此改动修复依赖问题。 [PR #50168](https://github.com/sgl-project/sglang/pull/50168)

  > **影响：** SGLang 在 CPU/NPU/XPU 上使用 /v1/responses 不再报错。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 更新 XPU&CPU Docker 版本至 v1.0.1：SGLang 更新 Docker 版本至 v1.0.1 [PR #62399](https://github.com/sgl-project/sglang/pull/62399)

</details>

### llama.cpp SYCL

- **SYCL 量化非连续 src1 以匹配 MMVQ 布局**：当 src1 非连续时，ggml_sycl_op_mul_mat 复制到稠密缓冲区并用硬编码 quantize_q8_1 量化，但权重重排后 MMVQ 内核读取 quantize_and_reorder_q8_1_soa 布局，导致不匹配。此改动按 MMVQ 读取的布局量化非连续 src1，修复潜在错误。 [PR #34070](https://github.com/ggml-org/llama.cpp/pull/34070)

  > **影响：** 使用 llama.cpp SYCL 后端且输入非连续的推理场景将获得正确结果。

- **SYCL 支持非连续输入的 ARGMAX 等算子**：此前 ARGMAX、CROSS_ENTROPY_LOSS 等算子对非连续输入会中止或返回错误值，此改动修复这些 SYCL 算子对非连续输入的支持，避免未定义行为。 [PR #35770](https://github.com/ggml-org/llama.cpp/pull/35770)

  > **影响：** 使用 llama.cpp SYCL 后端且输入非连续的推理场景将获得正确结果。

### vLLM XPU

- **适配 DeepSeek-V4 SP ShardQMetadata API**：vLLM PR #71466 将 ShardQSplit 替换为 ShardQMetadata，并更改了 API，此改动更新 XPU 路径以适配新 API，修复潜在兼容性问题。 [PR #78397](https://github.com/vllm-project/vllm/pull/78397)

  > **影响：** 使用 vLLM XPU 后端运行 DeepSeek-V4 的用户需更新到包含此修复的版本。

- **尊重 Torch INT4 线性核的打包零点布局**：TorchInt4W4A16LinearKernel 中 w_zp 方向仅通过行数比较推断，可能错误。此改动尊重打包零点布局，修复 INT4 线性核的零点处理。 [PR #76268](https://github.com/vllm-project/vllm/pull/76268)

  > **影响：** 使用 vLLM XPU 的 INT4 量化模型用户将获得正确结果。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 适配 Triton prefill attention tile 到 XPU 共享内存：vLLM XPU 适配 Triton prefill tile 到共享内存 [PR #78545](https://github.com/vllm-project/vllm/pull/78545)

</details>

## 编译器与加速库

### Triton XPU 后端

- **为旧 IGC 保留 dp4a 降级路径**：compute-runtime 26.40.40196 之前的驱动携带 IGC 2.42 以下版本，缺少 #7854 的 dp4a fold 修复，此改动为这些旧驱动保留原有 dp4a 降级，避免回归。 [commit 3eba62f](https://github.com/intel/intel-xpu-backend-for-triton/commit/3eba62f39336be91538150f1354d2c33d04ab4f9)

  > **影响：** 使用旧 Intel 驱动的 Triton 用户可避免 dp4a 相关错误。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 仅将 libtorch 链接进 spirv_utils：Triton Intel 后端修复 libtorch 链接范围 [commit 0555233](https://github.com/intel/intel-xpu-backend-for-triton/commit/0555233a01fa2e54cced534b6889ceaf7c41b4ea)
- 保留 Intel barrier 内存域：Triton Intel 后端改进 barrier 内存域映射 [commit 61da805](https://github.com/intel/intel-xpu-backend-for-triton/commit/61da8059ce03453470bea8ca60c74aadc28ec355)

</details>

### inferzero

<details class="news-minor">
<summary>1 项小改动</summary>

- inferzero 发布 2026.12.28.01：inferzero 发布新版本 [2026.12.28.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.28.01)

</details>

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>1 项小改动</summary>

- clpeak：跨 API 峰值性能基准工具：clpeak 支持多 API 峰值基准 [krrishnarraj/clpeak](https://github.com/krrishnarraj/clpeak)

</details>
