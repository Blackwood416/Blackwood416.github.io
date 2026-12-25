---
title: "Intel GPU 技术生态日报 (2026-12-25)"
description: "Strata 修复 CPU MoE 混合解码性能回退，提升 9.3%；llama.cpp SYCL 为 Xe2 增加 F16-KV 和重排 Q8_0 解码路径；vLLM XPU 新增 spec decode 端到端测试"
pubDate: "2026-12-25T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Strata 修复 CPU MoE 混合解码性能回退，提升 9.3%** [详情 →](#strata)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 为 Xe2 增加 F16-KV 和重排 Q8_0 解码路径** [详情 →](#llamacpp-sycl)
- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 新增 spec decode 端到端测试** [详情 →](#vllm-xpu)

## 主流框架与上游集成

### Strata

- **修复 CPU MoE 混合解码性能回退**：Strata 引擎中，之前将 CPU offload 链路阈值从 20 GB/s 降至 10 GB/s 以修复 PCIe 链路阻塞，但导致在 10-20 GB/s 的 DMA 带宽下禁用了混合 CPU-miss 路径，造成性能回退。本次调整恢复了该路径，解码性能提升 9.3%。 [PR #11104](https://github.com/Niko1221/Strata/pull/11104)

  > **影响：** 使用 Strata 引擎且依赖 CPU MoE 混合解码的用户将获得性能提升。

- **加速 Qwen4 GGUF 提示投影**：Strata 引擎在 SYCL BMG 上加速了 Qwen4 GGUF 提示投影，通过共享激活和 XMX 使用，在 B70 上 4K/32K prefill 分别提升 16.2% 和 14.0%。 [PR #11097](https://github.com/Niko1221/Strata/pull/11097)

  > **影响：** 使用 Strata 引擎和 Qwen4 模型的用户将获得 prefill 性能提升。

- **融合 INT8 gate/up 与 SwiGLU 并读取打包专家权重**：Strata 引擎在 Qwen4 GGUF prefill 中融合了 INT8 gate/up 与 SwiGLU，并读取打包的 Q2_K/Q3_K 专家权重，在 B70 上 prefill 提升 21.8%（4K）和 16.7%（32K）。 [PR #11098](https://github.com/Niko1221/Strata/pull/11098)

  > **影响：** 使用 Strata 引擎和 Qwen4 模型的用户将获得 prefill 性能提升。

- **修复 Alchemist 上长提示损坏问题**：Strata 引擎修复了在 Alchemist（A770）上启用 --prefill-borrow 时长提示损坏的问题。该问题导致长提示生成错误，本次修复针对 Gemm::native 操作数阶段。 [PR #11099](https://github.com/Niko1221/Strata/pull/11099)

  > **影响：** 使用 Strata 引擎和 Alchemist 显卡并启用 --prefill-borrow 的用户将获得修复。

- **恢复预填充后借用的专家槽位**：Strata 引擎修复了 SYCL BMG 预填充后借用专家槽位未正确恢复的问题，导致解码时专家 ID 为零。本次修复确保槽位正确注册。 [PR #11119](https://github.com/Niko1221/Strata/pull/11119)

  > **影响：** 使用 Strata 引擎和 SYCL BMG 的用户将获得正确性修复。

### llama.cpp SYCL

- **为 Xe2 增加 F16-KV 和重排 Q8_0 解码路径**：llama.cpp 的 SYCL 后端为 Xe2 架构的 fattn-dpas 增加了 F16-KV 缓存支持和重排的 Q8_0 解码路径。此前 F16 KV 缓存会回退到较慢的 flash_attn_ext_vec，导致内存带宽利用率低。新路径旨在提升解码性能。 [PR #32486](https://github.com/ggml-org/llama.cpp/pull/32486)

  > **影响：** 使用 Xe2 架构（如 Battlemage）且使用 F16 或 Q8_0 KV 缓存的 llama.cpp 用户将受益。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- OpenVINO 后端 CI 修复及模型更新：OpenVINO 后端 CI 修复及模型更新 [PR #35655](https://github.com/ggml-org/llama.cpp/pull/35655)

</details>

### vLLM XPU

- **探测对称内存并回退融合 all-gather**：vLLM 在 XPU 上修复了 TP>1 时在容器内因 pidfd_getfd 被阻塞而崩溃的问题。现在会探测对称内存，并在不支持时回退到非融合 all-gather。 [PR #75528](https://github.com/vllm-project/vllm/pull/75528)

  > **影响：** 在受限容器中运行 vLLM XPU 且 TP>1 的用户将避免崩溃。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 新增 XPU spec decode 端到端测试：新增 XPU spec decode 端到端测试 [PR #69788](https://github.com/vllm-project/vllm/pull/69788)

</details>

### Tessera

- **允许同形状视图原地操作以减少显存占用**：Tessera 的视图模块通过引入 AllowInplace 新类型，在相同形状下允许原地操作，从而将 guided logit 的临时显存占用减半。该改动仅涉及规划器，不改变内核代码。 [PR #4375](https://github.com/kindlingai/tessera/pull/4375)

  > **影响：** 使用 Tessera 且依赖 guided logit 的用户将减少显存占用。

- **将 per-128 a8 预处理折叠进后归一化注入**：Tessera 将 per-128 的 a8 激活量化预处理（cuda_int8_g_prep_a8）折叠进 cuda_hc_post_norm_inject 中，减少了内核启动和中间数据传递，可能提升性能。 [PR #4374](https://github.com/kindlingai/tessera/pull/4374)

  > **影响：** 使用 Tessera 的 CUDA int8 路径的用户可能获得性能提升。

- **从 transformers 5 的 rope_parameters 读取 RoPE 缩放**：Tessera 修复了模型配置读取：transformers 5 将 RoPE 缩放写入 rope_parameters，不再使用顶层 rope_scaling。本次修复确保从新位置读取，避免缩放缺失。 [PR #4387](https://github.com/kindlingai/tessera/pull/4387)

  > **影响：** 使用 transformers 5 和 Tessera 的用户将获得正确性修复。

- **保持采样器输出阶段在重规划期间存活**：Tessera 修复了重规划期间采样器输出阶段被错误释放的问题。空闲槽位在重规划需要空间时被释放，但采样器输出阶段应保持存活，本次修复确保其不被释放。 [PR #4399](https://github.com/kindlingai/tessera/pull/4399)

  > **影响：** 使用 Tessera 且依赖采样器输出的用户将获得正确性修复。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 新增可选的 FP8 prefill 内核：新增可选的 FP8 prefill 内核 [PR #4360](https://github.com/kindlingai/tessera/pull/4360)

</details>

## 编译器与加速库

### inferzero

- **inferzero 发布新版本，提升 Qwen4 提示处理速度**：inferzero 发布 2026.12.24.01 版本，Qwen4 提示读取速度提升至 1.9 倍，支持设备间聊天同步，并修复多项问题。在 B580、B60 和 A770 上验证。 [2026.12.24.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.24.01)

  > **影响：** 使用 inferzero 的 Qwen4 用户将获得性能提升和修复。

### Triton XPU 后端

- **分解 fp16 dot_scaled 时在 f32 中乘以 E8M0 缩放**：intel-xpu-backend-for-triton 修复了在无 block-scaled DPAS 的 GPU 上分解 fp16 tt.dot_scaled 时，未正确乘以 E8M0 缩放的问题。现在在 f32 中乘以缩放，确保正确性。 [commit e5c491b](https://github.com/intel/intel-xpu-backend-for-triton/commit/e5c491bf1766379c4e94e2fc5045ab43ad83ab72)

  > **影响：** 使用该后端且依赖 fp16 dot_scaled 的用户将获得正确性修复。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 修复 clang 构建中 ExtFOp 创建缺少 fastmath 参数：修复 clang 构建中 ExtFOp 创建问题 [commit 7eaf99f](https://github.com/intel/intel-xpu-backend-for-triton/commit/7eaf99fcf24d6d17a083b8897f6d3ed0f27cdc63)

</details>

### vllm-xpu-kernels

<details class="news-minor">
<summary>1 项小改动</summary>

- 修复 VLLM_CUTLASS_FLAGS 覆盖 SYCL_INTEL_TARGET 问题：修复构建标志覆盖问题 [PR #795](https://github.com/vllm-project/vllm-xpu-kernels/pull/795)

</details>

### IntelLabs/X-Forge

<details class="news-minor">
<summary>1 项小改动</summary>

- X-Forge 新增多种模式移植：X-Forge 新增多种模式移植 [commit c1f4f73](https://github.com/IntelLabs/X-Forge/commit/c1f4f73dca798a77174a3a9b9924bbe1bd9fb389)

</details>

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>3 项小改动</summary>

- 开源计算机视觉平台 Geti 支持 XPU：开源 CV 平台 Geti 支持 XPU [open-edge-platform/geti](https://github.com/open-edge-platform/geti)
- GPTQModel 量化工具支持多硬件加速：GPTQModel 量化工具支持多硬件 [ModelCloud/GPTQModel](https://github.com/ModelCloud/GPTQModel)
- LoongForge 训练框架支持昆仑 XPU：LoongForge 训练框架支持昆仑 XPU [baidu-baige/LoongForge](https://github.com/baidu-baige/LoongForge)

</details>
