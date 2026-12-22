---
title: "Intel GPU 技术生态日报 (2026-12-22)"
description: "vLLM XPU 新增 Torch INT4 W4A16 线性内核；oneDNN v3.15 发布，优化 AVX10.2 与低精度性能"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 新增 Torch INT4 W4A16 线性内核** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--released">Released</span> **oneDNN v3.15 发布，优化 AVX10.2 与低精度性能** [详情 →](#onednn)

## 主流框架与上游集成

### vLLM XPU

- **新增 Torch INT4 W4A16 线性内核**：为 XPU 添加 TorchInt4W4A16LinearKernel，使 --linear-backend=torch 能调用 PyTorch 原生 INT4 权重混合精度线性层，底层由 oneDNN 的 woq 原语支持。这填补了 XPU 上 INT4 权重量化推理的空白。 [PR #75111](https://github.com/vllm-project/vllm/pull/75111)

  > **影响：** 使用 vLLM 且选择 torch 线性后端的 XPU 用户可获得 INT4 权重量化支持。

## 编译器与加速库

### oneDNN

- **oneDNN v3.15 发布**：发布 oneDNN v3.15，针对未来 Intel Core Ultra（Nova Lake）的 AVX10.2 优化了 f8 卷积与反卷积性能，并改进了 blocked 布局下 u8/s8 与 bf16 矩阵乘法的低精度权重性能。 [v3.15](https://github.com/uxlfoundation/oneDNN/releases/tag/v3.15)

  > **影响：** 使用 oneDNN 的深度学习框架（如 PyTorch、TensorFlow）在支持的硬件上可获得性能提升。

### Triton XPU 后端

- **大 GRF 重建从 256B 溢出开始**：修复 #9190，将 grf_mode='default' 时从 128 GRF 重建为大 GRF 的溢出阈值从 1024B 调整为 256B，以更早触发重建，可能改善性能。 [commit bb156ac](https://github.com/intel/intel-xpu-backend-for-triton/commit/bb156acb85d55475c79f6ab19fa0d9406cd4a3a7)

  > **影响：** 使用 Triton 且依赖 GRF 模式调整的 XPU 用户可能获得性能改善。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 跳过 BMG INT8 缩放矩阵乘失败用例：BMG 上暂时跳过失败用例 [commit 0d478c0](https://github.com/intel/intel-xpu-backend-for-triton/commit/0d478c01065bef9a4ab50ce76f95bad27803ab3f)
- 改进 XPU 中止测试的断言检查：改进中止测试稳定性 [commit 274a116](https://github.com/intel/intel-xpu-backend-for-triton/commit/274a116197bb75fab0f8b716b6619ecaa4b18e49)

</details>

### torch-xpu-ops

<details class="news-minor">
<summary>4 项小改动</summary>

- 修复 complex32 测试意外成功问题：调整 complex32 测试预期 [PR #6524](https://github.com/intel/torch-xpu-ops/pull/6524)
- 同步测试文件与上游泛化：同步测试文件至上游 [PR #6759](https://github.com/intel/torch-xpu-ops/pull/6759)
- XCCL 测试在 GPU 不足时跳过：XCCL 测试增加 GPU 数量检查 [PR #6523](https://github.com/intel/torch-xpu-ops/pull/6523)
- 自动触发 bot 审查：PR 就绪自动触发审查 [PR #6751](https://github.com/intel/torch-xpu-ops/pull/6751)

</details>

## 社区反馈

### IGCIT 问题追踪

<details class="news-minor">
<summary>1 项小改动</summary>

- Star Citizen 在 Arc iGPU 上启动崩溃：Arc iGPU 上 Star Citizen 崩溃 [#1686](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1686)

</details>
