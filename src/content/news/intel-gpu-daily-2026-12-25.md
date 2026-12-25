---
title: "Intel GPU 技术生态日报 (2026-12-25)"
description: "SGLang XPU 启用 Rust TreeCore 统一基数缓存；vllm-xpu-kernels 修复 MoE 寄存器超限问题；llama.cpp SYCL 修复 SOFT_MAX 本地内存不足"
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

- <span class="news-badge news-badge--merged">Merged</span> **SGLang XPU 启用 Rust TreeCore 统一基数缓存** [详情 →](#sglang-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **vllm-xpu-kernels 修复 MoE 寄存器超限问题** [详情 →](#vllm-xpu-kernels)
- <span class="news-badge news-badge--merged">Merged</span> **llama.cpp SYCL 修复 SOFT_MAX 本地内存不足** [详情 →](#llamacpp-sycl)

## 主流框架与上游集成

### SGLang XPU

- **XPU 启用 Rust TreeCore 统一基数缓存**：SGLang 的 XPU 后端此前因 `_rust_fallback_reason` 仅允许 cpu 和 cuda，导致统一基数缓存静默回退到 Python TreeCore。此改动让 XPU 也能使用 Rust TreeCore，提升缓存性能。 [PR #60820](https://github.com/sgl-project/sglang/pull/60820)

  > **影响：** XPU 用户将获得更快的基数缓存，无需额外操作。

- **XPU 支持 NomicBERT 和 InternVL3_5**：SGLang 为 XPU 添加了 NomicBERT embeddings 和 InternVL3_5 的模型支持，包含 XPU 特定的启用改动。后端无关的修复（如 SEP 保留截断和 fp32 MEAN 池化）将单独审查。 [PR #35304](https://github.com/sgl-project/sglang/pull/35304)

  > **影响：** XPU 用户现在可以使用这些模型。

### llama.cpp SYCL

- **修复 SYCL SOFT_MAX 本地内存不足**：llama.cpp 的 SYCL 后端在 SOFT_MAX 内核中未预留足够的本地内存，导致某些行宽（如 496 和 1000）结果错误且无报错。此改动为每个子组预留一个值所需的内存，修复了该问题。 [PR #35708](https://github.com/ggml-org/llama.cpp/pull/35708)

  > **影响：** 修复了 SYCL 后端在特定行宽下的错误结果，影响使用这些配置的用户。

- **Xe2 上 fattn-dpas 支持 F16-KV 和重排 Q8_0**：llama.cpp 为 Xe2 的 fattn-dpas 添加了 F16-KV 和重排 Q8_0 解码路径，此前 F16 KV 会回退到较慢的 flash_attn_ext_vec，此改动提升长上下文性能。 [PR #32486](https://github.com/ggml-org/llama.cpp/pull/32486)

  > **影响：** 提升 Battlemage 等 Xe2 显卡上 F16 KV 模型的解码性能。

### Tessera

- **同形允许就地操作减少引导 logit 暂存**：Tessera 的视图规划器通过派生 `AllowInplace` 新类型，允许同形操作就地执行，从而将引导 logit 的暂存空间减半。内核代码未变，仅规划器改动。 [PR #4375](https://github.com/kindlingai/tessera/pull/4375)

  > **影响：** 减少内存占用，可能提升缓存命中率。

- **折叠 per-128 a8 预处理到后归一化注入**：Tessera 将 per-128 a8 激活量化预处理（`cuda_int8_g_prep_a8`）折叠进 `cuda_hc_post_norm_inject`，减少内核启动次数和内存流量。 [PR #4374](https://github.com/kindlingai/tessera/pull/4374)

  > **影响：** 提升 CUDA int8 路径性能。

- **从 transformers 5 rope_parameters 读取 RoPE 缩放**：Tessera 修复了模型配置读取：transformers 5 将 RoPE 缩放写入 `rope_parameters`，不再有顶层 `rope_scaling`。此改动适配新格式，影响多个模型。 [PR #4387](https://github.com/kindlingai/tessera/pull/4387)

  > **影响：** 修复了使用 transformers 5 配置的模型加载问题。

- **保持采样器输出阶段在重规划期间存活**：Tessera 修复了重规划时采样器输出阶段被错误释放的问题。`drop_idle` 会释放空闲槽位，但采样器输出阶段在重试时可能仍需要，此改动确保其存活。 [PR #4399](https://github.com/kindlingai/tessera/pull/4399)

  > **影响：** 修复了重规划后采样器输出丢失的问题。

- **添加可选 FP8 prefill 内核**：Tessera 为 cuda-stacked-trellis 添加了可选的 FP8 prefill 路径，默认关闭，通过 `prefill_fp8_min_rows` 阈值控制，用于 DeepSeek-V4.1-Flash 等模型。 [PR #4360](https://github.com/kindlingai/tessera/pull/4360)

  > **影响：** 用户可启用 FP8 prefill 以提升性能。

### vLLM XPU

- **探测对称内存并回退融合 all-gather**：vLLM 在 XPU 上修复了 TP>1 时容器内 `pidfd_getfd` 被阻止导致的崩溃，通过探测对称内存并回退到非融合 all-gather。 [PR #75528](https://github.com/vllm-project/vllm/pull/75528)

  > **影响：** 修复了容器内 TP>1 的崩溃问题。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- XPU 添加 e2e spec decode 测试：XPU 添加 spec decode 测试 [PR #69788](https://github.com/vllm-project/vllm/pull/69788)

</details>

## 编译器与加速库

### vllm-xpu-kernels

- **限制 MoE 寄存器密集实例的 MaxGroupWorkItem**：在 PVC CI 上，`test_fused_moe_mxfp4_topk16` 和 `test_moe_gather` 因工作组总工作项数超过限制而失败。此改动将 MaxGroupWorkItem 上限设为 512，避免寄存器溢出。 [PR #799](https://github.com/vllm-project/vllm-xpu-kernels/pull/799)

  > **影响：** 修复了 PVC 上 MoE 相关测试的失败，可能影响性能但保证正确性。

- **合并 swap_blocks_batch 连续条目**：vllm-xpu-kernels 的 `swap_blocks_batch` 在条目内存相邻时合并为单个 memcpy，减少主机提交开销，吞吐量翻倍。 [PR #792](https://github.com/vllm-project/vllm-xpu-kernels/pull/792)

  > **影响：** 提升 swap_blocks_batch 性能，影响使用该函数的场景。

- **XPU 支持 topk_topp_filter**：vllm-xpu-kernels 新增 `topk_topp_filter` 内核支持，用于采样阶段的 top-k/top-p 过滤。 [PR #791](https://github.com/vllm-project/vllm-xpu-kernels/pull/791)

  > **影响：** XPU 用户可使用该采样功能。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 修复 VLLM_CUTLASS_FLAGS 覆盖 SYCL_INTEL_TARGET：修复构建目标覆盖问题 [PR #795](https://github.com/vllm-project/vllm-xpu-kernels/pull/795)

</details>

### inferzero

- **inferzero 发布 Qwen4 加速更新**：inferzero 发布新版本，Qwen4 提示词读取速度提升 1.9 倍，支持设备间聊天跟随，并修复多项问题。专家使用单列单 token 缩放，提示词每步处理 4096 tokens。 [2026.12.24.01](https://github.com/rizagp/inferzero/releases/tag/2026.12.24.01)

  > **影响：** 使用 inferzero 的 Qwen4 用户将获得性能提升。

### Triton XPU 后端

- **fp16 dot_scaled 分解时乘以 E8M0 缩放**：在无块缩放 DPAS 的 GPU 上，fp16 `tt.dot_scaled` 分解时现在会在 f32 中乘以 E8M0 缩放，修复了 #9275 中的精度问题。 [commit e5c491b](https://github.com/intel/intel-xpu-backend-for-triton/commit/e5c491bf1766379c4e94e2fc5045ab43ad83ab72)

  > **影响：** 修复了特定 GPU 上 fp16 dot_scaled 的精度问题。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 修复 clang 构建中 ExtFOp 调用：修复 clang 构建错误 [commit 7eaf99f](https://github.com/intel/intel-xpu-backend-for-triton/commit/7eaf99fcf24d6d17a083b8897f6d3ed0f27cdc63)

</details>

## 社区反馈

### 开源新项目雷达

<details class="news-minor">
<summary>3 项小改动</summary>

- AdaptiveCpp 多编程模型编译器：多编程模型编译器项目 [AdaptiveCpp/AdaptiveCpp](https://github.com/AdaptiveCpp/AdaptiveCpp)
- dpnp：NumPy 的 SYCL 扩展：NumPy 的 SYCL 扩展 [IntelPython/dpnp](https://github.com/IntelPython/dpnp)
- intel-arc-inference-server 高性能推理：Intel Arc 推理服务器项目 [urakozz/intel-arc-inference-server](https://github.com/urakozz/intel-arc-inference-server)

</details>
