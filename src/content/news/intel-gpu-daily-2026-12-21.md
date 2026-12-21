---
title: "Intel GPU 技术生态日报 (2026-12-21)"
description: "XeStrata 发布新版本，规避 IGC 2.27-2.30 的 GPU 代码误编译；Intel Triton 后端修复 OptimizeReductionLocality 并改为按内核选项"
pubDate: "2026-12-21T08:30:00.000Z"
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

- <span class="news-badge news-badge--released">Released</span> **XeStrata 发布新版本，规避 IGC 2.27-2.30 的 GPU 代码误编译** [详情 →](#xestrata)
- <span class="news-badge news-badge--merged">Merged</span> **Intel Triton 后端修复 OptimizeReductionLocality 并改为按内核选项** [详情 →](#triton-xpu-后端)

## 主流框架与上游集成

### vLLM XPU

- **vLLM 在 XPU 上启用主机内存固定**：vLLM 为 XPU 启用了 ECSharedRegion 的主机内存固定，使 ECCPUConnector 在 XPU 上使用固定 DMA，而不是静默回退到非固定 DMA。已在 Intel Arc Pro B60 上验证。 [PR #74931](https://github.com/vllm-project/vllm/pull/74931)

  > **影响：** 使用 vLLM 的 XPU 用户可受益，需更新 vLLM。

### SGLang XPU

- **SGLang 完成 XPU prefill 图运行器存根**：SGLang 为 DFly 完成了 XPU prefill 图运行器的存根，修复了合并 #51672 后 pr-test-xpu.yml 中 test_prefill_cuda_graph_runner_rejects_attention_chunk_size_under_full_g 测试失败的问题。 [PR #59963](https://github.com/sgl-project/sglang/pull/59963)

  > **影响：** SGLang XPU 用户可受益，需更新 SGLang。

- **SGLang XPU 支持 topk>1 的投机解码**：SGLang 在 intel_xpu 注意力后端支持了 topk>1 的投机解码，此前树形投机解码仅在 page_size 1 和 eager 模式下运行。此改动支持 EAGLE、EAGLE3 和 NGRAM 的 topk>1 场景。 [PR #52498](https://github.com/sgl-project/sglang/pull/52498)

  > **影响：** 使用 SGLang 投机解码的 XPU 用户可受益，需更新 SGLang。

- **SGLang 修复 FP8 MoE 的 SwiGLU clamp 传递**：SGLang 修复了 XPU 上 FP8 MoE 层的问题：当使用无 alpha 的 SwiGLU clamp 时，现在会正确传递给 Triton，避免 AssertionError。 [PR #58375](https://github.com/sgl-project/sglang/pull/58375)

  > **影响：** 使用 FP8 MoE 的 SGLang XPU 用户可受益，需更新 SGLang。

## 编译器与加速库

### XeStrata

- **XeStrata 发布规避 IGC 误编译的新版本**：XeStrata 发布 xe0.2.23-4，针对 Intel Arc B 系列、Lunar Lake 和 Panther Lake 在 Linux 上 IGC 2.27-2.30 的 GPU 代码误编译问题，自动关闭受影响的优化，代价是部分解码性能最多下降 10%。 [xe0.2.23-4](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.23-4)

  > **影响：** 使用 Ubuntu 26.04 或 Debian 13 且受 IGC 误编译影响的用户可升级到此版本以避免错误。

- **XeStrata 扩展多 GPU 与 P2P 支持**：XeStrata 扩展了 GPU 运行时、P2P 传输和 SYCL 内核（IQR、FlashAttn、KV 流、Verify 等），支持多 GPU 分割、张量并行执行，并适配三家 GPU 后端。 [commit 2ac7043](https://github.com/MistVVK/XeStrata/commit/2ac70439fce9aeaf911fc4f87bf7d5e9240208bf)

  > **影响：** 使用多 GPU 或 P2P 的用户可受益，需更新 XeStrata。

- **XeStrata 修复非分段图执行中的死锁**：XeStrata 修复了非分段图执行期间异步 QSA KV 预取导致的死锁问题。 [commit 8fc72cc](https://github.com/MistVVK/XeStrata/commit/8fc72cc51b01231cdae0c8ae1bb81774c6835237)

  > **影响：** 使用 XeStrata 非分段图执行且启用 QSA KV 预取的用户可受益，需更新 XeStrata。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- XeStrata 更新 NOTICE 与 SPDX 合规信息：XeStrata 更新 NOTICE 与 SPDX 合规信息 [commit f51787b](https://github.com/MistVVK/XeStrata/commit/f51787bf2bcc471b2243c441a2d34e35ba5e313b) · [commit d147c0a](https://github.com/MistVVK/XeStrata/commit/d147c0a054a1561970a36658811172072c83dc7d) · [commit 0dffab0](https://github.com/MistVVK/XeStrata/commit/0dffab0136bc9d3b9f18c5f0e391a1f5840f4360)

</details>

### Triton XPU 后端

- **修复 OptimizeReductionLocality 并改为按内核选项**：Intel Triton 后端修复了 OptimizeReductionLocality 选项，该选项自上游适配后导致 tt.reshape 验证器失败。现在该选项改为按内核启用，修复了问题 #9305。 [commit e32fc55](https://github.com/intel/intel-xpu-backend-for-triton/commit/e32fc559e79ea613f76b5972710689d0243f4378)

  > **影响：** 使用该选项的 Triton 内核开发者可受益，需更新后端版本。

- **检查块 IO 加载的运行时步幅 pitch**：MaterializeBlockPointer 中，当指针的行步幅为运行时值时，仅在 2D tl.multiple_of 提示下才生成 ttig.block_io，且未检查步幅的 pitch。此提交增加了对运行时步幅 pitch 的检查，确保块 IO 加载的正确性。 [commit 841fbd3](https://github.com/intel/intel-xpu-backend-for-triton/commit/841fbd3c4b1178551ce3510ec7148e3e86808e14)

  > **影响：** 使用块指针加载且行步幅为运行时值的 Triton 内核可能受影响，需更新后端。
