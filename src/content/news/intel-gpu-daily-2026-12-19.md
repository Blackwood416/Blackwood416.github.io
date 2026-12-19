---
title: "Intel GPU 技术生态日报 (2026-12-19)"
description: "torch-xpu-ops 同步上游测试文件，覆盖大幅提升；llama.cpp 修复 OpenVINO Windows CI 崩溃并支持 bf16 GEMV"
pubDate: "2026-12-19T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 同步上游测试文件，覆盖大幅提升** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp 修复 OpenVINO Windows CI 崩溃并支持 bf16 GEMV** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL 支持 fp16/fp32 的 add 操作**：修复 add() 在 fp16/fp32 下缺失的用例，解决 UT 崩溃。所有相关测试在 B60 上通过。 [PR #34567](https://github.com/ggml-org/llama.cpp/pull/34567)

  > **影响：** 使用 SYCL 后端的 llama.cpp 用户

- **SYCL 支持 bf16 GEMV 和置换张量**：为 GEMV 添加 bf16 支持，并支持 fp16/bf16 的置换张量，修复相关问题。 [PR #34671](https://github.com/ggml-org/llama.cpp/pull/34671)

  > **影响：** 使用 SYCL 后端的 llama.cpp 用户

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 修复 OpenVINO Windows CI 崩溃：禁用 AMX/BF16 修复 CI 崩溃 [PR #35151](https://github.com/ggml-org/llama.cpp/pull/35151)
- 新增调试变量禁用通信快速方法：提供调试变量规避通信问题 [PR #33609](https://github.com/ggml-org/llama.cpp/pull/33609)
- AOT 构建排除无 Xe2 dpas 的 XMX 内核：规避 AOT 构建失败 [PR #34895](https://github.com/ggml-org/llama.cpp/pull/34895)

</details>

### vLLM XPU

- **XPU 支持 MXFP8 AG+GEMM 重叠**：为残差 SP 下的 MXFP8 检查点添加 all_gather 与 GEMM 重叠，提升性能。 [PR #74115](https://github.com/vllm-project/vllm/pull/74115)

  > **影响：** 使用 MXFP8 的 vLLM XPU 用户

## 编译器与加速库

### torch-xpu-ops

- **优化 foreach 占用率**：将每个工作项的元素数从 128 降至 16，提高小张量列表的占用率，提升性能。 [PR #5877](https://github.com/intel/torch-xpu-ops/pull/5877)

  > **影响：** 使用 multi_tensor_apply 的用户

- **Reduce 优化向量存储**：将非最内维归约的输出向量合并存储，避免部分写入，提升性能。 [PR #6644](https://github.com/intel/torch-xpu-ops/pull/6644)

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 同步上游测试文件，覆盖提升：测试覆盖提升，非功能修复 [PR #6692](https://github.com/intel/torch-xpu-ops/pull/6692)
- 移除冗余量化测试包装：移除冗余测试包装 [PR #6586](https://github.com/intel/torch-xpu-ops/pull/6586)
- 要求 CI 禁用问题记录根因 PR：改进 CI 问题根因追踪 [PR #6743](https://github.com/intel/torch-xpu-ops/pull/6743)

</details>

### Optimum-Intel

- **optimum-intel 发布 v2.4.1**：修复 SAM 校准的依赖版本、Mamba/FalconMamba 导出兼容性，并固定 torch<2.16。 [v2.4.1](https://github.com/huggingface/optimum-intel/releases/tag/v2.4.1)

  > **影响：** 使用 optimum-intel 的用户
