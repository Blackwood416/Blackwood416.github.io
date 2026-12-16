---
title: "Intel GPU 技术生态日报 (2026-12-16)"
description: "Triton XPU 修复 BF16 转换崩溃，改用硬件内建函数；vLLM XPU 修复 ARK int4 权重内存碎片问题"
pubDate: "2026-12-16T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 修复 BF16 转换崩溃，改用硬件内建函数** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 修复 ARK int4 权重内存碎片问题** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### vLLM XPU

- **vLLM XPU 使用 Triton W4A16 内核处理 8 位层**：对于 XPU 上无法运行的 WNA16 层，改用 Triton W4A16 内核，解决 8 位层加载失败的问题。 [PR #72563](https://github.com/vllm-project/vllm/pull/72563)

  > **影响：** 使用混合精度 WNA16 检查点的 vLLM XPU 用户将能正常加载模型。

- **vLLM XPU 支持 FP8 序列并行融合**：为 Qwen3.5 模型在 XPU 上支持 block FP8 的序列并行，融合 all-gather 与 GEMM，提升性能。 [PR #70557](https://github.com/vllm-project/vllm/pull/70557)

  > **影响：** 使用 Qwen3.5 FP8 检查点的 vLLM XPU 用户将获得性能提升。

- **修复 ARK int4 权重内存碎片问题**：修复了 ARK 后处理 AutoRound int4 检查点时导致缓存分配器碎片化的问题，通过重新打包权重到预分配存储中解决。 [PR #70446](https://github.com/vllm-project/vllm/pull/70446)

  > **影响：** 使用 AutoRound int4 模型的 vLLM XPU 用户将能正常启动模型，避免内存浪费。

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- llama.cpp SYCL 修复激活函数测试失败：llama.cpp SYCL 修复激活函数测试失败 [PR #34459](https://github.com/ggml-org/llama.cpp/pull/34459)

</details>

### SGLang XPU

- **SGLang XPU 支持 AutoRound MXFP 导出与加载**：为 SGLang 在 XPU 上支持 AutoRound MXFP 导出和加载，包括 W4A16 和 W4A4 格式。 [PR #35441](https://github.com/sgl-project/sglang/pull/35441)

  > **影响：** 使用 AutoRound MXFP 模型的 SGLang XPU 用户将能加载模型。

## 编译器与加速库

### Triton XPU 后端

- **修复 BF16 转换崩溃并改用硬件内建函数**：该提交移除了之前为规避崩溃而添加的 getDefiningOp() 检查，现在 block 参数的 f32 到 bf16 转换直接使用 __spirv_ConvertFToBF16INTEL 硬件内建函数，而非软件实现。这解决了之前崩溃的根因，并提高了转换效率。 [commit fb42eda](https://github.com/intel/intel-xpu-backend-for-triton/commit/fb42eda89f4fec5c2c29f880f994d48a23fdd626)

  > **影响：** 使用 Triton XPU 后端且涉及 block 参数 BF16 转换的用户将受益，崩溃问题得到修复。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 更新 PyTorch 固定版本并移除补丁：更新 PyTorch 固定版本并移除补丁 [commit 400b4f3](https://github.com/intel/intel-xpu-backend-for-triton/commit/400b4f3df8c9e2058034150c2e44d889f2b3ef1a)
- benchmark_monitor 新增流水线与告警抑制：benchmark_monitor 新增流水线与告警抑制 [commit 3fe8733](https://github.com/intel/intel-xpu-backend-for-triton/commit/3fe87339d4b29ad7380b8b0cf0df89911a471ecd) · [commit 0d51784](https://github.com/intel/intel-xpu-backend-for-triton/commit/0d51784cbaa641257c564b6aa74c8e2445f3fbf9) · [commit d205917](https://github.com/intel/intel-xpu-backend-for-triton/commit/d20591788e93ac68b681abf50502a1b73abee403)

</details>

### torch-xpu-ops

- **优化 unfold_backward XPU 内核**：优化了 unfold_backward_kernel，保留上游的 stride-aware TensorIterator 回退路径，支持所有数据类型。属于性能优化。 [PR #5958](https://github.com/intel/torch-xpu-ops/pull/5958)

  > **影响：** 使用 unfold_backward 操作的 XPU 用户可能获得性能提升。

- **优化 im2col XPU 内核并修复初始化**：优化 im2col_kernel，保留上游 per-image 实现作为回退，并修复初始输出分配问题。属于性能优化和 bug 修复。 [PR #5959](https://github.com/intel/torch-xpu-ops/pull/5959)

  > **影响：** 使用 im2col 操作的 XPU 用户可能获得性能提升和正确性改进。

- **修复无状态 Philox RNG 键错位问题**：修复了 XPU Philox 分布内核中因 16 字节向量加载导致的键错位问题，确保连续内存正确读取。 [PR #6657](https://github.com/intel/torch-xpu-ops/pull/6657)

  > **影响：** 使用 Philox RNG 的 XPU 用户将获得正确的结果。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 同步测试文件至上游泛化变更：同步测试文件，调整测试选择逻辑 [PR #6651](https://github.com/intel/torch-xpu-ops/pull/6651)
- BatchNorm 内核迁移至 SYCL 自由函数：BatchNorm 内核迁移至 SYCL 自由函数 [PR #5326](https://github.com/intel/torch-xpu-ops/pull/5326)

</details>

### vllm-xpu-kernels

<details class="news-minor">
<summary>2 项小改动</summary>

- vllm-xpu-kernels 调整默认 AOT 目标：vllm-xpu-kernels 调整默认 AOT 目标 [PR #770](https://github.com/vllm-project/vllm-xpu-kernels/pull/770)
- vllm-xpu-kernels 暴露 MoE 模块化 API：vllm-xpu-kernels 暴露 MoE 模块化 API [PR #758](https://github.com/vllm-project/vllm-xpu-kernels/pull/758)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- unitrace 检查计数器读取权限：unitrace 检查计数器读取权限 [commit 9404db6](https://github.com/IntelLabs/X-Forge/commit/9404db6885b99c92f8f958f55573ca78b7ad8ba3)

</details>
