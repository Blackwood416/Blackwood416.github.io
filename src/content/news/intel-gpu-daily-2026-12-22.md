---
title: "Intel GPU 技术生态日报 (2026-12-22)"
description: "vLLM XPU 修复 FlashAttnMLA 投机解码低准确率问题；vllm-xpu-kernels 同步上游 SYCL 内核，新增融合算子；oneDNN v3.15 发布，优化未来 Intel 处理器性能"
pubDate: "2026-12-22T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 修复 FlashAttnMLA 投机解码低准确率问题** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **vllm-xpu-kernels 同步上游 SYCL 内核，新增融合算子** [详情 →](#vllm-xpu-kernels)
- <span class="news-badge news-badge--released">Released</span> **oneDNN v3.15 发布，优化未来 Intel 处理器性能** [详情 →](#onednn)

## 主流框架与上游集成

### vLLM XPU

- **修复 FlashAttnMLA 投机解码低准确率**：在 XPU 上，FlashAttnMLA 投机解码因 query_len_support 仅支持单 token 导致准确率下降。通过启用 uniform multi-token paged decode 修复，使 deepseek-v2-lite-chat 的 gsm8k 准确率从 46.2% 提升至接近无投机水平。 [PR #73539](https://github.com/vllm-project/vllm/pull/73539)

  > **影响：** 使用 vLLM XPU 进行投机解码的用户，尤其是 deepseek 模型，将获得准确率提升。

- **新增 TorchInt4W4A16LinearKernel**：为 vLLM XPU 添加 TorchInt4W4A16LinearKernel，使 --linear-backend=torch 能使用 PyTorch 原生 INT4 权重混合精度线性层，基于 oneDNN 的 woq 实现。 [PR #75111](https://github.com/vllm-project/vllm/pull/75111)

  > **影响：** 使用 vLLM XPU 且选择 torch 线性后端的用户可获得 INT4 支持。

## 编译器与加速库

### vllm-xpu-kernels

- **更新 XE3 16-bit chunk prefill 内核**：更新 XE3 16-bit chunk prefill 内核，是替换 #773 的三个 PR 之一，针对 XE3 架构优化注意力内核。 [PR #779](https://github.com/vllm-project/vllm-xpu-kernels/pull/779)

  > **影响：** 使用 XE3 架构的 vLLM XPU 用户可能获得性能提升。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 同步上游 SYCL 内核，新增融合算子：新增融合算子，支持新模型 [PR #786](https://github.com/vllm-project/vllm-xpu-kernels/pull/786)

</details>

### oneDNN

- **oneDNN v3.15 发布**：oneDNN v3.15 发布，针对未来 Intel Core Ultra 处理器（Nova Lake）优化了 f8 卷积和反卷积性能，并改进了 blocked 布局下 u8/s8 和 bf16 matmul 的性能。 [v3.15](https://github.com/uxlfoundation/oneDNN/releases/tag/v3.15)

  > **影响：** 使用 oneDNN 的深度学习框架和用户，在 Nova Lake 处理器上可获得性能提升。

### Triton XPU 后端

- **从 256B spill 重建大 GRF**：修复 #9190，将 grf_mode='default' 时重建大 GRF 的 spill 阈值从 1024B 调整为 256B，以更早触发重建，可能改善性能。 [commit bb156ac](https://github.com/intel/intel-xpu-backend-for-triton/commit/bb156acb85d55475c79f6ab19fa0d9406cd4a3a7)

  > **影响：** 使用 Triton 且依赖 GRF 模式的用户可能获得性能改善。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 跳过 BMG 上失败的 INT8 测试：跳过 BMG 失败测试 [commit 0d478c0](https://github.com/intel/intel-xpu-backend-for-triton/commit/0d478c01065bef9a4ab50ce76f95bad27803ab3f)
- 改进 abort 测试和池工作进程处理：改进测试稳定性 [commit 274a116](https://github.com/intel/intel-xpu-backend-for-triton/commit/274a116197bb75fab0f8b716b6619ecaa4b18e49)

</details>

### torch-xpu-ops

<details class="news-minor">
<summary>5 项小改动</summary>

- 同步上游测试文件：同步测试文件 [PR #6759](https://github.com/intel/torch-xpu-ops/pull/6759)
- 修复 complex32 测试意外成功：修复测试预期 [PR #6524](https://github.com/intel/torch-xpu-ops/pull/6524)
- 迁移 WelfordNorm 到 SYCL 自由函数：迁移内核到自由函数 [PR #6371](https://github.com/intel/torch-xpu-ops/pull/6371)
- 迁移 CatArrayBatchedCopy 到 SYCL 自由函数：迁移内核到自由函数 [PR #6378](https://github.com/intel/torch-xpu-ops/pull/6378)
- 重构 LayerNormKernels 为自由函数：重构 LayerNorm 内核 [PR #5501](https://github.com/intel/torch-xpu-ops/pull/5501)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

- **Mesa 驱动为 Nova Lake 启用 FP8**：Intel 开源 Mesa 驱动合入 FP8 支持，为 Nova Lake P / Xe35 图形 IP 做准备。 [Phoronix](https://www.phoronix.com/news/Intel-Mesa-Xe35-FP8)

  > **影响：** 使用 Nova Lake 集显的 Linux 用户将获得 FP8 支持。

## 社区反馈

### IGCIT 问题追踪

<details class="news-minor">
<summary>1 项小改动</summary>

- Star Citizen 在 Arc iGPU 上崩溃：Arc iGPU 上游戏崩溃 [#1686](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1686)

</details>
