---
title: "Intel GPU 技术生态日报 (2026-12-15)"
description: "Triton XPU 修复 FP8 转换在 block 参数上的崩溃；llama.cpp SYCL 修复 BF16 深度卷积崩溃"
pubDate: "2026-12-15T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 修复 FP8 转换在 block 参数上的崩溃** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 修复 BF16 深度卷积崩溃** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **修复 BF16 深度卷积在 SYCL 上的崩溃**：CONV_2D_DW 操作在 SYCL 后端缺少 BF16 内核路径，导致 BF16 输入时崩溃。supports_op 之前对所有 CONV_2D_DW 返回 true，但内核只支持 F32/F16，现在添加了 BF16 内核并限制 supports_op 只接受内核支持的类型。 [PR #34391](https://github.com/ggml-org/llama.cpp/pull/34391)

  > **影响：** 使用 llama.cpp SYCL 后端进行 BF16 深度卷积的用户将不再遇到崩溃。

### vLLM XPU

- **XPU 块 FP8 线性层尊重 UE8M0 激活缩放**：vLLM 的 XPU 块 FP8 线性层之前忽略 UE8M0 激活缩放，导致使用 UE8M0 缩放的检查点（如 Mistral 格式）在 XPU 上结果错误。此修复使 XPU 路径尊重 UE8M0 激活缩放，与 CUDA 行为一致。 [PR #71145](https://github.com/vllm-project/vllm/pull/71145)

  > **影响：** 使用 UE8M0 激活缩放的块 FP8 检查点在 XPU 上运行的 vLLM 用户将获得正确结果。

### Strata

<details class="news-minor">
<summary>3 项小改动</summary>

- Strata 保持 Qwen4 网页聊天后续缓存：Strata 保持 Qwen4 网页聊天后续缓存 [PR #9728](https://github.com/Niko1221/Strata/pull/9728)
- Strata 整合 CUDA 性能与内存管理：Strata 整合 CUDA 性能与内存管理 [PR #9141](https://github.com/Niko1221/Strata/pull/9141)
- Strata 本地设置保留选中的 Qwen4 文件：Strata 本地设置保留选中的 Qwen4 文件 [PR #9590](https://github.com/Niko1221/Strata/pull/9590)

</details>

## 编译器与加速库

### Triton XPU 后端

- **修复 FP8 转换在 block 参数上的崩溃**：convertWithFunctionCall 从值的定义操作中获取模块，当参数是 block 参数时（如 reduce/scan 组合器中的 FP8 转换）会崩溃。该修复使函数能正确处理 block 参数，避免崩溃。 [commit 6439a0f](https://github.com/intel/intel-xpu-backend-for-triton/commit/6439a0fd0551d0114bb28e50136a1f5d30c38c8d)

  > **影响：** 使用 Triton XPU 后端进行 FP8 reduce/scan 操作的用户将受益，不再遇到崩溃。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- CI 跳过已包含的 PyTorch 补丁：CI 跳过已包含的 PyTorch 补丁 [commit 23d5408](https://github.com/intel/intel-xpu-backend-for-triton/commit/23d5408b6ca9a0a3c24c260f672d87c46d507833)
- CI 对 XPU 跳过 CDNA4 测试：CI 对 XPU 跳过 CDNA4 测试 [commit edcb8e5](https://github.com/intel/intel-xpu-backend-for-triton/commit/edcb8e5433f25f827e08add7099c29763b1e4d1d)

</details>
