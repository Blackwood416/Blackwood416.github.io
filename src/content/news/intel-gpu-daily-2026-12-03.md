---
title: "Intel GPU 技术生态日报 (2026-12-03)"
description: "llama.cpp SYCL 修复 Flash Attention 对 V 类型校验缺失导致的崩溃；torch-xpu-ops 用 finalize kernel 替代 LayerNorm 反向两阶段归约；vLLM XPU 启用块状 F…"
pubDate: "2026-12-03T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 修复 Flash Attention 对 V 类型校验缺失导致的崩溃** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 用 finalize kernel 替代 LayerNorm 反向两阶段归约** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 启用块状 FP8 W8A8 批不变推理** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL Flash Attention 增加 V 类型校验**：SYCL 后端在 K 为 f16、V 为 f8_e4m3 时崩溃，因为只校验了 K 的类型而未校验 V。该问题与 CUDA 侧已修复的 #24403 相同，现补齐校验。 [PR #32703](https://github.com/ggml-org/llama.cpp/pull/32703)

  > **影响：** 使用混合精度 K/V 的 llama.cpp SYCL 用户不再遇到段错误。

- **llama.cpp OpenVINO 更新至 2026.5**：更新 OpenVINO 至 2026.5，包含 CI 修复、新 GPU/NPU 驱动、模型支持和 mtmd 支持。 [PR #33505](https://github.com/ggml-org/llama.cpp/pull/33505)

  > **影响：** llama.cpp OpenVINO 后端获得新驱动和模型支持。

### vLLM XPU

- **vLLM XPU 启用块状 FP8 批不变**：在 VLLM_BATCH_INVARIANT=1 下，为 Intel XPU 启用块状 FP8 W8A8 模型的批不变推理，复用现有 Triton 实现。 [PR #70488](https://github.com/vllm-project/vllm/pull/70488)

  > **影响：** XPU 上支持块状 FP8 检查点的批不变推理。

### SGLang XPU

- **SGLang 支持 DiffusionGemma 在 XPU 上服务**：修复 DiffusionGemma 在 XPU 上无法启动的问题，包括 UnquantizedFusedMoEMethod.forward_xpu 只接受 silu 激活等检查。 [PR #49782](https://github.com/sgl-project/sglang/pull/49782)

  > **影响：** XPU 上可服务 DiffusionGemma 模型。

- **SGLang XPU 添加 FP8 MoE 支持**：为 XPU 启用 FP8 MoE 分发，支持 Xe2 FP8 W8A16 分组 GEMM 的量化路径。 [PR #43994](https://github.com/sgl-project/sglang/pull/43994)

  > **影响：** XPU 上支持 FP8 MoE 模型。

- **SGLang XPU 图增加上下文感知支持**：XPUAttentionBackend 在捕获时使用完整 max_context_len 导致静态图过大，现增加上下文长度边界感知，避免过度烘焙。 [PR #47891](https://github.com/sgl-project/sglang/pull/47891)

  > **影响：** 减少 XPU 图内存占用，提升解码性能。

### Strata

- **Strata 实现无 P2P 双 GPU 直接硬件信号**：在无 CUDA P2P 的异构双 GPU 上，通过统一零 P2P 直接硬件信号和自主双 GPU 解码窗口，消除每层主机同步开销。 [PR #7310](https://github.com/Niko1221/Strata/pull/7310)

  > **影响：** 提升无 P2P 双 GPU 场景的解码性能。

## 编译器与加速库

### Triton XPU 后端

- **Triton XPU 布局转换复用仅限已接受的转换**：修复 #8929：RemoveLayoutConversions 在回溯时可能复用未经过 slice walk 接受的转换，导致错误。现在只复用已接受的转换。 [commit 93bd491](https://github.com/intel/intel-xpu-backend-for-triton/commit/93bd491869c93270fc2b41c052673cb81e789e60)

  > **影响：** 修复布局转换可能产生的错误代码生成。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- Triton XPU 更新 PyTorch pin 并移除补丁：更新 PyTorch pin，修复 CI 失败。 [commit 69add05](https://github.com/intel/intel-xpu-backend-for-triton/commit/69add0509ee4ba77bd66c33c4845bafaf81ea93c)
- Triton XPU 测试增加 bias 消息计数检查：测试增加 bias 计数断言。 [commit 68728b9](https://github.com/intel/intel-xpu-backend-for-triton/commit/68728b97321a3b245b4d73d844b9e41941fb7037)
- Triton XPU 测试改用设备属性而非架构名：测试改用设备属性判断。 [commit 88fb8ce](https://github.com/intel/intel-xpu-backend-for-triton/commit/88fb8cead84966d22a093a4e7390379bf5a20727)
- SGLang 启用 Qwen3.5 混合层内核测试：启用 Qwen3.5 混合层测试。 [commit 5c229cc](https://github.com/intel/intel-xpu-backend-for-triton/commit/5c229cc800423eec3945344e321c4af51092a309)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- Xe-Forge 重命名 SSM 状态避免与 KV cache 混淆：命名调整，澄清概念。 [commit 0993f2a](https://github.com/IntelLabs/X-Forge/commit/0993f2a46238fb7da2f5689474e53dc4cb46d1be)

</details>

### torch-xpu-ops

- **LayerNorm 反向用 finalize kernel 替代 sum**：用单个 SYCL finalize_kernel 替代 host 端 sum(0) 的两阶段归约，消除 ATen 归约栈开销、额外内核启动和冗余内存分配。 [PR #6472](https://github.com/intel/torch-xpu-ops/pull/6472)

  > **影响：** LayerNorm 反向在 XPU 上性能提升，减少内核启动次数。

- **修复 split_with_sizes_copy 非连续布局错误**：split_with_sizes_copy.out 在非连续 dense 布局上给出错误值，因为快速路径按每个 split 复制一个平坦字节范围，未考虑布局。修复快速路径以处理非规范布局。 [PR #6344](https://github.com/intel/torch-xpu-ops/pull/6344)

  > **影响：** 修复 XPU 上 split_with_sizes_copy 对非连续张量的正确性。

- **XCCL 飞行记录在任务完成后才退役**：XCCL 在 enqueue 时退役飞行记录条目，导致已完成工作仍显示 scheduled，pg_status 提前报告完成。现在改为在工作完成后退役。 [PR #6238](https://github.com/intel/torch-xpu-ops/pull/6238)

  > **影响：** 修复 XCCL 状态报告不准确的问题。

- **foreach 归约使用 SIMD32 子组宽度**：在 Intel Arc A770 上 _foreach_norm 可能高估 L2 范数，导致 clip_grad_norm_ 过度裁剪。原因是第一阶段归约使用编译期 SIMD 宽度，现改为 SIMD32。 [PR #6205](https://github.com/intel/torch-xpu-ops/pull/6205)

  > **影响：** 修复 Arc A770 上梯度裁剪精度问题。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 机器人停止撤回早期审查请求：机器人审查流程调整。 [PR #6476](https://github.com/intel/torch-xpu-ops/pull/6476)

</details>

### vllm-xpu-kernels

- **XE3P 启用全 FP8 chunk_prefill 内核**：为 XE3P 的 chunk_prefill 启用全 FP8 注意力（Q/K/V 均为 fp8，原生 fp8 DPAS），解决之前 fp8 query 的 RuntimeError。 [PR #737](https://github.com/vllm-project/vllm-xpu-kernels/pull/737)

  > **影响：** XE3P 上支持全 FP8 注意力，提升性能。

- **XE3P 修复 Decode 后处理 sink 折叠和 SLM 填充**：修复 test_decode_sink_sliding_window_no_nan 在 XE3P 上 12/12 失败，产生 512 NaN（+inf * 0）。将 per-head attention sink 折叠移到正确位置，并修复 SLM 行填充。 [PR #736](https://github.com/vllm-project/vllm-xpu-kernels/pull/736)

  > **影响：** 修复 XE3P 上 decode 后处理的 NaN 问题。

- **SYCL 移植 topk_per_row 和 Qwen4-exp 内核**：将 topk_per_row 和 Qwen4-exp 内核移植到 SYCL，包含单遍 prefill reduce、直方图复制、热 bin 寄存器计数、分裂基数选择等技术。 [PR #716](https://github.com/vllm-project/vllm-xpu-kernels/pull/716)

  > **影响：** 扩展 vllm-xpu-kernels 的 SYCL 内核覆盖。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- vllm-xpu-kernels 更新 sycl-tla：更新 sycl-tla 依赖。 [PR #741](https://github.com/vllm-project/vllm-xpu-kernels/pull/741)

</details>
