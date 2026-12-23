---
title: "Intel GPU 技术生态日报 (2026-12-23)"
description: "Intel Triton 后端 v3.9.1 发布，新增 CRI 架构支持；vllm-xpu-kernels 升级 oneDNN 至 v3.15"
pubDate: "2026-12-23T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **Intel Triton 后端 v3.9.1 发布，新增 CRI 架构支持** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **vllm-xpu-kernels 升级 oneDNN 至 v3.15** [详情 →](#vllm-xpu-kernels)

## 主流框架与上游集成

### SGLang XPU

- **修复 Mamba 无缓冲混合模式的 XPU 页大小**：由于 #48371 导致 XPU 测试失败，服务器启动时退出。此修复恢复了无缓冲混合模式的 XPU 页大小，属于热修复。 [PR #60408](https://github.com/sgl-project/sglang/pull/60408)

  > **影响：** 使用 Mamba 无缓冲混合模式的 XPU 用户将恢复正常启动。

### vLLM XPU

- **快速修复 XPU 上的 mrope 问题**：针对 XPU 上的 mrope 问题提供快速修复，具体细节未在摘要中说明。 [PR #73011](https://github.com/vllm-project/vllm/pull/73011)

  > **影响：** 修复 XPU 上 mrope 相关功能。

- **修复 MooncakeStoreConnector 在 XPU 上的 CUDA 假设**：Mooncake 存储连接器中有两处 CUDA 假设：ReqMeta 注解使用 torch.cuda.Event，在 XPU 上会引发 TypeError；另一处未明确。此修复移除这些假设。 [PR #62546](https://github.com/vllm-project/vllm/pull/62546)

  > **影响：** XPU 上使用 Mooncake 存储连接器的用户将不再遇到类型错误。

## 编译器与加速库

### Triton XPU 后端

- **新增 CRI 架构支持并发布 v3.9.1**：该版本为 Intel Triton 后端添加了 CRI 架构支持，包括在 arch_parser 中识别 CRI，并支持 grf_mode 的 '160'、'192' 和 '512' 值（其中 '160'/'192' 在 LTS 驱动上不可用），其他架构现在会拒绝这些值。 [v3.9.1](https://github.com/intel/intel-xpu-backend-for-triton/releases/tag/v3.9.1)

  > **影响：** 使用 CRI 架构的用户可以尝试新版本，但需注意驱动版本限制。

- **新增 DPAS B 单 K 步加载选项**：为 DPAS B 操作数添加 dot_b_load_one_k_step 选项，使其一次只加载一个 K 步，避免非转置 2D 块加载导致寄存器压力过大。 [commit f0292f4](https://github.com/intel/intel-xpu-backend-for-triton/commit/f0292f4ddfbfb8786fb7878bceb91fdee161a125)

  > **影响：** 可能改善寄存器压力，但需用户显式启用该选项。

- **保留循环携带的屏障以修复 NVFP4 问题**：修复 #9342，该问题由 #9162 引入，在 NVFP4 模型上导致错误。此补丁保留 dot 操作数加载之间的循环携带屏障，确保正确性。 [commit bf205d8](https://github.com/intel/intel-xpu-backend-for-triton/commit/bf205d85c289a2ffa6c659c7c91467f62f6bc450)

  > **影响：** 修复 NVFP4 模型在 B580 上的错误。

- **修复 RemoveLayoutConversions 重复携带循环值**：移除循环内 convert_layout 后，RemoveLayoutConversions 错误地添加了第二个循环槽，导致循环值被携带两次。此补丁修复该问题。 [commit 25c91ee](https://github.com/intel/intel-xpu-backend-for-triton/commit/25c91eec2b3136068890a9d20746daf377c7416e)

  > **影响：** 修复由该 pass 引起的编译错误。

- **将环境变量纳入 autotune 缓存键**：修复 #9358，将影响 XPUOptions 的 11 个 knobs 的环境变量哈希纳入 autotune 和 warm-up 缓存键，避免缓存误用。 [commit b5d404f](https://github.com/intel/intel-xpu-backend-for-triton/commit/b5d404f14e8c21e2de3a8f127a80d32f5c186a17)

  > **影响：** 确保不同环境变量配置下缓存正确。

### torch-xpu-ops

<details class="news-minor">
<summary>5 项小改动</summary>

- 同步上游测试文件，测试数量增加：同步上游测试文件，测试覆盖增加。 [PR #6760](https://github.com/intel/torch-xpu-ops/pull/6760)
- 使 test_overlapping_kernels 可独立运行：测试独立运行，不再依赖其他测试。 [PR #6726](https://github.com/intel/torch-xpu-ops/pull/6726)
- 移除 NVML 相关测试文件：移除 NVML 测试，因不适用于 XPU。 [PR #6758](https://github.com/intel/torch-xpu-ops/pull/6758)
- 增加跨模型审查循环：机器人补丁增加第二模型审查。 [PR #6690](https://github.com/intel/torch-xpu-ops/pull/6690)
- 跳过 tanh_backward 对齐相关测试：跳过 tanh_backward 对齐测试。 [PR #6802](https://github.com/intel/torch-xpu-ops/pull/6802)

</details>

### vllm-xpu-kernels

- **新增 xpu_host_alloc 分配精确大小 USM 内存**：为 vllm-xpu-kernels 添加 xpu_host_alloc 函数，分配精确字节数的 USM 主机内存并返回 uint8 CPU 张量，用于 vLLM HiSparse 后端在主机内存中维护大型 KV 池。 [PR #783](https://github.com/vllm-project/vllm-xpu-kernels/pull/783)

  > **影响：** 支持 vLLM HiSparse 后端在 XPU 上的实现。

- **更新 XE3 16 位分页解码内核**：这是替换 #773 的三个 PR 之一，更新 XE3 16 位分页解码内核，以支持 XE3 架构。 [PR #780](https://github.com/vllm-project/vllm-xpu-kernels/pull/780)

  > **影响：** 提升 XE3 架构上的解码性能。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 升级 oneDNN 至 v3.15：升级 oneDNN 至 v3.15。 [PR #772](https://github.com/vllm-project/vllm-xpu-kernels/pull/772)

</details>

## 驱动、内核与图形栈

### IGC 图形编译器

- **IGC v2.44.6 修复向量 PHI 标量化**：该版本修复了 insertelement 链从包含 undef 和 poison 的常量向量开始时，向量 PHI 无法正确标量化的问题。 [v2.44.6](https://github.com/intel/intel-graphics-compiler/releases/tag/v2.44.6)

## 社区反馈

### IGCIT 问题追踪

- **IGC 在 Mesh Shader 中崩溃**：报告者称在 vkCreateGraphicsPipelines 中，当 MeshEXT 从 TaskPayloadWorkgroupEXT 加载 OpTypeBool 时，IGC 崩溃（0xc0000005 / 0xc0000409 ICE）。报告者认为这是 IGC 的 bug，但根因未确认。 [#1688](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1688)

  > **影响：** 使用 wgpu 的 mesh_shader 功能的用户可能遇到崩溃。
