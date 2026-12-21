---
title: "Intel GPU 技术生态日报 (2026-12-21)"
description: "SGLang XPU 新增 monokernel 后端，支持 Qwen3.5/3.6 MoE 解码；XeStrata 发布 xe0.2.23-4，规避 IGC 2.27-2.30 编译错误"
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

- <span class="news-badge news-badge--merged">Merged</span> **SGLang XPU 新增 monokernel 后端，支持 Qwen3.5/3.6 MoE 解码** [详情 →](#sglang-xpu)
- <span class="news-badge news-badge--released">Released</span> **XeStrata 发布 xe0.2.23-4，规避 IGC 2.27-2.30 编译错误** [详情 →](#xestrata)

## 主流框架与上游集成

### SGLang XPU

- **新增 XPU monokernel 后端支持 MoE 解码**：为 sgl-kernel-xpu 添加 decode monokernel，针对 Qwen3.5/3.6 MoE（35B-A3B, block-FP8）在双 Xe2 GPU 上以 TP2 运行，每个解码层作为单个持久内核执行。 [PR #49165](https://github.com/sgl-project/sglang/pull/49165)

  > **影响：** 使用 Qwen3.5/3.6 MoE 的 XPU 用户可启用 --enable-xpu-monokernel 获得性能提升。

  > 🔗 **续报（关联 2026-09-17 日报）：** 事件跟踪【SGLang XPU MTP (多 Token 预测) 适配演进】新进展（此前阶段：初步支持 DeepSeek MTP 结构在 XPU 上的推理）。

- **XPU 注意力支持 topk>1 推测解码**：为 intel_xpu 注意力后端添加对 topk>1 的树形推测解码支持，此前仅支持 page_size=1 和 eager 模式，现在支持 EAGLE/EAGLE3 和 NGRAM 的更高 topk。 [PR #52498](https://github.com/sgl-project/sglang/pull/52498)

  > **影响：** 使用 EAGLE/EAGLE3 或 NGRAM 且 topk>1 的 XPU 用户可受益。

- **FP8 MoE 无 alpha 的 SwiGLU clamp 传给 Triton**：修复 sgl-kernel-xpu 的 FP8 MoE 在无 GPT-OSS alpha 时无法传递 SwiGLU clamp 的问题，现在支持 alpha-free 的 clamp。 [PR #58375](https://github.com/sgl-project/sglang/pull/58375)

  > **影响：** 使用 FP8 MoE 且无 alpha 的用户可避免断言错误。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 补全 XPU prefill 图运行器桩：补全 XPU prefill 图桩 [PR #59963](https://github.com/sgl-project/sglang/pull/59963)

</details>

### vLLM XPU

- **XPU 启用主机内存固定**：为 vLLM 的 ECSharedRegion 启用 XPU 主机内存固定，使 ECCPUConnector 使用固定 DMA 而非回退到非固定 DMA，提升通信性能。 [PR #74931](https://github.com/vllm-project/vllm/pull/74931)

  > **影响：** 使用 vLLM XPU 和 EC 的用户可获得 DMA 性能提升。

## 编译器与加速库

### XeStrata

- **XeStrata 发布 xe0.2.23-4 规避 IGC 编译错误**：针对 Intel Arc B 系列、Lunar Lake 和 Panther Lake 在 Linux 上 IGC 2.27-2.30 的错误编译问题，XeStrata 自动关闭受影响的优化，代价是短文本解码性能最多下降 10%。 [xe0.2.23-4](https://github.com/MistVVK/XeStrata/releases/tag/xe0.2.23-4)

  > **影响：** 使用受影响 GPU 和 IGC 版本的用户可升级 XeStrata 获得正确性保障。

- **扩展 GPU 运行时与 SYCL 内核支持多 GPU**：为 XeStrata 的 GPU 运行时和 SYCL 内核（IQR/FlashAttn/KV 流/Verify 等）添加多 GPU 分割、TP 执行和三家 GPU 后端支持，提升多 GPU 场景性能。 [commit 2ac7043](https://github.com/MistVVK/XeStrata/commit/2ac70439fce9aeaf911fc4f87bf7d5e9240208bf)

  > **影响：** 使用多 GPU 的用户可获得 TP 执行支持。

- **修复非分段图执行中的异步 KV 预取死锁**：修复 XeStrata 在非分段图执行期间异步 QSA KV 预取导致的死锁问题，属于 bug 修复。 [commit 8fc72cc](https://github.com/MistVVK/XeStrata/commit/8fc72cc51b01231cdae0c8ae1bb81774c6835237)

  > **影响：** 使用非分段图执行和异步 KV 预取的用户可避免死锁。

<details class="news-minor">
<summary>其他 3 项小改动</summary>

- 更新 NOTICE 文件反映新增依赖：更新 NOTICE 文件 [commit f51787b](https://github.com/MistVVK/XeStrata/commit/f51787bf2bcc471b2243c441a2d34e35ba5e313b)
- 对齐 rad_dflash2_runner 的 SPDX 与 NOTICE：对齐 SPDX 与 NOTICE [commit d147c0a](https://github.com/MistVVK/XeStrata/commit/d147c0a054a1561970a36658811172072c83dc7d)
- copy_edit 的许可证通知与 NOTICE 对齐：对齐 copy_edit 许可证通知 [commit 0dffab0](https://github.com/MistVVK/XeStrata/commit/0dffab0136bc9d3b9f18c5f0e391a1f5840f4360)

</details>

### Triton XPU 后端

- **修复 OptimizeReductionLocality 并改为按内核选项**：修复 -tritonintelgpu-optimize-reduction-locality 因上游 reshape 验证器适配导致的 tt.reshape 验证失败，并使其成为按内核可配置选项。 [commit e32fc55](https://github.com/intel/intel-xpu-backend-for-triton/commit/e32fc559e79ea613f76b5972710689d0243f4378)

  > **影响：** 使用该优化选项的 Triton 内核可避免验证错误。

- **检查运行时步长的 pitch 以生成 block_io**：修复指针加载在运行时步长下未检查 pitch 就生成 ttig.block_io 的问题，现在会检查步长的 pitch 是否满足 block IO 要求。 [commit 841fbd3](https://github.com/intel/intel-xpu-backend-for-triton/commit/841fbd3c4b1178551ce3510ec7148e3e86808e14)

  > **影响：** 使用运行时步长指针加载的 Triton 内核可避免错误生成 block_io。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- JUnit 报告记录失败配置：JUnit 报告记录失败配置 [commit 7091df3](https://github.com/intel/intel-xpu-backend-for-triton/commit/7091df38c4c4ac78562343514bb751f7161fa248)
- 注明基准测试缓存刷新的时序影响：注明缓存刷新时序影响 [commit 2fc8489](https://github.com/intel/intel-xpu-backend-for-triton/commit/2fc8489f9db9cb8630d6788efeeaa8392c0d61a6)

</details>

### torch-xpu-ops

- **修复 XCCL PREMUL_SUM 因子与集合流的竞争**：修复 ProcessGroupXCCL 中 applyPreMulSumIfNeeded() 在异步操作时未使用流保护导致因子乘法与集合通信竞争的问题，现在会正确同步。 [PR #6677](https://github.com/intel/torch-xpu-ops/pull/6677)

  > **影响：** 使用 XCCL 异步集合通信的用户可避免数据竞争。

### vllm-xpu-kernels

- **XpuFusedMoe 支持返回未归约输出**：为 XpuFusedMoe 添加 finalize=False 选项，返回专家分组 GEMM2 输出和行映射，供 MoE 后处理需要逐路由操作的模型（如 Muse Spark）使用。 [PR #789](https://github.com/vllm-project/vllm-xpu-kernels/pull/789)

  > **影响：** 使用此类 MoE 模型的用户可避免额外拷贝。
