---
title: "Intel GPU 技术生态日报 (2026-12-27)"
description: "llama.cpp SYCL 新增 DPAS 解码与位逻辑量化，性能提升；SGLang 在 Intel XPU 上支持 Paged Experts"
pubDate: "2026-12-27T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 新增 DPAS 解码与位逻辑量化，性能提升** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--merged">Merged</span> **SGLang 在 Intel XPU 上支持 Paged Experts** [详情 →](#sglang-xpu)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL 用 DPAS 加速 F16 KV 解码**：在 Xe2 GPU 上，针对 head size 128 的 F16 KV cache 单 token 解码，新增 DPAS 内核，将键值加载在最多 16 个 query head 间共享，减少重复内存访问。 [PR #35447](https://github.com/ggml-org/llama.cpp/pull/35447)

  > **影响：** 使用 Xe2 且 F16 KV cache 的 llama.cpp 用户解码性能提升。

- **SYCL 用位逻辑替代查表解码 IQ4 量化**：将 SYCL 后端中 IQ4_NL/IQ4_XS 的 16 项查表替换为无分支位逻辑，一次解码 uint32_t 的 8 个 nibble，消除表查找带来的内存访问瓶颈。 [PR #35201](https://github.com/ggml-org/llama.cpp/pull/35201)

  > **影响：** 使用 IQ4 量化模型的 llama.cpp SYCL 用户解码速度提升。

- **SYCL 在 Panther Lake 和 Wildcat Lake 启用 XMX ESIMD**：将 intel_gpu_ptl_h、intel_gpu_ptl_u 和 intel_gpu_wcl 加入 ggml_sycl_xmx_supports_arch()，使这些新架构支持 XMX ESIMD 内核。 [PR #35073](https://github.com/ggml-org/llama.cpp/pull/35073)

  > **影响：** Panther Lake 和 Wildcat Lake 的 llama.cpp 用户可获得 XMX 加速。

- **SYCL 同设备张量拷贝改用 memcpy**：修复某些情况下（如图像解码器触发）从同一设备缓冲区到另一缓冲区的拷贝路径，改用普通 memcpy 避免不必要的设备间拷贝。 [PR #35865](https://github.com/ggml-org/llama.cpp/pull/35865)

  > **影响：** 修复潜在的性能问题或错误，影响使用图像解码的 llama.cpp SYCL 用户。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- SYCL 移除缓冲区重置钩子：清理无用重置钩子 [PR #35122](https://github.com/ggml-org/llama.cpp/pull/35122)

</details>

### SGLang XPU

- **SGLang 在 Intel XPU 上支持 Paged Experts**：实现 Paged Experts 的 Intel XPU 移植，使 MoE 模型在专家超出显存时可通过分页方式在 XPU 上运行。 [PR #55740](https://github.com/sgl-project/sglang/pull/55740)

  > **影响：** Intel XPU 用户可使用 --enable-paged-experts 运行大型 MoE 模型。

### vLLM XPU

<details class="news-minor">
<summary>1 项小改动</summary>

- vLLM 跳过 Intel CI 中 MRV2 mamba 前缀缓存测试：跳过失败的 mamba 测试 [PR #77844](https://github.com/vllm-project/vllm/pull/77844)

</details>

## 编译器与加速库

### arcint

<details class="news-minor">
<summary>1 项小改动</summary>

- arcint 发布 2.0.0 和 2.0.1：arcint 发布新版本 [v2.0.1](https://github.com/marfrit/arcint/releases/tag/v2.0.1) · [v2.0.0](https://github.com/marfrit/arcint/releases/tag/v2.0.0)

</details>

## 社区反馈

### IGCIT 问题追踪

- **Control 游戏反射回退导致性能下降或崩溃**：社区报告 Control 游戏中 RT 反射回退到 SSR 时性能下降，启用时可能崩溃，但未提供根因。 [#1693](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1693)

  > **影响：** Intel GPU 用户玩 Control 时可能遇到性能或稳定性问题。

### 开源新项目雷达

<details class="news-minor">
<summary>1 项小改动</summary>

- SPHinXsys 多物理仿真库支持 SYCL：SYCL 多物理仿真库 [Xiangyu-Hu/SPHinXsys](https://github.com/Xiangyu-Hu/SPHinXsys)

</details>
