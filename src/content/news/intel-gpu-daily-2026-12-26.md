---
title: "Intel GPU 技术生态日报 (2026-12-26)"
description: "SGLang XPU 默认启用完整解码图捕获；llama.cpp SYCL 新增 kv_rows 支持并修复共享掩码越界"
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

- <span class="news-badge news-badge--merged">Merged</span> **SGLang XPU 默认启用完整解码图捕获** [详情 →](#sglang-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 新增 kv_rows 支持并修复共享掩码越界** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### SGLang XPU

- **默认启用完整解码图捕获**：在 Intel XPU 上默认启用 torch.xpu.XPUGraph 完整解码图捕获，消除每步内核启动开销，同时保持 Eager 模式兼容。 [PR #56936](https://github.com/sgl-project/sglang/pull/56936)

  > **影响：** 使用 SGLang 的 Intel XPU 用户将默认获得更低延迟，无需手动配置。

- **支持 PD 增量 KV 传输**：在 XPU 上支持 PD 分离场景下的增量 KV 传输，decode 服务器报告已持有的前缀长度，prefill 仅发送缺失部分，减少冗余传输。 [PR #50829](https://github.com/sgl-project/sglang/pull/50829)

  > **影响：** 使用 PD 分离和 radix cache 的 XPU 用户可减少 KV 传输开销。

### llama.cpp SYCL

- **修复共享掩码序列索引未回绕**：SYCL 的 flash attention 掩码扫描未回绕序列索引，当多个序列共享一个掩码时，后续序列会越界读取。修复后正确回绕索引。 [PR #35355](https://github.com/ggml-org/llama.cpp/pull/35355)

  > **影响：** 使用共享掩码的 llama.cpp SYCL 用户将避免潜在越界错误。

- **SYCL 支持 kv_rows 参数**：为 GGML_OP_FLASH_ATTN_EXT 添加 kv_rows 支持，此前 SYCL 拒绝该参数导致回退到全 KV 缓存扫描，现在可正确利用 K/V 行限制。 [PR #33487](https://github.com/ggml-org/llama.cpp/pull/33487)

  > **影响：** 使用 Flash Attention 的 llama.cpp SYCL 用户将获得性能提升。

- **XMX 使能系列最终补丁**：为 SYCL 后端添加在线反量化的稠密内核支持，完成 XMX 使能系列，提升矩阵运算性能。 [PR #32750](https://github.com/ggml-org/llama.cpp/pull/32750)

  > **影响：** 使用 Intel GPU 的 llama.cpp 用户将获得 XMX 加速。

- **优化 CONCAT 短行打包**：将短行打包到单个 SYCL 工作组中，提高 CONCAT 沿维度 0 的并行效率，减少空闲线程。 [PR #35253](https://github.com/ggml-org/llama.cpp/pull/35253)

  > **影响：** 使用 CONCAT 操作的 llama.cpp SYCL 用户将获得性能提升。

### vLLM XPU

- **FlashAttention MLA 支持 320 头大小**：为 XPU FlashAttention MLA 后端添加头大小 320 的支持，此前仅支持 576，导致 EKA-1 模型回退到 TRITON_MLA。 [PR #77705](https://github.com/vllm-project/vllm/pull/77705)

  > **影响：** 使用 EKA-1 等模型的 vLLM XPU 用户将获得更好的性能。

### Tessera

- **修复 YOCO 预填充边界问题**：对 YOCO 的 EARLY 预填充添加保护，防止 DSpark/DFlash 边界损坏、前缀缓存污染和步幅回退丢失，并收紧尾部分割。 [PR #4476](https://github.com/kindlingai/tessera/pull/4476)

  > **影响：** 使用 YOCO 的 Tessera 用户将获得更稳定的预填充。

- **新增 WS128 MXFP8 预填充 GEMM**：为 CUDA 线性引擎添加 warp-specialized 2D TMA 平面 MXFP8 预填充 GEMM，采用 1 个 TMA 生产者和 8 个 MMA 消费者，无需权重重打包。 [PR #4462](https://github.com/kindlingai/tessera/pull/4462)

  > **影响：** 使用 Blackwell GPU 的 Tessera 用户将获得预填充性能提升。

- **线性时间查找 multipart 边界**：修复 find_bytes 在每次偏移处比较整个 needle 的问题，改为线性时间查找，避免大请求体时的性能瓶颈。 [PR #4419](https://github.com/kindlingai/tessera/pull/4419)

  > **影响：** 处理大 multipart 请求的 Tessera 用户将获得性能提升。

- **优化 Blackwell BF16 矩阵乘内核**：对 Blackwell BF16 矩阵乘系列内核进行优化，包括窄化、融合 SwiGLU 和多预填充内核，共 10 个提交。 [PR #4512](https://github.com/kindlingai/tessera/pull/4512)

  > **影响：** 使用 Blackwell GPU 的 Tessera 用户将获得性能提升。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 添加可选权重 TMA 暂存和瓦片交换：可选 TMA 暂存和瓦片交换 [PR #4520](https://github.com/kindlingai/tessera/pull/4520)

</details>

## 编译器与加速库

### vllm-xpu-kernels

<details class="news-minor">
<summary>1 项小改动</summary>

- 更新 Python 版本支持范围：Python 版本支持更新 [PR #800](https://github.com/vllm-project/vllm-xpu-kernels/pull/800)

</details>

### TensorFold

- **TensorFold 1.4.10 发布**：TensorFold 1.4.10 发布，包含 152 个合并 PR，来自 27 位贡献者，涵盖 Apple Silicon EXL3 解码加速、Qwen4 CUDA UTQ 服务等。 [v1.4.10](https://github.com/ashhart/TensorFold/releases/tag/v1.4.10)

  > **影响：** TensorFold 用户可升级获取新功能和修复。

### inferzero

<details class="news-minor">
<summary>1 项小改动</summary>

- inferzero 发布新版本：inferzero 新版本发布 [2026.12.25.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.25.01)

</details>

## 社区反馈

### IGCIT 问题追踪

- **Intel 显卡软件启动崩溃**：IntelGraphicsSoftware.exe 26.40.2803.3 在 .NET 10.0.14 上启动时崩溃，报告者认为是 coreclr.dll 中的访问冲突，但根因未确认。 [#1690](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1690)

  > **影响：** 使用 Arc A770 和 .NET 10.0.14 的用户可能遇到崩溃。

### 开源新项目雷达

<details class="news-minor">
<summary>3 项小改动</summary>

- Muse Glimmer 1.5 30B 基准测试项目：Muse Glimmer 基准测试项目 [lifeidle/muse-glimmer-1.5-30b-benchmarks](https://github.com/lifeidle/muse-glimmer-1.5-30b-benchmarks)
- SGLang XPU 内核库：SGLang XPU 内核库 [sgl-project/sgl-kernel-xpu](https://github.com/sgl-project/sgl-kernel-xpu)
- Shamrock 天体物理流体框架：Shamrock 流体框架 [Shamrock-code/Shamrock](https://github.com/Shamrock-code/Shamrock)

</details>
