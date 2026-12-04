---
title: "Intel GPU 技术生态日报 (2026-12-04)"
description: "vLLM XPU 按硬件选择 FP8 线性内核，Xe3p 用 W8A8 其余用 W8A16；torch-xpu-ops 修复 GroupNorm 前向未对齐输入导致输出损坏；Triton XPU 后端修复 GRF 寄存器大小假设，影响 …"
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

- <span class="news-badge news-badge--merged">Merged</span> **vLLM XPU 按硬件选择 FP8 线性内核，Xe3p 用 W8A8 其余用 W8A16** [详情 →](#vllm-xpu)
- <span class="news-badge news-badge--merged">Merged</span> **torch-xpu-ops 修复 GroupNorm 前向未对齐输入导致输出损坏** [详情 →](#torch-xpu-ops)
- <span class="news-badge news-badge--merged">Merged</span> **Triton XPU 后端修复 GRF 寄存器大小假设，影响 PVC 等 64B 目标** [详情 →](#triton-xpu-后端)

## 主流框架与上游集成

### vLLM XPU

- **XPU FP8 线性内核按硬件选择 W8A8 或 W8A16**：统一 XPU 上非块状和块状 FP8 线性内核选择：在具有原生 FP8 计算的 Xe3p 上使用 W8A8，在其他 XPU（如 Arc B 系列）上默认使用仅权重的 W8A16。这优化了不同硬件的性能。 [PR #67891](https://github.com/vllm-project/vllm/pull/67891)

  > **影响：** 影响 vLLM XPU 用户，FP8 推理性能将根据硬件自动优化。

- **重构 XPU_MLA_SPARSE 到公共稀疏 MLA 类**：`XPU_MLA_SPARSE` 之前有自己的元数据、构建器和 forward_mqa，无法获得共享稀疏 MLA 代码的优化，如索引组 top-k 转换和 HiSparse 热缓存路径。本 PR 重构以复用公共代码。 [PR #70801](https://github.com/vllm-project/vllm/pull/70801)

  > **影响：** 影响 vLLM XPU 稀疏 MLA 性能，可能获得共享优化。

<details class="news-minor">
<summary>其他 1 项小改动</summary>

- 跳过 XPU 上不适用的 CUDA 特定测试：跳过 XPU 不适用测试 [PR #70978](https://github.com/vllm-project/vllm/pull/70978)

</details>

### SGLang XPU

<details class="news-minor">
<summary>1 项小改动</summary>

- 升级 sglang-kernel-xpu 并稳定 Mamba 测试：升级内核并稳定 Mamba 测试 [PR #54927](https://github.com/sgl-project/sglang/pull/54927)

</details>

### Strata

- **修复 Metal 后端 SWA KV 环覆盖问题**：在 Metal 后端，chunked prefill 期间 SWA KV 环可能被覆盖，本 PR 修复了该问题，仅影响 Metal 后端。 [PR #7098](https://github.com/Niko1221/Strata/pull/7098)

  > **影响：** 影响 Strata Metal 后端用户，修复潜在正确性问题。

- **修复 CUDA 长提示导致引擎结束问题**：在 RTX 5090 上，长提示由相似行组成时，预填充注意力中的 FP16 输出求和导致引擎结束。本 PR 修复了该问题。 [PR #7368](https://github.com/Niko1221/Strata/pull/7368)

  > **影响：** 影响 Strata CUDA 用户，修复特定输入下的崩溃。

- **HIP 上分块 ViT 注意力加速 8.7 倍**：在 HIP 上，Inkling-2-Mini 视觉塔的注意力之前使用全注意力，每个 (head, query) 一个块，每个 key 两次同步。本 PR 改为分块注意力，在 R9700 上图片处理快 8.7 倍。 [PR #7112](https://github.com/Niko1221/Strata/pull/7112)

  > **影响：** 影响 Strata HIP 用户，视觉处理性能大幅提升。

- **HIP gfx12 硬件 FP8 K/V 解码**：在 HIP 上，`--kv fp8` 时每个注意力内核用软件解码 K/V 字节，在 R9700 上 FP8 缓存约为 FP16 一半速度。本 PR 在 gfx12 上使用硬件 FP8 解码，FP8 缓存快 2 倍。 [PR #7111](https://github.com/Niko1221/Strata/pull/7111)

  > **影响：** 影响 Strata HIP gfx12 用户，FP8 缓存性能提升。

## 编译器与加速库

### torch-xpu-ops

- **回退 ONEDNN dropout 的 H2D 拷贝内核替换**：此前 PR #4888 将用于 ONEDNN dropout 的 H2D 内存拷贝内核 `unpack_philox_kernel` 替换为主机端赋值，本 PR 回退为 GPU 内核。回退原因未在摘要中说明，但属于功能回退。 [PR #6383](https://github.com/intel/torch-xpu-ops/pull/6383)

  > **影响：** 使用 ONEDNN dropout 的 torch-xpu-ops 用户将恢复使用 GPU 内核，可能影响性能或行为。

- **修复 GroupNorm 前向未对齐输入**：`GNFusedForwardFunctor` 从 `X` 计算对齐头并用于索引 `Y`，但 `Y` 是新分配的且已对齐，因此偏移导致向量存储未对齐，对于 2 字节数据类型在奇数存储偏移时输出损坏。 [PR #5558](https://github.com/intel/torch-xpu-ops/pull/5558)

  > **影响：** 修复了 GroupNorm 在特定输入偏移下的输出损坏，影响 torch-xpu-ops 用户。

- **优化向量化逐元素执行的内核负载和边界开销**：优化共享 XPU TensorIterator 逐元素执行层，针对不同布局和输入类型减少内核负载和边界检查开销，提升性能。 [PR #6093](https://github.com/intel/torch-xpu-ops/pull/6093)

  > **影响：** 影响 torch-xpu-ops 中逐元素操作的性能，用户可能看到速度提升。

<details class="news-minor">
<summary>其他 2 项小改动</summary>

- 移除 DeviceProperties.h 迁移至 XPUContext.h：完成 DeviceProperties.h 到 XPUContext.h 迁移 [PR #5834](https://github.com/intel/torch-xpu-ops/pull/5834)
- 机器人审查不再依赖 CI 状态：机器人审查与 CI 解耦 [PR #6492](https://github.com/intel/torch-xpu-ops/pull/6492)

</details>

### Triton XPU 后端

- **修复 GRF 寄存器大小假设并门控布局转换提升**：`RegisterPressureAnalysis` 假设所有目标 GRF 寄存器为 32 字节，但在 64 字节目标（PVC、BMG、LNL、PTL、NVL 等）上错误。本 PR 使用每目标 GRF 大小，并门控 HoistLayoutConversions 以覆盖新跨越的点。 [commit 4c01383](https://github.com/intel/intel-xpu-backend-for-triton/commit/4c01383eca38eaa9a6792bf432470c2d644f13a1)

  > **影响：** 修复了 64 字节 GRF 目标上的寄存器压力分析错误，可能影响这些硬件的编译优化。

<details class="news-minor">
<summary>其他 4 项小改动</summary>

- Triton 后端将 IntelGPUError 传递给 driver.c：修复 IntelGPUError 导入依赖问题 [commit d4569c6](https://github.com/intel/intel-xpu-backend-for-triton/commit/d4569c69a9d7bdc1ddd822c6dff20161271f5b45)
- SGLang 恢复 KDA 测试：恢复 SGLang XPU KDA 测试 [commit a39f9b3](https://github.com/intel/intel-xpu-backend-for-triton/commit/a39f9b393dd7cd9d4c70f1bb6eec16e4c86ead32)
- 自动调优时刷新 L2 缓存：自动调优前刷新 L2 缓存 [commit 7a340a8](https://github.com/intel/intel-xpu-backend-for-triton/commit/7a340a8eabbbedecbffe04a94327d691f4410112)
- 更新 PyTorch 固定版本：同步 PyTorch 固定版本 [commit 4a6ac88](https://github.com/intel/intel-xpu-backend-for-triton/commit/4a6ac88b0e42fa5ea781add49f9c2af94b4a52ec)

</details>

### IntelLabs/Xe-Forge

<details class="news-minor">
<summary>2 项小改动</summary>

- Xe-Forge 为缺失精度打补丁：Xe-Forge 为缺失精度打补丁 [commit 1487d53](https://github.com/IntelLabs/X-Forge/commit/1487d5314915fbae78299092078168690cb5d4bf)
- Xe-Forge 捕获量化方案保持宽权重：Xe-Forge 增强量化权重处理 [commit 973fc59](https://github.com/IntelLabs/X-Forge/commit/973fc594ec095c205ec76b6782e3c77a4e1e50b2)

</details>

### vllm-xpu-kernels

<details class="news-minor">
<summary>1 项小改动</summary>

- 修复 sycl-tla 升级后的编译错误：修复 sycl-tla 升级编译错误 [PR #748](https://github.com/vllm-project/vllm-xpu-kernels/pull/748)

</details>

## 驱动、内核与图形栈

### Linux 图形栈

<details class="news-minor">
<summary>1 项小改动</summary>

- Intel 工程师开发新 intel-display 内核模块：Intel 开发新显示内核模块 [Phoronix](https://www.phoronix.com/news/Intel-Display-Linux-Driver)

</details>
