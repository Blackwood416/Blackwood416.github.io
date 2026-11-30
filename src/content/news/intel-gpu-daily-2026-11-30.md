---
title: "Intel GPU 技术生态日报 (2026-11-30)"
description: "修复单行 tt.load 块读地址导致 IGC 崩溃的回归；vLLM XPU 内核 v0.1.18 发布，优化 MoE 路由与量化"
pubDate: "2026-11-30T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **修复单行 tt.load 块读地址导致 IGC 崩溃的回归** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--released">Released</span> **vLLM XPU 内核 v0.1.18 发布，优化 MoE 路由与量化** [详情 →](#vllm-xpu-kernels)

## 主流框架与上游集成

### vLLM XPU

- **XPU 支持 KV Offload 的 async_init**：允许在 XPU 上使用 CPU offload tier 的 async_init 参数，此前仅 CUDA 支持。移除了 XPU 上禁用该参数的警告，并处理了 CUDA 专属的流捕获相关代码。 [PR #70522](https://github.com/vllm-project/vllm/pull/70522)

  > **影响：** vLLM XPU 用户可使用 async_init 加速 KV offload 初始化。

- **XPU 启用 DSpark 批量分片顺序采样**：修复 DSpark 顺序采样在 Intel XPU 上错误回退到复制模式的问题，现在支持 XPU/XCCL 的批量分片采样，并在 Intel 双 GPU CI 中启用完整测试。 [PR #68598](https://github.com/vllm-project/vllm/pull/68598)

  > **影响：** vLLM XPU 用户，DSpark 采样性能提升。

### llama.cpp SYCL

- **SYCL 设备代码中避免 frexpf 修复 AOT 构建**：修复 #31871 破坏的 AOT 构建：SYCL AOT 目标不支持 frexpf 外部符号，导致 test-backend-ops 报错。通过转换 f32 到 f8_e4m3 时避免使用 frexpf 解决。 [PR #33035](https://github.com/ggml-org/llama.cpp/pull/33035)

  > **影响：** 使用 SYCL AOT 构建的 llama.cpp 用户，构建恢复正常。

### SGLang XPU

- **修复 sgl-kernel scratchpad 在 XPU Graph 中的安全性**：sgl_kernel 内部 scratchpad 分配器使用模块级字典缓存，在 XPU Graph 捕获小 batch 时可能导致设备内存指针问题。通过共享工作区和双兼容性修复，使其 graph-safe。 [PR #50900](https://github.com/sgl-project/sglang/pull/50900)

  > **影响：** SGLang XPU 用户，使用 XPU Graph 时避免潜在内存错误。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- SGLang 文档更新支持 Arc Pro B 系列 GPU：文档更新支持 Arc Pro B 系列 [PR #47370](https://github.com/sgl-project/sglang/pull/47370)

</details>

## 编译器与加速库

### Triton XPU 后端

- **广播单行 tt.load 块读地址修复 IGC 崩溃**：修复 #8873 引入的回归：IGC 的 BlockMemOpAddrScalarizationPass 在遇到无法证明统一的块读地址时会崩溃。虽然 IR 合法（每车道计算相同地址），但通过广播地址使其显式统一，避免崩溃。 [commit bfecfd5](https://github.com/intel/intel-xpu-backend-for-triton/commit/bfecfd5109d28290dfc41d1d0dbec1c7c7129a7c)

  > **影响：** 使用 Intel Triton 后端且涉及单行 tt.load 的用户，升级后不再触发 IGC 崩溃。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 更新 sgl-kernel-xpu 固定版本至 v0.6.0：同步 sgl-kernel-xpu 至 v0.6.0 [commit cca6cf8](https://github.com/intel/intel-xpu-backend-for-triton/commit/cca6cf8d6378baac7a6924650d8551d2812f1bde)
- 重新启用 4x2k chunked-prefill 统一注意力配置：恢复 4x2k 统一注意力配置 [commit 5b329da](https://github.com/intel/intel-xpu-backend-for-triton/commit/5b329da96882fadc95ace29d78c2b0cb92bdfece)

</details>

### torch-xpu-ops

- **将 halving tree 归约工作组大小取整为 2 的幂**：修复 #6247 的审查意见：内核最大工作组大小不一定是 2 的幂（如 Xe3 上 160 GRF 对应 768），导致派生 halving tree 归约大小可能非 2 的幂，现将其取整为 2 的幂。 [PR #6352](https://github.com/intel/torch-xpu-ops/pull/6352)

  > **影响：** torch-xpu-ops 中涉及 halving tree 归约的内核，提升正确性和性能。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- SubgroupTopKFunctor 迁移为 SYCL 自由函数：TopK 内核迁移为 SYCL 自由函数 [PR #5397](https://github.com/intel/torch-xpu-ops/pull/5397)
- _assert_async 内核迁移为 SYCL 自由函数：断言内核迁移为 SYCL 自由函数 [PR #5207](https://github.com/intel/torch-xpu-ops/pull/5207)

</details>

### vllm-xpu-kernels

- **vLLM XPU 内核 v0.1.18 发布**：发布 v0.1.18，优化 MoE 路由、量化和 RoPE 内核，扩展 Xe3P 注意力支持，新增 GDN prefill 检查点和可增长设备缓冲区的虚拟内存管理。注意 XpuFusedMoe 不再预打包权重，需调用 prepack_weights()。 [v0.1.18](https://github.com/vllm-project/vllm-xpu-kernels/releases/tag/v0.1.18)

  > **影响：** 使用 vllm-xpu-kernels 的用户需升级并调整 MoE 权重打包调用。
