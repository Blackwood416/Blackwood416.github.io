---
title: "Intel GPU 技术生态日报 (2026-12-17)"
description: "SGLang 修复 XPU 上 FP8 MLA 崩溃问题；llama.cpp SYCL 后端新增 top_k_rows 支持，消除 CPU 回退"
pubDate: "2026-12-17T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **SGLang 修复 XPU 上 FP8 MLA 崩溃问题** [详情 →](#sglang-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 后端新增 top_k_rows 支持，消除 CPU 回退** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### SGLang XPU

- **修复 XPU 上 FP8 MLA 崩溃**：在 Intel XPU 上，FP8 MLA 检查点在首次前向传播时崩溃，报错 NameError: name 'bmm_fp8' is not defined。原因是 forward_mla.py 中导入缺失，修复为使用 bf16 upcast bmm 处理 FP8 权重。 [PR #58615](https://github.com/sgl-project/sglang/pull/58615)

  > **影响：** 使用 FP8 MLA 模型的 XPU 用户，如 Mistral-Small-4-119B-2603，将不再崩溃。

- **完成 XPU graph 支持**：此 PR 完成了 XPU 上 prefill full/breakable graph 和 context-aware decode graph 的支持，填补了运行时初始化、后端隔离等空白。 [PR #54689](https://github.com/sgl-project/sglang/pull/54689)

  > **影响：** SGLang XPU 用户，graph 功能完整。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 回滚 XPU graph 支持 PR：回滚 XPU graph 支持 [PR #58937](https://github.com/sgl-project/sglang/pull/58937)

</details>

### llama.cpp SYCL

- **SYCL 后端支持 top_k_rows 自定义算子**：为 SYCL 后端实现了 ggml_internal_top_k_rows 自定义算子，该算子用于 Qwen4 QSA 的 kv_rows，消除了 CPU 回退和图分裂。 [PR #34569](https://github.com/ggml-org/llama.cpp/pull/34569)

  > **影响：** Qwen4 QSA 模型在 SYCL 后端上的性能提升，减少图分裂。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- SYCL 引入标量转置内核：SYCL 标量转置内核 [PR #34236](https://github.com/ggml-org/llama.cpp/pull/34236)
- SYCL 移植 Inkling 2 融合：SYCL 移植 Inkling 2 融合 [PR #34401](https://github.com/ggml-org/llama.cpp/pull/34401)
- SYCL Windows 构建文档改进：SYCL Windows 文档改进 [PR #34231](https://github.com/ggml-org/llama.cpp/pull/34231)

</details>

### vLLM XPU

- **在 XPU 上启用 RowWiseTorchFp8LinearKernel**：启用 RowWiseTorchFp8LinearKernel，使 --linear-backend=torch 在 XPU 上使用原生 torch._scaled_mm 进行 FP8 GEMM，而不是回退到 ChannelWise。 [PR #74202](https://github.com/vllm-project/vllm/pull/74202)

  > **影响：** vLLM XPU 用户，FP8 推理性能提升。

- **集成 DeepKLOX 可选算子绑定**：DeepKLOX 已开源，提供 mHC、稀疏 MLA、MXFP4 等内核。此 PR 集成其可选绑定，用于 DeepSeek-V4 等模型。 [PR #74575](https://github.com/vllm-project/vllm/pull/74575)

  > **影响：** vLLM XPU 用户，支持新模型特性。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 移除 UVA view workaround：移除 UVA view workaround [PR #74462](https://github.com/vllm-project/vllm/pull/74462)

</details>

## 编译器与加速库

### torch-xpu-ops

- **修复 Xe 架构上 free function 错误**：修复了在 pre-BMG GPU 上因 UR adapter v1 bug 导致的 free-function nd_launch 错误，该函数使用无事件提交。 [PR #6683](https://github.com/intel/torch-xpu-ops/pull/6683)

  > **影响：** pre-BMG GPU 上的 PyTorch XPU 用户将受益。

- **修复 MultiTensorApply 和优化器内核的 64 位索引**：在 XPU 上，大张量的 foreach 和 fused 优化器测试失败，因为索引使用 32 位导致溢出。修复为使用 64 位索引。 [PR #6402](https://github.com/intel/torch-xpu-ops/pull/6402)

  > **影响：** XPU 上使用大张量的 PyTorch 用户。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 优化 LayerNorm 反向成本模型：优化 LayerNorm 反向成本模型 [PR #6583](https://github.com/intel/torch-xpu-ops/pull/6583)
- 同步 test_streams 测试文件：同步 test_streams 测试 [PR #6575](https://github.com/intel/torch-xpu-ops/pull/6575)
- 同步 test_transformers 测试文件：同步 test_transformers 测试 [PR #6656](https://github.com/intel/torch-xpu-ops/pull/6656)

</details>

### Triton XPU 后端

- **修复 AliasAnalysis 的 clobber 查询**：AliasAnalysis 之前将不同内核参数视为非别名，但调用者可能传入重叠视图，导致不正确的优化。修复为仅对缓存提示应用 distinct-args 规则。 [commit 97793c6](https://github.com/intel/intel-xpu-backend-for-triton/commit/97793c65eb32245f8ddee2e8634881eff7e759e5)

  > **影响：** Triton 编译器用户，提高正确性。

- **修复 sub-byte and 扩展中的 i1 处理**：expandSubByteBitwiseAnd 将窄于 8 位的 and 扩展到 i32，但 getSubByteIntElement 将 i1 也计数，导致布尔 and 被错误扩展。修复为排除 i1。 [commit d08cf5e](https://github.com/intel/intel-xpu-backend-for-triton/commit/d08cf5ec1ee124735cd82248c7cf8a7a3351ae3b)

  > **影响：** Triton 编译器用户，修复布尔运算错误。

- **保持 sub-group transpose 行 16 字节对齐**：performSubGroupTranspose 使用 intel_sub_group_block_write* 写入 SLM，需要 16 字节对齐地址。修复了填充行间距以保持对齐。 [commit 536229e](https://github.com/intel/intel-xpu-backend-for-triton/commit/536229e0a39a54d802e1c1fcfe6f32dd6f52a961)

  > **影响：** Triton 编译器用户，修复潜在崩溃。

## 驱动、内核与图形栈

### Level Zero

<details class="news-minor">
<summary>1 项小改动</summary>

- Level Zero Loader v1.37.0 发布：Level Zero Loader 发布 [v1.37.0](https://github.com/oneapi-src/level-zero/releases/tag/v1.37.0)

</details>
