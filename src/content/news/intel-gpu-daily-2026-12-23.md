---
title: "Intel GPU 技术生态日报 (2026-12-23)"
description: "Triton XPU 后端发布 v3.9.1，新增 CRI 架构支持；vllm-xpu-kernels 升级 oneDNN 至 v3.15"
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

- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 后端发布 v3.9.1，新增 CRI 架构支持** [详情 →](#triton-xpu-后端)
- <span class="news-badge news-badge--merged">Merged</span> **vllm-xpu-kernels 升级 oneDNN 至 v3.15** [详情 →](#vllm-xpu-kernels)

## 主流框架与上游集成

### SGLang XPU

- **修复 Mamba 无缓冲混合场景的 XPU 页大小**：PR #48371 导致 XPU 上 Mamba 无缓冲混合场景的服务器启动失败，此修复恢复了正确的页大小设置。属于回归修复。 [PR #60408](https://github.com/sgl-project/sglang/pull/60408)

  > **影响：** 使用 SGLang XPU 且涉及 Mamba 无缓冲混合场景的用户。

### vLLM XPU

- **修复 MooncakeStoreConnector 在 XPU 上的 CUDA 假设**：Mooncake 存储连接器中有两处 CUDA 假设：ReqMeta 注解使用 torch.cuda.Event，在 XPU 上会引发 TypeError；另一处假设也需调整。此修复使其兼容 XPU。 [PR #62546](https://github.com/vllm-project/vllm/pull/62546)

  > **影响：** 在 XPU 上使用 vLLM 且启用 Mooncake 存储连接器的用户。

## 编译器与加速库

### Triton XPU 后端

- **新增 CRI 架构支持并扩展 grf_mode**：该版本为 Triton XPU 后端添加了 CRI 架构支持，并允许 grf_mode 设置为 '160'、'192' 和 '512'（其中 '160'/'192' 需要非 LTS 驱动）。其他架构现在会拒绝这些值。 [v3.9.1](https://github.com/intel/intel-xpu-backend-for-triton/releases/tag/v3.9.1)

  > **影响：** 使用 CRI 架构的开发者可以启用新的 grf_mode 配置，但需注意驱动版本要求。

- **新增 DPAS B 按 K 步加载选项**：为 Triton XPU 后端添加 dot_b_load_one_k_step 选项，使 DPAS B 操作数可以一次加载一个 K 步，避免一次加载写入两个 DPAS 的寄存器。属于性能优化选项。 [commit f0292f4](https://github.com/intel/intel-xpu-backend-for-triton/commit/f0292f4ddfbfb8786fb7878bceb91fdee161a125)

  > **影响：** 使用 Triton 编写涉及 DPAS B 操作数的内核的开发者可尝试启用该选项以优化寄存器使用。

- **保留 dot 操作数加载间的循环携带屏障**：修复 #9342，该问题由 #9162 引入，在 NVFP4 模型上导致错误。此补丁保留循环携带的屏障，确保 dot 操作数加载顺序正确。 [commit bf205d8](https://github.com/intel/intel-xpu-backend-for-triton/commit/bf205d85c289a2ffa6c659c7c91467f62f6bc450)

  > **影响：** 使用 Triton XPU 且涉及 NVFP4 模型的用户。

- **修复 RemoveLayoutConversions 重复携带循环值**：移除循环内 convert_layout 后，RemoveLayoutConversions 会错误地添加第二个循环槽，导致循环值被携带两次。此修复确保只携带一次。 [commit 25c91ee](https://github.com/intel/intel-xpu-backend-for-triton/commit/25c91eec2b3136068890a9d20746daf377c7416e)

  > **影响：** 使用 Triton XPU 且依赖 RemoveLayoutConversions 优化的用户。

- **自动调优缓存键加入环境变量哈希**：修复 #9358，将影响 XPUOptions 的 11 个 knobs 的环境变量纳入编译缓存键，避免因环境变量变化导致缓存误用。 [commit b5d404f](https://github.com/intel/intel-xpu-backend-for-triton/commit/b5d404f14e8c21e2de3a8f127a80d32f5c186a17)

  > **影响：** 使用 Triton XPU 自动调优和预热缓存的开发者。

### torch-xpu-ops

<details class="news-minor">
<summary>5 项小改动</summary>

- 同步上游测试文件，测试覆盖增加：torch-xpu-ops 同步上游测试文件 [PR #6760](https://github.com/intel/torch-xpu-ops/pull/6760)
- 使 test_overlapping_kernels 可独立运行：test_overlapping_kernels 改为独立运行 [PR #6726](https://github.com/intel/torch-xpu-ops/pull/6726)
- 移除 NVML 相关测试文件：移除 NVML 相关测试文件 [PR #6758](https://github.com/intel/torch-xpu-ops/pull/6758)
- 为 bot 修复添加跨模型审查循环：bot 修复增加跨模型审查 [PR #6690](https://github.com/intel/torch-xpu-ops/pull/6690)
- bot 自动进入符合条件的 PR：bot 自动进入符合条件的 PR [PR #6806](https://github.com/intel/torch-xpu-ops/pull/6806)

</details>

### vllm-xpu-kernels

- **更新 XE3 16 位分页解码内核**：这是替换 #773 的三个 PR 之一，更新 XE3 注意力内核的 16 位分页解码部分。三个 PR 按顺序合并，本 PR 为第二个。 [PR #780](https://github.com/vllm-project/vllm-xpu-kernels/pull/780)

  > **影响：** 使用 XE3 架构的 vLLM XPU 用户。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 升级 oneDNN 依赖至 v3.15：vllm-xpu-kernels 升级 oneDNN 至 v3.15 [PR #772](https://github.com/vllm-project/vllm-xpu-kernels/pull/772)

</details>

## 驱动、内核与图形栈

### IGC 图形编译器

- **IGC v2.44.6 标量化混合 undef/poison 的向量 PHI**：该版本修复了 insertelement 链从包含 undef 和 poison 通道的常量向量开始时，向量 PHI 无法正确标量化的问题。现在会检查每个通道，确保可以拆分。 [v2.44.6](https://github.com/intel/intel-graphics-compiler/releases/tag/v2.44.6)

  > **影响：** 使用 IGC 编译相关着色器的开发者。

## 社区反馈

### IGCIT 问题追踪

- **IGC 在 MeshEXT 加载 OpTypeBool 时崩溃**：报告者称在 vkCreateGraphicsPipelines 中，当 MeshEXT 从 TaskPayloadWorkgroupEXT 加载 OpTypeBool 时，IGC 崩溃（0xc0000005 / 0xc0000409 ICE）。报告者认为这是 IGC 的缺陷，但尚未确认根因。 [#1688](https://github.com/IGCIT/Intel-GPU-Community-Issue-Tracker-IGCIT/issues/1688)

  > **影响：** 使用 Vulkan Mesh Shader 且涉及 OpTypeBool 加载的开发者。
