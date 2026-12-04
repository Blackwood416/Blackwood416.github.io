---
title: "Intel GPU 技术生态日报 (2026-12-04)"
description: "vLLM XPU 按硬件选择 FP8 线性内核，Xe3p 用 W8A8，其余用 W8A16；torch-xpu-ops 修复 GroupNorm 前向未对齐输入导致输出损坏；Triton XPU 后端按目标 GRF 大小修正寄存器压力分…"
pubDate: "2026-12-04T08:30:00.000Z"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 按硬件选择 FP8 线性内核，Xe3p 用 W8A8，其余用 W8A16** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 修复 GroupNorm 前向未对齐输入导致输出损坏** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 后端按目标 GRF 大小修正寄存器压力分析，修复布局转换提升** [详情 →](#triton-xpu-后端)

## 主流框架与上游集成

### vLLM XPU

- **XPU FP8 线性内核按硬件选择 W8A8 或 W8A16**：统一 XPU 上非块和块 FP8 线性内核选择：Xe3p 原生支持 FP8 计算，使用 W8A8；其他 XPU（如 Arc B 系列）默认使用仅权重的 W8A16。这优化了不同硬件的性能。 [PR #67891](https://github.com/vllm-project/vllm/pull/67891)

  > **影响：** vLLM XPU 用户，不同硬件上 FP8 推理性能可能变化。

- **重构 XPU_MLA_SPARSE 到公共稀疏 MLA 类**：XPU_MLA_SPARSE 之前有自己的元数据、构建器和 forward_mqa，无法获得共享稀疏 MLA 代码的优化，如索引组 top-k 转换和 HiSparse 热缓存路径。本 PR 重构以复用公共代码。 [PR #70801](https://github.com/vllm-project/vllm/pull/70801)

  > **影响：** vLLM XPU 用户，稀疏 MLA 性能可能提升。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- XPU 跳过 test_basic_cumem 测试：跳过 XPU 不适用测试 [PR #70978](https://github.com/vllm-project/vllm/pull/70978)

</details>

### Strata

- **Metal 后端修复 SWA KV 环覆盖问题**：在 chunked prefill 期间，SWA KV 环可能被覆盖，本 PR 修复了 Metal 后端的该问题，类似 HIP 的修复。 [PR #7098](https://github.com/Niko1221/Strata/pull/7098)

  > **影响：** Strata Metal 后端用户，修复长提示下的正确性。

- **修复 RTX 50 快速模式下长提示崩溃**：在 RTX 5090 上，长提示由相似行组成时，预填充注意力中的 FP16 输出求和导致引擎崩溃。本 PR 修复了该问题。 [PR #7368](https://github.com/Niko1221/Strata/pull/7368)

  > **影响：** Strata CUDA 用户，RTX 50 快速模式下长提示不再崩溃。

- **HIP 后端分块 ViT 注意力加速 8.7 倍**：Inkling-2-Mini 视觉塔之前使用全注意力，每个 (head, query) 一个块，逐个 key 遍历，每个 key 两次同步。本 PR 改为分块注意力，在 R9700 上图片处理快 8.7 倍。 [PR #7112](https://github.com/Niko1221/Strata/pull/7112)

  > **影响：** Strata HIP 用户，视觉处理性能大幅提升。

- **HIP 后端 gfx12 硬件 FP8 K/V 解码**：之前 FP8 KV 缓存解码在软件中逐元素进行，在 R9700 上 FP8 缓存速度约为 FP16 的一半。本 PR 利用 gfx12 硬件 FP8 解码，使 FP8 缓存快 2 倍。 [PR #7111](https://github.com/Niko1221/Strata/pull/7111)

  > **影响：** Strata HIP 用户，FP8 缓存性能提升。

- **SYCL 后端注册 DSpark 张量前缀**：在 Intel Arc 上，GGUF 模型使用 DSpark drafter 时，缺少 dspark.fuse_weight 张量导致退出。本 PR 修复了张量注册，使其按 dspark. 前缀查找。 [PR #6718](https://github.com/Niko1221/Strata/pull/6718)

  > **影响：** Strata SYCL 用户，GGUF 模型使用 DSpark drafter 不再崩溃。

## 编译器与加速库

### torch-xpu-ops

- **回退 ONEDNN dropout 的 H2D 拷贝内核替换**：此前 SYCL FREE 函数 PR 将 unpack_philox_kernel 替换为主机端赋值，本 PR 回退为 GPU 内核。回退原因未在信源中说明，但属于功能回退。 [PR #6383](https://github.com/intel/torch-xpu-ops/pull/6383)

  > **影响：** 使用 ONEDNN dropout 的 torch-xpu-ops 用户，恢复 GPU 内核行为。

- **修复 GroupNorm 前向未对齐输入**：GNFusedForwardFunctor 从 X 计算对齐头并用于索引 Y，但 Y 是新分配的且已对齐，偏移导致向量存储未对齐，对 2 字节数据类型在奇数存储偏移时产生损坏输出。本 PR 修复了该问题。 [PR #5558](https://github.com/intel/torch-xpu-ops/pull/5558)

  > **影响：** 使用 GroupNorm 且输入未对齐的 torch-xpu-ops 用户，修复输出损坏。

- **优化向量化逐元素执行的内核负载和边界开销**：优化共享 XPU TensorIterator 逐元素执行层，针对不同布局和输入类型减少内核负载和边界检查开销，带来性能提升。 [PR #6093](https://github.com/intel/torch-xpu-ops/pull/6093)

  > **影响：** torch-xpu-ops 用户，逐元素操作性能提升。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 移除 DeviceProperties.h，迁移至 XPUContext.h：完成 DeviceProperties.h 迁移 [PR #5834](https://github.com/intel/torch-xpu-ops/pull/5834)
- 机器人审查不再依赖 CI 门禁：机器人审查与 CI 解耦 [PR #6492](https://github.com/intel/torch-xpu-ops/pull/6492)

</details>

### Triton XPU 后端

- **按目标 GRF 大小修正寄存器压力分析**：RegisterPressureAnalysis 之前假设所有目标 GRF 寄存器为 32 字节，在 64 字节目标（如 PVC、BMG 等）上错误。本 PR 使用每目标 GRF 大小，并限制 HoistLayoutConversions 提升的范围，修复了相关问题。 [commit 4c01383](https://github.com/intel/intel-xpu-backend-for-triton/commit/4c01383eca38eaa9a6792bf432470c2d644f13a1)

  > **影响：** Triton XPU 后端在 64 字节 GRF 目标上编译正确性提升。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- Triton XPU 后端将 IntelGPUError 传递给 driver.c：修复错误处理导入依赖 [commit d4569c6](https://github.com/intel/intel-xpu-backend-for-triton/commit/d4569c69a9d7bdc1ddd822c6dff20161271f5b45)
- SGLang CI 取消跳过 KDA 测试：启用 XPU 的 KDA 测试 [commit a39f9b3](https://github.com/intel/intel-xpu-backend-for-triton/commit/a39f9b393dd7cd9d4c70f1bb6eec16e4c86ead32)
- 自动调优时在 GRF 模式刷新 L2 缓存：自动调优前刷新 L2 [commit 7a340a8](https://github.com/intel/intel-xpu-backend-for-triton/commit/7a340a8eabbbedecbffe04a94327d691f4410112)
- 更新 PyTorch 固定版本：更新 PyTorch 固定版本 [commit 4a6ac88](https://github.com/intel/intel-xpu-backend-for-triton/commit/4a6ac88b0e42fa5ea781add49f9c2af94b4a52ec)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>2 项小改动</summary>

- Xe-Forge 框架为缺失精度打补丁：框架补丁缺失精度 [commit 1487d53](https://github.com/IntelLabs/X-Forge/commit/1487d5314915fbae78299092078168690cb5d4bf)
- Xe-Forge 捕获量化方案保持宽权重：捕获宽权重量化 [commit 973fc59](https://github.com/IntelLabs/X-Forge/commit/973fc594ec095c205ec76b6782e3c77a4e1e50b2)

</details>

### vllm-xpu-kernels

- **修复 sycl-tla 升级后的编译错误**：CUTLASS_REVISION 更新到 intel/sycl-tla@7b112378 后，移除了 flash_attention_v2/collective/fmfa_fusion.hpp 等文件，导致编译失败。本 PR 修复了这些编译错误。 [PR #748](https://github.com/vllm-project/vllm-xpu-kernels/pull/748)

  > **影响：** vllm-xpu-kernels 用户，恢复构建。

## 驱动、内核与图形栈

### Linux 图形栈

- **Intel 工程师创建新的 intel-display 内核模块**：新的补丁系列旨在建立 intel-display 内核模块，以清理传统 i915 驱动和现代 Xe 驱动之间的共享代码。属于驱动重构。 [Phoronix](https://www.phoronix.com/news/Intel-Display-Linux-Driver)

  > **影响：** Linux 显示驱动开发者，未来可能影响 i915 和 Xe 驱动的维护。
