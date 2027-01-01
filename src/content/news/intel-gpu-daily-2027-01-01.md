---
title: "Intel GPU 技术生态日报 (2027-01-01)"
description: "llama.cpp SYCL 稀疏注意力内核优化，decode 提速 13 倍；inferzero 修复 Arc A770/A750 MoE 模型崩溃问题"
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

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 稀疏注意力内核优化，decode 提速 13 倍** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--released">Released</span> **inferzero 修复 Arc A770/A750 MoE 模型崩溃问题** [详情 →](#inferzero)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL DPAS FA 内核提前终止填充计算**：llama.cpp SYCL 的 DPAS Flash Attention 内核在 Qwen4 稀疏注意力 prefill 中，每个分组共享 K/V 行列表，现在会在列表最后一个有效条目处停止，跳过尾部填充的冗余计算。 [PR #36074](https://github.com/ggml-org/llama.cpp/pull/36074)

  > **影响：** 使用 Qwen4 稀疏注意力的 SYCL 用户可减少 prefill 延迟。

- **SYCL top_k_rows 解码提速 13 倍**：llama.cpp SYCL 的 top_k_rows 操作现在在每个子组中独立排名，使 decode 速度提升约 13 倍。在 Arc Pro B60 上，Qwen4-35B-A3B decode 在深度 4096 时快 8.0%，深度 32768 时快 5.9%。 [PR #35256](https://github.com/ggml-org/llama.cpp/pull/35256)

  > **影响：** 使用 Qwen4 稀疏注意力的 SYCL 用户可显著提升 decode 性能。

## 编译器与加速库

### inferzero

- **修复 Arc A770/A750 上 MoE 模型崩溃**：inferzero 2026.12.31.02 修复了在 Arc A770/A750 上运行 MoE 模型时，当专家不全部驻留显存时可能中途崩溃的问题。该版本要求用户从 .01 更新。 [2026.12.31.02](https://github.com/rizagp/inferzero/releases/tag/2026.12.31.02) · [2026.12.31.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.31.01)

  > **影响：** 使用 Arc A770/A750 运行 MoE 模型的 inferzero 用户应升级到 .02 版本。

### TensorFold

- **TensorFold 1.5.2 增强 XPU 支持**：TensorFold 1.5.2 为 Intel XPU 添加了位精确的 Level Zero 命令列表重放（BF16 KV）、2048 行 prompt 分块和 Level Zero 解码图，以及 Vulkan 共享缓冲区优化。该项目定位为 AI 推理框架，底层使用 Level Zero/Vulkan。 [v1.5.2](https://github.com/ashhart/TensorFold/releases/tag/v1.5.2)

  > **影响：** 使用 TensorFold 的 XPU 用户可获得更稳定的 BF16 KV 和更高效的解码。

### Triton XPU 后端

- **Triton XPU 后端运行时 pitch 特化**：intel-xpu-backend-for-triton 合入 #9360，在启动时根据运行时 pitch 选择特化变体，修复 #9324。这是对 #9181 的后续，避免内核运行时检查的开销。 [commit ac3c075](https://github.com/intel/intel-xpu-backend-for-triton/commit/ac3c0752e630647db1520acfb1d20741252dbdd2)

  > **影响：** 使用 Triton XPU 后端的用户可获得更好的性能。

## 驱动、内核与图形栈

### Windows 驱动

- **Arc B580 Linux 驱动性能年提升 55%**：Phoronix 年终测试显示，Intel Arc B580 Battlemage 在 Linux 上的性能在过去一年提升了 55%，主要得益于 Mesa 26.3 中 Jay 编译器默认启用等驱动改进。 [TechPowerUp](https://www.techpowerup.com/356295/intel-arc-b580-linux-driver-improvements-boosted-performance-by-55-in-2026) · [Phoronix](https://www.phoronix.com/review/intel-arc-battlemage-linux-2026)

  > **影响：** Arc B580 Linux 用户可期待更好的游戏和计算性能。
