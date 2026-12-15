---
title: "Intel GPU 技术生态日报 (2026-12-16)"
description: "Triton XPU 修复 FP8 转换崩溃并默认启用 FP4 DPAS；vLLM XPU 支持序列并行与 FP8 量化路径"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 修复 FP8 转换崩溃并默认启用 FP4 DPAS** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 支持序列并行与 FP8 量化路径** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### vLLM XPU

- **为 8-bit 层使用 Triton W4A16 内核**：在 XPU 上，当 WNA16 检查点包含 8-bit 层（如 lm_head）时，使用 Triton W4A16 内核作为回退，修复加载失败问题。 [PR #72563](https://github.com/vllm-project/vllm/pull/72563)

  > **影响：** 使用 WNA16 量化模型的 vLLM XPU 用户将能加载包含 8-bit 层的模型。

- **支持序列并行与 FP8 融合**：为 Qwen3.5 密集模型在 XPU 上支持序列并行，将 all-gather 与 GEMM 融合，并扩展到 block-scaled FP8 检查点，属于性能优化。 [PR #70557](https://github.com/vllm-project/vllm/pull/70557)

  > **影响：** 使用 Qwen3.5 FP8 模型的 vLLM XPU 用户将获得性能提升。

- **修复 ARK int4 权重内存碎片**：修复 ARK 后处理 AutoRound int4 检查点时导致缓存分配器碎片化的问题，通过重新打包权重到预分配存储中，解决模型无法启动的问题。 [PR #70446](https://github.com/vllm-project/vllm/pull/70446)

  > **影响：** 使用 AutoRound int4 模型的 vLLM XPU 用户将避免内存碎片问题。

### llama.cpp SYCL

<details class="news-minor">
<summary>1 项小改动</summary>

- 修复 SYCL 激活函数测试失败：修复 SYCL 激活函数测试。 [PR #34459](https://github.com/ggml-org/llama.cpp/pull/34459)

</details>

### SGLang XPU

- **支持 AutoRound MXFP 导出和加载**：在 SGLang 中支持通过 compressed-tensors 方案加载 AutoRound MXFP 导出，包括 BMG 上的 W4A16 和 CRI 上的 W4A4，属于新功能。 [PR #35441](https://github.com/sgl-project/sglang/pull/35441)

  > **影响：** 使用 AutoRound MXFP 模型的 SGLang XPU 用户将能加载。

## 编译器与加速库

### Triton XPU 后端

- **修复 FP8 转换在 block 参数上的崩溃**：移除了 #5935 中针对崩溃的 getDefiningOp() 规避，改用 SPIR-V 内置函数 __spirv_ConvertFToBF16INTEL 进行 RTNE f32 到 bf16 的转换，根因是软件回退路径在处理 block 参数时崩溃。 [commit fb42eda](https://github.com/intel/intel-xpu-backend-for-triton/commit/fb42eda89f4fec5c2c29f880f994d48a23fdd626)

  > **影响：** 使用 Triton XPU 后端且涉及 FP8 转换的用户将获得正确性和稳定性提升。

- **默认启用 FP4 block scaled DPAS**：在 CRI 上默认启用 FP4 block scaled DPAS 特性，此前因未报告 has_subgroup_scaled_matrix_mult 而回退到分解路径，现在直接使用硬件特性。 [commit 300058b](https://github.com/intel/intel-xpu-backend-for-triton/commit/300058bd3320af758dc5d84a13a352de73390fcf)

  > **影响：** CRI 上使用 FP4 的 Triton 用户将获得硬件加速。

- **修复 SPIR-V 翻译前的子字节位转换**：在 SPIR-V 翻译前移除 i1 向量的子字节位转换并加宽子字节 ctpop，修复了 #9270 中的问题，属于代码生成修复。 [commit 038d597](https://github.com/intel/intel-xpu-backend-for-triton/commit/038d5970f97b47dc7e49eb3ea70be6d5fe7a75ef)

  > **影响：** 涉及 i1 向量操作的 Triton 内核在 SPIR-V 后端将正确编译。

- **修复边界掩码 tile 尺寸计算**：在 LowerTo2DBlockLoad 中，根据转发的谓词调整边界掩码 tile 的尺寸，修复了 #8885 的部分问题，属于代码生成修复。 [commit 4b454ab](https://github.com/intel/intel-xpu-backend-for-triton/commit/4b454abe72eebe5589568897cdc19513a6858b18)

  > **影响：** 使用 2D block load 的 Triton 内核在边界掩码场景下将正确生成。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 更新 PyTorch pin 并移除补丁：PyTorch pin 更新，移除旧补丁。 [commit 400b4f3](https://github.com/intel/intel-xpu-backend-for-triton/commit/400b4f3df8c9e2058034150c2e44d889f2b3ef1a)

</details>

### torch-xpu-ops

- **优化 unfold_backward XPU 内核**：优化了 unfold_backward_kernel，保留上游 stride-aware 的 TensorIterator 回退路径，支持所有数据类型，属于性能优化。 [PR #5958](https://github.com/intel/torch-xpu-ops/pull/5958)

  > **影响：** 使用 unfold_backward 的 XPU 用户可能获得性能提升。

- **优化 im2col XPU 内核并修复分配**：优化 im2col_kernel，保留上游 per-image 实现作为回退，并修复初始输出分配问题，属于性能优化和 bug 修复。 [PR #5959](https://github.com/intel/torch-xpu-ops/pull/5959)

  > **影响：** 使用 im2col 的 XPU 用户可能获得性能提升和正确性改进。

- **修复 Philox RNG 键对齐问题**：修复了 XPU Philox 分布内核中因 16 字节向量加载导致的未对齐内存访问问题，属于 bug 修复。 [PR #6657](https://github.com/intel/torch-xpu-ops/pull/6657)

  > **影响：** 使用 Philox RNG 的 XPU 用户将避免未对齐访问错误。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 同步测试文件并减少跳过用例：测试文件同步，跳过用例减少。 [PR #6651](https://github.com/intel/torch-xpu-ops/pull/6651)
- BatchNorm 内核迁移到 SYCL 自由函数：BatchNorm 内核重构为 SYCL 自由函数。 [PR #5326](https://github.com/intel/torch-xpu-ops/pull/5326)

</details>

### vllm-xpu-kernels

<details class="news-minor">
<summary>2 项小改动</summary>

- 调整 Xe2 AOT 编译目标：调整 AOT 目标减少库体积。 [PR #770](https://github.com/vllm-project/vllm-xpu-kernels/pull/770)
- 暴露 MoE 模块化 API：暴露 MoE 模块化 API。 [PR #758](https://github.com/vllm-project/vllm-xpu-kernels/pull/758)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- unitrace 检查计数器读取权限：unitrace 增加权限检查。 [commit 9404db6](https://github.com/IntelLabs/X-Forge/commit/9404db6885b99c92f8f958f55573ca78b7ad8ba3)

</details>
