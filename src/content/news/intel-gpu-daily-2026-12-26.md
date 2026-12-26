---
title: "Intel GPU 技术生态日报 (2026-12-26)"
description: "Tessera 修复 YOCO 预填充缓存边界问题；vLLM XPU 启用 FlashAttention MLA 头大小 320"
pubDate: "2026-12-26T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Tessera 修复 YOCO 预填充缓存边界问题** [详情 →](#tessera)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 启用 FlashAttention MLA 头大小 320** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### Tessera

- **修复 YOCO 预填充缓存边界问题**：该改动针对 YOCO 的 EARLY 预填充阶段，防止 DSpark/DFlash 在 tap 边界处破坏数据，并避免取消或部分预填充导致前缀缓存污染，以及后采用步幅回退时丢失下限。同时收紧 yoco_tail_s 的拆分逻辑。 [PR #4476](https://github.com/kindlingai/tessera/pull/4476)

  > **影响：** 使用 YOCO 预填充的 Tessera 用户将获得更稳定的缓存一致性和正确性。

- **优化 CUDA 线性 MXFP8 预填充 GEMM**：在 cuda-linear 引擎中实现了 warp-specialized 2D TMA 平面 MXFP8 预填充 GEMM，采用 128x128x128 块大小和 WS128 配置，包含 1 个 TMA 生产者 warp 和 8 个 MMA 消费者 warp，且无需对 mxfp8p 权重进行重新打包。 [PR #4462](https://github.com/kindlingai/tessera/pull/4462)

  > **影响：** 使用 CUDA 线性引擎和 MXFP8 预填充的用户可获得性能提升。

- **Tessera 优化 Blackwell BF16 矩阵乘法**：针对 Blackwell (sm_120a/sm_121a) CUDA BF16 matmul 系列进行了优化，涉及 cuda_bf16_multi*、cuda_bf16_swiglu、fast_mm_bf16 和 cuda_mm_bf16_narrow 等内核，共 10 个提交，17 个文件，+2081/-950 行。 [PR #4512](https://github.com/kindlingai/tessera/pull/4512)

  > **影响：** 使用 Blackwell GPU 的 Tessera 用户可获得 BF16 矩阵乘法性能提升。

- **Tessera 融合 CUDA 解码内核**：在 CUDA 解码中消除了通用的 map、mean 和窄 BF16 注入启动，同时通过融合 cuda_q8_narrow 和 cuda_hc_down_inject_q8 等内核，缩小了 M > 16 时 cuda_gdn_ab 的解码/验证差距。 [PR #4501](https://github.com/kindlingai/tessera/pull/4501)

  > **影响：** 使用 CUDA 解码的 Tessera 用户可获得性能提升。

- **Tessera 修复多模型加载让步问题**：当使用 --also 且模型无法同时容纳时，繁忙模型可能在驻留时间达到 --swap-quantum 倍加载时间后让步权重。Table::loaded 存储加载时间，下一次 settle 在同一时刻运行。该修复为每个加载的模型在让步前提供一个 admitting step。 [PR #4400](https://github.com/kindlingai/tessera/pull/4400)

  > **影响：** 使用多模型加载的 Tessera 用户将获得更稳定的行为。

### vLLM XPU

- **vLLM XPU 启用 FlashAttention MLA 头大小 320**：该 PR 将头大小 320 添加到 XPUFlashAttnMLABackend 的支持列表中，此前仅支持 576，导致 EKA-1 模型在 Intel 上回退到 TRITON_MLA。 [PR #77705](https://github.com/vllm-project/vllm/pull/77705)

  > **影响：** 使用 EKA-1 等模型的 vLLM XPU 用户将获得 FlashAttention 加速。

### llama.cpp SYCL

- **llama.cpp SYCL 优化 CONCAT 内核**：将短行打包到单个 SYCL work-group 中，用于沿维度 0 的连续 CONCAT 操作。旧组中 256 个 work-items 只有 4 个复制数据，新启动每组覆盖 64 行，减少了浪费。 [PR #35253](https://github.com/ggml-org/llama.cpp/pull/35253)

  > **影响：** 使用 SYCL 后端进行 CONCAT 操作的 llama.cpp 用户可获得性能提升。

## 编译器与加速库

### inferzero

- **inferzero 发布多模式推理启动器**：inferzero 发布新版本，为 Qwen4 和 Qwen3.8 Flash Next 提供 Fast、Balanced、Precise 三种模式，用户可通过命令行或 Web UI 选择模式，并可按名称选择 GPU。 [2026.12.25.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.25.01)

  > **影响：** 使用 inferzero 的用户可针对不同模型选择性能或精度模式。

### vllm-xpu-kernels

<details class="news-minor">
<summary>1 项小改动</summary>

- vllm-xpu-kernels 更新 Python 版本支持：vllm-xpu-kernels 更新 Python 版本支持 [PR #800](https://github.com/vllm-project/vllm-xpu-kernels/pull/800)

</details>

## 社区反馈

### 开源新项目雷达

- **百度发布 vLLM-Kunlun 硬件插件**：vLLM-Kunlun 是社区维护的硬件插件，旨在让 vLLM 无缝运行在昆仑 XPU 上。项目使用 Python 编写，当前 Star 数约 497。 [baidu/vLLM-Kunlun](https://github.com/baidu/vLLM-Kunlun)

  > **影响：** 昆仑 XPU 用户可尝试使用该插件在 vLLM 上运行模型。

- **dpctl 提供 Python SYCL 绑定**：dpctl 是 Intel 提供的 Python SYCL 绑定和基于 SYCL 的 Python Array API 库，支持 Intel XPU 等设备。当前 Star 数约 133。 [IntelPython/dpctl](https://github.com/IntelPython/dpctl)

  > **影响：** Python 开发者可通过 dpctl 在 Intel GPU 上进行 SYCL 编程。

- **herbert-vk-q4 实现 Vulkan LLM 推理**：herbert-vk-q4 是一个用 Rust 编写的 Vulkan LLM 推理服务器，在运行时生成 SPIR-V 内核，并在加载时打包 4-bit 权重，支持 Gemma 4 26B-A4B QAT 模型，运行在 Intel Arc 上。当前 Star 数约 15。 [xigh/herbert-vk-q4](https://github.com/xigh/herbert-vk-q4)

  > **影响：** 对 Vulkan 推理感兴趣的开发者可参考该项目。

### IGCIT 问题追踪

- **Intel 显卡驱动启动崩溃问题**：IntelGraphicsSoftware.exe 26.40.2803.3 在 .NET 10.0.14 环境下启动时崩溃，错误代码 0xC0000005 位于 coreclr.dll，影响 Arc A770 用户。该问题可能是 #1634 的重复。 [#1690](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1690)

  > **影响：** 使用 Arc A770 和 .NET 10.0.14 的用户可能遇到驱动启动崩溃。
