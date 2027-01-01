---
title: "Intel GPU 技术生态日报 (2027-01-01)"
description: "inferzero 修复 Arc A770/A750 MoE 崩溃，建议更新；llama.cpp SYCL 优化 Qwen4 稀疏注意力，解码提速 8%"
pubDate: "2027-01-01T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **inferzero 修复 Arc A770/A750 MoE 崩溃，建议更新** [详情 →](#inferzero)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 优化 Qwen4 稀疏注意力，解码提速 8%** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL DPAS FA 内核停止于分组 K/V 行列表末尾**：llama.cpp 的 SYCL DPAS Flash Attention 内核现在会在每个分组的 K/V 行列表的最后一个有效条目处停止，跳过尾部填充的冗余工作。这优化了 Qwen4 稀疏注意力预填充阶段的性能。 [PR #36074](https://github.com/ggml-org/llama.cpp/pull/36074)

  > **影响：** 使用 SYCL 后端运行 Qwen4 稀疏注意力的用户可减少预填充时间。

- **SYCL top_k_rows 操作解码提速 13 倍**：llama.cpp 的 SYCL top_k_rows 操作现在在每个子组中独立排名，使解码速度提升约 13 倍。在 Arc Pro B60 上，Qwen4-35B-A3B 解码在深度 4096 时快 8.0%，深度 32768 时快 5.9%。 [PR #35256](https://github.com/ggml-org/llama.cpp/pull/35256)

  > **影响：** 使用 SYCL 后端进行 Qwen4 稀疏注意力解码的用户可获得显著性能提升。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- SYCL 后端合并 FP32 与 FP16 代码路径：SYCL 后端合并 FP32/FP16 构建 [PR #35351](https://github.com/ggml-org/llama.cpp/pull/35351)
- SYCL 融合 GEMM 支持 block_q4_0：SYCL 融合 GEMM 支持 block_q4_0 [PR #35569](https://github.com/ggml-org/llama.cpp/pull/35569)

</details>

## 编译器与加速库

### inferzero

- **修复 Arc A770/A750 MoE 模型崩溃**：inferzero 2026.12.31.02 修复了在 Arc A770/A750 上运行 MoE 模型时，当专家权重无法全部装入显存时，程序可能在提示中途因 Abort 而停止的问题。该问题在 2026.12.31.01 版本中存在，官方建议用户更新。 [2026.12.31.02](https://github.com/rizagp/inferzero/releases/tag/2026.12.31.02) · [2026.12.31.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.31.01)

  > **影响：** 使用 inferzero 在 Arc A770/A750 上运行 MoE 模型的用户应升级到 2026.12.31.02。

### TensorFold

- **TensorFold 1.5.2 增强 XPU 支持**：TensorFold 1.5.2 为 Intel XPU 后端添加了位精确的 Level Zero 命令列表重放（用于 BF16 KV）、2048 行提示分块和 Level Zero 解码图，以及 Vulkan 的 .shared 缓冲区支持。这些改进旨在提升 XPU 上的性能和兼容性。 [v1.5.2](https://github.com/ashhart/TensorFold/releases/tag/v1.5.2)

  > **影响：** 使用 TensorFold 的 XPU 用户可获得更稳定的 BF16 KV 处理和更高效的解码。

### Triton XPU 后端

- **Triton XPU 后端修复运行时 pitch 变体**：intel-xpu-backend-for-triton 的 #9360 提交是 #9181 的后续，修复了 #9324。该提交在启动时运行一个针对有效运行时 pitch 特化的变体，以解决运行时行步长 pitch 检查的问题。 [commit ac3c075](https://github.com/intel/intel-xpu-backend-for-triton/commit/ac3c0752e630647db1520acfb1d20741252dbdd2)

  > **影响：** 使用 Triton XPU 后端的用户可能受益于更稳定的运行时 pitch 处理。

## 驱动、内核与图形栈

### Windows 驱动

- **Intel Arc B580 Linux 驱动性能提升 55%**：Phoronix 的年末测试显示，Intel Arc B580 在 Linux 上的性能在过去一年中提升了 55%，主要得益于 Mesa 26.3 中默认启用的 Jay 编译器。这反映了 Intel 在 Linux 图形驱动方面的持续改进。 [TechPowerUp](https://www.techpowerup.com/356295/intel-arc-b580-linux-driver-improvements-boosted-performance-by-55-in-2026) · [Phoronix](https://www.phoronix.com/review/intel-arc-battlemage-linux-2026)

  > **影响：** Linux 用户使用 Arc B580 可获得显著性能提升，建议更新驱动和 Mesa。

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>1 项小改动</summary>

- SYCL 规范文档仓库更新：SYCL 规范文档仓库更新 [KhronosGroup/SYCL-Docs](https://github.com/KhronosGroup/SYCL-Docs)

</details>
