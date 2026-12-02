---
title: "Intel GPU 技术生态日报 (2026-12-03)"
description: "llama.cpp SYCL 闪存注意力崩溃修复：补齐 V 类型校验；torch-xpu-ops 修复 LayerNorm 反向两阶段归约的性能问题；vLLM XPU 启用块状 FP8 W8A8 批不变推理"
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

- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 闪存注意力崩溃修复：补齐 V 类型校验** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 修复 LayerNorm 反向两阶段归约的性能问题** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 启用块状 FP8 W8A8 批不变推理** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### llama.cpp SYCL

- **SYCL 闪存注意力崩溃修复：补齐 V 类型校验**：llama.cpp SYCL 后端在使用 f16 K + f8_e4m3 V 时崩溃（test-backend-ops 段错误），因为只检查了 K 的类型兼容性，未检查 V。此修复与 CUDA 侧 #24403 相同，补齐 V 类型校验。 [PR #32703](https://github.com/ggml-org/llama.cpp/pull/32703)

  > **影响：** 使用混合精度 K/V 的 llama.cpp SYCL 用户将不再崩溃。

- **llama.cpp OpenVINO 更新至 2026.5**：更新 OpenVINO 至 2026.5，包含新 GPU/NPU 驱动、CI 修复、模型支持和 mtmd 支持。 [PR #33505](https://github.com/ggml-org/llama.cpp/pull/33505)

  > **影响：** OpenVINO 后端用户获得新驱动和模型支持。

### vLLM XPU

- **vLLM XPU 启用块状 FP8 W8A8 批不变推理**：在 Intel XPU 上启用块状 FP8 W8A8 模型的批不变推理，通过 VLLM_BATCH_INVARIANT=1 复用现有 Triton 实现，允许块状 Fp8Config 检查点在批不变模式下运行。 [PR #70488](https://github.com/vllm-project/vllm/pull/70488)

  > **影响：** 使用块状 FP8 模型的 vLLM XPU 用户可启用批不变推理。

### SGLang XPU

- **SGLang 支持 DiffusionGemma 在 XPU 上运行**：修复 DiffusionGemmaForBlockDiffusion 在 Intel XPU 上无法启动的问题，原因是 UnquantizedFusedMoEMethod.forward_xpu 只接受 silu 激活，以及另一个检查阻止启动。 [PR #49782](https://github.com/sgl-project/sglang/pull/49782)

  > **影响：** SGLang XPU 用户可服务 DiffusionGemma 模型。

- **SGLang XPU 添加 FP8 MoE 支持**：为 XPU 启用 FP8 MoE 调度，支持 Xe2 FP8 W8A16 分组 GEMM 实现的量化路径，通过 sgl_kernel.fuse 路由。 [PR #43994](https://github.com/sgl-project/sglang/pull/43994)

  > **影响：** XPU 上 FP8 量化的 MoE 模型可获得支持。

- **SGLang XPU 图添加上下文感知支持**：XPUAttentionBackend 在图形捕获时使用完整 max_context_len（如 32K-128K）烘焙静态图，导致解码图使用过大的 max_seqlen_k。添加上下文感知支持，根据实际上下文长度限制图。 [PR #47891](https://github.com/sgl-project/sglang/pull/47891)

  > **影响：** XPU 图捕获更高效，减少内存和计算浪费。

### Strata

- **Strata 引擎实现零 P2P 双 GPU 解码窗口**：在无 CUDA P2P 的非对称双 GPU 设置上，通过统一零 P2P 直接硬件信号和自主双 GPU 解码窗口，消除每层主机同步开销。 [PR #7310](https://github.com/Niko1221/Strata/pull/7310)

  > **影响：** 非对称双 GPU 用户获得更低延迟的解码。

## 编译器与加速库

### Triton XPU 后端

- **Triton XPU 布局转换移除：仅复用已接受的转换**：修复 #8929：RemoveLayoutConversions 在回溯值时可能复用未经过 slice walk 接受的转换，导致错误。现在只复用 slice walk 已接受的现有转换。 [commit 93bd491](https://github.com/intel/intel-xpu-backend-for-triton/commit/93bd491869c93270fc2b41c052673cb81e789e60)

  > **影响：** 修复布局转换移除的错误，影响 Triton XPU 编译正确性。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- Triton XPU 更新 PyTorch 固定版本并移除补丁：更新 PyTorch 固定版本，修复 CI 失败 [commit 69add05](https://github.com/intel/intel-xpu-backend-for-triton/commit/69add0509ee4ba77bd66c33c4845bafaf81ea93c)
- Triton XPU 测试增强：检查 bias 消息计数：增强测试，确保 bias 行被正确生成 [commit 68728b9](https://github.com/intel/intel-xpu-backend-for-triton/commit/68728b97321a3b245b4d73d844b9e41941fb7037)
- Triton XPU 测试改用设备属性而非架构名：测试改用设备属性，提高准确性 [commit 88fb8ce](https://github.com/intel/intel-xpu-backend-for-triton/commit/88fb8cead84966d22a093a4e7390379bf5a20727)
- SGLang 启用 Qwen3.5 混合层内核测试：启用 Qwen3.5 混合层内核测试 [commit 5c229cc](https://github.com/intel/intel-xpu-backend-for-triton/commit/5c229cc800423eec3945344e321c4af51092a309)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- Xe-Forge 命名修正：循环状态不是 KV 缓存：修正命名，区分循环状态与 KV 缓存 [commit 0993f2a](https://github.com/IntelLabs/X-Forge/commit/0993f2a46238fb7da2f5689474e53dc4cb46d1be)

</details>

### torch-xpu-ops

- **LayerNorm 反向两阶段归约替换为 finalize 内核**：将 layer_norm_backward 两阶段归约中的 host-heavy sum(0) 替换为单个 SYCL finalize_kernel，消除 ATen 归约栈开销、额外内核启动和冗余内存分配。 [PR #6472](https://github.com/intel/torch-xpu-ops/pull/6472)

  > **影响：** LayerNorm 反向在 XPU 上性能提升，减少内核启动和内存分配。

- **修复 split_with_sizes_copy.out 非规范布局错误**：split_with_sizes_copy.out 在 XPU 上对非连续密集布局给出错误值，因为快速路径按每个 split 复制一个平坦字节范围，未考虑布局。修复快速路径以处理非规范布局。 [PR #6344](https://github.com/intel/torch-xpu-ops/pull/6344)

  > **影响：** 使用非连续布局的 split_with_sizes_copy 用户将获得正确结果。

- **XCCL 飞行记录器条目在工作完成后才退役**：当 TORCH_FR_BUFFER_SIZE > 0 时，XCCL 在入队时退役飞行记录器条目，导致已完成的工作仍显示为 scheduled，pg_status 在 GPU 完成前报告完成。修复为在工作完成后退役条目。 [PR #6238](https://github.com/intel/torch-xpu-ops/pull/6238)

  > **影响：** XCCL 状态报告更准确，避免提前报告完成。

- **foreach 归约使用 SIMD32 子组宽度修复精度**：在 Intel Arc A770 上，_foreach_norm 可能高估 L2 范数，导致 clip_grad_norm_ 过度裁剪梯度。原因是第一阶段归约使用编译时 SIMD 宽度，与运行时子组宽度不匹配。修复为使用 SIMD32 子组宽度。 [PR #6205](https://github.com/intel/torch-xpu-ops/pull/6205)

  > **影响：** 在 Arc A770 上使用 foreach 归约的梯度裁剪更准确。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 机器人流程调整：停止撤回早期审查请求：调整机器人审查流程 [PR #6476](https://github.com/intel/torch-xpu-ops/pull/6476)

</details>

### vllm-xpu-kernels

- **XE3P 启用全 FP8 chunk_prefill 内核**：在 XE3P 上启用 head_size 128 和 256 的全 FP8 chunk_prefill 内核，使用原生 fp8 DPAS GEMM，解决之前遇到的 RuntimeError。 [PR #737](https://github.com/vllm-project/vllm-xpu-kernels/pull/737)

  > **影响：** XE3P 上使用 FP8 注意力的用户将获得完整支持。

- **XE3P 修复 DecodeFwdEpilogue 折叠和 SLM 填充**：修复 test_decode_sink_sliding_window_no_nan 在 XE3P 上 12/12 失败的问题，原因是 +inf * 0 = NaN。将 per-head attention sink 折叠移到正确位置，并修复 SLM 行填充，与 XE2 修复对齐。 [PR #736](https://github.com/vllm-project/vllm-xpu-kernels/pull/736)

  > **影响：** XE3P 上滑动窗口解码测试通过，避免 NaN。

- **SYCL 内核移植：topk_per_row 和 Qwen4-exp**：将 topk_per_row 和 Qwen4-exp 内核移植到 SYCL，包括单遍 prefill 归约、直方图复制、热 bin 寄存器计数、分裂基数选择等技术。 [PR #716](https://github.com/vllm-project/vllm-xpu-kernels/pull/716)

  > **影响：** 扩展 SYCL 内核覆盖范围，支持更多模型。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- vllm-xpu-kernels 更新 sycl-tla 依赖：更新 sycl-tla 依赖 [PR #741](https://github.com/vllm-project/vllm-xpu-kernels/pull/741)

</details>
